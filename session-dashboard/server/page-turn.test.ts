// Tests for epic 67-01's fields on the page and epic 67-02, story 1: sessions as cards in the column
// of their state. The page's whole script runs with a fixed clock (fixtures/page.ts).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { HOUR, MIN, NOW, PAGE, group, openPage, row, snapOf } from './fixtures/page.ts'

const SEC = 1000
const ago = (ms: number) => NOW - ms

/** The page showing `rows` of one repository. */
const showing = (...rows: unknown[]) => openPage({ snap: snapOf(group(rows)) })

// --- Columns --------------------------------------------------------------------------------------

/** A row for each branch of the column rule: [column, the row's own fields]. */
const RULES: Record<string, [string, Record<string, unknown>]> = {
  'waiting': ['needs', { state: 'waiting', waitingFor: 'question', since: ago(2 * HOUR), lastActive: ago(2 * HOUR) }],
  'waiting with subagents': ['needs', { state: 'waiting', subagents: 2, lastActive: ago(MIN) }],
  'idle with subagents, long since': ['work', { subagents: 1, since: ago(HOUR), lastActive: ago(HOUR) }],
  'idle with subagents and no turn': ['work', { subagents: 1 }],
  'idle with no turn': ['quiet', { since: ago(MIN) }],
  'no state': ['quiet', { state: '', since: ago(MIN), lastActive: ago(MIN) }],
  'idle past 30 minutes': ['quiet', { since: ago(31 * MIN), lastActive: ago(MIN) }],
  'idle past 30 minutes by lastActive': ['quiet', { lastActive: ago(31 * MIN) }],
  'idle since a moment, last active long ago': ['turn', { since: ago(MIN), lastActive: ago(HOUR) }],
  'idle with no since': ['turn', { lastActive: ago(5 * MIN) }],
  'idle, subagents not counted': ['turn', { subagents: null, lastActive: ago(5 * MIN) }],
  'busy, last active 45 minutes ago': ['work', { state: 'busy', since: ago(HOUR), lastActive: ago(45 * MIN) }],
  'compacting': ['work', { state: 'compacting', lastActive: ago(HOUR) }],
}

test('the four columns stand in order, and every row is in the one its rule names, once', async () => {
  const cases = Object.entries(RULES)
  const page = await showing(...cases.map(([, [, fields]], i) => row(i + 1, fields)))
  assert.deepEqual(page.columns().map(c => c.name), ['Needs you', 'Your turn', 'Working', 'Quiet'])
  for (const [i, [kind, [column]]] of cases.entries()) assert.equal(page.card(i + 1).column, column, kind)
  assert.deepEqual(Object.values(page.pids()).flat().sort((a, b) => a - b), cases.map((_, i) => i + 1))
  for (const column of page.columns()) assert.equal(column.count, column.cards.length, column.name)
})

test('a row turns quiet one second past its 30 minutes, by the tick alone', async () => {
  const page = await showing(row(1, { since: ago(30 * MIN), lastActive: ago(5 * MIN) }))
  assert.equal(page.card(1).column, 'turn')
  page.tickAt(NOW + SEC)
  assert.equal(page.card(1).column, 'quiet')
  assert.equal(page.card(1).time, 'quiet 30 min')
})

test('between moves the tick refreshes the whole phrase and draws nothing else', async () => {
  const page = await showing(row(1, { since: ago(2 * MIN), lastActive: ago(2 * MIN) }), row(2, { state: 'busy', since: ago(59 * MIN) }), row(3))
  const draws = page.draws
  assert.deepEqual([page.card(1).time, page.card(2).time, page.card(3).time], ['finished 2 min ago', 'working 59 min', ''])
  page.tickAt(NOW + MIN)
  assert.deepEqual([page.card(1).time, page.card(2).time, page.card(3).time], ['finished 3 min ago', 'working 1 h', ''])
  assert.equal(page.draws, draws, 'the board was not drawn again')
})

// --- Times --------------------------------------------------------------------------------------------

