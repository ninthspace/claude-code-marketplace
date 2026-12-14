/**
 * What the `/session-dashboard` skill runs: `node server/setup.ts install [--from <checkout>]`,
 * `uninstall`, `status` or `open`. Every system call goes through an injected runner and every path
 * comes from `home`, so tests run it against a temp home without touching launchd.
 */
import { execFile } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { chmod, copyFile, mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LABEL, PORT, checkNode, formatStatus, logDir, plistPath, readEntry, resolveInstall, statusReport, supportDir } from './install.ts'
import type { StatusProbe } from './install.ts'

export type Run = (command: string, args: string[]) => Promise<{ code: number; stdout: string; stderr: string }>

export type SetupOptions = {
  home: string
  run: Run
  /** The node `install` checks and records; the node running this file, by default. */
  node: string
  /** The plugin directory this file belongs to, holding `launch.sh` and `server/install.ts`. */
  root: string
  /** The user id for launchd's `gui/{uid}` domain. */
  uid: number
  /** Waits between bootstrap attempts while launchd finishes removing the old job. */
  wait?: (ms: number) => Promise<void>
}

/** Runs a command without a shell, giving its exit code and output; never throws on a non-zero exit. */
export const execRun: Run = (command, args) =>
  new Promise(resolve => {
    execFile(command, args, { encoding: 'utf8', timeout: 30_000 }, (error, stdout, stderr) => {
      const code = error === null ? 0 : typeof error.code === 'number' ? error.code : 1
      resolve({ code, stdout, stderr })
    })
  })

const xml = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The LaunchAgent: runs `launch.sh` at login, restarts it when it exits, at most once a minute. */
export function plist(home: string): string {
  const string = (value: string) => `<string>${xml(value)}</string>`

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  ${string(LABEL)}
  <key>ProgramArguments</key>
  <array>
    ${string('/bin/sh')}
    ${string(join(supportDir(home), 'launch.sh'))}
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>60</integer>
  <key>StandardOutPath</key>
  ${string(join(logDir(home), 'out.log'))}
  <key>StandardErrorPath</key>
  ${string(join(logDir(home), 'error.log'))}
</dict>
</plist>
`
}

/** Writes `path` through a temporary file and a rename, so a reader never sees half of it. */
async function writeAtomic(path: string, text: string): Promise<void> {
  const temp = `${path}.${process.pid}.tmp`
  await writeFile(temp, text)
  await rename(temp, path)
}

async function copyAtomic(from: string, path: string): Promise<void> {
  const temp = `${path}.${process.pid}.tmp`
  await copyFile(from, temp)
  await rename(temp, path)
}

/** The plugin's user-scope install that `resolve.ts` would run without a `from` record (install.ts `resolveInstall`'s cache rule). */
function pluginInstall(home: string): string | undefined {
  const entry = readEntry(home)
  if (!entry.ok || entry.path === undefined) return undefined

  try {
    const cache = realpathSync(join(home, '.claude', 'plugins', 'cache'))
    const path = realpathSync(entry.path)
    return path.startsWith(cache + sep) && existsSync(join(path, 'server', 'main.ts')) ? path : undefined
  } catch {
    return undefined
  }
}

/**
 * Checks node, writes `node-path`, `launch.sh`, `resolve.ts` and `from` (or removes it) into the
 * support directory, writes the plist and loads it, replacing a job already loaded. Gives the lines
 * to print; throws with a message when it cannot install.
 */
export async function install(opts: SetupOptions, from?: string): Promise<string[]> {
  const node = checkNode(opts.node)
  if (!node.ok) throw new Error(node.message)

  let source = opts.root
  let checkout: string | undefined
  if (from !== undefined) {
    try {
      checkout = realpathSync(from)
    } catch {
      throw new Error(`--from ${from}: no such directory`)
    }
    if (!existsSync(join(checkout, 'server', 'main.ts'))) throw new Error(`--from ${from}: no server/main.ts in ${checkout}`)
    source = checkout
  }
  // Decided before anything is written: launch.sh exits 0 when it finds no server, launchd would re-run
  // it every minute serving nothing, and a refused install must leave a working one as it was.
  if (checkout === undefined && pluginInstall(opts.home) === undefined) {
    throw new Error('no session-dashboard install to run: install the plugin at user scope (/plugin install session-dashboard@ninthspace-marketplace) or use --from <checkout>')
  }

  const support = supportDir(opts.home)
  await mkdir(support, { recursive: true })
  await mkdir(logDir(opts.home), { recursive: true })
  await mkdir(dirname(plistPath(opts.home)), { recursive: true })

  await writeAtomic(join(support, 'node-path'), `${opts.node}\n`)
  await copyAtomic(join(source, 'launch.sh'), join(support, 'launch.sh'))
  await chmod(join(support, 'launch.sh'), 0o755)
  await copyAtomic(join(source, 'server', 'install.ts'), join(support, 'resolve.ts'))
  if (checkout === undefined) await rm(join(support, 'from'), { force: true })
  else await writeAtomic(join(support, 'from'), `${checkout}\n`)
  await writeAtomic(plistPath(opts.home), plist(opts.home))

  const domain = `gui/${opts.uid}`
  await opts.run('/bin/launchctl', ['bootout', `${domain}/${LABEL}`])
  const wait = opts.wait ?? (ms => new Promise(resolve => setTimeout(resolve, ms)))
  let result = await opts.run('/bin/launchctl', ['bootstrap', domain, plistPath(opts.home)])
  // launchd can still be removing the old job; bootstrap then fails until it has.
  for (let attempt = 0; result.code !== 0 && attempt < 10; attempt++) {
    await wait(500)
    result = await opts.run('/bin/launchctl', ['bootstrap', domain, plistPath(opts.home)])
  }
  if (result.code !== 0) throw new Error(`launchctl bootstrap failed: ${(result.stderr || result.stdout).trim()}`)

  return [
    `installed: node ${node.version} at ${opts.node}`,
    checkout === undefined ? 'running from the plugin install' : `running from ${checkout}`,
    `http://127.0.0.1:${PORT}`,
  ]
}

