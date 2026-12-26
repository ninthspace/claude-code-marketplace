// Tests for epic 67-02, story 3: what the page keeps, a stale board, and what the header counts.
// The page's whole script runs with a fixed clock (fixtures/page.ts).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { HOUR, MIN, NOW, PAGE, group, openPage, row, snapOf } from './fixtures/page.ts'

const ago = (ms: number) => NOW - ms
const quietRow = (pid: number) => row(pid, { since: ago(HOUR), lastActive: ago(HOUR), activity: { command: '/run' } })
const stories = (n: number) => [{ checkout: '/work/api', branch: 'main', decisions: [], stories: Array.from({ length: n }, (_, i) => ({ epic: '07-02-epic-pay', story: i + 1, title: `Title ${i + 1}`, kind: 'waiting' })) }]
type Page = Awaited<ReturnType<typeof openPage>>
const STORE = 'session-dashboard:board'
const isQuietOpen = (page: Page) => page.html.includes('data-fold="quiet" aria-expanded="true"')

// --- Wide and narrow -----------------------------------------------------------------------------------------

test('Quiet is open when wide and folded when narrow until its heading is clicked, which changes that width alone', async () => {
  const page = await openPage({ snap: snapOf(group([quietRow(1), quietRow(2)])) })
  assert.deepEqual([isQuietOpen(page), page.column('quiet').cards.length], [true, 2])
  page.resize(false)
  assert.deepEqual([isQuietOpen(page), page.column('quiet').cards.length, page.column('quiet').count], [false, 0, 2])
  await page.click('fold', 'quiet')
  assert.equal(isQuietOpen(page), true)
  page.resize(true)
  assert.equal(isQuietOpen(page), true)
  await page.click('fold', 'quiet')
  assert.equal(isQuietOpen(page), false)
  page.resize(false)
  assert.equal(isQuietOpen(page), true, 'the narrow choice stands')
})

test('drawing the page without a click stores no choice', async () => {
  const page = await openPage({ snap: snapOf(group([quietRow(1)])) })
  await page.click('toggle', 1)
  page.resize(false)
  assert.deepEqual(JSON.parse(page.storage.get(STORE)!).quiet, {})
  await page.click('fold', 'quiet')
  assert.deepEqual(JSON.parse(page.storage.get(STORE)!).quiet, { narrow: true })
})

const OLD = () => new Map([['session-dashboard:view', JSON.stringify({ open: [1], quiet: [], all: true })]])

test('what the old page stored changes nothing', async () => {
  const page = await openPage({ snap: snapOf(group([quietRow(1)])), storage: OLD() })
  assert.equal(isQuietOpen(page), true)
  assert.deepEqual(page.card(1).fields, [])
  assert.equal(page.storage.get('session-dashboard:view'), OLD().get('session-dashboard:view'))
})

test('control: a page reading the old key opens every card', async () => {
  const page = await openPage({ snap: snapOf(group([quietRow(1)])), storage: OLD(), source: html => html.replace(`'${STORE}'`, `'session-dashboard:view'`) })
  assert.deepEqual(page.card(1).fields, [['Command', '/run']])
})

test('a wide board narrows an empty column and a folded Quiet, never Needs you; a narrow one leaves empty columns out', async () => {
  const slim = (page: Page) => page.columns().filter(c => /class="col \w+ slim"/.test(c.html)).map(c => c.key)
  const page = await openPage({ snap: snapOf(group([quietRow(1)])) })
  assert.deepEqual(slim(page), ['turn', 'work'])
  await page.click('fold', 'quiet')
  assert.deepEqual(slim(page), ['turn', 'work', 'quiet'])
  page.resize(false)
  assert.deepEqual(page.columns().map(c => c.key), ['needs', 'quiet'])
  assert.deepEqual(slim(page), [])
})

test('every card opens with its repository, a session\'s before its branch and title and a story\'s before its kind', async () => {
  const page = await openPage({ snap: snapOf(group([row(1, { state: 'waiting', branch: 'main' }), row(2)], stories(1)), group([row(3, { state: 'busy' })], [], '/home/api')) })
  assert.match(page.card(1).text, /^work\/api\s*main\s*Session 1/)
  assert.match(page.card(2).text, /^work\/api\s*Session 2/)
  assert.match(page.card(3).text, /^home\/api\s*Session 3/)
  assert.match(page.column('needs').stories[0].text, /^work\/api\s*Needs you · 07-02 S1\s*Title 1/)
})

