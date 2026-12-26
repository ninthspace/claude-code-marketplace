import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { readCpm, epicsFolder, pruneCache } from './cpm.ts'
import type { CpmSection } from './cpm.ts'
import { readActivity, findTranscript, pruneActivityCache } from './activity.ts'
import type { Activity, ActivityResult, ChunkReader } from './activity.ts'
import type { Reply } from './reply.ts'

/** Runs a command with arguments and no shell, resolving with its standard output. */
export type Runner = (command: string, args: string[], opts: { cwd: string }) => Promise<{ stdout: string }>

/** One session as claude-monitor writes it in `sessions.json`. */
type MonitorSession = {
  pid: number
  sessionId?: string
  cwd: string
  title?: string | null
  state?: string
  waitingFor?: string | null
  subagents?: number | null
}

export type Row = {
  pid: number
  sessionId: string
  title: string
  state: string
  waitingFor: string | null
  subagents: number | null
  cwd: string
  /** The top level of the checkout the session runs in, as git gives it: the key of its cpm section. */
  checkout: string
  branch?: string
  /** What the session is doing now, from its transcript and its live subagent's; a waiting session's own call. */
  activity: Activity
  /** The file stem of the epic doc the session last wrote. */
  epic?: string
  /** Milliseconds since the epoch: the newer modification time of its transcript and its live subagent's. */
  lastActive?: number
  /** Milliseconds since the epoch: when the session entered its `state`, by Claude Code's session file. */
  since?: number
  /** What the session last said in its current turn, never a subagent's words. */
  reply?: Reply
}

/** A repository's sessions, and one cpm section for each worktree they run in that has cpm-next docs. */
export type Group = { repo: string; rows: Row[]; cpm: CpmSection[] }

export type Snapshot = { monitor: 'running' | 'not-running' | 'unreadable'; groups: Group[] }

/** The default runner: `execFile`, which starts the command directly with no shell. */
export const execRunner: Runner = (command, args, opts) =>
  new Promise((resolve, reject) => {
    execFile(command, args, { cwd: opts.cwd, encoding: 'utf8' }, (error, stdout) => {
      if (error) reject(error)
      else resolve({ stdout })
    })
  })

/** The last good snapshot for each home, returned while `sessions.json` cannot be parsed. */
const lastGood = new Map<string, Snapshot>()

/** A `since` given to a row, with the session and state it was given for. */
type Held = { sessionId: string; state: string; since: number }

/** For each home, the last `since` given to each pid listed in its last snapshot. */
const heldSince = new Map<string, Map<number, Held>>()

/**
 * Every live session from claude-monitor's `sessions.json` under `home`, grouped by repository.
 * A missing file, or one whose `appPid` is not a live process, is stale and gives no groups.
 */
