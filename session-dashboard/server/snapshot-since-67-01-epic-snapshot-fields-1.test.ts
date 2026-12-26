// Acceptance tests for epic 67-01, story 1: a row's `since`, through snapshot({ home, run }).
// State read: {home}/.claude/monitor/sessions.json and {home}/.claude/sessions/{pid}.json, the latter
// written from fixtures/claude-sessions.json. The sample's cwds do not exist and the runner always
// fails, so each session groups by its cwd and no git command runs. Each test has a home of its own,
// since snapshot() holds values between calls.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { snapshot } from './snapshot.ts'

const CLAUDE_SAMPLE = join(import.meta.dirname, 'fixtures', 'claude-sessions.json')
const MONITOR_SAMPLE = join(import.meta.dirname, 'fixtures', 'monitor-sessions.json')

/** The sample's sessions: `BUSY` and `IDLE` share a cwd, `OTHER` runs elsewhere. */
const [BUSY, IDLE, OTHER]: any[] = JSON.parse(readFileSync(CLAUDE_SAMPLE, 'utf8'))
const TEMPLATE: any = JSON.parse(readFileSync(MONITOR_SAMPLE, 'utf8')).sessions[1]

/** A later `statusUpdatedAt` than any in the sample. */
const LATER = 1798240999000

const failingRun = async (): Promise<{ stdout: string }> => {
  throw new Error('no git in this fixture')
}

async function makeHome(t: any): Promise<string> {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-since-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await mkdir(join(home, '.claude', 'sessions'), { recursive: true })

  return home
}

/** A session as claude-monitor lists it: `file`'s pid, session id, cwd and status, with `over` on top. */
function listed(file: any, over: any = {}): any {
  return { ...TEMPLATE, pid: file.pid, sessionId: file.sessionId, cwd: file.cwd, state: file.status, title: `Title ${file.pid}`, displayName: `Title ${file.pid}`, waitingFor: null, ...over }
}

async function list(home: string, ...sessions: any[]): Promise<void> {
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions }))
}

const pathOf = (home: string, pid: number) => join(home, '.claude', 'sessions', `${pid}.json`)

/** Writes Claude Code's own file for a session: the sample's content with `over` on top. */
async function writeFileOf(home: string, file: any, over: any = {}): Promise<void> {
  await writeFile(pathOf(home, file.pid), JSON.stringify({ ...file, ...over }))
}

async function take(home: string): Promise<any> {
  const snap: any = await snapshot({ home, run: failingRun })
  assert.equal(snap.monitor, 'running', 'precondition: claude-monitor reads as running')

  return snap
}

const rowsOf = (snap: any): any[] => snap.groups.flatMap((g: any) => g.rows)

function rowOf(snap: any, pid: number): any {
  const found = rowsOf(snap).filter(r => r.pid === pid)
  assert.equal(found.length, 1, `one row for pid ${pid}`)

  return found[0]
}

async function sinceOf(home: string, pid: number): Promise<unknown> {
  return rowOf(await take(home), pid).since
}

function assertNone(since: unknown, what: string): void {
  assert.ok(since === undefined || since === null, `${what}: expected no since, got ${since}`)
}

/** A snapshot without any row's `since`, to compare every other field. */
function withoutSince(snap: any): any {
  return { ...snap, groups: snap.groups.map((g: any) => ({ ...g, rows: g.rows.map(({ since: _since, ...rest }: any) => rest) })) }
}

// --- The samples' identities ------------------------------------------------------------------

test('samples: every pid is unique in each sample, and two Claude Code sessions share a cwd', async () => {
  const files = JSON.parse(await readFile(CLAUDE_SAMPLE, 'utf8'))
  const monitor = JSON.parse(await readFile(MONITOR_SAMPLE, 'utf8')).sessions
  assert.equal(files.length, 3)
  assert.equal(new Set(files.map((f: any) => f.pid)).size, 3)
  assert.equal(new Set(files.map((f: any) => f.sessionId)).size, 3)
  assert.equal(new Set(files.map((f: any) => f.statusUpdatedAt)).size, 3, 'a since shows whose file it came from')
  assert.equal(monitor.length, 6)
  assert.equal(new Set(monitor.map((s: any) => s.pid)).size, 6)
  assert.equal(BUSY.cwd, IDLE.cwd)
  assert.deepEqual([BUSY.status, IDLE.status, OTHER.status], ['busy', 'idle', 'busy'])
})

