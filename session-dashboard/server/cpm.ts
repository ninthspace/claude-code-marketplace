import { readdir, readFile, stat } from 'node:fs/promises'
import { join, basename, dirname } from 'node:path'

// Reads cpm-next epic docs as the contract (`cpm-next/shared/artifacts.md`) defines them, tolerantly:
// field case, trailing hard-break spaces and `Done` for `Complete` all pass, and stories of Complete,
// Superseded and Withdrawn epics are not listed. Follows the reading rules of `whats-next/hooks/plan.ts`;
// plugins in this repository import nothing from each other.

export type CpmStory = {
  epic: string
  story: number
  title: string
  kind: 'in-progress' | 'blocked' | 'waiting'
  /** The reason after ` — blocked:`, on a blocked story. */
  reason?: string
}

export type CpmSection = { checkout: string; branch?: string; stories: CpmStory[]; decisions: string[] }

type Criterion = { tag: string; hasEvidence: boolean; hasNotMet: boolean; hasWaitingLine: boolean }

type ParsedStory = {
  number: number
  title: string
  /** The whole status value before any ` — `. */
  status: string
  blockedReason?: string
  blockedBy: string[]
  criteria: Criterion[]
  hasLegacyEvidence: boolean
}

export type ParsedEpic = { stem: string; status: string; blockedBy: string[]; stories: ParsedStory[] }

/** Parsed epics by path, kept while the file's modification time and size are unchanged. */
export type EpicCache = Map<string, { mtimeMs: number; size: number; epic: ParsedEpic }>

/** The cache `readCpm` and `pruneCache` use when given none; the server's for its whole life. */
export const defaultCache: EpicCache = new Map()

const FIELD = /^\*\*([A-Za-z ]+)\*\*:\s*(.*?)\s*$/

const STATUSES = ['Pending', 'In Progress', 'Complete', 'Superseded', 'Withdrawn']

/** A status value read as the contract defines it: the value before any ` — `, any case, with `Done` read as `Complete`. */
function statusOf(raw: string): string {
  const value = raw.split(' — ')[0]?.trim() ?? ''
  if (/^done$/i.test(value)) return 'Complete'

  return STATUSES.find(status => status.toLowerCase() === value.toLowerCase()) ?? value
}

function blockersOf(raw: string): string[] {
  const value = raw.trim()
  if (value === '' || /^[—–-]+$/.test(value) || /^none$/i.test(value)) return []

  return value.split(/[,;]/).map(item => item.trim()).filter(item => item !== '')
}