export async function snapshot(opts: { home: string; run?: Runner; read?: ChunkReader }): Promise<Snapshot> {
  const run = opts.run ?? execRunner
  let text: string

  try {
    text = await readFile(join(opts.home, '.claude', 'monitor', 'sessions.json'), 'utf8')
  } catch {
    heldSince.delete(opts.home)
    return { monitor: 'not-running', groups: [] }
  }

  let data: { appPid?: unknown; sessions?: unknown }

  try {
    data = JSON.parse(text)
    if (data === null || typeof data !== 'object' || !Array.isArray(data.sessions)) throw new Error('not a sessions file')
  } catch {
    return lastGood.get(opts.home) ?? { monitor: 'unreadable', groups: [] }
  }

  if (!isAlive(data.appPid)) {
    heldSince.delete(opts.home)
    return { monitor: 'not-running', groups: [] }
  }

  const sessions = (data.sessions as MonitorSession[]).filter(s => s !== null && typeof s === 'object' && Number.isInteger(s.pid) && typeof s.cwd === 'string')
  const transcripts = new Set<string>()
  const located = await Promise.all(sessions.map(async s => ({
    session: s,
    place: await locate(s.cwd, run),
    found: await sessionActivity(opts.home, s, opts.read, transcripts),
    file: await readSessionFile(opts.home, s.pid),
  })))
  pruneActivityCache(transcripts)
  const held = heldSince.get(opts.home)
  const holding = new Map<number, Held>()
  const byRepo = new Map<string, Row[]>()
  const checkouts = new Map<string, Map<string, string | undefined>>()

  for (const { session, place, found, file } of located) {
    const row: Row = {
      pid: session.pid,
      sessionId: session.sessionId ?? '',
      title: session.title ?? '',
      state: session.state ?? '',
      waitingFor: session.waitingFor ?? null,
      subagents: session.subagents ?? null,
      cwd: session.cwd,
      checkout: place.checkout,
      activity: found.activity,
    }
    if (found.epic !== undefined) row.epic = found.epic
    if (found.lastActive !== undefined) row.lastActive = found.lastActive
    if (found.reply !== undefined) row.reply = found.reply
    if (place.branch !== undefined) row.branch = place.branch
    const { since, hold } = sinceOf(row, file, held?.get(row.pid))
    if (since !== undefined) row.since = since
    if (hold !== undefined) holding.set(row.pid, hold)
    const rows = byRepo.get(place.repo) ?? []
    rows.push(row)
    byRepo.set(place.repo, rows)
    const trees = checkouts.get(place.repo) ?? new Map<string, string | undefined>()
    trees.set(place.checkout, place.checkoutBranch)
    checkouts.set(place.repo, trees)
  }

  const folders = new Set<string>()
  const groups = (await Promise.all([...byRepo].map(async ([repo, rows]) => ({
    repo,
    rows: rows.sort(compareRows),
    cpm: await cpmSections(checkouts.get(repo) ?? new Map(), folders),
  })))).sort(compareGroups)
  pruneCache(folders)
  heldSince.set(opts.home, holding)
  const result: Snapshot = { monitor: 'running', groups }

  lastGood.set(opts.home, result)

  return result
}

/** What the dashboard reads of `~/.claude/sessions/{pid}.json`, which Claude Code writes for each session. */
type SessionFile = { sessionId: string; status?: unknown; statusUpdatedAt: number }

/** A pid's session file; undefined when it is missing, not JSON, or has no session id or numeric `statusUpdatedAt`. */
async function readSessionFile(home: string, pid: number): Promise<SessionFile | undefined> {
  try {
    const file = JSON.parse(await readFile(join(home, '.claude', 'sessions', `${pid}.json`), 'utf8'))
    return typeof file?.sessionId === 'string' && typeof file.statusUpdatedAt === 'number' ? file : undefined
  } catch {
    return undefined
  }
}

/**
 * When a row entered its state, and what to hold for its pid. Claude Code writes its session file
 * before claude-monitor writes `sessions.json`, so while the file's status is ahead of the row's
 * state the row keeps the `since` last given for the same session and state. claude-monitor turns an
 * idle session whose reply asked a question into a waiting one, and its file still says `idle`.
 */
function sinceOf(row: Row, file: SessionFile | undefined, held: Held | undefined): { since?: number; hold?: Held } {
  const { sessionId, state } = row
  const hold = held?.sessionId === sessionId && held.state === state ? held : undefined
  if (file === undefined || file.sessionId !== sessionId) return { hold }

  const isAgreed = file.status === state || (state === 'waiting' && row.waitingFor === 'question' && file.status === 'idle')
  if (!isAgreed) return { since: hold?.since, hold }

  return { since: file.statusUpdatedAt, hold: { sessionId, state, since: file.statusUpdatedAt } }
}

/** A session's activity from its transcript and its subagent store; none when it has no session id or transcript. */
async function sessionActivity(home: string, session: MonitorSession, read: ChunkReader | undefined, seen: Set<string>): Promise<ActivityResult> {
  const sessionId = session.sessionId
  if (typeof sessionId !== 'string' || !/^[\w-]+$/.test(sessionId)) return { activity: {} }

  const transcript = await findTranscript(home, session.cwd, sessionId)
  const subagents = join(home, '.claude', 'monitor', 'subagents', sessionId)
  const isOwnCall = session.state === 'waiting'
  const options = read === undefined ? { seen, isOwnCall } : { read, seen, isOwnCall }

  return await readActivity(transcript ?? join(home, '.claude', 'projects', '-', `${sessionId}.jsonl`), subagents, options)
}