/** Each phrase by the row's own fields and the time it was given: [fields, under a minute, 5 minutes, 65 minutes]. */
const PHRASES: Record<string, [Record<string, unknown>, string, string, string]> = {
  'needs you': [{ state: 'waiting' }, 'waiting under 1 min', 'waiting 5 min', 'waiting 1 h 5 min'],
  'your turn, then quiet': [{ lastActive: 1 }, 'just finished', 'finished 5 min ago', 'quiet 1 h 5 min'],
  'working': [{ state: 'busy' }, 'working under 1 min', 'working 5 min', 'working 1 h 5 min'],
  'subagents running': [{ subagents: 1 }, 'subagents running · turn just ended', 'subagents running · turn ended 5 min ago', 'subagents running · turn ended 1 h 5 min ago'],
  'no turn yet': [{}, 'quiet under 1 min', 'quiet 5 min', 'quiet 1 h 5 min'],
}

for (const [kind, [fields, ...expected]] of Object.entries(PHRASES)) {
  test(`${kind}: the time in the state reads in the column's words`, async () => {
    const times = [59 * SEC, 5 * MIN, 65 * MIN]
    const page = await showing(...times.map((ms, i) => row(i + 1, { ...fields, since: ago(ms) })))
    assert.deepEqual(times.map((_, i) => page.card(i + 1).time), expected)
  })
}

test('a row with no since reads when it was last active, with no state word, and one with neither shows no time', async () => {
  for (const fields of [{ state: 'waiting' }, {}, { state: 'busy' }, { subagents: 2 }, { state: '' }]) {
    const page = await showing(row(1, { ...fields, lastActive: ago(3 * MIN) }), row(2, { ...fields, lastActive: ago(59 * SEC) }), row(3, { ...fields, lastActive: ago(65 * MIN) }), row(4, fields))
    assert.deepEqual([1, 2, 3, 4].map(pid => page.card(pid).time), ['active 3 min ago', 'active just now', 'active 1 h 5 min ago', ''], JSON.stringify(fields))
    assert.equal(page.card(4).part('time'), undefined)
  }
})

test('days are counted from 24 hours', async () => {
  const page = await showing(row(1, { state: 'waiting', since: ago(24 * HOUR - 1) }), row(2, { state: 'waiting', since: ago(49 * HOUR) }))
  assert.deepEqual([page.card(1).time, page.card(2).time], ['waiting 23 h 59 min', 'waiting 2 d'])
})

// --- What a card says ------------------------------------------------------------------------------------

const REPLY = { start: 'The start.', end: 'Which one?' }
const SAYS: Record<string, [Record<string, unknown>, string]> = {
  'working: the tool call': [{ state: 'busy', reply: REPLY, activity: { tool: 'Run tests' } }, 'Run tests'],
  'working with subagents: the tool call': [{ subagents: 1, reply: REPLY, lastActive: NOW, activity: { tool: 'Run tests' } }, 'Run tests'],
  'a question: the reply\'s end': [{ state: 'waiting', waitingFor: 'question', reply: REPLY, activity: { tool: 'Run tests' } }, 'Which one?'],
  'a permission prompt: what it waits for and the tool call': [{ state: 'waiting', waitingFor: 'permission prompt', reply: REPLY, activity: { tool: 'Run tests' } }, 'permission prompt · Run tests'],
  'a permission prompt with no tool call': [{ state: 'waiting', waitingFor: 'permission prompt', reply: REPLY }, 'permission prompt'],
  'waiting for nothing named': [{ state: 'waiting', reply: REPLY, activity: { tool: 'Run tests' } }, 'Run tests'],
  'your turn: the reply\'s start': [{ lastActive: NOW, reply: REPLY, activity: { tool: 'Run tests' } }, 'The start.'],
  'quiet: the reply\'s start': [{ lastActive: ago(HOUR), reply: REPLY, activity: { tool: 'Run tests' } }, 'The start.'],
}

for (const [kind, [fields, expected]] of Object.entries(SAYS)) {
  test(`what a card says, ${kind}`, async () => {
    assert.equal((await showing(row(1, fields))).card(1).say, expected)
  })
}

test('a card whose text is missing shows none', async () => {
  const activity = { command: '/run' }
  for (const fields of [{ state: 'busy', reply: REPLY }, { state: 'waiting', waitingFor: 'question', activity: { tool: 'Run tests' } }, { state: 'waiting' }, { lastActive: NOW, activity: { tool: 'Run tests' } }, { lastActive: ago(HOUR), activity: { tool: 'Run tests' } }]) {
    assert.equal((await showing(row(1, { activity, ...fields }))).card(1).part('say'), undefined, JSON.stringify(fields))
  }
})

// --- Order ----------------------------------------------------------------------------------------------------

const busy = (pid: number, over = {}) => row(pid, { state: 'busy', ...over })

