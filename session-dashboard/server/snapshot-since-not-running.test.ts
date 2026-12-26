// Tests for epic 67-01, story 1: a snapshot taken while claude-monitor is not running lists no pid, so
// no `since` is held through it.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { snapshot } from './snapshot.ts'

const [FILE]: any[] = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'claude-sessions.json'), 'utf8'))
const LATER = 1798240999000
const DEAD_PID = 2 ** 22 + 12345

const run = async (): Promise<{ stdout: string }> => {
  throw new Error('no git in this fixture')
}

/** What `sessions.json` is in the middle snapshot: its text, or undefined for no file. */
const MIDDLE: { name: string; text: (listed: string) => string | undefined; monitor: string; kept: boolean }[] = [
  { name: 'sessions.json is missing', text: () => undefined, monitor: 'not-running', kept: false },
  { name: 'its appPid is not a live process', text: listed => listed.replace(`"appPid":${process.pid}`, `"appPid":${DEAD_PID}`), monitor: 'not-running', kept: false },
  // The last good snapshot is given again, so the pid is still listed.
  { name: 'control: sessions.json is caught half-written', text: listed => listed.slice(0, -10), monitor: 'running', kept: true },
]

for (const { name, text, monitor, kept } of MIDDLE) {
  test(`${name}: a row back with its file disagreeing ${kept ? 'keeps its since' : 'has no since'}`, async t => {
    const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-since-stopped-')))
    t.after(() => rm(home, { recursive: true, force: true }))
    await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
    await mkdir(join(home, '.claude', 'sessions'))
    const sessions = join(home, '.claude', 'monitor', 'sessions.json')
    const file = join(home, '.claude', 'sessions', `${FILE.pid}.json`)
    const listed = JSON.stringify({ appPid: process.pid, sessions: [{ pid: FILE.pid, sessionId: FILE.sessionId, cwd: FILE.cwd, state: FILE.status }] })
    const take = async () => await snapshot({ home, run })
    const since = async () => (await take()).groups[0].rows[0].since

    await writeFile(sessions, listed)
    await writeFile(file, JSON.stringify(FILE))
    assert.equal(await since(), FILE.statusUpdatedAt)

    const middle = text(listed)
    if (middle === undefined) await rm(sessions)
    else await writeFile(sessions, middle)
    assert.equal((await take()).monitor, monitor)

    await writeFile(sessions, listed)
    await writeFile(file, JSON.stringify({ ...FILE, status: 'idle', statusUpdatedAt: LATER }))
    assert.equal(await since(), kept ? FILE.statusUpdatedAt : undefined)
  })
}
