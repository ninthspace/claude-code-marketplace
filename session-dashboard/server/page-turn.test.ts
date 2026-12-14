// Tests for epic 66-03, story 2: an idle session that has had a turn shows it is your turn.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const PAGE = new URL('../page/index.html', import.meta.url)
const NOW = 1_750_000_000_000
const MIN = 60_000

/** The page's rendering code, from `// ----- Rendering` to `// ----- State kept`. */
async function renderingScript(): Promise<string> {
  const html = await readFile(PAGE, 'utf8')
  const start = html.indexOf('// ----- Rendering')
  const end = html.indexOf('// ----- State kept')
  assert.ok(start > 0 && end > start, 'the page holds the rendering section before the state section')

  return html.slice(start, end)
}

type Page = {
  run: (code: string) => any
  app: { innerHTML: string }
}

/**
 * A fresh `node:vm` context holding the rendering code, with `Date.now` fixed at NOW and a stub
 * `document` whose `#app` element keeps what `render()` writes. `snap`, `loaded`, `open`,
 * `allDetails` and `quietShown` are the page's own bindings, set by running code in the context.
 */
async function page(snap: unknown, opts: { loaded?: boolean } = {}): Promise<Page> {
  const app = { innerHTML: '' }
  const context = vm.createContext({ document: { getElementById: () => app } })
  vm.runInContext(await renderingScript(), context)
  const run = (code: string) => vm.runInContext(code, context)
  run(`Date.now = () => ${NOW}`)
  run(`snap = ${JSON.stringify(snap)}; loaded = ${opts.loaded ?? true}; allDetails = false; open.clear(); quietShown.clear()`)

  return { run, app }
}

const row = (pid: number, title: string, fields: Record<string, unknown>) => ({
  pid, title, cwd: `/repo/${title}`, checkout: '/repo', activity: {}, ...fields,
})

/** The eight rows: (a), (b) and (h) are your turn, only (a) within 10 minutes; (b) is folded as quiet. */
const ROWS = {
  a: row(1, 'a-turn', { state: 'idle', subagents: 0, lastActive: NOW - 4 * MIN }),
  b: row(2, 'b-quiet-turn', { state: 'idle', subagents: 0, lastActive: NOW - 45 * MIN }),
  c: row(3, 'c-idle-no-turn-yet', { state: 'idle', subagents: 0 }),
  d: row(4, 'd-idle-subagents', { state: 'idle', subagents: 2, lastActive: NOW - 5 * MIN }),
  e: row(5, 'e-waiting', { state: 'waiting', waitingFor: 'question', subagents: 0, lastActive: NOW - 2 * MIN }),
  f: row(6, 'f-busy', { state: 'busy', subagents: 0, lastActive: NOW - 1 * MIN }),
  g: row(7, 'g-unknown', { state: '', subagents: 0, lastActive: NOW - 3 * MIN }),
  h: row(8, 'h-older-turn', { state: 'idle', subagents: 0, lastActive: NOW - 15 * MIN }),
}
const group = (rows: unknown[]) => ({ repo: '/repo', rows, cpm: [] })
const SNAP = { monitor: 'running', groups: [group(Object.values(ROWS))] }

const TURN_CHIP = '<span class="chip turn" title="Finished its turn; waiting for your next prompt">your turn</span>'
const TURN_DOT = /<span class="dot turn" role="img" aria-label="your turn"><\/span>/

/** One row's HTML, rendered with the page's `rowHtml`. */
const rowOf = (p: Page, r: unknown) => p.run(`rowHtml(${JSON.stringify(r)}, undefined)`) as string

/** The text of the card header's count, with its markup removed. */
const countText = (card: string) => /<span class="count">(.*?)<\/span>\n/.exec(card)![1].replace(/<[^>]+>/g, '')
const quietText = (card: string) => /<button class="quiet[^>]*>(?:<svg.*?<\/svg>)(.*?)<\/button>/s.exec(card)![1]
const summaryText = (header: string) => /<span class="summary">(.*?)<\/span>/.exec(header)?.[1]

