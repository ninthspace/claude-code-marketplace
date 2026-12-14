import { watch, type FSWatcher } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { snapshot } from './snapshot.ts'
import type { Runner, Snapshot } from './snapshot.ts'
import type { ChunkReader } from './activity.ts'
import { findTranscript } from './activity.ts'
import { epicsFolder } from './cpm.ts'
import { readStage } from './stage.ts'

/** The timers the hub uses; a test passes a fake one to run time forward by hand. */
export type Clock = {
  setTimeout: (fn: () => void, ms: number) => unknown
  clearTimeout: (handle: unknown) => void
  setInterval: (fn: () => void, ms: number) => unknown
  clearInterval: (handle: unknown) => void
}

export const realClock: Clock = {
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: handle => clearTimeout(handle as NodeJS.Timeout),
  setInterval: (fn, ms) => setInterval(fn, ms),
  clearInterval: handle => clearInterval(handle as NodeJS.Timeout),
}

/** An open event stream: a server response, or a stand-in in a test. */
export type Stream = {
  write: (chunk: string) => unknown
  once: (event: 'close', listener: () => void) => unknown
}

/** A watched directory and the names in it that matter: exact names, or a pattern. */
type Watched = { names?: Set<string>; match?: RegExp }

export type HubOptions = {
  home: string
  run: Runner
  read?: ChunkReader
  clock?: Clock
  /** How long after a file change the snapshot is taken, so a burst of writes gives one. */
  debounceMs?: number
  /** How often the modification-time check runs, for a change a watch missed. */
  backstopMs?: number
}

export type Hub = {
  /** Sends the current snapshot to the stream, then every changed one until it closes. */
  subscribe: (stream: Stream) => Promise<void>
  /** The open event streams. */
  readonly streams: ReadonlySet<Stream>
  /** Takes a snapshot now, sends it when it differs from the last, and updates the watches. */
  refresh: () => Promise<void>
  /** How many modification-time checks have run. */
  readonly checks: number
  /** The directories watched now. */
  readonly watched: ReadonlyMap<string, Watched>
  close: () => void
}

const BUILD_ORDER = /-build-order\.json$/
const EPIC_DOC = /\.md$/

/**
 * Keeps the snapshot current and pushes each changed one to the open event streams. It watches
 * directories, not files (claude-monitor and editors may replace a file by rename, which a file
 * watch does not follow), filters their events by name, and every `backstopMs` compares the
 * modification times and sizes of the files that matter, so a change a watch missed is still sent.
 * The watched set is worked out again from each snapshot, so a session in a new repository brings
 * that repository's epic docs, build-order files and transcript into it. Stagekeeper writes no file
 * the hub watches, so each backstop check also reads the current stage and takes a snapshot when it
 * differs from the last one sent.
 */
