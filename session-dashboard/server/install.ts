/**
 * Where the session-dashboard server to run lives. A copy of this file is written to
 * `~/Library/Application Support/session-dashboard/resolve.ts` each time the server starts, and
 * `launch.sh` runs that copy, so this file imports nothing but Node's own modules.
 *
 * Run as `node resolve.ts`: prints the install directory, or nothing when there is none.
 */
import { execFileSync } from 'node:child_process'
import { closeSync, existsSync, fstatSync, openSync, readFileSync, readSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, sep } from 'node:path'

const ENTRY = 'session-dashboard@ninthspace-marketplace'

/** `{home}/Library/Application Support/session-dashboard`, where the launcher and its files live. */
export const supportDir = (home: string): string => join(home, 'Library', 'Application Support', 'session-dashboard')

/** The port the server listens on (`main.ts`'s default; the LaunchAgent sets no other). */
export const PORT = 4777

/** The LaunchAgent's label, and the plist `install` writes. */
export const LABEL = 'local.session-dashboard'
export const plistPath = (home: string): string => join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`)

/** `{home}/Library/Logs/session-dashboard`, where launchd writes the server's output. */
export const logDir = (home: string): string => join(home, 'Library', 'Logs', 'session-dashboard')

/** The real path of `path`, or `undefined` when it does not exist. */
function real(path: string): string | undefined {
  try {
    return realpathSync(path)
  } catch {
    return undefined
  }
}

/** `dir`'s real path when it holds `server/main.ts`. */
function serverAt(dir: string): string | undefined {
  const path = real(dir)

  return path !== undefined && existsSync(join(path, 'server', 'main.ts')) ? path : undefined
}

/**
 * The user-scope session-dashboard entry's `installPath` as `installed_plugins.json` gives it:
 * `{ ok: true, path }`, `path` undefined when there is no such entry or no file, and `{ ok: false }`
 * when the file cannot be parsed (as while another process rewrites it).
 */
export function readEntry(home: string): { ok: true; path: string | undefined } | { ok: false } {
  let text: string

  try {
    text = readFileSync(join(home, '.claude', 'plugins', 'installed_plugins.json'), 'utf8')
  } catch {
    return { ok: true, path: undefined }
  }

  let data: { plugins?: Record<string, unknown> }

  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false }
  }

  const entries = data?.plugins?.[ENTRY]
  if (!Array.isArray(entries)) return { ok: true, path: undefined }
  const entry = entries.find(e => e !== null && typeof e === 'object' && e.scope === 'user' && typeof e.installPath === 'string')

  return { ok: true, path: entry?.installPath }
}

/**
 * The directory to run the server from: the checkout named in `{support}/from` when there is one,
 * otherwise the real path of the user-scope plugin entry's `installPath`, kept only when it lies
 * under `{home}/.claude/plugins/cache/`. Either must hold `server/main.ts`. Gives `undefined` when
 * none qualifies, including when `from` names a directory without the server.
 */
export function resolveInstall(home: string): string | undefined {
  const fromFile = join(supportDir(home), 'from')

  if (existsSync(fromFile)) {
    let from: string

    try {
      from = readFileSync(fromFile, 'utf8').trim()
    } catch {
      return undefined
    }

    return from === '' ? undefined : serverAt(from)
  }

  const entry = readEntry(home)
  if (!entry.ok || entry.path === undefined) return undefined
  const cache = real(join(home, '.claude', 'plugins', 'cache'))
  const path = serverAt(entry.path)
  if (cache === undefined || path === undefined || !path.startsWith(cache + sep)) return undefined

  return path
}

/**
 * Whether `path` is a node the server can run on: major version 24 or later, from `{path} --version`.
 * Every refusal names the path, since `install` records it for launchd to run.
 */
export function checkNode(path: string): { ok: true; version: string } | { ok: false; message: string } {
  if (!existsSync(path)) return { ok: false, message: `no node at ${path}` }
  let out: string

  try {
    out = execFileSync(path, ['--version'], { encoding: 'utf8', timeout: 10_000 }).trim()
  } catch (error) {
    return { ok: false, message: `${path} --version failed: ${(error as Error).message.split('\n')[0]}` }
  }

  const major = /^v(\d+)\./.exec(out)?.[1]
  if (major === undefined) return { ok: false, message: `${path} --version printed ${JSON.stringify(out)}, not a node version` }
  if (Number(major) < 24) return { ok: false, message: `${path} is node ${out}; session-dashboard needs node 24 or later` }

  return { ok: true, version: out }
}

/** What `status` asks the system: the LaunchAgent's state in launchd, and whether a pid is alive. */
export type StatusProbe = {
  job: () => Promise<{ loaded: false } | { loaded: true; running: boolean; pid?: number }>
  alive: (pid: number) => boolean
}

export type StatusReport = {
  installed: boolean
  loaded: boolean
  running: boolean
  pid?: number
  port: number
  url: string
  node: { path?: string; exists: boolean }
  from?: string
  monitor: boolean
  stagekeeper: boolean
  /** The latest log line when it says the port was taken, while the server is not running. */
  bindError?: string
}

/** How much of a log's end `lastLine` reads; launchd appends to the log and nothing rotates it. */
const TAIL_BYTES = 64 * 1024

/** The last non-empty line within the last 64 KB of `path`, or `undefined` when there is none. */
function lastLine(path: string): string | undefined {
  let fd: number | undefined

  try {
    fd = openSync(path, 'r')
    const size = fstatSync(fd).size
    const length = Math.min(size, TAIL_BYTES)
    const buffer = Buffer.alloc(length)
    readSync(fd, buffer, 0, length, size - length)
    return buffer.toString('utf8').split('\n').map(line => line.trim()).filter(line => line !== '').at(-1)
  } catch {
    return undefined
  } finally {
    if (fd !== undefined) closeSync(fd)
  }
}

/** The text of `path` trimmed, or `undefined` when it cannot be read or is empty. */
function readTrimmed(path: string): string | undefined {
  try {
    const text = readFileSync(path, 'utf8').trim()
    return text === '' ? undefined : text
  } catch {
    return undefined
  }
}

/** Whether the server runs and what it depends on, from the files `install` wrote and the probe. */
export async function statusReport(home: string, probe: StatusProbe): Promise<StatusReport> {
  const support = supportDir(home)
  const job = await probe.job()
  const running = job.loaded && job.running
  const nodePath = readTrimmed(join(support, 'node-path'))
  const report: StatusReport = {
    installed: existsSync(plistPath(home)),
    loaded: job.loaded,
    running,
    port: PORT,
    url: `http://127.0.0.1:${PORT}`,
    node: nodePath === undefined ? { exists: false } : { path: nodePath, exists: existsSync(nodePath) },
    monitor: monitorRunning(home, probe),
    stagekeeper: existsSync(join(home, '.local', 'bin', 'stagekeeper')),
  }
  if (job.loaded && job.pid !== undefined) report.pid = job.pid
  const from = readTrimmed(join(support, 'from'))
  if (from !== undefined) report.from = from
  if (!running) {
    const line = lastLine(join(logDir(home), 'error.log'))
    if (line !== undefined && /^port \d+ in use$/.test(line)) report.bindError = line
  }

  return report
}