test('cards sort by since, oldest first, then rows with none, by pid, which settles equal times', async () => {
  const page = await showing(busy(5, { lastActive: ago(9 * MIN) }), busy(4, { since: ago(MIN) }), busy(2, { lastActive: ago(MIN) }), busy(3, { since: ago(5 * MIN) }), busy(1, { since: ago(MIN) }))
  assert.deepEqual(page.pids().work, [3, 1, 4, 2, 5])
})

test('quiet sessions that have had no turn follow the rest, and rows without since come last', async () => {
  const turn = { lastActive: ago(HOUR) }
  const page = await showing(row(1, { since: ago(9 * HOUR) }), row(2, turn), row(3), row(4, { ...turn, since: ago(HOUR) }), row(5, { ...turn, since: ago(2 * HOUR) }), row(6, { since: ago(10 * HOUR) }))
  assert.deepEqual(page.pids().quiet, [5, 4, 6, 1, 2, 3])
})

test('a change to every lastActive, title and activity leaves the order', async () => {
  const rows = [
    busy(1, { since: ago(MIN), lastActive: ago(4 * MIN) }), busy(2, { since: ago(5 * MIN), lastActive: ago(3 * MIN) }), busy(3, { lastActive: ago(2 * MIN) }), busy(4, { lastActive: ago(MIN) }),
    row(5, { since: ago(5 * MIN), lastActive: ago(MIN) }), row(6, { since: ago(4 * MIN), lastActive: ago(2 * MIN) }), row(7, { since: ago(HOUR), lastActive: ago(MIN) }), row(8, { since: ago(2 * HOUR), lastActive: ago(2 * MIN) }),
    row(9, { state: 'waiting', since: ago(MIN), lastActive: ago(2 * MIN) }), row(10, { state: 'waiting', since: ago(2 * MIN), lastActive: ago(MIN) }),
  ]
  const page = await showing(...rows)
  const before = page.pids()
  assert.deepEqual(before, { needs: [10, 9], turn: [5, 6], work: [2, 1, 3, 4], quiet: [8, 7] })
  page.send(snapOf(group(rows.map((r: any, i) => ({ ...r, lastActive: NOW - (i % 2 ? 9 : 0) * MIN - i * SEC, title: `Renamed ${99 - i}`, activity: { tool: `Tool ${99 - i}` } })))))
  assert.equal(page.card(1).title, 'Renamed 99', 'precondition: the new snapshot is drawn')
  assert.deepEqual(page.pids(), before)
})

test('a row whose state changes goes below the rows of its new column that have since', async () => {
  const others = [busy(8, { since: ago(5 * MIN) }), busy(9, { since: ago(MIN) }), busy(2, { lastActive: ago(HOUR) })]
  const page = await showing(...others, row(1, { since: ago(3 * MIN), lastActive: ago(3 * MIN) }))
  assert.deepEqual(page.pids().work, [8, 9, 2])
  page.send(snapOf(group([...others, busy(1, { since: NOW, lastActive: NOW })])))
  assert.deepEqual(page.pids().work, [8, 9, 1, 2])
})

// --- The card's parts --------------------------------------------------------------------------------------------

test('a card shows its title and repository, and its branch and subagents only when it has them', async () => {
  const page = await showing(row(1, { state: 'busy', branch: 'main', subagents: 1 }), row(2, { state: 'busy', subagents: 3 }), row(3, { state: 'busy', title: '', cwd: '/work/api/packages/ui', subagents: null }))
  const parts = (pid: number) => { const c = page.card(pid); return [c.title, c.repo, c.part('branch'), c.part('subagents')] }
  assert.deepEqual(parts(1), ['Session 1', 'api', 'main', '1 subagent'])
  assert.deepEqual(parts(2), ['Session 2', 'api', undefined, '3 subagents'])
  assert.deepEqual(parts(3), ['ui', 'api', undefined, undefined])
})

test('repositories of the same folder name show the parents that tell them apart', async () => {
  const names = async (...repos: string[]) => {
    const page = await openPage({ snap: snapOf(...repos.map((repo, i) => group([row(i + 1, { cwd: repo, checkout: repo })], [], repo))) })
    return repos.map((_, i) => page.card(i + 1).repo)
  }
  assert.deepEqual(await names('/u/work/api', '/u/home/api', '/u/web'), ['work/api', 'home/api', 'web'])
  assert.deepEqual(await names('/a/x/api', '/b/x/api', '/c/y/api'), ['a/x/api', 'b/x/api', 'y/api'])
  assert.deepEqual(await names('/api', '/work/api'), ['api', 'work/api'])
})