test('every finished turn has the your-turn dot; only (a), whose turn ended within 10 minutes, has the chip, with its title and no time, in the waiting slot; (e) keeps its waiting chip', async () => {
  const p = await page(SNAP)
  for (const r of [ROWS.a, ROWS.b, ROWS.h]) assert.match(rowOf(p, r), TURN_DOT, r.title)
  const fresh = rowOf(p, ROWS.a)
  assert.ok(fresh.includes(TURN_CHIP), fresh)
  // The chip sits where the waiting chip would, first after the branch, and holds no time.
  assert.match(fresh, /<div class="chips"><span class="chip turn"[^>]*>your turn<\/span><\/div>/)
  for (const r of [ROWS.b, ROWS.h]) assert.ok(!rowOf(p, r).includes('chip turn'), `${r.title}: no chip after 10 minutes`)
  const waiting = rowOf(p, ROWS.e)
  assert.ok(waiting.includes('<span class="chip wait">waiting · question</span>'), waiting)
  assert.ok(!waiting.includes('your turn'), waiting)
})

test('the chip appears at 10 minutes and is gone at 10 minutes and one second', async () => {
  const p = await page(SNAP)
  const at = (ms: number) => rowOf(p, { ...ROWS.a, lastActive: NOW - ms })
  assert.ok(at(10 * MIN).includes('chip turn'))
  assert.ok(!at(10 * MIN + 1000).includes('chip turn'))
})

test('control: rows (c), (d), (f) and (g) carry no your-turn chip or label', async () => {
  const p = await page(SNAP)
  for (const r of [ROWS.c, ROWS.d, ROWS.f, ROWS.g]) {
    const html = rowOf(p, r)
    assert.ok(!html.includes('your turn'), `${r.title}: ${html}`)
    assert.ok(!html.includes('chip turn') && !html.includes('dot turn'), `${r.title}: ${html}`)
  }
})

test('the card and page headers count only the turn that ended within 10 minutes, and the quiet line counts none', async () => {
  const p = await page(SNAP)
  const card = p.run('cardHtml(snap.groups[0])') as string
  assert.equal(countText(card), '1 waiting · 1 your turn · 8 sessions')
  assert.equal(quietText(card), '1 quiet')
  assert.equal(summaryText(p.run('headerHtml()')), '8 live · 1 waiting · 1 your turn')
})

test('control: a group holding only the busy row shows no your-turn part in the card or page header', async () => {
  const p = await page({ monitor: 'running', groups: [group([ROWS.f])] })
  const card = p.run('cardHtml(snap.groups[0])') as string
  assert.equal(countText(card), '1 session')
  assert.equal(summaryText(p.run('headerHtml()')), '1 live · 0 waiting')
})

test('the header before the first snapshot ("Connecting…") holds no summary and no your-turn part', async () => {
  const p = await page(SNAP, { loaded: false })
  p.run('render()')
  assert.ok(p.app.innerHTML.includes('Connecting…'), p.app.innerHTML)
  assert.ok(!p.app.innerHTML.includes('class="summary"'), p.app.innerHTML)
  assert.ok(!p.app.innerHTML.includes('your turn'), p.app.innerHTML)
})