export function createHub(opts: HubOptions): Hub {
  const clock = opts.clock ?? realClock
  const debounceMs = opts.debounceMs ?? 100
  const backstopMs = opts.backstopMs ?? 5000
  const monitorDir = join(opts.home, '.claude', 'monitor')
  const streams = new Set<Stream>()
  const watchers = new Map<string, FSWatcher>()
  let watched = new Map<string, Watched>([[monitorDir, { names: new Set(['sessions.json']) }]])
  let last: string | undefined
  let signature: string | undefined
  let stageSent: string | undefined
  let pending: unknown
  let running: Promise<void> | undefined
  let again = false
  let checks = 0
  let closed = false

  const send = (stream: Stream, json: string) => {
    try {
      stream.write(`data: ${json}\n\n`)
    } catch {
      streams.delete(stream)
    }
  }

  const take = async () => {
    const snap = await snapshot({ home: opts.home, run: opts.run, read: opts.read })
    if (closed) return
    const json = JSON.stringify(snap)
    stageSent = JSON.stringify(snap.stage ?? null)
    if (json !== last) {
      last = json
      for (const stream of streams) send(stream, json)
    }
    watched = await watchSet(opts.home, snap)
    if (closed) return
    rewatch()
    signature = await signatureOf(watched)
  }

  const refresh = (): Promise<void> => {
    if (running !== undefined) {
      again = true
      return running
    }
    running = (async () => {
      try {
        do {
          again = false
          await take()
        } while (again && !closed)
      } finally {
        running = undefined
      }
    })()

    return running
  }

  const schedule = () => {
    if (closed || pending !== undefined) return
    pending = clock.setTimeout(() => {
      pending = undefined
      refresh().catch(() => {})
    }, debounceMs)
  }

  const rewatch = () => {
    for (const [dir, watcher] of watchers) {
      if (!watched.has(dir)) {
        watcher.close()
        watchers.delete(dir)
      }
    }
    for (const dir of watched.keys()) {
      if (watchers.has(dir)) continue
      try {
        const watcher = watch(dir, (_event, name) => {
          const wanted = watched.get(dir)
          if (wanted !== undefined && (name === null || accepts(wanted, String(name)))) schedule()
        })
        watcher.on('error', () => {
          watcher.close()
          watchers.delete(dir)
        })
        watchers.set(dir, watcher)
      } catch {
        // A directory that does not exist yet is left to the backstop, and watched once a snapshot finds it.
      }
    }
  }

  // A check still waiting (on a stagekeeper that does not answer) skips the next, so checks never pile up.
  let checking = false
  const backstop = clock.setInterval(() => {
    checks++
    if (checking) return
    checking = true
    Promise.all([signatureOf(watched), readStage(opts.home, opts.run)])
      .then(([now, stage]) => {
        if (!closed && (now !== signature || JSON.stringify(stage ?? null) !== stageSent)) refresh().catch(() => {})
      })
      .catch(() => {})
      .finally(() => {
        checking = false
      })
  }, backstopMs)

  rewatch()
  refresh().catch(() => {})

  return {
    async subscribe(stream) {
      let isOpen = true
      stream.once('close', () => {
        isOpen = false
        streams.delete(stream)
      })
      if (last === undefined) await refresh()
      if (!isOpen || closed) return
      // Sent and added in one step, so the stream gets the current snapshot once and every later one.
      if (last !== undefined) send(stream, last)
      streams.add(stream)
    },
    get streams() {
      return streams
    },
    refresh,
    get checks() {
      return checks
    },
    get watched() {
      return watched
    },
    close() {
      closed = true
      clock.clearInterval(backstop)
      if (pending !== undefined) clock.clearTimeout(pending)
      for (const watcher of watchers.values()) watcher.close()
      watchers.clear()
      streams.clear()
    },
  }
}

function accepts(wanted: Watched, name: string): boolean {
  return (wanted.names?.has(name) ?? false) || (wanted.match?.test(name) ?? false)
}

/** The directories a snapshot's sessions depend on, each with the names in it that matter. */
async function watchSet(home: string, snap: Snapshot): Promise<Map<string, Watched>> {
  const set = new Map<string, Watched>([[join(home, '.claude', 'monitor'), { names: new Set(['sessions.json']) }]])
  const add = (dir: string, entry: Watched) => {
    const had = set.get(dir)
    if (had === undefined) return set.set(dir, entry)
    if (entry.names !== undefined) had.names = new Set([...(had.names ?? []), ...entry.names])
    if (entry.match !== undefined) had.match = entry.match
  }

  for (const group of snap.groups) {
    for (const section of group.cpm) {
      const epics = await epicsFolder(section.checkout)
      if (epics === undefined) continue
      add(epics, { match: EPIC_DOC })
      add(join(dirname(epics), 'specifications'), { match: BUILD_ORDER })
    }
    for (const row of group.rows) {
      if (row.sessionId === '') continue
      const transcript = await findTranscript(home, row.cwd, row.sessionId)
      if (transcript !== undefined) {
        add(dirname(transcript), { names: new Set([`${row.sessionId}.jsonl`]) })
        add(join(dirname(transcript), row.sessionId, 'subagents'), { match: /\.jsonl$/ })
      }
      add(join(home, '.claude', 'monitor', 'subagents', row.sessionId), { match: /^[^.]/ })
    }
  }

  return set
}

/** The modification times and sizes of the files that matter in each watched directory, as one string. */
async function signatureOf(watched: Map<string, Watched>): Promise<string> {
  const parts: string[] = []

  for (const [dir, wanted] of watched) {
    let names: string[]
    if (wanted.match === undefined) {
      names = [...(wanted.names ?? [])]
    } else {
      try {
        names = (await readdir(dir)).filter(name => accepts(wanted, name))
      } catch {
        names = []
      }
    }
    for (const name of names.sort()) {
      try {
        const info = await stat(join(dir, name))
        parts.push(`${dir}/${name}:${info.mtimeMs}:${info.size}`)
      } catch {
        parts.push(`${dir}/${name}:-`)
      }
    }
  }

  return parts.join('\n')
}