test('every card\'s terminal button raises its own pid, and a failed raise shows its message on that card alone, until one works', async () => {
  const asked: string[] = []
  let status = 409
  const page = await openPage({
    snap: snapOf(group([row(1), row(2, { state: 'busy' }), row(3, { state: 'waiting' })])),
    fetch: async url => { asked.push(url); return { ok: status === 200, status } },
  })
  for (const pid of [1, 2, 3]) assert.ok(page.card(pid).html.includes(`data-focus="${pid}"`), `pid ${pid}`)
  await page.click('focus', 2)
  assert.deepEqual(asked, ['/focus/2'])
  assert.equal(page.card(2).part('error'), 'Could not raise this session: claude-monitor is not running')
  for (const pid of [1, 3]) assert.equal(page.card(pid).part('error'), undefined)
  status = 200
  await page.click('focus', 2)
  assert.equal(page.card(2).part('error'), undefined)
})

// --- Details ----------------------------------------------------------------------------------------------------------

const SECTION = {
  checkout: '/work/api', branch: 'main', decisions: ['[07-02 S3, review] approve the copy'],
  stories: [{ epic: '07-02-epic-pay', story: 3, title: 'Refunds', kind: 'in-progress' }, { epic: '07-02-epic-pay', story: 4, title: 'Import', kind: 'waiting' }],
}
const FULL = { state: 'busy', activity: { command: '/cpm-next:do 07', tool: 'Run tests' }, epic: '07-02-epic-pay' }

test('open details show the command, the epic, a folder that is not the repository\'s, and the checkout\'s stories being built', async () => {
  const rows = [row(1, FULL), row(2, { ...FULL, cwd: '/work/api/packages/ui' }), row(3, { state: 'busy', cwd: '/trees/api-2', checkout: '/trees/api-2' }), row(4, { state: 'busy', checkout: '/work/api/none' })]
  const page = await openPage({ snap: snapOf(group(rows, [SECTION])) })
  assert.ok(!page.html.includes('<dl'), 'closed cards show no details')
  await page.click('toggle', 1)
  assert.deepEqual(page.card(1).fields, [['Command', '/cpm-next:do 07'], ['Epic', '07-02-epic-pay'], ['Building', '07-02 S3 Refunds']])
  assert.deepEqual(page.card(2).fields, [], 'another card stays closed')
  await page.click('toggle', 1)
  assert.deepEqual(page.card(1).fields, [])

  await page.setAllDetails(true)
  assert.deepEqual(page.card(2).fields, [['Command', '/cpm-next:do 07'], ['Epic', '07-02-epic-pay'], ['Folder', '/work/api/packages/ui'], ['Building', '07-02 S3 Refunds']])
  assert.deepEqual(page.card(3).fields, [['Folder', '/trees/api-2']])
  assert.ok(!page.card(4).html.includes('<dl'), 'a card with nothing to add draws no list')
  assert.equal([...page.html.matchAll(/data-toggle="\d" aria-expanded="true"/g)].length, 4, 'All details opens every card')
})

test('closing one card while All details is on leaves the others open', async () => {
  const page = await showing(...[1, 2].map(pid => row(pid, FULL)))
  await page.setAllDetails(true)
  await page.click('toggle', 1)
  assert.deepEqual([page.card(1).fields.length, page.card(2).fields.length], [0, 2])
})

// --- Escaping ----------------------------------------------------------------------------------------------------------

const ATTACK = '"><img src=x onerror=alert(1)>'
const attack = (name: string) => `${name}${ATTACK}`

/** A page with the attack in every string field of a row, its section and its decision, each marked with the field's name. */
async function attacked(source?: (html: string) => string) {
  const fields = (state: string, over = {}) => ({
    title: attack('title'), state, waitingFor: attack('waitingFor'), branch: attack('branch'), cwd: attack('/work/cwd'), checkout: attack('/work/checkout'),
    epic: attack('epic'), activity: { tool: attack('tool'), command: attack('command') }, reply: { start: attack('start'), end: attack('end') }, since: NOW, lastActive: NOW, ...over,
  })
  const cpm = [{
    checkout: attack('/work/checkout'), branch: attack('sectionBranch'), decisions: [attack('decision'), `[07-02 S9, ${attack('label')}] ${attack('note')}`],
    stories: [{ epic: attack('storyEpic'), story: 1, title: attack('storyTitle'), kind: 'in-progress' }, { epic: attack('blockedEpic'), story: 2, title: attack('blockedTitle'), kind: 'blocked', reason: attack('reason') }],
  }]
  const rows = [row(1, fields(attack('state'))), row(2, fields('waiting')), row(3, fields('waiting', { waitingFor: 'question' })), row(4, fields('idle')), row(5, fields('idle', { title: '' }))]
  const page = await openPage({ snap: snapOf(group(rows, cpm, attack('/work/repo'))), source })
  await page.setAllDetails(true)

  return page.html
}

