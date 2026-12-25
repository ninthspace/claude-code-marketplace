import type { EngineInterface, Register } from 'claude-code'

import { OVERVIEW, renderOverview } from './overview'
import type { Drift, EpicFile, IndexEntry, LiveDoc } from './progress'
import {
  MAX_NUDGES, artifactUrlIn, checkSignature, isCriteriaOnly, settledMark, buildItems, dateOf, defaultBuildOrder, describeDrift, diff, fillTemplate, frontmatterModel, modelNote, overviewRows, pickInstall, shortTitle,
  overviewWrites, parseBuildOrder, parseDocs, pendingJson, isMissingArtifact, publishNote, turnEndNote, withArtifact, withoutArtifact,
} from './progress'
import type { LoopModels, Times, Writers } from './timing'
import { activeNote, forgetLoop, indexEntry, modelOf, observe, recordStep, recordTimes, timesReport, typicalRanges, writtenEpics } from './timing'

const ORDER_FILE = /^\d+-build-order\.json$/
const SPEC_FILE = /^(\d+)-spec-.*\.md$/
const PAGE_FILE = /(?:^|\/)\.claude\/cpm-next-progress\/(\d+-build-order)\.html$/
const OVERVIEW_FILE = /(?:^|\/)\.claude\/cpm-next-progress\/overview\.html$/
const OVERVIEW_URL = 'overview:url'
const OVERVIEW_SYNCED = 'overview:synced'
const EPIC_FILE = /-epic-.*\.md$/
const WRITING_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit', 'Bash'])
const COMMAND = 'progress-tracker'
const TRACKER_TOOL = 'publish_tracker'
const TIMES_TOOL = 'story_times'
const TIMES = 'times:'
const WORK_DIR = '.claude/cpm-next-progress'

type Listing = { name: string; mtimeMs: number; size: number }
type Check = { lines: string[]; drift: Drift[] }
/** When a check reads the artifact: always, when a doc changed, or also when the last check left a tracker behind. */
type When = 'now' | 'ifChanged' | 'ifChangedOrBehind'

/** Each project's docs folder: `docs`, or `docs/cpm` in a project that keeps its CPM documents there. */
const docsFolders = new Map<string, string>()
const docs = (root: string) => `${root}/${docsFolders.get(root) ?? 'docs'}`
/** The docs folder as a project-relative path, for messages and the page. */
const rel = (root: string) => docsFolders.get(root) ?? 'docs'

async function findRoot($: EngineInterface): Promise<string | null> {
  const home = await $.env.get('HOME')
  let dir = await $.session.cwd()
  for (;;) {
    for (const folder of ['docs', 'docs/cpm']) {
      if (!(await $.fs.exists(`${dir}/${folder}/specifications`))) continue
      docsFolders.set(dir, folder)

      return dir
    }
    // The climb ends at the repo's top and never enters the home folder, so docs above a project are not taken for its own.
    if (await $.fs.exists(`${dir}/.git`)) return null
    const cut = dir.lastIndexOf('/')
    if (cut <= 0) return null
    dir = dir.slice(0, cut)
    if (dir === home) return null
  }
}

async function listDocs($: EngineInterface, dir: string, pattern: RegExp): Promise<Listing[]> {
  if (!(await $.fs.exists(dir))) return []

  return (await $.fs.list(dir)).filter(e => e.kind === 'file' && pattern.test(e.name)).sort((a, b) => a.name.localeCompare(b.name))
}

const signatureOf = (...lists: Listing[][]) => lists.map(list => list.map(e => `${e.name}:${e.mtimeMs}:${e.size}`).join(',')).join('|')

async function readEpics($: EngineInterface, root: string): Promise<EpicFile[]> {
  const files: EpicFile[] = []
  for (const e of await listDocs($, `${docs(root)}/epics`, EPIC_FILE)) {
    files.push({ name: e.name, text: await $.fs.read(`${docs(root)}/epics/${e.name}`) })
  }
  // Archived epics only satisfy the blockers of live ones; a project planned under docs/cpm may keep its archive in docs/.
  const archive = (await $.fs.exists(`${docs(root)}/archive/epics`)) ? `${docs(root)}/archive/epics` : `${root}/docs/archive/epics`
  for (const e of await listDocs($, archive, EPIC_FILE)) {
    if (!files.some(f => f.name === e.name)) files.push({ name: e.name, text: await $.fs.read(`${archive}/${e.name}`), archived: true })
  }

  return files
}

/** Reads one collection of the artifact. Reads need no approval from auto mode; this mod never writes. */
async function readLive($: EngineInterface, url: string, collection: string): Promise<LiveDoc[]> {
  const result = await $.tool.call({ tool: 'ArtifactData', action: 'list', url, collection, query: { limit: 1000 } })
  if ('deny' in result && result.deny !== undefined) throw new Error(result.deny)
  if (result.isError === true) throw new Error(result.text ?? 'the read failed')

  return parseDocs(result.text ?? '')
}

