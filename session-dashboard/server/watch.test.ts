// Tests for epic 65-02, story 2: live updates through the watch hub and the server's event stream.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { EventEmitter } from 'node:events'
import { mkdtemp, mkdir, writeFile, rename, appendFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import http from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'
import { startServer } from './server.ts'
import { createHub } from './watch.ts'
import type { Clock, Stream } from './watch.ts'
import { execRunner } from './snapshot.ts'
import type { Snapshot } from './snapshot.ts'

const execFileP = promisify(execFile)
const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' }

type T = { after: (fn: () => unknown) => void }

async function tempDir(t: T, prefix: string): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), prefix)))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

/** Writes `path` by writing a temporary file beside it and renaming it over, as claude-monitor may. */
async function replace(path: string, text: string): Promise<void> {
  await mkdir(join(path, '..'), { recursive: true })
  const temp = `${path}.tmp-${process.hrtime.bigint()}`
  await writeFile(temp, text)
  await rename(temp, path)
}

function epicText(stories: { n: number; title: string; status: string }[]): string {
  const head = '# Fixture epic\n\n**Source spec**: docs/specifications/01-spec-x.md  \n**Date**: 2026-12-14  \n**Status**: In Progress  \n**Blocked by**: —\n\n'

  return head + stories.map(s => [
    `## ${s.title}`, `**Story**: ${s.n}  `, `**Status**: ${s.status}  `, '**Blocked by**: —  ', '',
    '**Acceptance Criteria**:', '', '- a thing `[unit]`', '', '---', '',
  ].join('\n')).join('\n')
}

function toolLine(description: string): string {
  return `${JSON.stringify({
    type: 'assistant',
    timestamp: new Date().toISOString(),
    message: { role: 'assistant', content: [{ type: 'tool_use', id: `tu-${description}`, name: 'Bash', input: { command: 'x', description } }] },
  })}\n`
}

type Session = { pid: number; sessionId: string; cwd: string; title: string }

/** A home with claude-monitor's sessions file, and a git repository per name with an epic doc and a build-order file. */
async function world(t: T, repoCount: number, sessionsPerRepo = 1) {
  const root = await tempDir(t, 'sd-watch-')
  const home = join(root, 'home')
  const sessions: Session[] = []
  const repos: string[] = []
  let pid = 20001

  for (let r = 0; r < repoCount; r++) {
    const repo = join(root, `repo.${r}`)
    await mkdir(repo, { recursive: true })
    await execFileP('git', ['init', '-q', '-b', 'main'], { cwd: repo, env: GIT_ENV })
    await replace(join(repo, 'docs', 'epics', '01-01-epic-fixture.md'), epicText([{ n: 1, title: `Repo ${r} first story`, status: 'In Progress' }, { n: 2, title: `Repo ${r} second story`, status: 'Pending' }]))
    await replace(join(repo, 'docs', 'specifications', '01-build-order.json'), JSON.stringify({ decisions: [`[01-01 S1, input] repo ${r} first decision`] }))
    repos.push(repo)
    for (let s = 0; s < sessionsPerRepo; s++) {
      const session = { pid: pid++, sessionId: `00000000-0000-4000-8000-0000000${r}${s}000`.slice(0, 36), cwd: repo, title: `Session ${r}.${s}` }
      sessions.push(session)
      await replace(transcriptOf(home, session), toolLine(`stand-in ${r}.${s} start`))
    }
  }
  await writeSessions(home, sessions)

  return { home, repos, sessions }
}

function transcriptOf(home: string, s: Session): string {
  return join(home, '.claude', 'projects', s.cwd.replace(/[/.]/g, '-'), `${s.sessionId}.jsonl`)
}

/** Writes sessions.json by rename, with this process as claude-monitor's live `appPid`. */
async function writeSessions(home: string, sessions: Session[]): Promise<void> {
  await replace(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({
    appPid: process.pid,
    sessions: sessions.map(s => ({ ...s, displayName: s.title, folder: 'f', state: 'busy', subagents: 0, terminal: 'Ghostty', waitingFor: null })),
  }))
}

const rows = (snap: Snapshot) => snap.groups.flatMap(g => g.rows)
const stories = (snap: Snapshot) => snap.groups.flatMap(g => g.cpm.flatMap(c => c.stories.map(s => s.title)))
const decisions = (snap: Snapshot) => snap.groups.flatMap(g => g.cpm.flatMap(c => c.decisions))

