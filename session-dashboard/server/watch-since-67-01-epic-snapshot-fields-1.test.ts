// Acceptance tests for epic 67-01, story 1: the hub follows Claude Code's session files.
// A hub from ./watch.ts runs on a fixture home whose .claude/sessions/{pid}.json files are written, by
// rename, from fixtures/claude-sessions.json. Its runner counts its calls and always fails: a snapshot
// asks it for the listed session's repository, so a count that stays at zero means none was taken.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import { mkdtemp, mkdir, realpath, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { createHub } from './watch.ts'
import type { Clock, Stream } from './watch.ts'

/** LISTED is in sessions.json; UNLISTED has a file of its own and is not. */
const [LISTED, UNLISTED]: any[] = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'claude-sessions.json'), 'utf8'))
const TEMPLATE: any = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'monitor-sessions.json'), 'utf8')).sessions[1]
const LATER = 1798240999000

/** Writes `path` by writing a temporary file beside it and renaming it over. */
async function replace(path: string, text: string): Promise<void> {
  const temp = `${path}.tmp-${process.hrtime.bigint()}`
  await writeFile(temp, text)
  await rename(temp, path)
}

async function writeFileOf(home: string, file: any, over: any = {}): Promise<void> {
  await replace(join(home, '.claude', 'sessions', `${file.pid}.json`), JSON.stringify({ ...file, ...over }))
}

async function list(home: string, ...files: any[]): Promise<void> {
  const sessions = files.map(f => ({ ...TEMPLATE, pid: f.pid, sessionId: f.sessionId, cwd: f.cwd, state: f.status }))
  await replace(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions }))
}

/** A clock run forward by hand; real time passes between timers so the hub's file reads finish. */
function fakeClock() {
  let now = 0
  let next = 1
  const timers = new Map<number, { at: number; fn: () => void; every?: number }>()
  const clock: Clock = {
    setTimeout: (fn, ms) => (timers.set(next, { at: now + ms, fn }), next++),
    clearTimeout: handle => void timers.delete(handle as number),
    setInterval: (fn, ms) => (timers.set(next, { at: now + ms, fn, every: ms }), next++),
    clearInterval: handle => void timers.delete(handle as number),
  }
  const advance = async (ms: number) => {
    const end = now + ms
    for (;;) {
      const due = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0]
      if (due === undefined) break
      const [id, timer] = due
      now = timer.at
      if (timer.every === undefined) timers.delete(id)
      else timer.at += timer.every
      timer.fn()
      await wait(50)
    }
    now = end
  }

  return { clock, advance }
}

function recorder(): Stream & { snaps: any[] } {
  const snaps: any[] = []

  return Object.assign(new EventEmitter(), {
    snaps,
    write(chunk: string) {
      snaps.push(JSON.parse(chunk.replace(/^data: /, '')))
      return true
    },
  }) as unknown as Stream & { snaps: any[] }
}

const sinceIn = (snap: any, pid: number) => snap.groups.flatMap((g: any) => g.rows).find((r: any) => r.pid === pid)?.since

/** A hub over a home listing LISTED alone, with both sessions' files in place, once it has settled. */
async function hubOn(t: any, options: { clock?: Clock; debounceMs?: number; backstopMs?: number }) {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-watch-since-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await mkdir(join(home, '.claude', 'sessions'), { recursive: true })
  await writeFileOf(home, LISTED)
  await writeFileOf(home, UNLISTED)
  await list(home, LISTED)
  const calls = { count: 0 }
  const run = async (): Promise<{ stdout: string }> => {
    calls.count++
    throw new Error('no git in this fixture')
  }
  const hub = createHub({ home, run, ...options })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  await settle(calls)
  assert.equal(sinceIn(stream.snaps.at(-1), LISTED.pid), LISTED.statusUpdatedAt, 'precondition: the row starts with its file\'s since')
  calls.count = 0

  return { home, hub, stream, calls }
}

/** Waits until no snapshot has been taken for 600 ms, so events of the fixture's own writes are past. */
async function settle(calls: { count: number }): Promise<void> {
  const end = Date.now() + 10_000
  for (let seen = -1; seen !== calls.count;) {
    assert.ok(Date.now() < end, 'the hub did not settle within 10 s')
    seen = calls.count
    await wait(600)
  }
}

