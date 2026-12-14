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

/** The seven rows: (a) and (b) are your turn, (b) folded as quiet. */
const ROWS = {
  a: row(1, 'a-turn', { state: 'idle', subagents: 0, lastActive: NOW - 12 * MIN }),
  b: row(2, 'b-quiet-turn', { state: 'idle', subagents: 0, lastActive: NOW - 45 * MIN }),
  c: row(3, 'c-idle-no-turn-yet', { state: 'idle', subagents: 0 }),
  d: row(4, 'd-idle-subagents', { state: 'idle', subagents: 2, lastActive: NOW - 5 * MIN }),
  e: row(5, 'e-waiting', { state: 'waiting', waitingFor: 'question', subagents: 0, lastActive: NOW - 2 * MIN }),
  f: row(6, 'f-busy', { state: 'busy', subagents: 0, lastActive: NOW - 1 * MIN }),
  g: row(7, 'g-unknown', { state: '', subagents: 0, lastActive: NOW - 3 * MIN }),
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

test('rows (a) and (b) are your turn: a your-turn chip with no time in the waiting slot, with its title, and a your-turn dot; (e) keeps its waiting chip', async () => {
  const p = await page(SNAP)
  for (const r of [ROWS.a, ROWS.b]) {
    const html = rowOf(p, r)
    assert.ok(html.includes(TURN_CHIP), `${r.title}: ${html}`)
    assert.match(html, TURN_DOT, r.title)
    // The chip sits where the waiting chip would, first after the branch, and holds no time.
    assert.match(html, /<div class="chips"><span class="chip turn"[^>]*>your turn<\/span><\/div>/, r.title)
  }
  const waiting = rowOf(p, ROWS.e)
  assert.ok(waiting.includes('<span class="chip wait">waiting · question</span>'), waiting)
  assert.ok(!waiting.includes('your turn'), waiting)
})

test('control: rows (c), (d), (f) and (g) carry no your-turn chip or label', async () => {
  const p = await page(SNAP)
  for (const r of [ROWS.c, ROWS.d, ROWS.f, ROWS.g]) {
    const html = rowOf(p, r)
    assert.ok(!html.includes('your turn'), `${r.title}: ${html}`)
    assert.ok(!html.includes('chip turn') && !html.includes('dot turn'), `${r.title}: ${html}`)
  }
})

test('the card header, the quiet line and the page header count only the your-turn row not folded as quiet', async () => {
  const p = await page(SNAP)
  const card = p.run('cardHtml(snap.groups[0])') as string
  assert.equal(countText(card), '1 waiting · 1 your turn · 7 sessions')
  assert.equal(quietText(card), '1 quiet · 1 your turn')
  assert.equal(summaryText(p.run('headerHtml()')), '7 live · 1 waiting · 1 your turn')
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