// --- A matching file ----------------------------------------------------------------------------

test('each row has its own file\'s statusUpdatedAt, the two sessions sharing a cwd included', async t => {
  const home = await makeHome(t)
  await list(home, listed(BUSY), listed(IDLE), listed(OTHER))
  for (const file of [BUSY, IDLE, OTHER]) await writeFileOf(home, file)

  const snap = await take(home)
  assert.equal(rowsOf(snap).length, 3)
  assert.equal(rowOf(snap, 24026).since, 1798237546495)
  assert.equal(rowOf(snap, 34112).since, 1798227152217)
  assert.equal(rowOf(snap, 38549).since, 1798240839055)
})

test('since is statusUpdatedAt, not one of the file\'s other times', async t => {
  // In the sample updatedAt always equals statusUpdatedAt, so it cannot tell the two apart.
  const home = await makeHome(t)
  await list(home, listed(BUSY))
  await writeFileOf(home, BUSY, { updatedAt: LATER })
  assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)
})

test('sessions alike in cwd, title, name and state each get their own since, and each keeps its own while its file is ahead', async t => {
  const home = await makeHome(t)
  const twin = { ...IDLE, status: 'busy', name: BUSY.name }
  const alike = { title: 'Same title', displayName: 'Same title' }
  await list(home, listed(BUSY, alike), listed(twin, alike))
  await writeFileOf(home, BUSY)
  await writeFileOf(home, twin)
  const expected = [BUSY.statusUpdatedAt, IDLE.statusUpdatedAt]

  const first = await take(home)
  assert.deepEqual([rowOf(first, BUSY.pid).since, rowOf(first, twin.pid).since], expected)

  await writeFileOf(home, BUSY, { status: 'idle', statusUpdatedAt: LATER })
  await writeFileOf(home, twin, { status: 'idle', statusUpdatedAt: LATER })
  const lagging = await take(home)
  assert.deepEqual([rowOf(lagging, BUSY.pid).since, rowOf(lagging, twin.pid).since], expected)
})

const AGREEMENT: { name: string; state: string; waitingFor: string | null; status: string; agrees: boolean }[] = [
  { name: 'waiting on a question, file idle', state: 'waiting', waitingFor: 'question', status: 'idle', agrees: true },
  { name: 'waiting, file waiting', state: 'waiting', waitingFor: 'permission', status: 'waiting', agrees: true },
  { name: 'waiting on a question, file waiting', state: 'waiting', waitingFor: 'question', status: 'waiting', agrees: true },
  { name: 'waiting on something else, file idle', state: 'waiting', waitingFor: 'permission', status: 'idle', agrees: false },
  { name: 'waiting on a question, file busy', state: 'waiting', waitingFor: 'question', status: 'busy', agrees: false },
  { name: 'idle, file waiting', state: 'idle', waitingFor: null, status: 'waiting', agrees: false },
]

for (const { name, state, waitingFor, status, agrees } of AGREEMENT) {
  test(`agreement: ${name}, gives ${agrees ? 'the file\'s since' : 'none on a first snapshot'}`, async t => {
    const home = await makeHome(t)
    await list(home, listed(IDLE, { state, waitingFor }))
    await writeFileOf(home, IDLE, { status })
    const since = await sinceOf(home, IDLE.pid)
    if (agrees) return assert.equal(since, IDLE.statusUpdatedAt)

    assertNone(since, name)
    // Control: the same row and file with the status equal to the state.
    await writeFileOf(home, IDLE, { status: state })
    assert.equal(await sinceOf(home, IDLE.pid), IDLE.statusUpdatedAt)
  })
}

// --- A file that gives nothing --------------------------------------------------------------------

const { statusUpdatedAt: _omitted, ...WITHOUT_TIME } = BUSY