async function arrives(stream: { snaps: any[] }, from: number, pid: number, since: number, within: number): Promise<void> {
  const end = Date.now() + within
  while (Date.now() < end) {
    if (stream.snaps.slice(from).some(s => sinceIn(s, pid) === since)) return
    await wait(20)
  }
  assert.fail(`no snapshot with since ${since} within ${within} ms; got ${JSON.stringify(stream.snaps.slice(from).map(s => sinceIn(s, pid)))}`)
}

test('a listed pid\'s session file replaced by rename sends a snapshot with the new since within 2 s, each time', async t => {
  // The backstop is a minute away, so only the watch can bring these.
  const { home, stream } = await hubOn(t, { backstopMs: 60_000 })

  let from = stream.snaps.length
  await writeFileOf(home, LISTED, { statusUpdatedAt: LATER })
  await arrives(stream, from, LISTED.pid, LATER, 2000)

  // A watch on the file itself would not follow the first rename to this one.
  await wait(300)
  from = stream.snaps.length
  await writeFileOf(home, LISTED, { statusUpdatedAt: LATER + 1000 })
  await arrives(stream, from, LISTED.pid, LATER + 1000, 2000)
})

test('a pid listed after the hub started has its session file followed too', async t => {
  const { home, stream, calls } = await hubOn(t, { backstopMs: 60_000 })
  let from = stream.snaps.length
  await list(home, LISTED, UNLISTED)
  await arrives(stream, from, UNLISTED.pid, UNLISTED.statusUpdatedAt, 2000)
  await settle(calls)

  from = stream.snaps.length
  await writeFileOf(home, UNLISTED, { statusUpdatedAt: LATER })
  await arrives(stream, from, UNLISTED.pid, LATER, 2000)
})

test('a change to a listed pid\'s session file that the watch missed is sent after the next backstop check', async t => {
  // The debounce outlasts every advance, so a snapshot the watch asks for is never taken.
  const { clock, advance } = fakeClock()
  const { home, hub, stream, calls } = await hubOn(t, { clock, debounceMs: 60_000, backstopMs: 5000 })
  const from = stream.snaps.length
  const checks = hub.checks
  await writeFileOf(home, LISTED, { statusUpdatedAt: LATER })
  await advance(4000)
  await wait(300)
  assert.equal(calls.count, 0, 'precondition: nothing is taken before the check')

  await advance(1000)
  await arrives(stream, from, LISTED.pid, LATER, 2000)
  assert.equal(hub.checks - checks, 1, 'one backstop check')
})

/** Changes the folder in the ways a session that is not listed does, and adds a file that is not `{pid}.json`. */
async function changeUnlisted(home: string): Promise<void> {
  await writeFileOf(home, UNLISTED, { status: 'busy', statusUpdatedAt: LATER })
  await writeFileOf(home, { ...UNLISTED, pid: 99999, sessionId: 'value-of-a-new-session' })
  await replace(join(home, '.claude', 'sessions', `${LISTED.pid}.0a1b2c3d.key`), 'stand-in')
}

test('a change to the file of a pid that is not listed takes no snapshot through the watch', async t => {
  const { home, stream, calls } = await hubOn(t, { backstopMs: 60_000 })
  const from = stream.snaps.length
  // A watch on every name in the folder takes one here.
  await changeUnlisted(home)
  await wait(2000)
  assert.equal(calls.count, 0, 'snapshots were taken for a pid that is not listed')

  // The same change to the listed pid's file takes one, and the count shows it.
  await writeFileOf(home, LISTED, { statusUpdatedAt: LATER })
  await arrives(stream, from, LISTED.pid, LATER, 2000)
  assert.ok(calls.count > 0, 'control: a snapshot shows in the count')
})

test('a change to the file of a pid that is not listed takes no snapshot at a backstop check', async t => {
  const { clock, advance } = fakeClock()
  const { home, hub, stream, calls } = await hubOn(t, { clock, debounceMs: 60_000, backstopMs: 5000 })
  const from = stream.snaps.length
  const checks = hub.checks
  await changeUnlisted(home)
  await advance(5000)
  await wait(500)
  assert.equal(hub.checks - checks, 1, 'precondition: a backstop check ran')
  assert.equal(calls.count, 0, 'a snapshot was taken for a pid that is not listed')

  await writeFileOf(home, LISTED, { statusUpdatedAt: LATER })
  await advance(5000)
  await arrives(stream, from, LISTED.pid, LATER, 2000)
  assert.ok(calls.count > 0, 'control: a snapshot shows in the count')
})
