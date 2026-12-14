// Tests for epic 65-03, story 3: `install`, `uninstall` and `open` in setup.ts over a temp home,
// with launchctl and open faked through the injected runner. Nothing here reaches launchd.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { chmod, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { logDir, plistPath, supportDir } from './install.ts'
import { install, open, plist, status, uninstall } from './setup.ts'
import type { Run, SetupOptions } from './setup.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')

type Call = [string, string[]]

function fakeRun(codes: Record<string, number[]> = {}): { run: Run; calls: Call[] } {
  const calls: Call[] = []
  const run: Run = async (command, args) => {
    calls.push([command, args])
    const code = codes[args[0] ?? '']?.shift() ?? 0
    return { code, stdout: '', stderr: code === 0 ? '' : 'Bootstrap failed: 5: Input/output error' }
  }
  return { run, calls }
}

/** A temp home; with `entry`, a user-scope plugin entry whose cache install holds server/main.ts. */
async function options(t: any, run: Run, entry = true): Promise<SetupOptions> {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'sd setup ')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const home = join(root, 'home')
  if (entry) {
    const install = join(home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', '0.1.0')
    await mkdir(join(install, 'server'), { recursive: true })
    await writeFile(join(install, 'server', 'main.ts'), '')
    await writeFile(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify({
      version: 2,
      plugins: { 'session-dashboard@ninthspace-marketplace': [{ scope: 'user', installPath: install, version: '0.1.0' }] },
    }))
  }
  return { home, run, node: process.execPath, root: ROOT, uid: 501, wait: async () => {} }
}

test('install writes node-path, launch.sh, resolve.ts and the plist, then boots out and bootstraps the job', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run)
  await install(opts)
  const support = supportDir(opts.home)
  assert.equal(readFileSync(join(support, 'node-path'), 'utf8'), `${process.execPath}\n`)
  assert.deepEqual(readFileSync(join(support, 'launch.sh')), readFileSync(join(ROOT, 'launch.sh')))
  assert.equal(statSync(join(support, 'launch.sh')).mode & 0o777, 0o755)
  assert.deepEqual(readFileSync(join(support, 'resolve.ts')), readFileSync(join(ROOT, 'server', 'install.ts')))
  assert.equal(existsSync(join(support, 'from')), false)
  assert.ok(existsSync(logDir(opts.home)))
  assert.equal(readFileSync(plistPath(opts.home), 'utf8'), plist(opts.home))
  assert.deepEqual(calls, [
    ['/bin/launchctl', ['bootout', 'gui/501/local.session-dashboard']],
    ['/bin/launchctl', ['bootstrap', 'gui/501', plistPath(opts.home)]],
  ])
})

test('the plist runs launch.sh at load, keeps it alive, throttles to 60 s and logs under Logs; plutil accepts it', async t => {
  const opts = await options(t, fakeRun().run)
  await install(opts)
  const json = JSON.parse(execFileSync('/usr/bin/plutil', ['-convert', 'json', '-o', '-', plistPath(opts.home)], { encoding: 'utf8' }))
  assert.deepEqual(json, {
    Label: 'local.session-dashboard',
    ProgramArguments: ['/bin/sh', join(supportDir(opts.home), 'launch.sh')],
    RunAtLoad: true,
    KeepAlive: true,
    ThrottleInterval: 60,
    StandardOutPath: join(logDir(opts.home), 'out.log'),
    StandardErrorPath: join(logDir(opts.home), 'error.log'),
  })
  assert.ok(json.ProgramArguments[1].includes('Application Support'), 'the path with a space is one argument')
})

test('install --from writes the checkout\'s real path to `from` and copies its launch.sh and install.ts', async t => {
  const opts = await options(t, fakeRun().run)
  const checkout = join(opts.home, 'Work', 'checkout', 'session-dashboard')
  await mkdir(join(checkout, 'server'), { recursive: true })
  await writeFile(join(checkout, 'server', 'main.ts'), '')
  await writeFile(join(checkout, 'server', 'install.ts'), '// the checkout\'s resolver\n')
  await writeFile(join(checkout, 'launch.sh'), '#!/bin/sh\n# the checkout\'s launcher\n')
  await symlink(checkout, join(opts.home, 'link'))
  await install(opts, join(opts.home, 'link'))
  const support = supportDir(opts.home)
  assert.equal(readFileSync(join(support, 'from'), 'utf8'), `${checkout}\n`)
  assert.equal(readFileSync(join(support, 'resolve.ts'), 'utf8'), '// the checkout\'s resolver\n')
  assert.equal(readFileSync(join(support, 'launch.sh'), 'utf8'), '#!/bin/sh\n# the checkout\'s launcher\n')
})

test('a plain install after install --from removes `from`', async t => {
  const opts = await options(t, fakeRun().run)
  await install(opts, ROOT)
  assert.equal(existsSync(join(supportDir(opts.home), 'from')), true)
  await install(opts)
  assert.equal(existsSync(join(supportDir(opts.home), 'from')), false)
})

test('install --from a directory without server/main.ts refuses and writes nothing', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run)
  await mkdir(join(opts.home, 'empty'), { recursive: true })
  await assert.rejects(install(opts, join(opts.home, 'empty')), /no server\/main\.ts/)
  assert.equal(existsSync(supportDir(opts.home)), false)
  assert.deepEqual(calls, [])
})

