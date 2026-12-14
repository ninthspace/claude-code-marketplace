// Tests for epic 65-02, story 3: each row names the checkout its cpm section is keyed by.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { snapshot, execRunner } from './snapshot.ts'

test('a row\'s checkout equals its cpm section\'s checkout, though the session\'s cwd reaches it through a symlink', async t => {
  // On macOS the temporary directory is /var/folders/…, a symlink into /private/var; git reports the real path.
  const root = await mkdtemp(join(tmpdir(), 'sd-checkout-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const repo = join(root, 'repo')
  const sub = join(repo, 'src')
  await mkdir(join(repo, 'docs', 'epics'), { recursive: true })
  await mkdir(sub, { recursive: true })
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: repo })
  await writeFile(join(repo, 'docs', 'epics', '01-01-epic-x.md'),
    '# X\n\n**Status**: In Progress  \n**Blocked by**: —\n\n## A story\n**Story**: 1  \n**Status**: In Progress  \n**Blocked by**: —  \n\n**Acceptance Criteria**:\n\n- a thing `[unit]`\n')
  const home = join(root, 'home')
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({
    appPid: process.pid,
    sessions: [{ pid: 40001, sessionId: 's-1', cwd: sub, title: 'In a subfolder', state: 'busy', subagents: 0, waitingFor: null }],
  }))

  const snap = await snapshot({ home, run: execRunner })
  const group = snap.groups[0]
  const row = group.rows[0]
  assert.equal(group.cpm.length, 1, 'one cpm section')
  assert.notEqual(row.cwd, group.cpm[0].checkout, 'precondition: the cwd is not the checkout path')
  assert.equal(row.checkout, group.cpm[0].checkout)
})