/** Whether `pid` names a live process: `ESRCH` means gone, `EPERM` means alive but another user's. */
export function isAlive(pid: unknown): boolean {
  if (typeof pid !== 'number' || !Number.isInteger(pid) || pid <= 0) return false

  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}

const isWaiting = (row: Row) => row.state === 'waiting'

const compareText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Waiting rows first, then by title, then by pid. */
function compareRows(a: Row, b: Row): number {
  return Number(isWaiting(b)) - Number(isWaiting(a)) || compareText(a.title, b.title) || a.pid - b.pid
}

/** Groups holding a waiting row first, then by repository path. */
function compareGroups(a: Group, b: Group): number {
  return Number(b.rows.some(isWaiting)) - Number(a.rows.some(isWaiting)) || compareText(a.repo, b.repo)
}

async function git(run: Runner, cwd: string, ...args: string[]): Promise<string | undefined> {
  try {
    return (await run('git', args, { cwd })).stdout.trim()
  } catch {
    return undefined
  }
}

/**
 * One cpm section per checkout that has cpm-next docs, read from that checkout's own `docs/`, sorted
 * by path and labelled with the checkout's branch. Adds each epics folder read to `folders`.
 */
async function cpmSections(trees: Map<string, string | undefined>, folders: Set<string>): Promise<CpmSection[]> {
  const sections: CpmSection[] = []

  for (const [checkout, branch] of [...trees].sort(([a], [b]) => compareText(a, b))) {
    const folder = await epicsFolder(checkout)
    if (folder !== undefined) folders.add(folder)
    const section = await readCpm(checkout)
    if (section === undefined) continue
    if (branch !== undefined) section.branch = branch
    sections.push(section)
  }

  return sections
}

/**
 * The repository a `cwd` belongs to (the parent of its absolute git common dir, so a linked worktree
 * groups under its main repository) and the branch to show beside it. Outside git, or when `cwd` is
 * gone, the repository and checkout are the `cwd` itself with no branch. Read afresh on every snapshot, so a
 * checkout shows on the next one.
 */
async function locate(cwd: string, run: Runner): Promise<Place> {
  const dirs = await git(run, cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir', '--git-dir', '--show-toplevel')
  const [commonDir, gitDir, checkout] = dirs?.split('\n') ?? []

  if (!commonDir || !gitDir || !checkout) return { repo: cwd, checkout: cwd }

  const repo = dirname(commonDir)
  const branch = await git(run, cwd, 'symbolic-ref', '--quiet', '--short', 'HEAD')

  if (branch === undefined || branch === '') {
    const commit = await git(run, cwd, 'rev-parse', '--short', 'HEAD')
    return commit ? { repo, checkout, branch: commit, checkoutBranch: commit } : { repo, checkout }
  }

  const linked = gitDir !== commonDir
  if (linked || branch !== (await defaultBranch(run, cwd))) return { repo, checkout, branch, checkoutBranch: branch }

  return { repo, checkout, checkoutBranch: branch }
}

/**
 * Where a session runs: its group, its worktree's top level (the `cwd` outside git), the branch shown
 * on its row, and the checkout's branch (or short commit) that labels its cpm section.
 */
type Place = { repo: string; checkout: string; branch?: string; checkoutBranch?: string }

/** `origin/HEAD`'s target when it exists, otherwise `main` when that branch exists, otherwise `master`. */
async function defaultBranch(run: Runner, cwd: string): Promise<string> {
  const originHead = await git(run, cwd, 'symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD')
  if (originHead) return originHead.replace(/^origin\//, '')

  return (await git(run, cwd, 'show-ref', '--verify', '--quiet', 'refs/heads/main')) !== undefined ? 'main' : 'master'
}