test('the repository\'s name is the largest and heaviest text of a card, with the terminal button beside it', async () => {
  const waiting = row(1, { state: 'waiting', since: ago(MIN), waitingFor: 'question', branch: 'main', subagents: 2, reply: { start: 'a', end: 'b' }, activity: { command: '/run' } })
  const page = await openPage({ snap: snapOf(group([waiting], stories(1))) })
  await page.click('toggle', 1)
  const html = page.card(1).html + page.column('needs').stories[0].html
  assert.match(page.card(1).html, /<div class="card-top">\s*<div class="place"><span class="repo"(?:(?!<\/div>).)*<\/div>\s*<button class="icon"/s)

  // The sizes and weights the style sheet gives to a card's own classes, and those it inherits.
  const used = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(' ').filter(Boolean)))
  const css = /<style>(.*?)<\/style>/s.exec(await readFile(PAGE, 'utf8'))![1].replace(/\/\*.*?\*\//gs, '')
  const styles = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selectors, body]) => selectors.split(',').map(s => ({ selector: s.trim(), body })))
    .filter(({ selector }) => selector === 'body' || used.has(/\.([\w-]+)(?: \w+)?$/.exec(selector)?.[1] ?? ''))
  const sizes = (body: string) => [...body.matchAll(/font(?:-size)?:[^;]*?([\d.]+)px/g)].map(m => Number(m[1]))
  const weights = (body: string) => [...body.matchAll(/font-weight: (\d+)/g)].map(m => Number(m[1]))
  const own = styles.filter(s => s.selector === '.repo').map(s => s.body).join()
  const others = styles.filter(s => s.selector !== '.repo').map(s => s.body)
  for (const name of ['body', '.title', '.story-title', '.time', '.kind', '.say']) assert.ok(styles.some(s => s.selector === name), `precondition: ${name} is compared`)
  assert.ok(sizes(own)[0] > Math.max(...others.flatMap(sizes)), `${sizes(own)} is larger than ${others.flatMap(sizes)}`)
  assert.ok(weights(own)[0] > Math.max(...others.flatMap(weights)), `${weights(own)} is heavier than ${others.flatMap(weights)}`)
})

// --- What the page keeps ----------------------------------------------------------------------------------------

test('the Quiet choices, the open cards and the repositories showing all their stories are kept over a snapshot and a reload', async () => {
  const snap = snapOf(group([quietRow(1), row(2, { state: 'busy', activity: { command: '/run' } }), row(3, { state: 'busy', activity: { command: '/run' } })], stories(5)))
  const page = await openPage({ snap })
  await page.click('toggle', 2)
  await page.click('more', '/work/api')
  await page.click('fold', 'quiet')
  const state = (p: Page) => ({ quiet: isQuietOpen(p), open: [2, 3].map(pid => p.card(pid).fields.length), stories: p.column('needs').stories.length })
  const kept = { quiet: false, open: [1, 0], stories: 5 }
  assert.deepEqual(state(page), kept)
  page.send(snap)
  assert.deepEqual(state(page), kept)
  assert.deepEqual(state(await openPage({ snap, storage: page.storage })), kept)
})

test('All details is kept over a snapshot and a reload', async () => {
  const snap = snapOf(group([quietRow(1)]))
  const page = await openPage({ snap })
  await page.setAllDetails(true)
  page.send(snap)
  assert.equal(page.card(1).fields.length, 1)
  const again = await openPage({ snap, storage: page.storage })
  assert.equal(again.card(1).fields.length, 1)
  assert.match(again.html, /id="all-details" checked/)
})

// --- A stale board ----------------------------------------------------------------------------------------------------

const LIVE = snapOf(group([row(1, { since: ago(2 * MIN), lastActive: ago(2 * MIN), activity: { command: '/run' } })]))
const HELD = 'if (connected) now = Date.now()'
const lostTime = (ms: number) => new Date(ms).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })
const bannerOf = (page: Page) => /<div class="stale-banner" role="status">(.*?)<\/div>/.exec(page.html)?.[1]
const isDimmed = (page: Page) => page.html.includes('class="board wide stale"')

