// Tests for epic 67-02, story 2: the stories that need the user are cards under Needs you's sessions.
// The page's whole script runs with a fixed clock (fixtures/page.ts).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MIN, NOW, group, openPage, row, snapOf } from './fixtures/page.ts'

const story = (epic: string, n: number, title: string, over = {}) => ({ epic, story: n, title, kind: 'waiting', reason: `Reason ${title}`, ...over })
const section = (stories: unknown[], over = {}) => ({ checkout: '/work/api', branch: 'main', stories, decisions: [], ...over })

/** The page showing one repository's sections, with a session in each of `checkouts`. */
const showing = (cpm: any[], checkouts = [...new Set(cpm.map(c => c.checkout))], opts = {}) =>
  openPage({ snap: snapOf(group(checkouts.map((checkout, i) => row(i + 1, { checkout, cwd: checkout })), cpm)), ...opts })

const PAY = '07-02-epic-pay'

// --- What is a card -------------------------------------------------------------------------------------

test('a waiting story, a blocked story and a decision that names no listed story are cards below the sessions, counted in the heading; a story being built is none', async () => {
  const cpm = [section(
    [story(PAY, 3, 'Refunds'), story(PAY, 5, 'Import', { kind: 'blocked' }), story(PAY, 6, 'Export', { kind: 'in-progress' })],
    { decisions: ['[07-02 S3, review] approve the copy', '[07-09 S2, input] the VAT code', 'Pick a colour'] },
  )]
  const page = await openPage({ snap: snapOf(group([row(1, { state: 'waiting', since: NOW - MIN })], cpm)) })
  await page.click('more', '/work/api')
  const needs = page.column('needs')
  assert.deepEqual(needs.stories.map(s => [`${s.kind} · ${s.repo}`, s.title, s.notes]), [
    ['Needs you · 07-02 S3 · api', 'Refunds', ['Reason Refunds', 'review · approve the copy']],
    ['Blocked · 07-02 S5 · api', 'Import', ['Reason Import']],
    ['Needs you · 07-09 S2 · api', '', ['input · the VAT code']],
    ['Needs you · api', '', ['Pick a colour']],
  ])
  assert.equal(needs.count, 5)
  assert.equal(needs.cards.length, 1)
  assert.ok(needs.html.indexOf('data-pid="1"') < needs.html.indexOf('Refunds'), 'the session is above the stories')
  assert.ok(!page.html.includes('Export'))
  assert.match(needs.stories[1].html, /class="card story blocked"/)
  for (const key of ['turn', 'work', 'quiet']) assert.equal(page.column(key).stories.length, 0, key)
})

// --- Merging ----------------------------------------------------------------------------------------------

test('two worktrees with one identical story and one whose reason differs give three cards', async () => {
  const page = await showing([
    section([story(PAY, 1, 'Same'), story(PAY, 2, 'Differs', { reason: 'Here' })]),
    section([story(PAY, 1, 'Same'), story(PAY, 2, 'Differs', { reason: 'There' })], { checkout: '/trees/api-2', branch: 'topic' }),
  ])
  assert.deepEqual(page.column('needs').stories.map(s => [s.title, s.notes[0]]), [['Same', 'Reason Same'], ['Differs', 'Here'], ['Differs', 'There']])
})

/** The same title three times over: in two repositories, in two epics and under two numbers. */
const ALIKE = () => snapOf(
  group([row(1)], [section([story(PAY, 1, 'Alike', { reason: 'R' }), story(PAY, 2, 'Alike', { reason: 'R' })])]),
  group([row(2)], [section([story(PAY, 1, 'Alike', { reason: 'R' }), story('08-01-epic-web', 1, 'Alike', { reason: 'R' })])], '/work/web'),
)
const KEY = 'JSON.stringify([item.ref, item.kind, item.title, item.notes])'
const mergingOn = (key: string) => (html: string) => {
  assert.equal(html.split(KEY).length, 2, 'precondition: the page merges on this key')
  return html.replace(KEY, key)
}
const kinds = (page: Awaited<ReturnType<typeof openPage>>) => page.column('needs').stories.map(s => `${s.kind} · ${s.repo}`)

test('stories of one title in two repositories, in two epics and under two numbers all stay', async () => {
  assert.deepEqual(kinds(await openPage({ snap: ALIKE() })), ['Needs you · 07-02 S1 · api', 'Needs you · 07-02 S2 · api', 'Needs you · 07-02 S1 · web', 'Needs you · 08-01 S1 · web'])
})

test('control: merging on the title, or on the reference, alone loses one', async () => {
  assert.equal(kinds(await openPage({ snap: ALIKE(), source: mergingOn('item.title') })).length, 2)
  const differing = [section([story(PAY, 2, 'A', { reason: 'Here' })]), section([story(PAY, 2, 'A', { reason: 'There' })], { checkout: '/trees/api-2' })]
  assert.equal(kinds(await showing(differing)).length, 2)
  assert.equal(kinds(await showing(differing, undefined, { source: mergingOn('item.ref') })).length, 1)
})

