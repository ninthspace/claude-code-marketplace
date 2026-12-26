// Acceptance tests for epic 67-01, story 2: a session with a live subagent, and AskUserQuestion,
// through snapshot({ home, run }).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assertNoReply, assertReply, bash, call, list, makeHome, prompt, question, rowOf, rowsOf, text, toolResult } from './fixtures/67-01-epic-snapshot-fields-2/transcripts.ts'

const OWN_AT = '2026-12-25T23:00:00.000Z'
const SUB_AT = '2026-12-25T23:05:00.000Z'

const own = () => [prompt(), text('The session\'s own words.'), bash('Own call', OWN_AT), toolResult()]
const subagent = () => [prompt('stand-in task'), bash('Subagent call', SUB_AT), toolResult(), text('The subagent\'s words.')]

// --- reply is never a subagent's ---------------------------------------------------------------------

for (const state of ['busy', 'waiting', 'idle']) {
  test(`${state}: with a live subagent whose transcript ends in text, reply is the session's own`, async t => {
    const row = await rowOf(t, { state, lines: own(), subagent: subagent() })
    assertReply(row.reply, 'The session\'s own words.', 'The session\'s own words.')
  })
}

test('a session with no text in its turn has no reply though its live subagent has text', async t => {
  const silent = [prompt(), bash('Own call', OWN_AT), toolResult()]
  const [without, withText] = await rowsOf(await makeHome(t, [
    { state: 'busy', lines: silent, subagent: subagent() },
    { state: 'busy', lines: own(), subagent: subagent() },
  ]))
  assert.equal(without.activity.tool, 'Subagent call', 'precondition: the subagent is live')
  assertReply(withText.reply, 'The session\'s own words.', 'The session\'s own words.', 'with a text of its own')
  assertNoReply(without.reply, 'with none')
})

// --- The tool call by state ----------------------------------------------------------------------------

for (const waitingFor of ['question', 'permission prompt', null]) {
  test(`waiting for ${waitingFor}: the tool call and its time are the session's own, a busy row's the subagent's`, async t => {
    const [waiting, busy] = await rowsOf(await makeHome(t, [
      { state: 'waiting', waitingFor, lines: own(), subagent: subagent() },
      { state: 'busy', lines: own(), subagent: subagent() },
    ]))
    assert.deepEqual([waiting.activity.tool, waiting.activity.at], ['Own call', OWN_AT])
    assert.deepEqual([busy.activity.tool, busy.activity.at], ['Subagent call', SUB_AT])
  })
}

test('the tool call follows the state when no transcript has changed', async t => {
  const session = { lines: own(), subagent: subagent() }
  const home = await makeHome(t, [{ ...session, state: 'busy' }])
  const calls: any[] = []
  for (const state of ['busy', 'waiting', 'busy']) {
    await list(home, [{ ...session, state }])
    const [row] = await rowsOf(home)
    calls.push([row.activity.tool, row.activity.at])
  }
  assert.deepEqual(calls, [['Subagent call', SUB_AT], ['Own call', OWN_AT], ['Subagent call', SUB_AT]])
})

test('a waiting row whose session has made no call has none, not its subagent\'s', async t => {
  const row = await rowOf(t, { state: 'waiting', lines: [prompt(), text('Words.')], subagent: subagent() })
  assert.equal(row.activity.tool ?? null, null)
  assert.equal(row.activity.at ?? null, null)
})

// --- AskUserQuestion -------------------------------------------------------------------------------------

test('an AskUserQuestion call reads as its first question, on a waiting row with a live subagent too', async t => {
  const ask = call('AskUserQuestion', { questions: [question('Which layout do you want?'), question('And which colour?')] }, OWN_AT)
  const lines = [prompt(), ask]
  for (const session of [{ state: 'waiting', lines }, { state: 'waiting', lines, subagent: subagent() }, { state: 'busy', lines }]) {
    const row = await rowOf(t, session)
    assert.deepEqual([row.activity.tool, row.activity.at], ['Which layout do you want?', OWN_AT])
  }
})

test('a question over 240 characters keeps its end, as reply.end does', async t => {
  const words = `a${'🎨🔍'.repeat(200)} so which of the two do you want?`
  const ask = call('AskUserQuestion', { questions: [question(words)] }, OWN_AT)
  const row = await rowOf(t, { state: 'waiting', lines: [prompt(), ask] })
  assert.equal(row.activity.tool, `…${Array.from(words).slice(-240).join('')}`)

  const exact = `${'🎨'.repeat(239)}?`
  const whole = await rowOf(t, { state: 'waiting', lines: [prompt(), call('AskUserQuestion', { questions: [question(exact)] }, OWN_AT)] })
  assert.equal(whole.activity.tool, exact, '240 characters are not cut')
})