test('install with a node older than 24 refuses, naming the path, and writes nothing', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run)
  const old = join(opts.home, '..', 'old node')
  await writeFile(old, '#!/bin/sh\necho v22.1.0\n')
  await chmod(old, 0o755)
  await assert.rejects(install({ ...opts, node: old }), (error: Error) => error.message.includes(old))
  assert.equal(existsSync(supportDir(opts.home)), false)
  assert.deepEqual(calls, [])
})

test('bootstrap is retried while launchd still removes the old job', async t => {
  const { run, calls } = fakeRun({ bootstrap: [5, 5] })
  const opts = await options(t, run)
  await install(opts)
  assert.equal(calls.filter(([, args]) => args[0] === 'bootstrap').length, 3)
})

test('a bootstrap that keeps failing makes install fail with launchctl\'s message', async t => {
  const opts = await options(t, fakeRun({ bootstrap: Array(11).fill(5) }).run)
  await assert.rejects(install(opts), /launchctl bootstrap failed: Bootstrap failed: 5/)
})

test('uninstall boots the job out and removes the plist', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run)
  await install(opts)
  calls.length = 0
  assert.deepEqual(await uninstall(opts), ['uninstalled'])
  assert.deepEqual(calls, [['/bin/launchctl', ['bootout', 'gui/501/local.session-dashboard']]])
  assert.equal(existsSync(plistPath(opts.home)), false)
})

test('open opens the page URL', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run)
  await open(opts)
  assert.deepEqual(calls, [['/usr/bin/open', ['http://127.0.0.1:4777']]])
})

test('a plain install with no session-dashboard plugin entry refuses before writing the plist or loading anything', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run, false)
  await assert.rejects(install(opts), /no session-dashboard install to run/)
  assert.equal(existsSync(plistPath(opts.home)), false)
  assert.deepEqual(calls, [])
})

test('control: the same home with --from a checkout holding server/main.ts installs and loads', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run, false)
  await install(opts, ROOT)
  assert.equal(existsSync(plistPath(opts.home)), true)
  assert.equal(calls.filter(([, args]) => args[0] === 'bootstrap').length, 1)
})

test('a refused plain install after install --from leaves from, node-path, launch.sh, resolve.ts and the plist as they were', async t => {
  const { run, calls } = fakeRun()
  const opts = await options(t, run, false)
  await install(opts, ROOT)
  const support = supportDir(opts.home)
  const files = ['from', 'node-path', 'launch.sh', 'resolve.ts'].map(name => join(support, name)).concat(plistPath(opts.home))
  const before = files.map(path => readFileSync(path, 'utf8'))
  calls.length = 0
  await assert.rejects(install({ ...opts, node: process.execPath }), /no session-dashboard install to run/)
  assert.deepEqual(files.map(path => (existsSync(path) ? readFileSync(path, 'utf8') : null)), before)
  assert.deepEqual(calls, [])
})

/** A runner whose `launchctl print` shows the job running as pid 4242, and whose `ps` gives `args` for it. */
function runningJob(args: string): Run {
  return async (command, argv) =>
    command === '/bin/launchctl' && argv[0] === 'print'
      ? { code: 0, stdout: 'gui/501/local.session-dashboard = {\n\tstate = running\n\tpid = 4242\n}\n', stderr: '' }
      : command === '/bin/ps' && argv.join(' ') === '-o args= -p 4242'
        ? { code: 0, stdout: `${args}\n`, stderr: '' }
        : { code: 0, stdout: '', stderr: '' }
}

/** Records `node` as install's node-path, as status reads it. */
async function recordNode(opts: SetupOptions, node: string): Promise<void> {
  await mkdir(supportDir(opts.home), { recursive: true })
  await writeFile(join(supportDir(opts.home), 'node-path'), `${node}\n`)
}

const NODE = '/Users/user/Library/Application Support/Herd/node/bin/node'

test('while running, status names the install the server process runs, not the one the entry now names', async t => {
  const old = '/Users/user/.claude/plugins/cache/ninthspace-marketplace/session-dashboard/0.0.9'
  const opts = await options(t, runningJob(`${NODE} ${old}/server/main.ts`))
  await recordNode(opts, NODE)
  assert.equal((await status(opts))[1], `install: ${old}`)
})

test('while running from a --from checkout, status names the checkout the process runs', async t => {
  const opts = await options(t, runningJob(`${NODE} ${ROOT}/server/main.ts`))
  await recordNode(opts, NODE)
  assert.equal((await status(opts))[1], `install: ${ROOT}`)
})

test('control: while not running, status names the install launch.sh would start next', async t => {
  const opts = await options(t, fakeRun({ print: [113] }).run)
  const next = join(opts.home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', '0.1.0')
  assert.equal((await status(opts))[1], `install: ${next} (next start)`)
})

test('control: while not running, with no plugin entry and no `from`, status says no install was found', async t => {
  const opts = await options(t, fakeRun({ print: [113] }).run, false)
  assert.equal((await status(opts))[1], 'install: none found')
})