/**
 * Whether a tracker's artifact no longer exists. A deleted one is remembered, so later checks skip it
 * without a read; any other failure is not taken for deletion.
 */
async function isGone($: EngineInterface, url: string): Promise<boolean> {
  if ((await $.store.get(`gone:${url}`)) === true) return true
  try {
    await readLive($, url, 'meta')

    return false
  } catch (error) {
    if (!isMissingArtifact(error instanceof Error ? error.message : String(error))) return false
    await $.store.set(`gone:${url}`, true)

    return true
  }
}

const INDEX = 'index:'

/** The model each live agent loop is answered by, from its `turn.step`s. */
let loopModels: LoopModels = new Map()
/** The model of the last loop to write each epic doc, by file name, from write tool calls. */
const writers: Writers = {}

/** Records the stories that started or finished since the last check of this project's epic docs. */
async function saveTimes($: EngineInterface, root: string, listing: Listing[], files: EpicFile[]) {
  const stamped = files.filter(file => file.archived !== true).map(file => ({ ...file, mtimeMs: listing.find(e => e.name === file.name)?.mtimeMs ?? 0 }))
  const before = (await $.store.get(`${TIMES}${root}`) ?? {}) as Times
  await $.store.set(`${TIMES}${root}`, recordTimes(before, observe(stamped), writers))
}

async function timesReportHere($: EngineInterface): Promise<string> {
  const root = await findRoot($)
  if (root === null) return 'No docs/specifications or docs/cpm/specifications folder in this directory or above it.'
  await checkAll($, 'ifChanged').catch(() => undefined)

  return timesReport(root.split('/').filter(Boolean).at(-1) ?? root, (await $.store.get(`${TIMES}${root}`) ?? {}) as Times, await $.clock.now())
}

/** Saves a tracker's entry in the cross-project index, and redraws the overview if it is open. */
async function saveIndex($: EngineInterface, entry: IndexEntry) {
  await $.store.set(`${INDEX}${entry.root}/${entry.name}`, entry)
  $.ui.invalidate('ui.render')
}

async function indexEntries($: EngineInterface): Promise<IndexEntry[]> {
  const keys = (await $.store.keys()).filter(key => key.startsWith(INDEX))

  return (await Promise.all(keys.map(key => $.store.get(key)))) as IndexEntry[]
}

/**
 * The `model:` of the installed cpm-next `do` skill's frontmatter: the model a story not yet started is
 * planned to be built on. The install is picked as cpm-next-models picks it, this project's before the
 * user's. Undefined when it cannot be read.
 */
async function plannedModel($: EngineInterface, root: string): Promise<string | undefined> {
  try {
    const home = await $.env.get('HOME')
    const installed = JSON.parse(await $.fs.read(`${home}/.claude/plugins/installed_plugins.json`)) as {
      plugins?: Record<string, { scope?: string; projectPath?: string; installPath: string }[]>
    }
    const key = Object.keys(installed.plugins ?? {}).find(k => k.startsWith('cpm-next@'))
    const path = pickInstall(installed.plugins?.[key ?? ''] ?? [], root)

    return path === undefined ? undefined : frontmatterModel(await $.fs.read(`${path}/skills/do/SKILL.md`))
  } catch {
    return undefined
  }
}

