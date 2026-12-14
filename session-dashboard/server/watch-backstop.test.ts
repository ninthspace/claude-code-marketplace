// Tests for epic 66-03, story 1: the watcher's backstop check runs no external command, and still
// takes a snapshot when a watched file's signature changes.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { cp, mkdtemp, mkdir, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { createHub } from './watch.ts'
import type { Clock, Stream } from './watch.ts'
import type { Snapshot } from './snapshot.ts'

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

function recorder(): Stream & { snaps: Snapshot[] } {
  const snaps: Snapshot[] = []

  return Object.assign(new EventEmitter(), {
    snaps,
    write(chunk: string) {
      snaps.push(JSON.parse(chunk.replace(/^data: /, '')))
      return true
    },
  }) as unknown as Stream & { snaps: Snapshot[] }
}

/** A home whose `~/.local/bin` holds the removed tool as an executable that reports a current entry. */
const TOOL_HOME = join(import.meta.dirname, 'fixtures', '66-03-epic-your-turn-on-the-dashboard-1', 'home')

/**
 * A hub over a live home with no sessions (so a snapshot runs no git command) and an executable
 * executable in `~/.local/bin` (the removed tool), with a runner that records every command it is asked to run and answers
 * as the tool's `list --json` does with one entry current. The hub is given the runner as `run`.
 */
async function countingHub(t: any) {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-watch-backstop-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  await cp(TOOL_HOME, home, { recursive: true })
  const calls: string[] = []
  const run = async (command: string, args: string[]) => {
    calls.push([command, ...args].join(' '))
    return { stdout: JSON.stringify({ agentRunning: true, stages: [{ number: 2, label: 'do', colour: '#00D200', current: true }] }) }
  }
  const { clock, advance } = fakeClock()
  const hub = createHub({ home, run, clock, debounceMs: 60_000, backstopMs: 5000 })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  await wait(200)
  // The debounce (60 s) outlasts every advance below, so a refresh a directory watch schedules never
  // runs and only a backstop check can take a snapshot.
  await advance(1000)
  await wait(300)

  return { home, hub, calls, advance, stream }
}

test('three backstop checks with no file change call the runner zero times', async t => {
  const { hub, calls, advance } = await countingHub(t)
  const checks = hub.checks
  calls.length = 0
  await advance(15_000)
  await wait(300)
  assert.equal(hub.checks - checks, 3, 'precondition: three backstop checks ran')
  assert.deepEqual(calls, [])
})

test('a backstop check still takes a snapshot when a watched file\'s signature changes', async t => {
  const { home, calls, advance, stream } = await countingHub(t)
  assert.equal(stream.snaps.at(-1)?.monitor, 'running', 'precondition: the first snapshot shows claude-monitor running')
  calls.length = 0
  const before = stream.snaps.length
  // A dead appPid: the next snapshot reads claude-monitor as not running, so it differs and is sent.
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: 2 ** 22 + 12345, sessions: [] }))
  await advance(5000)
  await wait(300)
  assert.deepEqual(stream.snaps.slice(before).map(s => s.monitor), ['not-running'])
  assert.deepEqual(calls, [])
})
