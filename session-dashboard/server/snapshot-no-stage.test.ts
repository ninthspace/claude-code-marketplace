// Tests for epic 66-03, story 1: the snapshot carries no field from the removed stage tool.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, mkdir, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { snapshot } from './snapshot.ts'

/** A home whose `~/.local/bin` holds the removed tool as an executable that reports a current entry. */
const TOOL_HOME = join(import.meta.dirname, 'fixtures', '66-03-epic-your-turn-on-the-dashboard-1', 'home')

test('a home whose ~/.local/bin holds the executable tool reporting a current entry gives a snapshot of monitor and groups only', async t => {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-no-stage-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  // The tool is a real executable, run by the default runner (no `run` is passed).
  await cp(TOOL_HOME, home, { recursive: true })

  const snap = await snapshot({ home })

  assert.equal(snap.monitor, 'running', 'precondition: claude-monitor reads as running, so the snapshot is built in full')
  assert.deepEqual(Object.keys(snap).sort(), ['groups', 'monitor'], `snapshot: ${JSON.stringify(snap)}`)
})