test('every story and decision is on one card, hidden ones counted, and a section given twice for one checkout changes nothing', async () => {
  const one = section(
    [1, 2, 3, 4].map(n => story(PAY, n, `Title ${n}`)).concat(story('07-02-epic-other', 1, 'Title 5'), story('no-number-epic', 1, 'Title 6')),
    { decisions: ['[07-02 S1, a] Note 1', '[09-09 S1, b] Note 2', '[09-09 S1, c] Note 3', 'Note 4'] },
  )
  for (const cpm of [[one], [one, structuredClone(one)]]) {
    const page = await showing(cpm)
    assert.equal(page.column('needs').count, 8, 'the hidden ones are counted')
    await page.click('more', '/work/api')
    const stories = page.column('needs').stories
    assert.equal(stories.length, 8)
    for (const text of [...[1, 2, 3, 4, 5, 6].map(n => `Title ${n}`), ...[1, 2, 3, 4].map(n => `Note ${n}`)]) {
      // A reason repeats its story's title, so only whole titles and notes are counted.
      assert.equal(stories.flatMap(s => [s.title, ...s.notes]).filter(t => t === text || t.endsWith(` · ${text}`)).length, 1, text)
    }
  }
})

// --- Branches ------------------------------------------------------------------------------------------------

test('a card names the branches that hold it when a checkout with a session does not, and none when all do', async () => {
  const both = story(PAY, 1, 'Both')
  const cpm = [section([both, story(PAY, 2, 'Main only')]), section([both, story(PAY, 3, 'Tree only')], { checkout: '/trees/api-2', branch: undefined })]
  const branches = (page: Awaited<ReturnType<typeof openPage>>) => page.column('needs').stories.map(s => [s.title, s.branches])
  assert.deepEqual(branches(await showing(cpm)), [['Both', []], ['Main only', ['main']], ['Tree only', ['api-2']]])
  // A session in a checkout with no cpm-next docs, which has no section.
  assert.deepEqual(branches(await showing(cpm, ['/work/api', '/trees/api-2', '/trees/api-3'])), [['Both', ['main', 'api-2']], ['Main only', ['main']], ['Tree only', ['api-2']]])
  assert.deepEqual(branches(await showing([cpm[0]])), [['Both', []], ['Main only', []]])
})

// --- Order and the button ----------------------------------------------------------------------------------------

test('a repository\'s cards beyond three are behind Show more, which reveals them and becomes Show fewer', async () => {
  const cpm = (n: number) => [section(Array.from({ length: n }, (_, i) => story(PAY, i + 1, `Title ${i + 1}`)))]
  assert.deepEqual((await showing(cpm(3))).column('needs').more, [])

  const page = await openPage({ snap: snapOf(group([row(1)], cpm(5)), group([row(2)], cpm(4), '/work/web')) })
  const state = () => { const c = page.column('needs'); return [c.stories.length, c.more.map(m => m.text)] }
  assert.deepEqual(state(), [6, ['Show 2 more', 'Show 1 more']])
  await page.click('more', '/work/api')
  assert.deepEqual(state(), [8, ['Show fewer', 'Show 1 more']])
  assert.equal(page.column('needs').count, 9)
  await page.click('more', '/work/api')
  assert.deepEqual(state(), [6, ['Show 2 more', 'Show 1 more']])
})

test('cards sort by repository, then reference as numbers, then those with no two-part reference in file order', async () => {
  const cpm = [section(
    [story('zeta-epic', 1, 'z'), story('100-01-epic-c', 1, 'c'), story('07-10-epic-b', 1, 'b'), story('07-02-epic-a', 10, 'a10'), story('07-02-epic-a', 3, 'a3', { kind: 'blocked' }), story('alpha-epic', 1, 'y', { kind: 'blocked' }), story('beta-epic', 1, 'x')],
    { decisions: ['A free one'] },
  )]
  const page = await openPage({ snap: snapOf(group([row(1)], cpm, '/work/web'), group([row(2)], [section([story('200-01-epic-d', 1, 'd')])])) })
  await page.click('more', '/work/web')
  assert.deepEqual(page.column('needs').stories.map(s => s.title), ['d', 'a3', 'a10', 'b', 'c', 'z', 'y', 'x', ''])
})

// --- The terminal button ----------------------------------------------------------------------------------------

/** A page that records what it asks the server to raise, answering with `answer.status`. */
async function raising(snap: unknown, answer = { status: 200 }) {
  const asked: string[] = []
  const page = await openPage({ snap, fetch: async url => { asked.push(url); return { ok: answer.status === 200, status: answer.status } } })
  const stories = () => page.column('needs').stories
  return { page, asked, stories, raise: (title: string) => page.click('raise', stories().find(s => s.title === title)!.raise) }
}