test('every string of a row, a section and a decision reaches the page escaped, in text and in attributes', async () => {
  const html = await attacked()
  assert.ok(!html.includes('<img'), 'an element was let in')
  const escaped = '&quot;&gt;&lt;img src=x onerror=alert(1)&gt;'
  for (const name of ['title', 'state', 'waitingFor', 'branch', 'cwd', 'epic', 'tool', 'command', 'start', 'end', 'repo', 'storyEpic', 'storyTitle']) assert.ok(html.includes(`${name}${escaped}`), `${name} is on the page, escaped`)
})

test('control: the title written unescaped lets the element in', async () => {
  const html = await attacked(h => {
    assert.equal(h.split('details">${esc(title)}<').length, 2, 'precondition: the title is written once')
    return h.replace('details">${esc(title)}<', 'details">${title}<')
  })
  assert.ok(html.includes('<img'))
})

// --- The rest of the page --------------------------------------------------------------------------------------------------

test('the header before the first snapshot ("Connecting…") holds no summary and no board', async () => {
  const page = await openPage()
  assert.ok(page.html.includes('Connecting…'), page.html)
  assert.ok(!page.html.includes('class="summary"') && !page.html.includes('class="board'), page.html)
})

test('a drawn board stands under its header, which counts the sessions, those waiting and those whose turn is over', async () => {
  const page = await showing(row(1, { state: 'waiting' }), row(2, { lastActive: ago(20 * MIN), since: ago(20 * MIN) }), busy(3))
  assert.match(page.html, /^<header><h1>Sessions<\/h1>.*<\/header><div class="board/s)
  assert.equal(page.summary, '3 live · 1 needs you · 1 your turn')
  page.send(snapOf(group([busy(1)])))
  assert.equal(page.summary, '1 live')
})

test('claude-monitor not running, and no sessions, show their messages in place of the board', async () => {
  for (const [snap, message] of [[{ monitor: 'not-running', groups: [] }, 'claude-monitor is not running'], [{ monitor: 'unreadable', groups: [] }, 'claude-monitor is not running'], [snapOf(), 'No live sessions']] as const) {
    const page = await openPage({ snap })
    assert.ok(page.html.includes(`<h2>${message}</h2>`), message)
    assert.ok(!page.html.includes('class="board'), message)
  }
})

/** Each theme block's custom properties, by block. */
async function themeBlocks(): Promise<Record<string, Record<string, string>>> {
  const html = await readFile(PAGE, 'utf8')
  const props = (body: string) => Object.fromEntries([...body.matchAll(/--([a-z-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]))
  const light = /\n  :root \{([^}]*)\}/.exec(html)
  const media = /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/.exec(html)
  const dark = /\n  :root\[data-theme="dark"\] \{([^}]*)\}/.exec(html)
  assert.ok(light && media && dark, 'the page has its three theme blocks')

  return { light: props(light[1]), media: props(media[1]), dark: props(dark[1]) }
}

test('--turn is defined in each theme block, differs there from idle, busy, waiting, blocked, muted and accent, and is the tone of the Your turn column', async () => {
  const blocks = await themeBlocks()
  for (const [name, p] of Object.entries(blocks)) {
    assert.ok(p.turn, `${name} defines --turn`)
    for (const other of ['idle', 'busy', 'waiting', 'blocked', 'muted', 'accent']) {
      assert.ok(p[other], `${name} defines --${other}`)
      assert.notEqual(p.turn.toLowerCase(), p[other].toLowerCase(), `${name}: --turn differs from --${other}`)
    }
  }
  assert.deepEqual(blocks.media, blocks.dark, 'both dark blocks are the same')
  assert.match(await readFile(PAGE, 'utf8'), /\.turn \{[^}]*--tone: var\(--turn\)/)
})