/** What stands at {pid}.json for BUSY's row; undefined for no file. */
const UNUSABLE: { name: string; content: string | undefined }[] = [
  { name: 'a missing file', content: undefined },
  { name: 'an empty file', content: '' },
  { name: 'a file that is not JSON', content: JSON.stringify(BUSY).slice(0, -20) },
  { name: 'a file holding null', content: 'null' },
  { name: 'a file with no statusUpdatedAt', content: JSON.stringify(WITHOUT_TIME) },
  { name: 'a file whose statusUpdatedAt is null', content: JSON.stringify({ ...BUSY, statusUpdatedAt: null }) },
  { name: 'a file whose statusUpdatedAt is a string', content: JSON.stringify({ ...BUSY, statusUpdatedAt: String(BUSY.statusUpdatedAt) }) },
  // All but the sessionId agrees: a reader that skips that check gives this one a since.
  { name: 'a file naming another sessionId', content: JSON.stringify({ ...BUSY, sessionId: 'value-of-another-session' }) },
]

async function place(home: string, content: string | undefined): Promise<void> {
  if (content === undefined) await rm(pathOf(home, BUSY.pid), { force: true })
  else await writeFile(pathOf(home, BUSY.pid), content)
}

async function writeTranscript(home: string): Promise<void> {
  const dir = join(home, '.claude', 'projects', BUSY.cwd.replace(/[/.]/g, '-'))
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, `${BUSY.sessionId}.jsonl`), `${JSON.stringify({
    type: 'assistant',
    timestamp: '2026-12-25T10:00:00.000Z',
    message: { role: 'assistant', content: [{ type: 'tool_use', id: 'tu-1', name: 'Bash', input: { command: 'x', description: 'stand-in call' } }] },
  })}\n`)
}

for (const { name, content } of UNUSABLE) {
  test(`${name} gives the row no since and leaves every other field, and the other rows, as they were`, async t => {
    const home = await makeHome(t)
    await list(home, listed(BUSY), listed(IDLE), listed(OTHER))
    await writeTranscript(home)
    await writeFileOf(home, IDLE)
    await writeFileOf(home, OTHER)
    await place(home, content)
    const snap = await take(home)
    assertNone(rowOf(snap, BUSY.pid).since, name)
    assert.equal(rowOf(snap, IDLE.pid).since, IDLE.statusUpdatedAt)
    assert.equal(rowOf(snap, OTHER.pid).since, OTHER.statusUpdatedAt)

    // The same home with the sample's own file: a since, and all else alike.
    await writeFileOf(home, BUSY)
    const good = await take(home)
    const row = rowOf(good, BUSY.pid)
    assert.equal(row.since, BUSY.statusUpdatedAt)
    assert.equal(row.activity.tool, 'stand-in call', 'precondition: the row has an activity to lose')
    assert.equal(typeof row.lastActive, 'number', 'precondition: the row has a lastActive to lose')
    assert.deepEqual(withoutSince(snap), withoutSince(good))
  })

  test(`${name} gives no since after a snapshot that had one: only a disagreeing status keeps it`, async t => {
    const home = await makeHome(t)
    await list(home, listed(BUSY))
    await writeFileOf(home, BUSY)
    assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)

    await place(home, content)
    assertNone(await sinceOf(home, BUSY.pid), name)
  })
}

// --- claude-monitor behind Claude Code ----------------------------------------------------------------

test('a row keeps its since while its file\'s status is ahead of sessions.json, and has the new one when sessions.json catches up', async t => {
  const home = await makeHome(t)
  await list(home, listed(BUSY))
  await writeFileOf(home, BUSY)
  assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)

  await writeFileOf(home, BUSY, { status: 'idle', statusUpdatedAt: LATER })
  // A reader with no held value gives none here.
  assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt, 'the first snapshot behind')
  assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt, 'a second snapshot behind')

  await list(home, listed(BUSY, { state: 'idle' }))
  assert.equal(await sinceOf(home, BUSY.pid), LATER, 'caught up')
})

test('a row waiting on a question keeps its since while its file already says busy', async t => {
  const home = await makeHome(t)
  await list(home, listed(IDLE, { state: 'waiting', waitingFor: 'question' }))
  await writeFileOf(home, IDLE)
  assert.equal(await sinceOf(home, IDLE.pid), IDLE.statusUpdatedAt)

  await writeFileOf(home, IDLE, { status: 'busy', statusUpdatedAt: LATER })
  assert.equal(await sinceOf(home, IDLE.pid), IDLE.statusUpdatedAt)

  await list(home, listed(IDLE, { state: 'busy' }))
  assert.equal(await sinceOf(home, IDLE.pid), LATER)
})