/** A criterion's tag: its last backticked word, when that is a bracketed one. */
function tagOf(text: string): string {
  const last = [...text.matchAll(/`([^`]*)`/g)].at(-1)?.[1]

  return last !== undefined && /^\[[\w-]+\]$/.test(last) ? last.slice(1, -1).toLowerCase() : ''
}

export function parseEpic(stem: string, text: string): ParsedEpic {
  const epic: ParsedEpic = { stem, status: 'Pending', blockedBy: [], stories: [] }
  const stories: (ParsedStory & { hasNumber: boolean })[] = []
  let story: (ParsedStory & { hasNumber: boolean }) | null = null
  let inTask = false
  let inCriteria = false
  let criterion: Criterion | null = null
  let criterionText = ''

  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      story = { number: 0, title: line.slice(3).trim(), status: 'Pending', blockedBy: [], criteria: [], hasLegacyEvidence: false, hasNumber: false }
      stories.push(story)
      inTask = false
      inCriteria = false
      criterion = null
      continue
    }
    if (line.startsWith('### ')) {
      inTask = true
      inCriteria = false
      criterion = null
      continue
    }
    if (story !== null && !inTask) {
      if (/^\*\*Acceptance Criteria\*\*:/i.test(line)) { inCriteria = true; continue }
      if (inCriteria) {
        if (line.startsWith('- ')) {
          criterionText = line.slice(2)
          criterion = { tag: tagOf(line), hasEvidence: false, hasNotMet: false, hasWaitingLine: false }
          story.criteria.push(criterion)
          continue
        }
        if (criterion !== null && /^\s+-\s+/.test(line)) {
          if (/^\s+-\s+Evidence\b/i.test(line)) criterion.hasEvidence = true
          else if (/^\s+-\s+Not met:/i.test(line)) criterion.hasNotMet = true
          else if (/^\s+-\s+Waiting on user:/i.test(line)) criterion.hasWaitingLine = true
          continue
        }
        // An indented line that is not a sub-bullet continues the criterion, so its last backticked word is the tag.
        if (criterion !== null && /^\s+\S/.test(line)) {
          criterionText += ` ${line.trim()}`
          criterion.tag = tagOf(criterionText)
          continue
        }
        if (line.startsWith('---')) inCriteria = false
      }
    }

    const field = FIELD.exec(line)
    if (field === null || inTask) continue
    const name = (field[1] ?? '').trim().toLowerCase()
    const value = field[2] ?? ''

    if (story !== null) {
      if (name === 'story') { story.number = Number.parseInt(value, 10); story.hasNumber = true }
      if (name === 'status') {
        story.status = statusOf(value)
        const blocked = /—\s*blocked:\s*(.*)$/i.exec(value)
        if (blocked !== null) story.blockedReason = (blocked[1] ?? '').trim()
      }
      if (name === 'blocked by') story.blockedBy = blockersOf(value)
      if (name === 'evidence') story.hasLegacyEvidence = true
    } else {
      if (name === 'status') epic.status = statusOf(value)
      if (name === 'blocked by') epic.blockedBy = blockersOf(value)
    }
  }

  // A "## " section without a **Story** field is prose, not a story.
  epic.stories = stories.filter(s => s.hasNumber && !Number.isNaN(s.number)).map(({ hasNumber: _, ...s }) => s)

  return epic
}

const isComplete = (status: string) => status === 'Complete'

function epicComplete(epic: ParsedEpic): boolean {
  if (epic.status === 'Superseded' || epic.status === 'Withdrawn') return false

  return isComplete(epic.status) || (epic.stories.length > 0 && epic.stories.every(s => isComplete(s.status)))
}

/** Whether every item a story's and its epic's `**Blocked by**` names is Complete (the contract's unblocked rule). */
function isUnblocked(story: ParsedStory, epic: ParsedEpic, epics: ParsedEpic[]): boolean {
  const epicByName = (name: string) => {
    const prefix = name.replace(/^epic\s+/i, '').trim()

    return epics.find(e => e.stem === prefix || e.stem.startsWith(`${prefix}-`) || e.stem.split('-epic-')[0] === prefix)
  }
  const itemComplete = (item: string) => {
    const intra = /^story\s+(\d+)$/i.exec(item)
    if (intra !== null) {
      const other = epic.stories.find(s => s.number === Number(intra[1]))
      return other !== undefined && isComplete(other.status)
    }
    const other = epicByName(item)
    return other !== undefined && epicComplete(other)
  }

  return story.blockedBy.every(itemComplete) && epic.blockedBy.every(item => {
    const other = epicByName(item)
    return other !== undefined && epicComplete(other)
  })
}

/**
 * Waiting on the user, as the contract defines it: unblocked, not marked blocked, no `Not met` line,
 * and at least one criterion without Evidence, every such one `[user]` or carrying `- Waiting on user:`.
 */
function isWaitingOnUser(story: ParsedStory, epic: ParsedEpic, epics: ParsedEpic[]): boolean {
  if (isComplete(story.status) || story.blockedReason !== undefined || story.hasLegacyEvidence) return false
  if (story.criteria.some(c => c.hasNotMet)) return false
  const open = story.criteria.filter(c => !c.hasEvidence)

  return open.length > 0 && open.every(c => c.tag === 'user' || c.hasWaitingLine) && isUnblocked(story, epic, epics)
}

/**
 * The stories a cpm section lists, each once, as blocked, else waiting on the user (which a story
 * keeps whatever its status), else In Progress. Stories of Complete, Superseded and Withdrawn epics are left out.
 */
export function listStories(epics: ParsedEpic[]): CpmStory[] {
  const listed: CpmStory[] = []

  for (const epic of epics) {
    if (['Complete', 'Superseded', 'Withdrawn'].includes(epic.status)) continue
    for (const story of epic.stories) {
      const base = { epic: epic.stem, story: story.number, title: story.title }
      if (story.blockedReason !== undefined) listed.push({ ...base, kind: 'blocked', reason: story.blockedReason })
      else if (isWaitingOnUser(story, epic, epics)) listed.push({ ...base, kind: 'waiting' })
      else if (story.status === 'In Progress') listed.push({ ...base, kind: 'in-progress' })
    }
  }

  return listed
}

async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory()
  } catch {
    return false
  }
}

/** The docs folder a checkout's cpm-next files live in: `docs/` when it has `epics/`, else `docs/cpm/`. */
async function docsRoot(checkout: string): Promise<string | undefined> {
  for (const root of [join(checkout, 'docs'), join(checkout, 'docs', 'cpm')]) {
    if (await isDirectory(join(root, 'epics'))) return root
  }

  return undefined
}

/** Every entry of every `*-build-order.json` `decisions` list in `folder`; a file that is missing or invalid gives none. */
async function readDecisions(folder: string): Promise<string[]> {
  let names: string[]

  try {
    names = (await readdir(folder)).filter(name => name.endsWith('-build-order.json')).sort()
  } catch {
    return []
  }

  const decisions: string[] = []
  for (const name of names) {
    try {
      const data = JSON.parse(await readFile(join(folder, name), 'utf8'))
      if (Array.isArray(data?.decisions)) decisions.push(...data.decisions.map((entry: unknown) => String(entry)))
    } catch {
      // An unreadable or invalid build-order file contributes nothing.
    }
  }

  return decisions
}

/**
 * Drops the cached parses of every epics folder not in `folders`, so the cache holds only the
 * checkouts the latest snapshot read, not every worktree ever seen.
 */
export function pruneCache(folders: Set<string>, cache: EpicCache = defaultCache): void {
  for (const path of cache.keys()) {
    if (!folders.has(dirname(path))) cache.delete(path)
  }
}

/** The epics folder a checkout's section is read from, or undefined when it has no cpm-next docs. */
export async function epicsFolder(checkout: string): Promise<string | undefined> {
  const root = await docsRoot(checkout)

  return root === undefined ? undefined : join(root, 'epics')
}

/**
 * The cpm section of one checkout, or undefined when it has no cpm-next docs. Epics are parsed only
 * when their modification time or size changed since the cache last held them; `onParse` is told of
 * each parse.
 */
export async function readCpm(
  checkout: string,
  opts: { cache?: EpicCache; onParse?: (path: string) => void } = {},
): Promise<CpmSection | undefined> {
  const root = await docsRoot(checkout)
  if (root === undefined) return undefined

  const cache = opts.cache ?? defaultCache
  const folder = join(root, 'epics')
  let names: string[]

  try {
    names = (await readdir(folder)).filter(name => name.endsWith('.md') && name.includes('-epic-')).sort()
  } catch {
    names = []
  }

  const seen = new Set<string>()
  const epics: ParsedEpic[] = []

  for (const name of names) {
    const path = join(folder, name)
    let info

    try {
      info = await stat(path)
    } catch {
      continue
    }

    seen.add(path)
    const cached = cache.get(path)
    if (cached !== undefined && cached.mtimeMs === info.mtimeMs && cached.size === info.size) {
      epics.push(cached.epic)
      continue
    }

    let text: string
    try {
      text = await readFile(path, 'utf8')
    } catch {
      continue
    }

    opts.onParse?.(path)
    const epic = parseEpic(basename(name, '.md'), text)
    cache.set(path, { mtimeMs: info.mtimeMs, size: info.size, epic })
    epics.push(epic)
  }

  // A deleted epic drops out of the cache.
  for (const path of cache.keys()) {
    if (path.startsWith(`${folder}/`) && !seen.has(path)) cache.delete(path)
  }

  return { checkout, stories: listStories(epics), decisions: await readDecisions(join(root, 'specifications')) }
}