test('render() builds its header with headerHtml()', async () => {
  const p = await page(SNAP)
  p.run('render()')
  assert.ok(p.app.innerHTML.startsWith(p.run('headerHtml()')), p.app.innerHTML.slice(0, 300))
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

test('--turn is defined in each theme block, differs there from idle, busy, waiting, blocked, muted and accent, and colours the chip and the dot', async () => {
  const blocks = await themeBlocks()
  for (const [name, p] of Object.entries(blocks)) {
    assert.ok(p.turn, `${name} defines --turn`)
    for (const other of ['idle', 'busy', 'waiting', 'blocked', 'muted', 'accent']) {
      assert.ok(p[other], `${name} defines --${other}`)
      assert.notEqual(p.turn.toLowerCase(), p[other].toLowerCase(), `${name}: --turn differs from --${other}`)
    }
  }
  const html = await readFile(PAGE, 'utf8')
  assert.match(html, /\.chip\.turn \{[^}]*color: var\(--turn\)/)
  assert.match(html, /\.dot\.turn \{[^}]*background: var\(--turn\)/)
})

// The Folder row: shown only when the session's folder is not the repository the card header names.

const folderRow = (html: string) => /<dt>Folder<\/dt>/.test(html)

test('a session in the repository the card names shows no Folder row; one in a worktree or subdirectory does', async () => {
  const atRepo = row(11, 'at-repo', { state: 'busy', subagents: 0, cwd: '/repo', lastActive: NOW - MIN })
  const inSub = row(12, 'in-sub', { state: 'busy', subagents: 0, cwd: '/repo/packages/api', lastActive: NOW - MIN })
  const p = await page({ monitor: 'running', groups: [group([atRepo, inSub])] })
  p.run('allDetails = true')
  const card = p.run(`cardHtml(snap.groups[0])`) as string
  const at = card.slice(card.indexOf('data-pid="11"'), card.indexOf('data-pid="12"'))
  const sub = card.slice(card.indexOf('data-pid="12"'))
  assert.equal(folderRow(at), false, 'the session at the repository has no Folder row')
  assert.equal(folderRow(sub), true, 'the session in a subdirectory has a Folder row')
  assert.ok(sub.includes('/repo/packages/api'), 'the Folder row gives the subdirectory')
})

// The cpm section: drawn once per checkout in the card, while any of that checkout's rows is open.

const SECTION = { checkout: '/repo', branch: 'perf-2', stories: [{ epic: '21-06-epic-user-checks', story: 1, title: 'Walkthrough', kind: 'waiting' }], decisions: [] }

test('two open sessions in one checkout draw its cpm section once, in the card, and each keeps its needs-you chip', async () => {
  const one = row(21, 'one', { state: 'idle', subagents: 0, cwd: '/repo', lastActive: NOW - MIN })
  const two = row(22, 'two', { state: 'idle', subagents: 0, cwd: '/repo', lastActive: NOW - MIN })
  const p = await page({ monitor: 'running', groups: [{ repo: '/repo', rows: [one, two], cpm: [SECTION] }] })
  p.run('allDetails = true')
  const card = p.run('cardHtml(snap.groups[0])') as string
  assert.equal(card.split('<div class="cpm">').length - 1, 1, card)
  assert.equal(card.split('1 needs you').length - 1, 2, 'each row keeps its chip')
  assert.ok(card.indexOf('<div class="cpm">') > card.indexOf('data-pid="22"'), 'the section follows the rows')
})

test('control: with no row of the checkout open, the card draws no cpm section', async () => {
  const one = row(21, 'one', { state: 'idle', subagents: 0, cwd: '/repo', lastActive: NOW - MIN })
  const p = await page({ monitor: 'running', groups: [{ repo: '/repo', rows: [one], cpm: [SECTION] }] })
  const card = p.run('cardHtml(snap.groups[0])') as string
  assert.ok(!card.includes('<div class="cpm">'), card)
  p.run('open.add(21)')
  assert.ok((p.run('cardHtml(snap.groups[0])') as string).includes('<div class="cpm">'))
})

test('an open row with no detail fields draws no detail list, so it is no taller than a closed one', async () => {
  const bare = row(31, 'bare', { state: 'idle', subagents: 0, cwd: '/repo', lastActive: NOW - MIN })
  const p = await page({ monitor: 'running', groups: [group([bare])] })
  p.run('open.add(31)')
  assert.ok(!(p.run(`rowHtml(${JSON.stringify(bare)}, undefined, '/repo')`) as string).includes('class="detail"'))
  assert.ok((p.run(`rowHtml(${JSON.stringify({ ...bare, cwd: '/repo/sub' })}, undefined, '/repo')`) as string).includes('<dt>Folder</dt>'))
})
