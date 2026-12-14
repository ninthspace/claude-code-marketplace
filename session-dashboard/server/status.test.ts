// Tests for epic 65-03, story 3: statusReport over a temp home, one fixture per state, with the
// launchd and pid probes injected.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appendFile, copyFile, cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { formatStatus, logDir, plistPath, statusReport, supportDir } from './install.ts'
import type { StatusProbe } from './install.ts'

const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))
// monitor-sessions.json names appPid 790; the probe treats only that pid as alive.
const MONITOR_PID = 790

async function makeHome(t: any): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'sd status '))
  t.after(() => rm(root, { recursive: true, force: true }))
  return join(root, 'home')
}

function probe(job: Awaited<ReturnType<StatusProbe['job']>>, alive: number[] = [MONITOR_PID]): StatusProbe {
  return { job: async () => job, alive: pid => alive.includes(pid) }
}

/** A home as `install` leaves it: plist, node-path naming `node`, and claude-monitor's sessions.json. */
async function installed(home: string, node: string): Promise<void> {
  await mkdir(supportDir(home), { recursive: true })
  await mkdir(join(home, 'Library', 'LaunchAgents'), { recursive: true })
  await writeFile(plistPath(home), '<plist/>')
  await writeFile(join(supportDir(home), 'node-path'), `${node}\n`)
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await copyFile(fixture('monitor-sessions.json'), join(home, '.claude', 'monitor', 'sessions.json'))
}

test('running: installed, loaded and running, with its pid, port, URL, node present and claude-monitor running', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  const report = await statusReport(home, probe({ loaded: true, running: true, pid: 4242 }))
  assert.deepEqual(report, {
    installed: true, loaded: true, running: true, pid: 4242, port: 4777, url: 'http://127.0.0.1:4777',
    node: { path: process.execPath, exists: true }, monitor: true,
  })
  assert.equal(formatStatus(report)[0], 'running (pid 4242)')
})

test('status prints the state, port, node and claude-monitor lines and no other, with a stage tool in ~/.local/bin', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await cp(fixture('66-03-epic-your-turn-on-the-dashboard-1/home'), home, { recursive: true })
  const report = await statusReport(home, probe({ loaded: true, running: true, pid: 4242 }))
  assert.deepEqual(formatStatus(report), [
    'running (pid 4242)',
    'port 4777: http://127.0.0.1:4777',
    `node: ${process.execPath}`,
    'claude-monitor: running',
  ])
})

test('not installed: no plist, not loaded, no node recorded, claude-monitor not running', async t => {
  const home = await makeHome(t)
  const report = await statusReport(home, probe({ loaded: false }))
  assert.equal(report.installed, false)
  assert.equal(report.running, false)
  assert.deepEqual(report.node, { exists: false })
  assert.equal(report.monitor, false)
  assert.equal(formatStatus(report)[0], 'not installed')
})

test('the recorded node path is reported missing when it no longer exists', async t => {
  const home = await makeHome(t)
  const gone = join(home, 'moved', 'node')
  await installed(home, gone)
  const report = await statusReport(home, probe({ loaded: true, running: false }))
  assert.deepEqual(report.node, { path: gone, exists: false })
  assert.ok(formatStatus(report).includes(`node: ${gone} (missing: run install again)`))
})

test('claude-monitor is not running when its appPid is dead', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  const report = await statusReport(home, probe({ loaded: true, running: true }, []))
  assert.equal(report.monitor, false)
})

test('a `from` record is reported', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await writeFile(join(supportDir(home), 'from'), '/Users/user/Work/checkout/session-dashboard\n')
  const report = await statusReport(home, probe({ loaded: true, running: true }))
  assert.equal(report.from, '/Users/user/Work/checkout/session-dashboard')
})

test('not running with `port 4777 in use` as the latest log line reports it', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await mkdir(logDir(home), { recursive: true })
  await copyFile(fixture('status/error-port-in-use.log'), join(logDir(home), 'error.log'))
  const report = await statusReport(home, probe({ loaded: true, running: false }))
  assert.equal(report.bindError, 'port 4777 in use')
  assert.equal(formatStatus(report).at(-1), 'port 4777 in use')
})

test('control: an earlier `port in use` line followed by another error reports no bind error', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await mkdir(logDir(home), { recursive: true })
  await copyFile(fixture('status/error-other.log'), join(logDir(home), 'error.log'))
  const report = await statusReport(home, probe({ loaded: true, running: false }))
  assert.equal(report.bindError, undefined)
})

test('control: a running server reports no bind error from an old log line', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await mkdir(logDir(home), { recursive: true })
  await copyFile(fixture('status/error-port-in-use.log'), join(logDir(home), 'error.log'))
  const report = await statusReport(home, probe({ loaded: true, running: true }))
  assert.equal(report.bindError, undefined)
})

test('a 64 MB error.log is read without holding it: status runs under a 32 MB heap and finds the last line', async t => {
  const home = await makeHome(t)
  await installed(home, process.execPath)
  await mkdir(logDir(home), { recursive: true })
  const log = join(logDir(home), 'error.log')
  const block = 'session-dashboard: EACCES: permission denied\n'.repeat(23_000)
  for (let i = 0; i < 64; i++) await appendFile(log, block)
  await appendFile(log, 'port 4777 in use\n')
  const script = `const { statusReport } = await import(${JSON.stringify(new URL('./install.ts', import.meta.url).href)})
const report = await statusReport(${JSON.stringify(home)}, { job: async () => ({ loaded: true, running: false }), alive: () => false })
process.stdout.write(String(report.bindError))`
  const result = spawnSync(process.execPath, ['--max-old-space-size=32', '--input-type=module', '-e', script], { encoding: 'utf8', timeout: 60_000 })
  assert.equal(result.status, 0, result.stderr.slice(0, 400))
  assert.equal(result.stdout, 'port 4777 in use')
})
