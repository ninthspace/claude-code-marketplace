// Tests for epic 65-01, story 3 (audit fix): only commands the user typed are taken as `activity.command`.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm, realpath } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readActivity } from './activity.ts'

const SID = '00000000-0000-4000-8000-000000000001'

/** A `type: "user"` command line in the transcripts' shape, with `origin` when given. */
function commandLine(name: string, args: string, at: string, origin?: unknown): string {
  const line: Record<string, unknown> = {
    parentUuid: null,
    isSidechain: false,
    type: 'user',
    message: { role: 'user', content: `<command-message>${name.slice(1)}</command-message>\n<command-name>${name}</command-name>\n<command-args>${args}</command-args>` },
    uuid: `uuid-${at}`,
    timestamp: at,
    sessionId: SID,
  }
  if (origin !== undefined) line.origin = origin

  return JSON.stringify(line)
}

async function activityOf(t: { after: (fn: () => unknown) => void }, lines: string[]) {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'sd-cmd-')))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, `${SID}.jsonl`)
  await writeFile(path, `${lines.join('\n')}\n`)

  return (await readActivity(path, join(dir, 'subagents'))).activity
}

test('a command a plugin sends (origin kind plugin) is not taken over the one the user typed', async t => {
  const activity = await activityOf(t, [
    commandLine('/cpm-next:do', 'all 04', '2026-12-14T10:00:00.000Z', { kind: 'human' }),
    commandLine('/reload-plugins', '', '2026-12-14T10:05:00.000Z', { kind: 'plugin', name: 'plugin-sync' }),
  ])
  assert.equal(activity.command, '/cpm-next:do all 04')
})

test('a command-shaped message from a peer (origin kind peer) is not taken', async t => {
  const activity = await activityOf(t, [
    commandLine('/cpm-next:do', 'all 04', '2026-12-14T10:00:00.000Z', { kind: 'human' }),
    commandLine('/cpm-next:plan', 'x', '2026-12-14T10:05:00.000Z', { kind: 'peer', from: 'a1' }),
  ])
  assert.equal(activity.command, '/cpm-next:do all 04')
})

test('a typed command with no origin (as /clear is written) is taken', async t => {
  const activity = await activityOf(t, [
    commandLine('/cpm-next:do', 'all 04', '2026-12-14T10:00:00.000Z', { kind: 'human' }),
    commandLine('/clear', '', '2026-12-14T10:05:00.000Z'),
  ])
  assert.equal(activity.command, '/clear')
})

test('a compaction summary that quotes a command tag in its text is not taken', async t => {
  const summary = JSON.stringify({
    type: 'user',
    isCompactSummary: true,
    message: { role: 'user', content: 'This session is being continued from a previous conversation.\n- A typed command holds `<command-name>/x</command-name>` and `<command-args>`.' },
    timestamp: '2026-12-14T10:05:00.000Z',
    sessionId: SID,
  })
  const activity = await activityOf(t, [commandLine('/cpm-next:do', 'all 04', '2026-12-14T10:00:00.000Z', { kind: 'human' }), summary])
  assert.equal(activity.command, '/cpm-next:do all 04')
})
