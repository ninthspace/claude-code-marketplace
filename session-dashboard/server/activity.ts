import { open, readdir, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'

/** Reads at most `length` bytes of `path` from `position`; fewer at the end of the file. */
export type ChunkReader = (path: string, position: number, length: number) => Promise<Buffer>

export type Activity = { command?: string; tool?: string; at?: string }

export type ActivityResult = { activity: Activity; epic?: string; lastActive?: number }

/** What one transcript gives, read from its end. */
type TranscriptScan = { command?: string; tool?: string; at?: string; epic?: string }

/** Reads go back from the end in chunks of this many bytes. */
export const CHUNK = 256 * 1024

/** A transcript is read no further back than this many bytes from its end. */
export const CAP = 4 * 1024 * 1024

/** A subagent entry not stopped counts while it or its transcript changed this recently (claude-monitor's `staleAfter`). */
const STALE_AFTER_MS = 30 * 60 * 1000

/** A stopped entry counts while its transcript changed after the stop and this recently (claude-monitor's `continuedWithin`). */
const CONTINUED_WITHIN_MS = 10 * 1000

const EPIC_FILE = /-epic-.*\.md$/

/** The default reader: one positioned read of an open file. */
export const fileReader: ChunkReader = async (path, position, length) => {
  const handle = await open(path, 'r')

  try {
    const buffer = Buffer.alloc(length)
    const { bytesRead } = await handle.read(buffer, 0, length, position)
    return bytesRead === length ? buffer : buffer.subarray(0, bytesRead)
  } finally {
    await handle.close()
  }
}

/** Scans kept by transcript path while the file's size and modification time are unchanged. */
const scans = new Map<string, { size: number; mtimeMs: number; scan: TranscriptScan }>()

/** Drops the cached scans of every transcript not in `paths`, so the cache holds only the live sessions' transcripts. */
export function pruneActivityCache(paths: Set<string>): void {
  for (const path of scans.keys()) {
    if (!paths.has(path)) scans.delete(path)
  }
}

/**
 * What a session is doing: the latest typed slash command and epic-doc write from its transcript,
 * and the latest tool call from its live subagent whose transcript changed last, else from the
 * transcript. A missing, empty or unparseable transcript gives no activity.
 */
export async function readActivity(
  transcriptPath: string,
  subagentDir: string,
  opts: { read?: ChunkReader; seen?: Set<string> } = {},
): Promise<ActivityResult> {
  const read = opts.read ?? fileReader
  const main = await scanFile(transcriptPath, read, opts.seen)
  const sub = await liveSubagent(subagentDir)
  const subScan = sub === undefined ? undefined : await scanFile(sub.path, read, opts.seen)
  const fromSub = subScan?.scan.tool !== undefined

  const activity: Activity = {}
  if (main?.scan.command !== undefined) activity.command = main.scan.command
  const tool = fromSub ? subScan?.scan : main?.scan
  if (tool?.tool !== undefined) activity.tool = tool.tool
  if (tool?.at !== undefined) activity.at = tool.at

  const result: ActivityResult = { activity }
  if (main?.scan.epic !== undefined) result.epic = main.scan.epic
  const times = [main?.mtimeMs, subScan?.mtimeMs].filter((t): t is number => t !== undefined)
  if (times.length > 0) result.lastActive = Math.max(...times)

  return result
}

/** A transcript's scan, from the cache while its size and modification time are unchanged; undefined when it cannot be read. */
async function scanFile(path: string, read: ChunkReader, seen?: Set<string>): Promise<{ mtimeMs: number; scan: TranscriptScan } | undefined> {
  let info

  try {
    info = await stat(path)
  } catch {
    return undefined
  }
  if (!info.isFile()) return undefined
  seen?.add(path)

  const cached = scans.get(path)
  if (cached !== undefined && cached.size === info.size && cached.mtimeMs === info.mtimeMs) return { mtimeMs: info.mtimeMs, scan: cached.scan }

  let scan: TranscriptScan
  try {
    scan = await scanBackwards(path, info.size, read)
  } catch {
    return { mtimeMs: info.mtimeMs, scan: {} }
  }
  scans.set(path, { size: info.size, mtimeMs: info.mtimeMs, scan })

  return { mtimeMs: info.mtimeMs, scan }
}

/**
 * Reads a transcript from its end in chunks of at most `CHUNK` bytes, holding one chunk and the
 * partial line before it, until it has the latest command, tool call and epic write or has read `CAP`.
 * A line split across chunks is joined as bytes, so a multi-byte character split there survives.
 */
async function scanBackwards(path: string, size: number, read: ChunkReader): Promise<TranscriptScan> {
  const scan: TranscriptScan = {}
  let position = size
  let carry = Buffer.alloc(0)
  let total = 0
  let isEnd = true

  while (position > 0 && total < CAP) {
    const length = Math.min(CHUNK, position, CAP - total)
    position -= length
    const chunk = await read(path, position, length)
    total += length

    let bytes = carry.length === 0 ? chunk : Buffer.concat([chunk, carry])
    let end = bytes.length

    // A transcript that does not end with a newline ends in a line still being written: skip it.
    if (isEnd) {
      isEnd = false
      const last = bytes.lastIndexOf(0x0a)
      if (bytes.length > 0 && bytes[bytes.length - 1] !== 0x0a) {
        if (last === -1 && position > 0) {
          carry = Buffer.alloc(0)
          isEnd = true
          continue
        }
        end = last === -1 ? 0 : last
      }
    }

    // Lines from the end back to the first newline; what lies before it is a partial line, kept as a copy.
    while (end > 0) {
      const start = bytes.lastIndexOf(0x0a, end - 1)
      if (start === -1 && position > 0) break
      const line = bytes.subarray(start + 1, end)
      end = start === -1 ? 0 : start
      if (line.length > 0) take(line.toString('utf8'), scan)
      if (scan.command !== undefined && scan.tool !== undefined && scan.epic !== undefined) return scan
    }

    carry = Buffer.from(bytes.subarray(0, end))
    bytes = Buffer.alloc(0)
  }

  return scan
}

/** Fills whatever `scan` still lacks from one transcript line, read newest first. */
function take(text: string, scan: TranscriptScan): void {
  if (!text.includes('"type"')) return
  let line: { type?: unknown; timestamp?: unknown; origin?: { kind?: unknown }; message?: { content?: unknown } }

  try {
    line = JSON.parse(text)
  } catch {
    return
  }
  if (line === null || typeof line !== 'object') return

  const content = line.message?.content

  // A command the user typed is a line that opens with its tags and carries no `origin` or `{ kind: 'human' }`.
  // One a plugin or a peer sent carries another kind; a compaction summary quotes the tags inside its text.
  const isTyped = line.origin === undefined || line.origin === null || line.origin.kind === 'human'
  if (line.type === 'user' && isTyped && scan.command === undefined && typeof content === 'string' && content.trimStart().startsWith('<command-')) {
    const name = /<command-name>([^<]*)<\/command-name>/.exec(content)?.[1]?.trim() ?? ''
    const args = /<command-args>([^<]*)<\/command-args>/.exec(content)?.[1]?.trim() ?? ''
    if (name !== '') scan.command = args === '' ? name : `${name} ${args}`
  }

  if (line.type !== 'assistant' || !Array.isArray(content)) return
  const calls = content.filter((block): block is { type: 'tool_use'; name: string; input?: Record<string, unknown> } =>
    block !== null && typeof block === 'object' && block.type === 'tool_use' && typeof block.name === 'string')

  for (const call of [...calls].reverse()) {
    if (scan.tool === undefined) {
      scan.tool = describe(call.name, call.input ?? {})
      if (typeof line.timestamp === 'string') scan.at = line.timestamp
    }
    if (scan.epic === undefined && (call.name === 'Edit' || call.name === 'Write')) {
      const file = call.input?.file_path
      if (typeof file === 'string' && EPIC_FILE.test(basename(file))) scan.epic = basename(file, '.md')
    }
  }
}

/** A tool call as a short description. */
function describe(name: string, input: Record<string, unknown>): string {
  const text = (key: string) => (typeof input[key] === 'string' ? (input[key] as string) : undefined)

  if (name === 'Bash') return text('description') ?? (text('command') ?? '').slice(0, 60)
  if (name === 'Skill') return `Skill: ${text('skill') ?? ''}`
  if (name === 'Agent' || name === 'Task') return `Agent: ${text('description') ?? ''}`
  const target = text('file_path') ?? text('pattern')

  return target === undefined ? name : `${name} ${basename(target)}`
}

/**
 * The transcript of the session's live subagent whose transcript changed last, by claude-monitor's
 * rule (`SubagentCounter.swift`): an entry not stopped counts while it or its transcript changed
 * within 30 minutes; a stopped one (named `{id}.stopped`, its modification time the stop) while its
 * transcript changed after the stop and within 10 seconds. An entry's content is its transcript's path;
 * an entry whose transcript is missing is passed over.
 */
async function liveSubagent(dir: string): Promise<{ path: string; mtimeMs: number } | undefined> {
  let names: string[]

  try {
    names = await readdir(dir)
  } catch {
    return undefined
  }

  const now = Date.now()
  let chosen: { path: string; mtimeMs: number } | undefined

  for (const name of names) {
    if (name.startsWith('.')) continue
    const entry = join(dir, name)
    let entryTime: number
    let path: string
    let transcriptTime: number

    try {
      const info = await stat(entry)
      if (!info.isFile()) continue
      entryTime = info.mtimeMs
      path = (await fileReader(entry, 0, 4096)).toString('utf8').trim()
      if (path === '') continue
      transcriptTime = (await stat(path)).mtimeMs
    } catch {
      continue
    }

    const isLive = name.endsWith('.stopped')
      ? transcriptTime > entryTime && now - transcriptTime <= CONTINUED_WITHIN_MS
      : now - entryTime <= STALE_AFTER_MS || now - transcriptTime <= STALE_AFTER_MS
    if (isLive && (chosen === undefined || transcriptTime > chosen.mtimeMs)) chosen = { path, mtimeMs: transcriptTime }
  }

  return chosen
}

/** A session's transcript: `{home}/.claude/projects/{slug}/{sessionId}.jsonl`, else the first `projects/*` folder holding it. */
export async function findTranscript(home: string, cwd: string, sessionId: string): Promise<string | undefined> {
  const projects = join(home, '.claude', 'projects')
  const file = `${sessionId}.jsonl`
  const slugged = join(projects, cwd.replace(/[/.]/g, '-'), file)

  if (await isFile(slugged)) return slugged

  let folders: string[]
  try {
    folders = (await readdir(projects)).sort()
  } catch {
    return undefined
  }
  for (const folder of folders) {
    const path = join(projects, folder, file)
    if (await isFile(path)) return path
  }

  return undefined
}

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}
