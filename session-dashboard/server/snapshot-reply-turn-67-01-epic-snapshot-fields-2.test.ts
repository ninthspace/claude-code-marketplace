// Acceptance tests for epic 67-01, story 2: which text is a row's `reply`, through
// snapshot({ home, run, read }). A test that expects no reply also shows, from the same lines without
// what takes the reply away, that one is given.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  assertNoReply, assertReply, assertSampleReply, assistant, bash, bashInput, bashOutput, callBlock, command, compaction, finishedReply,
  makeHome, metaLine, outputAsSystem, outputAsUser, padding, prompt, replyOf, rowOf, rowsOf, sample, skillCommand, text, toolResult, wholeSample,
} from './fixtures/67-01-epic-snapshot-fields-2/transcripts.ts'

const AT = '2026-12-25T23:00:00.000Z'

// --- The samples' identities ------------------------------------------------------------------

test('samples: every uuid is unique in each sample', () => {
  for (const [name, count] of [['last-reply', 7], ['turn-lines', 7]] as const) {
    const uuids = sample(name).map(l => l.uuid).filter(u => u !== undefined)
    assert.equal(uuids.length, count, `${name}: lines with a uuid`)
    assert.equal(new Set(uuids).size, count, `${name}: distinct uuids`)
  }
})

// --- The current turn -----------------------------------------------------------------------------

test('the sample as it stands gives no reply; cut before its newest prompt it gives the text above', async t => {
  assertSampleReply(await replyOf(t, finishedReply()), 'cut before the prompt')
  assertNoReply(await replyOf(t, wholeSample()), 'the sample as it stands')
})

test('each row has its own session\'s reply', async t => {
  const rows = await rowsOf(await makeHome(t, [{ lines: finishedReply() }, { lines: [prompt(), text('Second session.')] }, { lines: wholeSample() }]))
  assert.equal(rows.length, 3)
  assertSampleReply(rows[0].reply, 'the first session')
  assertReply(rows[1].reply, 'Second session.', 'Second session.', 'the second session')
  assertNoReply(rows[2].reply, 'the third session')
})

test('the newest text of the turn is the reply, with a tool call after it or on its own line', async t => {
  const earlier = [prompt(), text('Looking first.'), bash('Look', AT), toolResult()]
  assertReply(await replyOf(t, [...earlier, text('Found it.')]), 'Found it.', 'Found it.', 'the newest of two texts')
  assertReply(await replyOf(t, earlier), 'Looking first.', 'Looking first.', 'a tool call after the text')

  const mixed = assistant([{ type: 'text', text: 'Now running it.' }, callBlock('Bash', { command: 'true', description: 'Run it' })])
  const row = await rowOf(t, { lines: [...earlier, mixed] })
  assertReply(row.reply, 'Now running it.', 'Now running it.', 'a line holding a text and a call')
  assert.equal(row.activity.tool, 'Run it')
})

// --- Lines that open no turn ------------------------------------------------------------------------

const KEEPS: Record<string, () => any[]> = {
  'a tool result': () => [toolResult()],
  'an isMeta line': () => [metaLine()],
  'a compaction summary': () => [compaction()],
  '! input with its output': () => [bashInput(), bashOutput()],
  'a local command with its output in a user line': () => [command(), outputAsUser()],
  'a local command with its output in a user line, other lines between': () => [command(), ...padding(1), outputAsUser()],
  'a local command with its output in a system line': () => [command(), outputAsSystem('alpha bravo')],
  'a local command with an empty output in a system line': () => [command(), outputAsSystem('')],
  'two local commands, one with each form of output': () => [command(), outputAsSystem(''), command(), outputAsUser()],
}

for (const [kind, lines] of Object.entries(KEEPS)) {
  test(`after a finished reply, ${kind} leaves the reply as it was`, async t => {
    assertSampleReply(await replyOf(t, [...finishedReply(), ...lines()]))
  })
}

test('after a finished reply, all the kinds that open no turn together leave the reply as it was', async t => {
  assertSampleReply(await replyOf(t, [...finishedReply(), ...Object.values(KEEPS).flatMap(lines => lines())]))
})

