// Runs the page's whole script in a `node:vm` context, for the page's tests. Importing it starts nothing.
//
// The script gets stubs for what it uses of a browser: `document`, `localStorage`, `EventSource`,
// `matchMedia`, `fetch` and `setInterval`. `#app` keeps the HTML the script writes, and the few
// element look-ups the script makes read that HTML.

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

export const PAGE = new URL('../../page/index.html', import.meta.url)
export const NOW = 1_750_000_000_000
export const MIN = 60_000
export const HOUR = 60 * MIN

const unescape = (text: string) => text.replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[name as string]!)

/** The text of a piece of HTML, its elements' texts apart by one space. */
export const textOf = (html: string) => unescape(html.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()

export type Card = { html: string; pid: number; text: string; title: string; say: string; time: string; repo: string; part: (name: string) => string | undefined; fields: string[][] }
export type Column = { key: string; heading: string; name: string; count: number; html: string; cards: Card[]; stories: Story[]; more: { repo: string; text: string }[] }
export type Story = { html: string; text: string; repo: string; kind: string; title: string; notes: string[]; branches: string[]; raise: string; tip: string; error: string | undefined }

function cardOf(html: string): Card {
  const part = (name: string) => {
    const m = new RegExp(`<(\\w+) class="(?:[^"]* )?${name}(?: [^"]*)?"[^>]*>(.*?)</\\1>`, 's').exec(html)
    return m ? textOf(m[2]) : undefined
  }
  const fields = [...html.matchAll(/<dt>(.*?)<\/dt><dd[^>]*>(.*?)<\/dd>/gs)].map(m => [textOf(m[1]), textOf(m[2])])

  return { html, pid: Number(/data-pid="(\d+)"/.exec(html)?.[1]), text: textOf(html), title: part('title') ?? '', say: part('say') ?? '', time: part('time') ?? '', repo: part('repo') ?? '', part, fields }
}

function storyOf(html: string): Story {
  const all = (name: string) => [...html.matchAll(new RegExp(`<(\\w+) class="(?:[^"]* )?${name}(?: [^"]*)?">(.*?)</\\1>`, 'gs'))].map(m => textOf(m[2]))
  const attr = (name: string) => { const m = new RegExp(` data-${name}="([^"]*)"`).exec(html); return m ? unescape(m[1]) : undefined }

  return { html, text: textOf(html), repo: all('repo')[0], kind: all('kind')[0], title: all('story-title')[0] ?? '', notes: all('note'), branches: all('branch'), raise: attr('raise') ?? '', tip: unescape(/<button class="icon"[^>]* title="([^"]*)"/.exec(html)?.[1] ?? ''), error: /<div class="error"[^>]*>(.*?)<\/div>/s.exec(html)?.[1] }
}

type Listener = (event: any) => unknown

export type PageOptions = { snap?: unknown; storage?: Map<string, string>; isWide?: boolean; now?: number; source?: (html: string) => string; fetch?: (url: string) => Promise<{ ok: boolean; status: number }> }

/** The page after its script has run, with its first snapshot when `snap` is given. */
export async function openPage(opts: PageOptions = {}) {
  const html = (opts.source ?? (h => h))(await readFile(PAGE, 'utf8'))
  const script = /<script>(.*)<\/script>/s.exec(html)?.[1]
  assert.ok(script, 'the page carries its script inline')

  const storage = opts.storage ?? new Map<string, string>()
  const state = { now: opts.now ?? NOW, isWide: opts.isWide ?? true, draws: 0, html: '', focused: undefined as string | undefined }
  const listeners = new Map<string, Listener[]>()
  const mediaListeners: Listener[] = []
  const ticks: (() => void)[] = []
  let stream: any
  const app = {
    get innerHTML() { return state.html },
    set innerHTML(value: string) { state.html = value; state.draws++ },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, [...(listeners.get(type) ?? []), listener]),
  }
  const document = {
    title: /<title>(.*?)<\/title>/.exec(html)![1],
    body: {},
    activeElement: undefined as any,
    getElementById: () => app,
    /** The first element an attribute or id selector finds, which records that it was given keyboard focus. */
    querySelector(selector: string) {
      const [, name, value] = /^\[([\w-]+)="(.*)"\]$/s.exec(selector) ?? [undefined, 'id', selector.slice(1)]
      const tag = [...state.html.matchAll(/<\w+[^>]*>/g)].map(m => m[0]).find(t => unescape(new RegExp(` ${name}="([^"]*)"`).exec(t)?.[1] ?? '') === value)
      return tag ? { focus: () => { state.focused = tag } } : null
    },
    querySelectorAll(selector: string) {
      assert.equal(selector, '[data-time]', 'the harness knows this selector')
      return [...state.html.matchAll(/<span[^>]* data-time="(\d+)"[^>]*>/g)].map(m => ({
        dataset: { time: m[1] },
        set textContent(value: string) {
          const start = state.html.indexOf(m[0]) + m[0].length
          state.html = state.html.slice(0, start) + value + state.html.slice(state.html.indexOf('</span>', start))
        },
      }))
    },
  }
  const context = vm.createContext({
    document,
    localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, String(value)) },
    EventSource: class { constructor() { stream = this } },
    matchMedia: () => ({ get matches() { return state.isWide }, addEventListener: (_: string, listener: Listener) => mediaListeners.push(listener) }),
    fetch: opts.fetch ?? (async () => ({ ok: true, status: 200 })),
    setInterval: (listener: () => void) => ticks.push(listener),
    CSS: { escape: (text: string) => text },
  })
  // The context has its own Date; its clock is this page's.
  vm.runInContext('(clock) => { Date.now = clock }', context)(() => state.now)
  vm.runInContext(script, context)

  const page = {
    storage,
    get html() { return state.html },
    get draws() { return state.draws },
    get tabTitle() { return document.title },
    get summary() { return textOf(/<span class="summary">(.*?)<\/span>/s.exec(state.html)?.[1] ?? '') },
    /** Sends a snapshot over the event stream. */
    send(snap: unknown) { stream.onmessage({ data: JSON.stringify(snap) }) },
    /** Fails the event stream, as a browser does each time it cannot connect. */
    fail() { stream.onerror({}) },
    /** Moves the clock to `now` and runs what the page runs on its interval. */
    tickAt(now: number) { state.now = now; for (const listener of ticks) listener() },
    setClock(now: number) { state.now = now },
    resize(isWide: boolean) { state.isWide = isWide; for (const listener of mediaListeners) listener({ matches: isWide }) },
    /** Clicks the element that has `data-{name}="{value}"`, which must be on the page. */
    async click(name: string, value: string | number) {
      const has = [...state.html.matchAll(new RegExp(` data-${name}="([^"]*)"`, 'g'))].some(m => unescape(m[1]) === String(value))
      assert.ok(has, `the page has data-${name}="${value}"`)
      const target = { dataset: { [name]: String(value) }, closest: (selector: string) => (selector.includes(`[data-${name}]`) ? target : null) }
      for (const listener of listeners.get('click') ?? []) await listener({ target })
    },
    /** Puts keyboard focus on the element that has `data-{name}="{value}"`; gives the tag that has it after a redraw. */
    focusKeptOn(name: string, value: string, redraw: () => void) {
      document.activeElement = { dataset: { [name]: value } }
      state.focused = undefined
      redraw()
      document.activeElement = undefined
      return state.focused
    },
    async setAllDetails(checked: boolean) {
      assert.ok(state.html.includes('id="all-details"'), 'the page has the All details switch')
      for (const listener of listeners.get('change') ?? []) await listener({ target: { id: 'all-details', checked } })
    },
    columns(): Column[] {
      return state.html.split(/(?=<section class="col )/).slice(1).map(part => {
        const heading = textOf(/<h2[^>]*>(.*?)<\/h2>/s.exec(part)![1])
        const m = /^(.*?) (\d+)$/.exec(heading)
        return {
          key: /data-column="(\w+)"/.exec(part)![1], heading, name: m?.[1] ?? heading, count: Number(m?.[2]), html: part,
          cards: [...part.matchAll(/<article class="card".*?<\/article>/gs)].map(card => cardOf(card[0])),
          stories: [...part.matchAll(/<article class="card story.*?<\/article>/gs)].map(story => storyOf(story[0])),
          more: [...part.matchAll(/<button class="more"[^>]* data-more="([^"]*)"[^>]*>(.*?)<\/button>/g)].map(m => ({ repo: unescape(m[1]), text: textOf(m[2]) })),
        }
      })
    },
    column(key: string): Column {
      const found = page.columns().find(c => c.key === key)
      assert.ok(found, `the page has the ${key} column`)
      return found
    },
    /** The card of a pid, which must be on the page once. */
    card(pid: number): Card & { column: string } {
      const found = page.columns().flatMap(c => c.cards.filter(card => card.pid === pid).map(card => ({ ...card, column: c.key })))
      assert.equal(found.length, 1, `pid ${pid} is on the page once`)
      return found[0]
    },
    /** Each column's pids, from top to bottom. */
    pids: () => Object.fromEntries(page.columns().map(c => [c.key, c.cards.map(card => card.pid)])),
  }
  if (opts.snap !== undefined) page.send(opts.snap)

  return page
}

/** A snapshot row, idle in /work/api with no turn yet, with `over` in place of its own fields. */
export const row = (pid: number, over: Record<string, unknown> = {}) => ({
  pid, sessionId: `s${pid}`, title: `Session ${pid}`, state: 'idle', waitingFor: null, subagents: 0,
  cwd: '/work/api', checkout: '/work/api', activity: {}, ...over,
})

export const group = (rows: unknown[], cpm: unknown[] = [], repo = '/work/api') => ({ repo, rows, cpm })
export const snapOf = (...groups: unknown[]) => ({ monitor: 'running', groups })