/** A stand-in event stream that keeps every snapshot written to it. */
function recorder(): Stream & { snaps: Snapshot[]; emit: (event: string) => boolean } {
  const emitter = new EventEmitter()
  const snaps: Snapshot[] = []

  return Object.assign(emitter, {
    snaps,
    write(chunk: string) {
      snaps.push(JSON.parse(chunk.replace(/^data: /, '')))
      return true
    },
  }) as unknown as Stream & { snaps: Snapshot[]; emit: (event: string) => boolean }
}

/** Waits until `snaps` holds a snapshot after index `from` that `ok` accepts; resolves to the ms it took. */
async function arrival(snaps: Snapshot[], from: number, ok: (s: Snapshot) => boolean, within: number, what: string): Promise<number> {
  const start = Date.now()
  while (Date.now() - start < within) {
    if (snaps.slice(from).some(ok)) return Date.now() - start
    await wait(20)
  }
  assert.fail(`no snapshot with ${what} within ${within} ms; got ${snaps.length - from} after the change`)
}

/** Opens the server's event stream and keeps each snapshot it sends. */
function openEvents(t: T, port: number): Promise<Snapshot[]> {
  return new Promise((resolve, reject) => {
    const snaps: Snapshot[] = []
    const req = http.get({ host: '127.0.0.1', port, path: '/events', headers: { Host: `127.0.0.1:${port}` }, agent: false }, res => {
      assert.equal(res.statusCode, 200)
      let buffer = ''
      res.setEncoding('utf8')
      res.on('data', chunk => {
        buffer += chunk
        let end
        while ((end = buffer.indexOf('\n\n')) !== -1) {
          const event = buffer.slice(0, end)
          buffer = buffer.slice(end + 2)
          if (event.startsWith('data: ')) snaps.push(JSON.parse(event.slice(6)))
        }
      })
      resolve(snaps)
    })
    req.on('error', reject)
    t.after(() => req.destroy())
  })
}

test('the event stream sends a snapshot holding each changed value within 2 s of a change to sessions.json, an epic doc, a build-order file and a transcript', async t => {
  const { home, repos, sessions } = await world(t, 1)
  const controller = new AbortController()
  t.after(() => controller.abort())
  const port = await startServer({ home, port: 0, run: execRunner, signal: controller.signal })
  const snaps = await openEvents(t, port)
  await arrival(snaps, 0, s => rows(s).length === 1, 5000, 'the first snapshot')

  let from = snaps.length
  await writeSessions(home, [{ ...sessions[0], title: 'Changed title' }])
  await arrival(snaps, from, s => rows(s).some(r => r.title === 'Changed title'), 2000, 'the changed title')

  from = snaps.length
  await writeFile(join(repos[0], 'docs', 'epics', '01-01-epic-fixture.md'), epicText([{ n: 1, title: 'Repo 0 first story', status: 'Complete' }, { n: 2, title: 'Repo 0 second story', status: 'In Progress' }]))
  await arrival(snaps, from, s => stories(s).includes('Repo 0 second story') && !stories(s).includes('Repo 0 first story'), 2000, 'the epic doc change')

  from = snaps.length
  await writeFile(join(repos[0], 'docs', 'specifications', '01-build-order.json'), JSON.stringify({ decisions: ['[01-01 S2, review] a new decision'] }))
  await arrival(snaps, from, s => decisions(s).includes('[01-01 S2, review] a new decision'), 2000, 'the new decision')

  from = snaps.length
  await appendFile(transcriptOf(home, sessions[0]), toolLine('stand-in appended'))
  await arrival(snaps, from, s => rows(s).some(r => r.activity.tool === 'stand-in appended'), 2000, 'the transcript change')
})

test('sessions.json replaced by rename twice, more than the debounce apart, gives two snapshots', async t => {
  const { home, sessions } = await world(t, 1)
  const hub = createHub({ home, run: execRunner, debounceMs: 100, backstopMs: 60_000 })
  t.after(() => hub.close())
  const stream = recorder()
  await hub.subscribe(stream)
  assert.equal(stream.snaps.length, 1, 'the current snapshot on subscribing')

  await writeSessions(home, [{ ...sessions[0], title: 'First rename' }])
  await arrival(stream.snaps, 1, s => rows(s)[0]?.title === 'First rename', 2000, 'the first rename')
  await wait(300)
  await writeSessions(home, [{ ...sessions[0], title: 'Second rename' }])
  await arrival(stream.snaps, 2, s => rows(s)[0]?.title === 'Second rename', 2000, 'the second rename')
  await wait(300)
  assert.deepEqual(stream.snaps.slice(1).map(s => rows(s)[0]?.title), ['First rename', 'Second rename'])
})