test('a local command whose output is a chunk away from it leaves the reply as it was', async t => {
  assertSampleReply(await replyOf(t, [...finishedReply(), command(), ...padding(300 * 1024), outputAsUser()]))
})

// --- Lines that open one ------------------------------------------------------------------------------

const OPENS: Record<string, () => any[]> = {
  'a prompt written as a string': () => [prompt('alpha bravo')],
  'a prompt written as a list': () => [prompt([{ type: 'text', text: 'alpha bravo' }])],
  'a prompt from a peer': () => [prompt('alpha bravo', { origin: { kind: 'peer', from: 'a1' } })],
  'a prompt that quotes the tags after its opening words': () => [prompt('Why is <bash-input>ls</bash-input> or <local-command-stdout>x</local-command-stdout> there?')],
  'a typed command opening with <command-name>, with no output': () => [command()],
  'a typed command opening with <command-message>, with its isMeta companion': () => [skillCommand(), metaLine()],
  'a typed command with no output, then a local command with one in a user line': () => [skillCommand(), metaLine(), command(), outputAsUser()],
  'a typed command with no output, then a local command with one in a system line': () => [skillCommand(), metaLine(), command(), outputAsSystem('')],
}

for (const [kind, lines] of Object.entries(OPENS)) {
  test(`${kind} opens a turn: the text before it is not given, one after it is`, async t => {
    assertSampleReply(await replyOf(t, finishedReply()), 'without the line')
    assertNoReply(await replyOf(t, [...finishedReply(), ...lines()]), 'the line last')
    assertNoReply(await replyOf(t, [...finishedReply(), ...lines(), bash('Work', AT), toolResult()]), 'a tool call after it')
    assertReply(await replyOf(t, [...finishedReply(), ...lines(), text('Newer words.')]), 'Newer words.', 'Newer words.', 'a text after it')
  })
}

// --- Earlier chunks --------------------------------------------------------------------------------------

const CHUNK = 256 * 1024
const EPIC_WRITE = { file_path: '/Users/user/Work/git/repo-a/docs/epics/07-02-epic-stand-in.md', content: 'stand-in' }

/** Lines within the last chunk that give the command, the tool call and the epic write, and open no turn. */
const lateLines = () => [
  assistant([callBlock('Write', EPIC_WRITE)]),
  toolResult(),
  bash('Latest call', AT),
  toolResult(),
  command(),
  outputAsUser(),
]

test('the reply is found in an earlier chunk than the latest tool call, epic write and command', async t => {
  const late = [...padding(2 * CHUNK), ...lateLines()]
  const row = await rowOf(t, { state: 'busy', lines: [prompt(), text('Said before the work.'), ...late] })
  assert.equal(row.activity.tool, 'Latest call')
  assert.equal(row.activity.command, '/alpha')
  assert.equal(row.epic, '07-02-epic-stand-in')
  assertReply(row.reply, 'Said before the work.', 'Said before the work.')
})

test('the scan stops at the turn\'s opening line when it has the rest, and reads on for a reply when it has not reached it', async t => {
  const readBytes = async (lines: any[]) => {
    let bytes = 0
    const { open } = await import('node:fs/promises')
    const read = async (path: string, position: number, length: number) => {
      bytes += length
      const handle = await open(path, 'r')
      try {
        const buffer = Buffer.alloc(length)
        const { bytesRead } = await handle.read(buffer, 0, length, position)
        return buffer.subarray(0, bytesRead)
      } finally {
        await handle.close()
      }
    }
    const [row] = await rowsOf(await makeHome(t, [{ state: 'busy', lines }]), read)
    return { row, bytes }
  }
  const before = [...finishedReply(), ...padding(4 * CHUNK)]

  const further = await readBytes([...before, ...lateLines()])
  assertSampleReply(further.row.reply, 'no opening line after the reply')
  assert.ok(further.bytes > 4 * CHUNK, `read back to the reply: ${further.bytes}`)

  const opened = await readBytes([...before, prompt(), ...lateLines()])
  assertNoReply(opened.row.reply, 'an opening line in the last chunk')
  assert.equal(opened.row.activity.tool, 'Latest call')
  assert.ok(opened.bytes <= CHUNK, `one chunk read: ${opened.bytes}`)
})