test('with no earlier snapshot, a row whose file is ahead has no since until sessions.json catches up', async t => {
  const home = await makeHome(t)
  await list(home, listed(BUSY))
  await writeFileOf(home, BUSY, { status: 'idle', statusUpdatedAt: LATER })
  assertNone(await sinceOf(home, BUSY.pid), 'no earlier snapshot')

  await list(home, listed(BUSY, { state: 'idle' }))
  assert.equal(await sinceOf(home, BUSY.pid), LATER)
})

// --- A held value belongs to one session in one state ---------------------------------------------------

test('a held since is not given to another session on the same pid', async t => {
  // `next` is the session on the pid at the second snapshot; its file's status disagrees in both runs.
  const second = async (next: any) => {
    const home = await makeHome(t)
    await list(home, listed(BUSY))
    await writeFileOf(home, BUSY)
    assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)
    await list(home, listed(next))
    await writeFileOf(home, next, { status: 'idle', statusUpdatedAt: LATER })

    return await sinceOf(home, BUSY.pid)
  }

  assert.equal(await second(BUSY), BUSY.statusUpdatedAt, 'the same session: its since was held')
  assertNone(await second({ ...BUSY, sessionId: 'value-of-the-next-session' }), 'another session')
})

test('a held since is not given to another state, nor again when the row returns to its first state', async t => {
  // The states sessions.json gives after the first snapshot, while the file says `waiting` throughout.
  const after = async (...states: string[]) => {
    const home = await makeHome(t)
    await list(home, listed(BUSY))
    await writeFileOf(home, BUSY)
    assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)
    await writeFileOf(home, BUSY, { status: 'waiting', statusUpdatedAt: LATER })
    const given: unknown[] = []
    for (const state of states) {
      await list(home, listed(BUSY, { state }))
      given.push(await sinceOf(home, BUSY.pid))
    }

    return given
  }

  assert.deepEqual(await after('busy', 'busy'), [BUSY.statusUpdatedAt, BUSY.statusUpdatedAt], 'the same state: its since was held')
  const [changed, returned] = await after('idle', 'busy')
  assertNone(changed, 'another state')
  assertNone(returned, 'back in the first state')
})

// --- Held for the listed pids only ------------------------------------------------------------------------

test('a pid absent from one snapshot has no since when it comes back with its file disagreeing, and one listed throughout keeps its own', async t => {
  // BUSY is in the middle snapshot or not; OTHER is listed throughout.
  const last = async (middle: any[]) => {
    const home = await makeHome(t)
    await list(home, listed(BUSY), listed(OTHER))
    await writeFileOf(home, BUSY)
    await writeFileOf(home, OTHER)
    const first = await take(home)
    assert.equal(rowOf(first, BUSY.pid).since, BUSY.statusUpdatedAt)
    assert.equal(rowOf(first, OTHER.pid).since, OTHER.statusUpdatedAt)

    await writeFileOf(home, BUSY, { status: 'idle', statusUpdatedAt: LATER })
    await writeFileOf(home, OTHER, { status: 'idle', statusUpdatedAt: LATER })
    await list(home, ...middle)
    assert.equal(rowsOf(await take(home)).length, middle.length)
    await list(home, listed(BUSY), listed(OTHER))

    return await take(home)
  }

  const kept = await last([listed(BUSY), listed(OTHER)])
  assert.equal(rowOf(kept, BUSY.pid).since, BUSY.statusUpdatedAt, 'listed throughout: its since was held')

  const back = await last([listed(OTHER)])
  assertNone(rowOf(back, BUSY.pid).since, 'absent from one snapshot')
  assert.equal(rowOf(back, OTHER.pid).since, OTHER.statusUpdatedAt, 'the pid that stayed listed')
})

test('a pid has no since when it comes back after a snapshot that listed no session', async t => {
  const home = await makeHome(t)
  await list(home, listed(BUSY))
  await writeFileOf(home, BUSY)
  assert.equal(await sinceOf(home, BUSY.pid), BUSY.statusUpdatedAt)

  await writeFileOf(home, BUSY, { status: 'idle', statusUpdatedAt: LATER })
  await list(home)
  assert.equal(rowsOf(await take(home)).length, 0)
  await list(home, listed(BUSY))
  assertNone(await sinceOf(home, BUSY.pid), 'absent from one snapshot')
})