/** Compares one build-order file with the epic docs and the live artifact, and saves the writes that would bring them in line. */
async function checkOne(
  $: EngineInterface, root: string, file: Listing, epics: () => Promise<EpicFile[]>, times: Times, planned: () => Promise<string | undefined>, when: When,
): Promise<{ line: string; drift?: Drift }> {
  const { name } = file
  const indexKey = `${INDEX}${root}/${name}`
  const indexed = await $.store.get(indexKey) as IndexEntry | undefined
  // A finished or deleted tracker is settled: neither its build-order file nor the artifact is read
  // again until that file changes, so completed work costs nothing. A check asked for reads it anyway,
  // as does one for a tracker not yet in the index.
  const settledKey = `settled:${root}/${name}`
  const mark = settledMark(file)
  const settled = await $.store.get(settledKey) as { mark?: unknown; line?: unknown } | undefined
  if (when !== 'now' && indexed !== undefined && settled?.mark === mark && typeof settled.line === 'string') return { line: settled.line }
  const settle = async (line: string) => {
    await $.store.set(settledKey, { mark, line })

    return { line }
  }

  const order = parseBuildOrder(await $.fs.read(`${docs(root)}/specifications/${name}`))
  const today = dateOf(await $.clock.now())
  const base = { root, name, title: shortTitle(order.title) }
  // The pages work out the time in themselves from each row's start and the meta's typical ranges.
  const { items, missing, unmatched } = buildItems(order, await epics(), today, times, await planned())
  if (order.artifact === undefined) {
    await saveIndex($, indexEntry({ ...base, state: 'untracked' }, items, today, indexed, times))

    return { line: `${name}: no tracker yet; run /${COMMAND} init ${name}` }
  }
  const tracked = indexEntry({ ...base, state: 'tracked', artifact: order.artifact }, items, today, indexed, times)

  // A tracker deleted once its work was done is not an error.
  const goneLine = `${name}: its tracker ${order.artifact} no longer exists, so it is not checked; /${COMMAND} ${name.slice(0, name.indexOf('-'))} publishes a new one`
  const settleGone = async () => {
    await saveIndex($, { ...tracked, state: 'gone' })

    return settle(goneLine)
  }
  if ((await $.store.get(`gone:${order.artifact}`)) === true) return settleGone()

  let live: LiveDoc[]
  try {
    live = await readLive($, order.artifact, 'items')
  } catch (error) {
    if (!isMissingArtifact(error instanceof Error ? error.message : String(error))) throw error
    await $.store.set(`gone:${order.artifact}`, true)

    return settleGone()
  }
  await saveIndex($, tracked)
  const liveMeta = (await readLive($, order.artifact, 'meta')).find(d => d.id === 'tracker')
  const writes = diff(items, { title: order.title, spec: order.spec ?? '', decisions: order.decisions ?? [], ...typicalRanges(times), unmatched }, live, liveMeta)
  const skipped = missing.length === 0 ? '' : `; not found in the epics: ${missing.join(', ')}`
  const pending = `${root}/${WORK_DIR}/${name.replace(/\.json$/, '')}.pending.json`
  if (writes.length === 0) {
    // Writes saved by an earlier check have been applied; the file must not offer them again.
    if (await $.fs.exists(pending)) await $.fs.write(pending, pendingJson({ url: order.artifact, writes: [] }))
    const isDone = missing.length === 0 && items.size > 0 && [...items.values()].every(item => item.status === 'Complete')
    if (isDone) return settle(`${name}: complete`)
    await $.store.delete(settledKey)

    return { line: `${name}: up to date${skipped}` }
  }

  const drift: Drift = { name, url: order.artifact, file: pending, writes, ...(isCriteriaOnly(writes, live) ? { isQuiet: true } : {}) }
  await $.fs.write(pending, pendingJson(drift))

  return { line: `${describeDrift(drift)}${skipped}`, drift }
}

/**
 * The writes the overview page lacks. Its rows come from the index, so the page is read only when the
 * index changed since its rows last matched, or when a check is asked for. `dir` holds the pending file.
 */
async function overviewDrift($: EngineInterface, dir: string, when: When): Promise<Drift | undefined> {
  const url = await $.store.get(OVERVIEW_URL)
  if (typeof url !== 'string') return undefined
  const rows = overviewRows(await indexEntries($))
  const mark = JSON.stringify([...rows])
  if (when !== 'now' && mark === (await $.store.get(OVERVIEW_SYNCED))) return undefined

  let live: LiveDoc[]
  try {
    live = await readLive($, url, 'trackers')
  } catch (error) {
    if (!isMissingArtifact(error instanceof Error ? error.message : String(error))) throw error
    await $.store.delete(OVERVIEW_URL)
    await $.store.delete(OVERVIEW_SYNCED)
    $.ui.toast(`The progress overview page ${url} no longer exists; /${COMMAND} all publish makes a new one`)

    return undefined
  }
  const writes = overviewWrites(rows, live)
  const file = `${dir}/${WORK_DIR}/overview.pending.json`
  if (writes.length === 0) {
    await $.store.set(OVERVIEW_SYNCED, mark)
    if (await $.fs.exists(file)) await $.fs.write(file, pendingJson({ url, writes: [] }))

    return undefined
  }
  const drift: Drift = { name: 'overview', url, file, writes }
  await $.fs.write(file, pendingJson(drift))

  return drift
}

let isChecking = false

/**
 * Checks every tracker in the repository. Unless told to check now, it does nothing when the epic
 * docs and build-order files are as they were at the last check, so a tool call that changed neither
 * costs two directory listings. `ifChangedOrBehind` also checks while a tracker is known to be behind.
 */