test('while the stream is down the board says since when, is dimmed, and neither a tick nor a click moves a card or a time', async () => {
  const page = await openPage({ snap: LIVE })
  assert.deepEqual([bannerOf(page), isDimmed(page)], [undefined, false])
  page.setClock(NOW + MIN)
  page.fail()
  const banner = `Not updating since ${lostTime(NOW + MIN)}. Reconnecting…`
  assert.deepEqual([bannerOf(page), isDimmed(page), page.card(1).time], [banner, true, 'finished 3 min ago'])
  assert.ok(page.html.indexOf('stale-banner') < page.html.indexOf('<header>'), 'the banner is across the top')

  page.tickAt(NOW + 32 * MIN)
  page.fail()
  await page.click('toggle', 1)
  assert.equal(page.card(1).fields.length, 1, 'precondition: the click drew the card open')
  assert.deepEqual([bannerOf(page), page.card(1).column, page.card(1).time], [banner, 'turn', 'finished 3 min ago'])

  page.send(LIVE)
  assert.deepEqual([bannerOf(page), isDimmed(page), page.card(1).column, page.card(1).time], [undefined, false, 'quiet', 'quiet 34 min'])
})

test('control: a draw on the running clock moves the card past its 30 minutes', async () => {
  const page = await openPage({
    snap: LIVE,
    source: html => { assert.equal(html.split(HELD).length, 2, 'precondition: the clock is held here'); return html.replace(HELD, 'now = Date.now()') },
  })
  page.fail()
  page.setClock(NOW + 31 * MIN)
  await page.click('toggle', 1)
  assert.equal(page.card(1).column, 'quiet')
})

test('an empty Needs you says that nothing does only while connected with claude-monitor running and sessions live', async () => {
  const says = (page: Page) => page.html.includes('Nothing needs you')
  const page = await openPage()
  assert.equal(says(page), false, 'connecting')
  page.send(LIVE)
  assert.equal(says(page), true, 'connected')
  page.fail()
  assert.equal(says(page), false, 'disconnected')
  assert.deepEqual(page.column('needs').cards, [], 'precondition: its Needs you is still empty')
  for (const [snap, message] of [[{ monitor: 'not-running', groups: [] }, 'claude-monitor is not running'], [{ monitor: 'unreadable', groups: [] }, 'claude-monitor is not running'], [snapOf(), 'No live sessions']] as const) {
    page.send(snap)
    assert.deepEqual([says(page), page.html.includes(`<h2>${message}</h2>`), page.html.includes('class="board')], [false, true, false], message)
  }
  page.send(snapOf(group([row(1, { state: 'waiting' })])))
  assert.equal(says(page), false, 'a session waits')
  page.send(snapOf(group([row(1, { state: 'busy' })], stories(1))))
  assert.equal(says(page), false, 'a story waits')
})

test('control: a check on the empty column alone shows it while disconnected', async () => {
  const page = await openPage({ snap: LIVE, source: html => html.replace("key === 'needs' && count === 0 && connected", "key === 'needs' && count === 0") })
  page.fail()
  assert.ok(page.html.includes('Nothing needs you'))
})

// --- Header and tab ----------------------------------------------------------------------------------------------------------

const SEVEN = () => snapOf(group([
  row(1, { state: 'waiting' }), row(2, { lastActive: NOW }), row(3, { lastActive: NOW }), row(4, { state: 'busy' }), row(5, { state: 'busy' }), row(6), row(7),
], stories(4)))

test('the header counts sessions by column and stories apart, and the tab only the sessions that need the user', async () => {
  const page = await openPage({ snap: SEVEN() })
  assert.equal(page.summary, '7 live · 1 needs you · 2 your turn · 4 stories')
  assert.equal(page.column('needs').count, 5)
  assert.equal(page.column('needs').stories.length, 3, 'precondition: one story is hidden')
  assert.equal(page.tabTitle, '(1) Sessions')

  page.send(snapOf(group([row(1, { state: 'busy' })], stories(1))))
  assert.deepEqual([page.summary, page.tabTitle], ['1 live · 1 story', 'Sessions'])
  page.send(snapOf(group([row(1, { state: 'waiting' }), row(2, { state: 'waiting' })])))
  assert.deepEqual([page.summary, page.tabTitle], ['2 live · 2 need you', '(2) Sessions'])
  page.send({ monitor: 'not-running', groups: [] })
  assert.deepEqual([page.summary, page.tabTitle], ['', 'Sessions'])
})

test('control: a title counting the heading\'s cards gives another number', async () => {
  const page = await openPage({ snap: SEVEN(), source: html => html.replace('const waiting = cols[0].cards.length', 'const waiting = cols[0].cards.length + storyCount(cols[0])') })
  assert.equal(page.tabTitle, '(5) Sessions')
})
