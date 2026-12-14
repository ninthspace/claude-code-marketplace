// Acceptance tests for epic 65-03, story 1: the running server exits when its install moves or
// its own files go, and writes the resolver copy on start.
//
// Boundary: session-dashboard/server/main.ts run as a child process against a temp HOME, on a
// free port from SESSION_DASHBOARD_PORT. State read: {HOME}/.claude/plugins/installed_plugins.json
// and {HOME}/Library/Application Support/session-dashboard/.
//
// Each temp HOME is built from the sample fixtures/installed_plugins.json (`/Users/user` rewritten
// to it), with a copy of this plugin (server/ without tests or fixtures, and page/) at the sample's
// session-dashboard installPath in the cache, and the server is started from that copy, so it is
// the install the entry names. The waiting tests run concurrently, each on its own HOME and port.

import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, cp, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import net from 'node:net'

const PLUGIN_DIR = fileURLToPath(new URL('..', import.meta.url))
const SAMPLE_URL = new URL('./fixtures/installed_plugins.json', import.meta.url)
const VARIANTS = new URL('./fixtures/65-03-epic-install-and-release-1/', import.meta.url)
const SUPPORT = ['Library', 'Application Support', 'session-dashboard']

const EXIT_BOUND = 6_000
const QUIET_BOUND = 12_000

type Home = { home: string; install: string; plugins: string; support: string }
type Server = { child: ChildProcess; exited: Promise<number>; output: () => string }

const rewriteHome = (text: string, home: string) => text.replace(/\/Users\/user(?=[/"])/g, home)

const cacheInstall = (home: string, version: string) =>
  join(home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', version)

// The sample's JSON text with a variant applied to its `plugins` object.
async function pluginsText(home: string, variantName?: string): Promise<string> {
  const sample = JSON.parse(rewriteHome(await readFile(SAMPLE_URL, 'utf8'), home))
  if (variantName !== undefined) {
    const patch = JSON.parse(rewriteHome(await readFile(new URL(variantName, VARIANTS), 'utf8'), home))
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) delete sample.plugins[k]
      else sample.plugins[k] = v
    }
  }
  return JSON.stringify(sample, null, 2)
}

async function makeHome(t: any): Promise<Home> {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'sd-65-03-1-restart-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const home = join(root, 'home')
  const install = cacheInstall(home, '0.1.0')
  const skip = (src: string) => !src.endsWith('.test.ts') && basename(src) !== 'fixtures'
  await cp(join(PLUGIN_DIR, 'server'), join(install, 'server'), { recursive: true, filter: skip })
  await cp(join(PLUGIN_DIR, 'page'), join(install, 'page'), { recursive: true })

  const plugins = join(home, '.claude', 'plugins', 'installed_plugins.json')
  await writeFile(plugins, await pluginsText(home))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  const support = join(home, ...SUPPORT)
  await mkdir(support, { recursive: true })
  return { home, install, plugins, support }
}

async function freePort(): Promise<number> {
  const s = net.createServer()
  await new Promise<void>(resolve => s.listen(0, '127.0.0.1', resolve))
  const port = (s.address() as net.AddressInfo).port
  await new Promise(resolve => s.close(resolve))
  return port
}

// Starts {install}/server/main.ts and resolves once it reports that it serves.
async function start(t: any, h: Home): Promise<Server> {
  const port = await freePort()
  const child = spawn(process.execPath, [join(h.install, 'server', 'main.ts')], {
    cwd: h.install,
    env: { ...process.env, HOME: h.home, SESSION_DASHBOARD_PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
  })
  let output = ''
  child.stdout!.on('data', d => (output += d))
  child.stderr!.on('data', d => (output += d))
  const exited = new Promise<number>(resolve => child.on('exit', () => resolve(Date.now())))

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`main.ts did not report serving within 10 s; output: ${output}`)), 10_000)
    child.stdout!.on('data', () => {
      if (output.includes('session-dashboard on')) {
        clearTimeout(timer)
        resolve()
      }
    })
    child.on('exit', code => {
      clearTimeout(timer)
      reject(new Error(`main.ts exited (${code}) before serving; output: ${output}`))
    })
  })
  // Let the server finish setting up its watches.
  await delay(500)
  return { child, exited, output: () => output }
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Replaces installed_plugins.json by rename, as a writer that never leaves it half-written.
async function replaceByRename(h: Home, text: string): Promise<void> {
  const temp = `${h.plugins}.tmp-${process.pid}`
  await writeFile(temp, text)
  await rename(temp, h.plugins)
}