/** claude-monitor runs when its `sessions.json` names an `appPid` that is alive (as the snapshot reads it). */
function monitorRunning(home: string, probe: StatusProbe): boolean {
  const text = readTrimmed(join(home, '.claude', 'monitor', 'sessions.json'))
  if (text === undefined) return false

  try {
    const pid = JSON.parse(text)?.appPid
    return Number.isInteger(pid) && pid > 0 && probe.alive(pid)
  } catch {
    return false
  }
}

/** The report as the lines `status` prints. */
export function formatStatus(report: StatusReport): string[] {
  const lines = [
    !report.installed ? 'not installed' : report.running ? `running${report.pid === undefined ? '' : ` (pid ${report.pid})`}` : report.loaded ? 'installed, not running' : 'installed, not loaded',
    `port ${report.port}: ${report.url}`,
    report.node.path === undefined ? 'node: none recorded' : `node: ${report.node.path}${report.node.exists ? '' : ' (missing: run install again)'}`,
    `claude-monitor: ${report.monitor ? 'running' : 'not running'}`,
    `stagekeeper: ${report.stagekeeper ? 'present' : 'not installed'}`,
  ]
  if (report.from !== undefined) lines.push(`from: ${report.from}`)
  if (report.bindError !== undefined) lines.push(report.bindError)

  return lines
}

if (import.meta.main) {
  const path = resolveInstall(homedir())
  if (path !== undefined) process.stdout.write(`${path}\n`)
}
