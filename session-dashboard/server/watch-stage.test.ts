// Tests for epic 65-02, story 4 (audit fix): a stage change alone reaches the page within a backstop check.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import { mkdtemp, mkdir, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { createHub } from './watch.ts'
import type { Clock, Stream } from './watch.ts'
import type { Snapshot } from './snapshot.ts'

const SAMPLE = JSON.parse(readFileSync(new URL('./fixtures/stagekeeper-list.json', import.meta.url), 'utf8'))

/** The sample with stage `number` current. */
function listWith(number: number): string {
  return JSON.stringify({ ...SAMPLE, stages: SAMPLE.stages.map((s: any) => ({ ...s, current: s.number === number })) })
}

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

/** A hub over a live home with no sessions and a stagekeeper whose current stage `current.n` sets. */
async function stageHub(t: any) {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-watch-stage-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  await mkdir(join(home, '.local', 'bin'), { recursive: true })
  await writeFile(join(home, '.local', 'bin', 'stagekeeper'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const current = { n: 3 }
  const run = async (command: string) => {
    if (basename(command) !== 'stagekeeper') throw new Error(`not faked: ${command}`)
    return { stdout: listWith(current.n) }
  }
  const { clock, advance } = fakeClock()
  const hub = createHub({ home, run, clock })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  await wait(200)
  // A directory watch can report the writes above after the hub starts; let their debounced
  // refresh run now, before the backstop interval (5 s) is first due.
  await advance(1000)
  await wait(300)

  return { current, advance, stream }
}

test('a stage switch with no session file change sends a snapshot with the new stage at the next backstop check', async t => {
  const { current, advance, stream } = await stageHub(t)
  assert.equal(stream.snaps[0]?.stage?.label, 'Stage 3', 'precondition: the first snapshot holds stage 3')

  const before = stream.snaps.length
  current.n = 9
  await advance(4000)
  await wait(300)
  assert.deepEqual(stream.snaps.slice(before).map(s => s.stage), [{ label: 'Stage 9', colour: '#D9A21F' }])
})

test('control: with the stage unchanged, backstop checks send nothing', async t => {
  const { advance, stream } = await stageHub(t)
  const before = stream.snaps.length
  await advance(12_000)
  await wait(300)
  assert.equal(stream.snaps.length, before)
})

/** A hub like `stageHub`'s whose stagekeeper, once set up and when `hang` is set, never answers again. */
async function countingHub(t: any, hang: boolean) {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-watch-hang-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  await mkdir(join(home, '.local', 'bin'), { recursive: true })
  await writeFile(join(home, '.local', 'bin', 'stagekeeper'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const calls = { n: 0 }
  let hanging = false
  const run = (command: string): Promise<{ stdout: string }> => {
    if (basename(command) !== 'stagekeeper') return Promise.reject(new Error(`not faked: ${command}`))
    calls.n++
    return hanging ? new Promise(() => {}) : Promise.resolve({ stdout: listWith(3) })
  }
  const { clock, advance } = fakeClock()
  const hub = createHub({ home, run, clock })
  t.after(() => hub.close())
  await hub.refresh()
  await advance(1000)
  await wait(300)
  const before = calls.n
  hanging = hang

  return { calls, before, advance, hub }
}

test('a stagekeeper that stops answering is asked once, not again at every backstop check', async t => {
  const { calls, before, advance, hub } = await countingHub(t, true)
  const checks = hub.checks
  await advance(30_000)
  await wait(300)
  assert.ok(hub.checks - checks >= 5, `backstop checks: ${hub.checks - checks}`)
  // One call from the check that then waits for good, and at most one from a snapshot a watch event starts.
  assert.ok(calls.n - before <= 2, `calls ${calls.n - before}`)
})

test('control: a stagekeeper that answers is asked at every backstop check', async t => {
  const { calls, before, advance, hub } = await countingHub(t, false)
  const checks = hub.checks
  await advance(30_000)
  await wait(300)
  // A snapshot a watch event starts reads the stage too, so a check's call may not be the only one.
  assert.ok(calls.n - before >= hub.checks - checks, `calls ${calls.n - before}, checks ${hub.checks - checks}`)
})