/** Unloads the job and removes the plist; the support directory stays, so a later install can reuse it. */
export async function uninstall(opts: SetupOptions): Promise<string[]> {
  const loaded = await opts.run('/bin/launchctl', ['bootout', `gui/${opts.uid}/${LABEL}`])
  const existed = existsSync(plistPath(opts.home))
  await rm(plistPath(opts.home), { force: true })

  return [existed || loaded.code === 0 ? 'uninstalled' : 'not installed']
}

/** The probe `status` uses on this Mac: `launchctl print` for the job, signal 0 for a pid. */
export function launchdProbe(run: Run, uid: number): StatusProbe {
  return {
    job: async () => {
      const result = await run('/bin/launchctl', ['print', `gui/${uid}/${LABEL}`])
      if (result.code !== 0) return { loaded: false }
      const state = /^\tstate = (\S+)/m.exec(result.stdout)?.[1]
      const pid = /^\tpid = (\d+)/m.exec(result.stdout)?.[1]
      return pid === undefined ? { loaded: true, running: state === 'running' } : { loaded: true, running: state === 'running', pid: Number(pid) }
    },
    alive: pid => {
      try {
        process.kill(pid, 0)
        return true
      } catch (error) {
        return (error as NodeJS.ErrnoException).code === 'EPERM'
      }
    },
  }
}

/**
 * The status lines, with the install directory after the first: while the server runs, the one its
 * process runs (launch.sh execs `{node} {install}/server/main.ts`, so its arguments name it); while it
 * does not, the one launch.sh would start next, from `resolve.ts`'s rule.
 */
export async function status(opts: SetupOptions): Promise<string[]> {
  const report = await statusReport(opts.home, launchdProbe(opts.run, opts.uid))
  const lines = formatStatus(report)
  lines.splice(1, 0, await installLine(opts, report.running ? report.pid : undefined, report.node.path))

  return lines
}

async function installLine(opts: SetupOptions, pid: number | undefined, node: string | undefined): Promise<string> {
  if (pid !== undefined) {
    const args = (await opts.run('/bin/ps', ['-o', 'args=', '-p', String(pid)])).stdout.trim()
    const script = node !== undefined && args.startsWith(`${node} `) ? args.slice(node.length + 1) : undefined
    const main = `${sep}server${sep}main.ts`
    return script !== undefined && script.endsWith(main) ? `install: ${script.slice(0, -main.length)}` : `install: unknown (pid ${pid} runs ${args || 'nothing'})`
  }
  const next = resolveInstall(opts.home)

  return next === undefined ? 'install: none found' : `install: ${next} (next start)`
}

export async function open(opts: SetupOptions): Promise<string[]> {
  const result = await opts.run('/usr/bin/open', [`http://127.0.0.1:${PORT}`])
  if (result.code !== 0) throw new Error(`open failed: ${(result.stderr || result.stdout).trim()}`)

  return [`opened http://127.0.0.1:${PORT}`]
}

/** Runs one command from `argv` (the arguments after the script) and exits 1 with a message on failure. */
export async function main(argv: string[]): Promise<void> {
  const [command, ...rest] = argv
  const opts: SetupOptions = {
    home: homedir(),
    run: execRun,
    node: process.execPath,
    root: dirname(dirname(fileURLToPath(import.meta.url))),
    uid: process.getuid?.() ?? 0,
  }
  const fromAt = rest.indexOf('--from')
  const from = fromAt === -1 ? undefined : rest[fromAt + 1]

  try {
    if (fromAt !== -1 && (from === undefined || from === '')) throw new Error('--from needs a checkout path')
    const lines =
      command === 'install' ? await install(opts, from)
      : command === 'uninstall' ? await uninstall(opts)
      : command === 'status' ? await status(opts)
      : command === 'open' ? await open(opts)
      : undefined
    if (lines === undefined) throw new Error('usage: setup.ts install [--from <checkout>] | uninstall | status | open')
    process.stdout.write(`${lines.join('\n')}\n`)
  } catch (error) {
    process.stderr.write(`session-dashboard: ${(error as Error).message}\n`)
    process.exit(1)
  }
}

if (import.meta.main) await main(process.argv.slice(2))