test('invalid JSON written to sessions.json gives no snapshot within debounce plus one backstop interval, and the next valid write gives one', async t => {
  const { home, sessions } = await world(t, 1)
  const hub = createHub({ home, run: execRunner, debounceMs: 100, backstopMs: 500 })
  t.after(() => hub.close())
  const stream = recorder()
  await hub.subscribe(stream)

  await replace(join(home, '.claude', 'monitor', 'sessions.json'), '{"appPid": 1, "sessions": [')
  await wait(100 + 500 + 300)
  assert.equal(stream.snaps.length, 1, `snapshots after the invalid write: ${stream.snaps.length - 1}`)

  await writeSessions(home, [{ ...sessions[0], title: 'Valid again' }])
  await arrival(stream.snaps, 1, s => rows(s)[0]?.title === 'Valid again', 2000, 'the valid write')
  await wait(300)
  assert.equal(stream.snaps.length, 2, 'one snapshot for the valid write')
})

test('a session in a repository not watched before appears, and later changes to its epic doc and transcript send snapshots', async t => {
  const { home, repos, sessions } = await world(t, 2)
  const hub = createHub({ home, run: execRunner, debounceMs: 100, backstopMs: 60_000 })
  t.after(() => hub.close())
  await writeSessions(home, [sessions[0]])
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  assert.ok(!rows(stream.snaps[0]).some(r => r.pid === sessions[1].pid), 'precondition: the second repository has no session yet')

  await writeSessions(home, sessions)
  await arrival(stream.snaps, 1, s => rows(s).some(r => r.pid === sessions[1].pid), 2000, 'the new session')

  let from = stream.snaps.length
  await writeFile(join(repos[1], 'docs', 'epics', '01-01-epic-fixture.md'), epicText([{ n: 1, title: 'Repo 1 changed story', status: 'In Progress' }]))
  await arrival(stream.snaps, from, s => stories(s).includes('Repo 1 changed story'), 2000, 'the new repository\'s epic doc change')

  from = stream.snaps.length
  await appendFile(transcriptOf(home, sessions[1]), toolLine('stand-in new repo'))
  await arrival(stream.snaps, from, s => rows(s).some(r => r.activity.tool === 'stand-in new repo'), 2000, 'the new repository\'s transcript change')
})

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

test('with an injected clock, 12 s with no file change sends no snapshot and runs two or three backstop checks', async t => {
  const { home } = await world(t, 1)
  const { clock, advance } = fakeClock()
  const hub = createHub({ home, run: execRunner, clock })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  await wait(200)

  await advance(12_000)
  assert.equal(stream.snaps.length, 1, 'only the snapshot sent on subscribing')
  assert.ok(hub.checks >= 2 && hub.checks <= 3, `backstop checks: ${hub.checks}`)
})

test('control: with an injected clock, a change inside the 12 s sends one snapshot', async t => {
  const { home, sessions } = await world(t, 1)
  const { clock, advance } = fakeClock()
  const hub = createHub({ home, run: execRunner, clock })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  await wait(200)

  await advance(3000)
  await writeSessions(home, [{ ...sessions[0], title: 'Inside the window' }])
  await wait(200)
  await advance(9000)
  await wait(300)
  assert.deepEqual(stream.snaps.slice(1).map(s => rows(s)[0]?.title), ['Inside the window'])
})

test('a stream that closes is removed from the hub\'s event streams', async t => {
  const { home } = await world(t, 1)
  const hub = createHub({ home, run: execRunner, backstopMs: 60_000 })
  t.after(() => hub.close())
  const kept = recorder()
  const leaving = recorder()
  await hub.subscribe(kept)
  await hub.subscribe(leaving)
  assert.equal(hub.streams.size, 2)

  leaving.emit('close')
  assert.equal(hub.streams.size, 1)
  assert.ok(hub.streams.has(kept), 'the open stream stays')
})

test('a refresh of ten sessions in five repositories, with transcripts and epic docs cached, has a median under 200 ms over five runs', async t => {
  const { home } = await world(t, 5, 2)
  const hub = createHub({ home, run: execRunner, backstopMs: 60_000 })
  t.after(() => hub.close())
  await hub.refresh()
  const stream = recorder()
  await hub.subscribe(stream)
  assert.equal(rows(stream.snaps[0]).length, 10, 'ten sessions')
  assert.equal(stream.snaps[0].groups.length, 5, 'five repositories')

  const times: number[] = []
  for (let i = 0; i < 5; i++) {
    const start = performance.now()
    await hub.refresh()
    times.push(performance.now() - start)
  }
  const median = times.sort((a, b) => a - b)[2]
  assert.ok(median < 200, `median ${median.toFixed(1)} ms over ${times.map(x => x.toFixed(1)).join(', ')}`)
})