async function checkAll($: EngineInterface, when: When): Promise<Check> {
  if (isChecking) return { lines: ['A check is already running.'], drift: [] }
  isChecking = true
  try {
    const root = await findRoot($)
    const orders = root === null ? [] : await listDocs($, `${docs(root)}/specifications`, ORDER_FILE)
    if (root === null || orders.length === 0) {
      const none = root === null ? 'No docs/specifications or docs/cpm/specifications folder in this directory or above it.' : `No ${rel(root)}/specifications/NN-build-order.json in ${root}.`
      // Outside a project with trackers, only a check asked for brings the overview page in line.
      const overview = when === 'now' ? await overviewDrift($, root ?? (await $.session.cwd()), when) : undefined

      return overview === undefined ? { lines: [none], drift: [] } : { lines: [none, describeDrift(overview)], drift: [overview] }
    }
    const epicList = await listDocs($, `${docs(root)}/epics`, EPIC_FILE)
    const signature = checkSignature(root, signatureOf(orders, epicList))
    const isBehind = when === 'ifChangedOrBehind' && (await $.store.get(`behind:${root}`)) === true
    if (when !== 'now' && !isBehind && signature === (await $.store.get(`checked:${root}`))) return { lines: [], drift: [] }

    const lines: string[] = []
    const drift: Drift[] = []
    let isFailed = false
    // The epic docs are read once per check, and only when a tracker needs them.
    let epicFiles: Promise<EpicFile[]> | undefined
    const epics = () => (epicFiles ??= readEpics($, root))
    // Timings are read from every change of the epic docs, settled trackers or not.
    try {
      await saveTimes($, root, epicList, await epics())
    } catch {
      // A failed timing record costs one story's time, never the check.
    }
    const times = (await $.store.get(`${TIMES}${root}`) ?? {}) as Times
    // The planned model is read once per check, and only when a tracker needs it.
    let planned: Promise<string | undefined> | undefined
    const plannedOnce = () => (planned ??= plannedModel($, root))
    for (const order of orders) {
      try {
        const found = await checkOne($, root, order, epics, times, plannedOnce, when)
        lines.push(found.line)
        if (found.drift !== undefined) drift.push(found.drift)
      } catch (error) {
        isFailed = true
        lines.push(`${order.name}: check failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    try {
      const overview = await overviewDrift($, root, when)
      if (overview !== undefined) {
        lines.push(describeDrift(overview))
        drift.push(overview)
      }
    } catch (error) {
      isFailed = true
      lines.push(`overview: check failed: ${error instanceof Error ? error.message : String(error)}`)
    }
    // A failed check is repeated at the next change. A finished one is not repeated by a tool call,
    // drift or not; the drift it found is asked for again at the turn's end until the rows match.
    if (!isFailed) await $.store.set(`checked:${root}`, signature)
    if (!isFailed) await $.store.set(`behind:${root}`, drift.length > 0)

    return { lines, drift }
  } finally {
    isChecking = false
  }
}

/** Adds the generated-files folder to the repository's .gitignore unless a line already covers it. */
async function ignoreWorkDir($: EngineInterface, root: string): Promise<boolean> {
  const path = `${root}/.gitignore`
  const text = (await $.fs.exists(path)) ? await $.fs.read(path) : ''
  if (text.split(/\r?\n/).some(line => line.trim().replace(/^\//, '').replace(/\/$/, '') === WORK_DIR)) return false
  await $.fs.write(path, `${text}${text === '' || text.endsWith('\n') ? '' : '\n'}/${WORK_DIR}\n`)

  return true
}

/**
 * Epics planned without a spec (from a discussion, say) still get a tracker: their number's first
 * epic stands in for the spec, giving the title, and its `**Source spec**` line, if any, the source.
 */
async function specless($: EngineInterface, root: string, number: string): Promise<{ name: string; text: string; path: string } | undefined> {
  const first = (await listDocs($, `${docs(root)}/epics`, EPIC_FILE)).find(e => e.name.startsWith(`${number}-`))
  if (first === undefined) return undefined
  const text = await $.fs.read(`${docs(root)}/epics/${first.name}`)
  const cited = /^\*\*Source spec\*\*:\s*(\S+)/m.exec(text)?.[1]

  return { name: first.name, text, path: cited ?? `${rel(root)}/epics/${first.name}` }
}

/**
 * The build-order file a spec number, spec file or build-order file names, writing a first one from
 * the spec's epics when none exists yet.
 */
async function orderFileFor($: EngineInterface, root: string, arg: string): Promise<{ name: string; created?: string } | string> {
  const name = arg.split('/').at(-1) ?? arg
  if (ORDER_FILE.test(name)) {
    return (await $.fs.exists(`${docs(root)}/specifications/${name}`)) ? { name } : `${docs(root)}/specifications/${name} does not exist.`
  }
  const number = /^\d+$/.test(name) ? name.padStart(2, '0') : SPEC_FILE.exec(name)?.[1]
  if (number === undefined) return `Name a spec or a build-order file: /${COMMAND} 01, or /${COMMAND} 01-build-order.json`

  const orderName = `${number}-build-order.json`
  if (await $.fs.exists(`${docs(root)}/specifications/${orderName}`)) return { name: orderName }
  const spec = (await listDocs($, `${docs(root)}/specifications`, SPEC_FILE)).find(e => SPEC_FILE.exec(e.name)?.[1] === number)
  const source = spec !== undefined
    ? { name: spec.name, text: await $.fs.read(`${docs(root)}/specifications/${spec.name}`), path: `${rel(root)}/specifications/${spec.name}` }
    : await specless($, root, number)
  if (source === undefined) return `No ${rel(root)}/specifications/${number}-spec-*.md or ${rel(root)}/epics/${number}-*-epic-*.md in ${root}.`
  const order = defaultBuildOrder(source, (await readEpics($, root)).filter(file => file.archived !== true))
  if (order.phases.length === 0) return `No stories in ${rel(root)}/epics/${number}-*-epic-*.md yet; plan the epics for ${source.name} first.`
  await $.fs.write(`${docs(root)}/specifications/${orderName}`, `${JSON.stringify(order, null, 2)}\n`)
  const stories = order.phases.reduce((n, p) => n + p.items.length, 0)

  return { name: orderName, created: `${stories} ${stories === 1 ? 'story' : 'stories'} in ${order.phases.length} ${order.phases.length === 1 ? 'phase' : 'phases'}, one per epic` }
}

/**
 * Writes the page for a spec's tracker and names it as `page`, to be published. Publishing is left
 * to the model, which is the one the permission system evaluates.
 */
async function prepare($: EngineInterface, arg: string): Promise<{ text: string; page?: string; url?: string }> {
  const root = await findRoot($)
  if (root === null) return { text: 'No docs/specifications or docs/cpm/specifications folder in this directory or above it.' }
  const found = await orderFileFor($, root, arg.trim())
  if (typeof found === 'string') return { text: found }
  const { name } = found
  let order = parseBuildOrder(await $.fs.read(`${docs(root)}/specifications/${name}`))
  // A deleted tracker's link is dropped, so the page is published afresh and the new link saved.
  const gone = order.artifact !== undefined && (await isGone($, order.artifact)) ? order.artifact : undefined
  if (gone !== undefined) {
    const text = withoutArtifact(await $.fs.read(`${docs(root)}/specifications/${name}`))
    await $.fs.write(`${docs(root)}/specifications/${name}`, text)
    order = parseBuildOrder(text)
  }
  const repo = root.split('/').filter(Boolean).at(-1) ?? root
  const page = `${root}/${WORK_DIR}/${name.replace(/\.json$/, '')}.html`
  await $.fs.write(page, fillTemplate(await $.fs.read(`${$.plugin.root}/page/tracker.html`), order, repo))
  const isIgnored = await ignoreWorkDir($, root)
  // A tracker that exists gets the page again, so a newer template reaches it; the republish then checks its rows.
  if (order.artifact !== undefined) {
    return { text: `${name} already has a tracker, ${order.artifact}; its page was rewritten from the current template to ${page}. Its rows are brought up to date once it is republished.`, page, url: order.artifact }
  }

  const text = [
    ...(gone === undefined ? [] : [`Its tracker ${gone} no longer exists; its link was removed from ${rel(root)}/specifications/${name}.`]),
    found.created === undefined ? `Using ${rel(root)}/specifications/${name}.` : `Wrote ${rel(root)}/specifications/${name}: ${found.created}. Edit it to change the order or phases.`,
    `Page written to ${page}.${isIgnored ? ` Added /${WORK_DIR} to .gitignore.` : ''}`,
  ].join('\n')

  return { text, page }
}

/**
 * Writes the overview page, the claude.ai page of every indexed tracker, to the current project's
 * generated-files folder (or the session's folder outside a project), to be published.
 */
async function prepareOverview($: EngineInterface): Promise<{ text: string; page: string; url?: string }> {
  const root = await findRoot($)
  const dir = root ?? (await $.session.cwd())
  const page = `${dir}/${WORK_DIR}/overview.html`
  await $.fs.write(page, await $.fs.read(`${$.plugin.root}/page/overview.html`))
  const isIgnored = root !== null && (await ignoreWorkDir($, root))
  const url = await $.store.get(OVERVIEW_URL)
  const ignored = isIgnored ? ` Added /${WORK_DIR} to .gitignore.` : ''
  if (typeof url === 'string') return { text: `The overview already has a page, ${url}; it was rewritten from the current template to ${page}.${ignored}`, page, url }

  return { text: `Overview page written to ${page}.${ignored}`, page }
}

/** Prepares a spec's tracker and, when a page was written, asks the model to publish it in a turn of its own. */
async function prepareAndPublish($: EngineInterface, arg: string): Promise<string> {
  return askToPublish($, await prepare($, arg))
}

/** Asks the model, in a turn of its own, to publish a page the mod has written. */
function askToPublish($: EngineInterface, { text, page, url }: { text: string; page?: string; url?: string }): string {
  if (page === undefined) return text
  // Submitted from a timer: a call left in flight when the command's dispatch ends is abandoned with it.
  $.clock.after(0, () => {
    $.prompt.submit({ text: publishNote(page, url) }).catch((error: unknown) => {
      $.ui.toast(`Could not ask Claude to publish the tracker (${error instanceof Error ? error.message : String(error)}); ask it to call ${TRACKER_TOOL}`)
    })
  })

  return url !== undefined
    ? `${text}\nClaude is now asked to republish it to the same link.`
    : `${text}\nClaude is now asked to publish it. The link is saved when it publishes, and Claude is then given the rows to write.`
}

/** The number of the repository's only spec, for a request that names none. */
async function soleSpec($: EngineInterface): Promise<{ number: string } | string> {
  const root = await findRoot($)
  if (root === null) return 'No docs/specifications or docs/cpm/specifications folder in this directory or above it.'
  const numbers = (await listDocs($, `${docs(root)}/specifications`, SPEC_FILE)).map(e => SPEC_FILE.exec(e.name)?.[1] ?? '')
  if (numbers.length === 1 && numbers[0] !== undefined) return { number: numbers[0] }

  return numbers.length === 0 ? `No ${rel(root)}/specifications/NN-spec-*.md in ${root}.` : `Name the spec: ${numbers.join(', ')}.`
}

/** Answers the model's own request for a tracker: the page is written, and the result says how to publish it. */
async function prepareForModel($: EngineInterface, spec: unknown): Promise<string> {
  const named = typeof spec === 'string' && spec.trim() !== '' ? { number: spec } : await soleSpec($)
  if (typeof named === 'string') return named
  const { text, page, url } = await prepare($, named.number)

  return page === undefined ? text : `${text}\n${publishNote(page, url)}`
}

/**
 * After the model publishes a tracker page, saves the link to its build-order file and returns the
 * note for the first rows. A republish of a page that already has a link checks its rows now, so a page
 * from a newer template gets the fields it reads without waiting for a doc to change.
 */
async function savePublished($: EngineInterface, filePath: unknown, resultText: string): Promise<string | null> {
  if (typeof filePath !== 'string') return null
  if (OVERVIEW_FILE.test(filePath)) return saveOverview($, filePath, resultText)
  const base = PAGE_FILE.exec(filePath)?.[1]
  const url = artifactUrlIn(resultText)
  const root = await findRoot($)
  if (base === undefined || url === undefined || root === null) return null
  const path = `${docs(root)}/specifications/${base}.json`
  if (!(await $.fs.exists(path))) return null
  const text = await $.fs.read(path)
  if (parseBuildOrder(text).artifact !== undefined) {
    const { drift } = await checkAll($, 'now')

    return drift.length > 0 ? modelNote(drift) : null
  }
  await $.fs.write(path, withArtifact(text, url))

  const { drift } = await checkAll($, 'now')

  return [`Saved the tracker link to ${rel(root)}/specifications/${base}.json.`, ...(drift.length > 0 ? [modelNote(drift)] : [])].join(' ')
}

/** Drops index entries whose build-order file is gone, checks this project's trackers, and opens the overview. */
async function openOverview($: EngineInterface, withFinished: boolean): Promise<string> {
  showFinished = withFinished
  // An open pane is redrawn, since reopening it delivers only a title.
  $.ui.invalidate('ui.render')
  for (const key of await $.store.keys()) {
    if (!key.startsWith(INDEX)) continue
    const path = key.slice(INDEX.length)
    const cut = path.lastIndexOf('/')
    const [dir, file] = [path.slice(0, cut), path.slice(cut + 1)]
    if (!(await $.fs.exists(`${dir}/docs/specifications/${file}`)) && !(await $.fs.exists(`${dir}/docs/cpm/specifications/${file}`))) await $.store.delete(key)
  }
  await checkAll($, 'ifChanged').catch(() => undefined)
  const { isPlaced } = await $.ui.open({ id: OVERVIEW, title: 'Progress', closeOnEscape: true })
  // Other sessions write the index too; while the pane is open it is redrawn each minute to show them.
  overviewTimer ??= $.clock.every(60_000, () => $.ui.invalidate('ui.render'))

  return isPlaced ? 'Progress overview opened.' : 'Progress overview opened; widen the terminal to see it.'
}

let overviewTimer: { cancel: () => void } | undefined
/** Whether the pane lists finished trackers; set by each `/progress-tracker all`. */
let showFinished = false

/** After the model publishes the overview page, saves its link and returns the note for its first rows. */
async function saveOverview($: EngineInterface, filePath: string, resultText: string): Promise<string | null> {
  const url = artifactUrlIn(resultText)
  if (url === undefined || typeof (await $.store.get(OVERVIEW_URL)) === 'string') return null
  await $.store.set(OVERVIEW_URL, url)
  await $.store.delete(OVERVIEW_SYNCED)
  const drift = await overviewDrift($, filePath.slice(0, filePath.lastIndexOf(`/${WORK_DIR}/`)), 'now')

  return ['Saved the progress overview link.', ...(drift === undefined ? [] : [modelNote([drift])])].join(' ')
}

/** A page published through the `claude-artifacts` server whose database is not declared yet. */
type Undeclared = { filePath: string; text: string }
/** New pages waiting for their database, by the slug and by the link the server gave each. */
const undeclared = new Map<string, Undeclared>()

/** The tracker or overview page among the files of a `publish_files` call. */
function publishedPage(files: unknown): string | undefined {
  if (!Array.isArray(files)) return undefined
  const path = (files as { as?: unknown; path?: unknown }[]).find(f => f?.as === 'index.html')?.path

  return typeof path === 'string' && (PAGE_FILE.test(path) || OVERVIEW_FILE.test(path)) ? path : undefined
}

/** Saves a published page's link, and adds the note for its rows to the result of the call that published it. */
async function withSavedLink<R extends { context?: readonly string[] }>($: EngineInterface, result: R, filePath: unknown, text: string): Promise<R> {
  const note = await savePublished($, filePath, text).catch(() => null)
  if (note === null) return result
  $.ui.toast(note.split('. ')[0] ?? note)

  return { ...result, context: [...(result.context ?? []), note] }
}

let nudges = 0
// The writes for the prompt on its way in; the prompt.submit hook attaches them where the person does not see them.
let nudgeContext: string | null = null

/**
 * At the end of a turn, asks for the writes a tracker still lacks as a prompt of its own. A note on
 * a tool result is easily passed over in the middle of a task; this one is the task.
 */
async function nudge($: EngineInterface) {
  const { drift } = await checkAll($, 'ifChangedOrBehind')
  if (drift.length === 0) {
    nudges = 0

    return
  }
  // The same writes are not asked for without end: refused writes are left to the person.
  nudges += 1
  if (nudges > MAX_NUDGES) {
    if (nudges === MAX_NUDGES + 1) $.ui.toast(`Progress tracker still out of date after ${MAX_NUDGES} reminders; run /${COMMAND}`)

    return
  }
  const note = turnEndNote(drift)
  nudgeContext = note.context
  await $.prompt.submit({ text: note.text })
}

let isStarted = false

async function start($: EngineInterface) {
  if (isStarted) return
  isStarted = true
  await $.command.register({ name: COMMAND, description: 'Check the cpm-next progress trackers against the epic docs, name a spec ("01") to prepare its tracker, "times" for how long stories take, "all" for every project\'s progress in a pane, or "all publish" for it as a claude.ai page' })
  await $.tool.register({
    name: TRACKER_TOOL,
    description: 'Prepares the cpm-next progress tracker for a spec: the claude.ai page that shows the build order and status of its epics and stories. Call this when asked to make, publish or share a progress tracker or progress page for planned work, and never write such a page by hand. It writes the page from the plugin\'s template and answers with how to publish it; the rows are then kept in step with the epic docs.',
    inputSchema: {
      type: 'object',
      properties: { spec: { type: 'string', description: 'The spec\'s number, e.g. "01". May be left out when the repository has one spec.' } },
    },
    isDeferred: false,
  })
  await $.tool.register({
    name: TIMES_TOOL,
    description: 'How long this project\'s cpm-next stories have taken, measured from the epic docs, and how long each story in progress has run, with the time left where the timings are steady enough to predict it. Call this when asked how long a story, an epic or the remaining work will take or has taken, and answer from it rather than estimating from the steps left.',
    inputSchema: { type: 'object', properties: {} },
    isDeferred: false,
  })
  const { lines, drift } = await checkAll($, 'ifChangedOrBehind')
  if (drift.length > 0) $.ui.toast(`Progress tracker out of date: ${lines.join(' · ')}`)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await start($).catch(() => undefined)

    return next(e)
  })

  // A plugin loaded by /reload-plugins sees no session.start; start on the first prompt.
  on('prompt.submit', async ($, e, next) => {
    await start($).catch(() => undefined)
    // A prompt from the person starts the count of reminders afresh.
    if (e.origin.kind !== 'plugin') nudges = 0
    if (e.origin.kind === 'plugin' && e.origin.name === $.plugin.name && nudgeContext !== null) {
      const context = [...(e.context ?? []), nudgeContext]
      nudgeContext = null

      return next({ ...e, context })
    }

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const [verb = '', ...rest] = e.args.trim().split(/\s+/)
    if (verb === 'all' && rest[0] === 'publish') return { text: askToPublish($, await prepareOverview($)) }
    if (verb === 'all') return { text: await openOverview($, rest[0] === 'finished') }
    if (verb === 'times') return { text: await timesReportHere($) }
    if (verb === 'init') return { text: await prepareAndPublish($, rest.join(' ')) }
    if (verb !== '') return { text: await prepareAndPublish($, verb) }
    // With no tracker to check and one spec to make one for, the bare command makes it.
    const root = await findRoot($)
    const sole = root !== null && (await listDocs($, `${docs(root)}/specifications`, ORDER_FILE)).length === 0 ? await soleSpec($) : ''
    if (typeof sole !== 'string') return { text: await prepareAndPublish($, sole.number) }
    const { lines, drift } = await checkAll($, 'now')
    // The check was asked for, so what it found is written now rather than at some later turn's end.
    if (drift.length > 0) {
      const note = turnEndNote(drift, `/${COMMAND} found writes the trackers lack.`)
      $.clock.after(0, () => {
        nudgeContext = note.context
        $.prompt.submit({ text: note.text }).catch(() => undefined)
      })
    }

    return { text: lines.join('\n') }
  })

  on('ui.render', { component: 'Pane', requestId: OVERVIEW }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)

    const entries = await indexEntries($)
    const now = await $.clock.now()
    const times = new Map<string, Times>()
    for (const root of new Set(entries.map(entry => entry.root))) times.set(root, (await $.store.get(`${TIMES}${root}`) ?? {}) as Times)

    return renderOverview({ Box, Text }, e.props.bodyColumns ?? e.viewport?.columns ?? 80, entries, showFinished, (root, story) => activeNote(times.get(root) ?? {}, story, now))
  })

  on('ui.close', async ($, e, next) => {
    if (e.id === OVERVIEW) {
      overviewTimer?.cancel()
      overviewTimer = undefined
    }

    return next(e)
  })

  // When the model publishes a tracker page, save its link and hand over the first rows.
  on('tool.call', { tool: 'Artifact' }, async ($, e, next) => {
    const result = await next(e)
    if (result.deny !== undefined || result.isError === true || (e.action ?? 'publish') !== 'publish' || e.asset === true) return result

    return withSavedLink($, result, e.file_path, result.text ?? '')
  })

  // The same through the `claude-artifacts` server, which a session may have in place of the Artifact tool.
  // Its publish cannot declare the database, and a read of a page without one can look like a deleted
  // page, so a new page's link is saved only once `declare_capabilities` has run. A republish keeps its own.
  on('tool.call', { tool: 'mcp__claude-artifacts__publish_files' }, async ($, e, next) => {
    const result = await next(e)
    const { files, slug } = e as { files?: unknown; slug?: unknown }
    const filePath = publishedPage(files)
    if (filePath === undefined || result.deny !== undefined || result.isError === true) return result
    const text = result.text ?? ''
    if (slug !== undefined) return withSavedLink($, result, filePath, text)
    for (const key of [/"slug":"([^"]+)"/.exec(text)?.[1], artifactUrlIn(text)]) if (key !== undefined) undeclared.set(key, { filePath, text })

    return result
  })
  on('tool.call', { tool: 'mcp__claude-artifacts__declare_capabilities' }, async ($, e, next) => {
    const result = await next(e)
    const page = undeclared.get(String((e as { slug?: unknown }).slug))
    if (page === undefined || result.deny !== undefined || result.isError === true) return result
    for (const [key, value] of undeclared) if (value.filePath === page.filePath) undeclared.delete(key)

    return withSavedLink($, result, page.filePath, page.text)
  })

  // The model each loop is answered by: the one it asked for while the step runs, then the one that answered.
  on('turn.step', async function* ($, e, next) {
    loopModels = recordStep(loopModels, e.agentId, { usage: { model: e.model } })
    const result = yield* next(e)
    loopModels = recordStep(loopModels, e.agentId, result)

    return result
  })

  // When the main loop's turn ends with a tracker behind, start a turn that brings it in line.
  on('turn.complete', async ($, e, next) => {
    loopModels = forgetLoop(loopModels, e.agentId)
    const result = await next(e)
    if (e.agentId === undefined && e.reason === 'answer') void nudge($).catch(() => undefined)

    return result
  })

  // After a tool call that writes, check the trackers if an epic doc or build-order file changed, and
  // tell the model what to write. The tracker is only ever written by the model's own ArtifactData calls.
  // The mod's own tool is answered here too: its name is not in the typed tool list a matcher takes.
  on('tool.call', async ($, e, next) => {
    if (String(e.tool) === `mcp__${$.plugin.name}__${TRACKER_TOOL}`) {
      try {
        return { result: await prepareForModel($, (e as unknown as { spec?: unknown }).spec) }
      } catch {
        return { deny: `${TRACKER_TOOL} failed; run /${COMMAND} with the spec's number instead.` }
      }
    }
    if (String(e.tool) === `mcp__${$.plugin.name}__${TIMES_TOOL}`) {
      try {
        return { result: await timesReportHere($) }
      } catch (error) {
        return { deny: `${TIMES_TOOL} failed: ${error instanceof Error ? error.message : String(error)}` }
      }
    }
    const result = await next(e)
    if (!WRITING_TOOLS.has(String(e.tool)) || result.deny !== undefined || result.isError === true) return result
    // The writer is recorded before the check, so a start this call made is credited to its loop.
    const model = modelOf(loopModels, e.agentId)
    if (model !== undefined) for (const name of writtenEpics(String(e.tool), e as { file_path?: unknown; command?: unknown })) writers[name] = model

    const found = await checkAll($, 'ifChanged').catch(() => null)
    // A drift that only moves criteria counts is left to the turn's end, where `nudge` asks for it.
    if (found === null || found.drift.every(d => d.isQuiet === true)) return result
    $.ui.toast(`Progress tracker out of date: ${found.lines.join(' · ')}`)

    return { ...result, context: [...(result.context ?? []), modelNote(found.drift)] }
  })
}