test('every story card has the terminal button beside its repository, which raises the session active last of those in a checkout that holds the story', async () => {
  const cpm = [
    section([story(PAY, 1, 'Both'), story(PAY, 2, 'Main only', { kind: 'blocked' })], { decisions: ['Pick a colour'] }),
    section([story(PAY, 1, 'Both'), story(PAY, 3, 'Tree only')], { checkout: '/trees/api-2', branch: 'topic' }),
  ]
  const rows = [
    row(1, { lastActive: NOW - 5 * MIN }),
    row(2, { lastActive: NOW - 3 * MIN, title: 'The "main" one' }),
    row(3, { lastActive: NOW - 4 * MIN }),
    row(4, { lastActive: NOW - 2 * MIN, checkout: '/trees/api-2' }),
    row(5, { lastActive: NOW - MIN, checkout: '/trees/none' }),
  ]
  const { page, asked, stories, raise } = await raising(snapOf(group(rows, cpm)))
  await page.click('more', '/work/api')
  assert.equal(stories().length, 4)
  for (const s of stories()) assert.match(s.html, /<div class="card-top">\s*<div class="place"><span class="repo">api<\/span><\/div>\s*<button class="icon"/)
  assert.equal(new Set(stories().map(s => s.raise)).size, 4)
  for (const title of ['Both', 'Main only', 'Tree only', '']) await raise(title)
  assert.deepEqual(asked, ['/focus/4', '/focus/2', '/focus/4', '/focus/2'])
  assert.equal(stories().find(s => s.title === 'Main only')!.tip, 'Raise the terminal tab of “The "main" one”')
})

test('a failed raise shows its message on the story card clicked alone, until one works or the session ends', async () => {
  const snap = (...pids: number[]) => snapOf(group(pids.map(pid => row(pid, { lastActive: NOW - pid * MIN })), [section([story(PAY, 1, 'One'), story(PAY, 2, 'Two')])]))
  const answer = { status: 409 }
  const { page, stories, raise } = await raising(snap(1, 2), answer)
  const errors = () => [...stories().map(s => s.error), page.card(2).part('error')]
  const message = 'Could not raise this session: claude-monitor is not running'
  await raise('Two')
  assert.deepEqual(errors(), [undefined, message, undefined])
  assert.equal(page.card(1).part('error'), undefined)
  answer.status = 200
  await raise('Two')
  assert.deepEqual(errors(), [undefined, undefined, undefined])
  answer.status = 409
  await raise('One')
  page.send(snap(1, 2))
  assert.deepEqual(errors(), [message, undefined, undefined], 'kept while the session is live')
  page.send(snap(2))
  assert.deepEqual(errors(), [undefined, undefined, undefined])
})

test('keyboard focus on a story card\'s button stays on that button over a redraw', async () => {
  const snap = snapOf(group([row(1)], [section([story(PAY, 1, 'One'), story(PAY, 2, 'Two')])]))
  const { page, stories } = await raising(snap)
  const key = stories()[1].raise
  const tag = page.focusKeptOn('raise', key, () => page.send(snap))
  assert.ok(tag, 'a control has keyboard focus after the redraw')
  assert.deepEqual(stories().map(s => s.html.includes(tag)), [false, true])
  assert.ok(!page.card(1).html.includes(tag))
})

// --- Escaping --------------------------------------------------------------------------------------------------------

const ATTACK = '"><img src=x onerror=alert(1)>'
const attacked = () => [section(
  [story(`epic${ATTACK}`, 1, `title${ATTACK}`, { reason: `reason${ATTACK}` })],
  { branch: `branch${ATTACK}`, decisions: [`decision${ATTACK}`, `[07-02 S9, label${ATTACK}] note`] },
)]

test('titles, reasons, decisions, references and branches on story cards reach the page escaped', async () => {
  const page = await openPage({ snap: snapOf(group([row(1), row(2, { checkout: '/trees/none' })], attacked(), `/work/repo${ATTACK}`)) })
  assert.ok(!page.html.includes('<img'), 'an element was let in')
  for (const name of ['epic', 'title', 'reason', 'branch', 'decision', 'label', 'repo']) assert.ok(page.column('needs').html.includes(`${name}&quot;&gt;&lt;img`), `${name} is on the page, escaped`)
})

test('control: the reason written unescaped lets the element in', async () => {
  const page = await showing(attacked(), undefined, {
    source: (html: string) => {
      assert.equal(html.split('${esc(note.text)}').length, 2, 'precondition: a note is written once')
      return html.replace('${esc(note.text)}', '${note.text}')
    },
  })
  assert.ok(page.html.includes('<img'))
})