// Resolves to the ms from `since` to the server's exit, or to null when it has not exited within `bound`.
async function exitWithin(server: Server, since: number, bound: number): Promise<number | null> {
  const timeout = delay(bound).then(() => null)
  const at = await Promise.race([server.exited, timeout])
  return at === null ? null : at - since
}

async function assertExitsWithin(server: Server, since: number, why: string): Promise<void> {
  const took = await exitWithin(server, since, EXIT_BOUND)
  assert.notEqual(took, null, `${why}: the server still runs ${EXIT_BOUND / 1000} s later; output: ${server.output()}`)
}

async function assertRunsFor(server: Server, since: number, why: string): Promise<void> {
  const took = await exitWithin(server, since, QUIET_BOUND)
  assert.equal(took, null, `${why}: the server exited ${took} ms later; output: ${server.output()}`)
}

async function addUpdatedInstall(h: Home): Promise<void> {
  const next = cacheInstall(h.home, '0.2.0')
  await mkdir(join(next, 'server'), { recursive: true })
  await writeFile(join(next, 'server', 'main.ts'), '// the next version\n')
}

describe('main.ts restart on update', { concurrency: true }, () => {
  test('the server exits within 6 s when its entry\'s installPath changes in installed_plugins.json, replaced by rename', async t => {
    const h = await makeHome(t)
    await addUpdatedInstall(h)
    const server = await start(t, h)

    await replaceByRename(h, await pluginsText(h.home, 'updated-version.json'))
    await assertExitsWithin(server, Date.now(), 'installPath changed to 0.2.0')
  })

  test('the server exits within 6 s when its own server/ directory is removed', async t => {
    const h = await makeHome(t)
    const server = await start(t, h)

    await rm(join(h.install, 'server'), { recursive: true, force: true })
    await assertExitsWithin(server, Date.now(), 'server/ removed')
  })

  test('control: a rewrite by rename that leaves its installPath unchanged does not make it exit within 12 s; a change after it does', async t => {
    const h = await makeHome(t)
    await addUpdatedInstall(h)
    const server = await start(t, h)

    await replaceByRename(h, await pluginsText(h.home, 'unchanged-rewrite.json'))
    await assertRunsFor(server, Date.now(), 'installPath unchanged')

    await replaceByRename(h, await pluginsText(h.home, 'updated-version.json'))
    await assertExitsWithin(server, Date.now(), 'installPath then changed to 0.2.0')
  })

  test('control: invalid JSON written mid-update does not make it exit within 12 s; a change after it does', async t => {
    const h = await makeHome(t)
    await addUpdatedInstall(h)
    const server = await start(t, h)

    const whole = await pluginsText(h.home, 'unchanged-rewrite.json')
    const half = whole.slice(0, Math.floor(whole.length / 2))
    assert.throws(() => JSON.parse(half), SyntaxError, 'precondition: the half-written file is invalid JSON')
    await writeFile(h.plugins, half)
    await assertRunsFor(server, Date.now(), 'invalid JSON in installed_plugins.json')

    await replaceByRename(h, await pluginsText(h.home, 'updated-version.json'))
    await assertExitsWithin(server, Date.now(), 'installPath then changed to 0.2.0')
  })

  test('on start the server writes a copy of its install.ts to Application Support/session-dashboard/resolve.ts, replacing an older one', async t => {
    const h = await makeHome(t)
    const target = join(h.support, 'resolve.ts')
    await writeFile(target, '// a resolver copy from an older version\n')
    const expected = await readFile(join(h.install, 'server', 'install.ts'), 'utf8')
    const server = await start(t, h)

    let copy = ''
    const deadline = Date.now() + 5_000
    while (Date.now() < deadline) {
      copy = await readFile(target, 'utf8').catch(() => '')
      if (copy === expected) break
      await delay(100)
    }
    assert.equal(copy, expected, `resolve.ts is a copy of install.ts; output: ${server.output()}`)
  })
})
