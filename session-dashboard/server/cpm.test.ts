// Tests for epic 65-01, story 2: a repository's cpm-next state.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, mkdir, writeFile, rm, realpath, utimes, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readCpm, pruneCache, defaultCache } from './cpm.ts'
import type { EpicCache } from './cpm.ts'
import { snapshot } from './snapshot.ts'

const execFileP = promisify(execFile)
const GIT_ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid',
}

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await execFileP('git', args, { cwd, env: GIT_ENV })).stdout.trim()
}

async function tempDir(t: { after: (fn: () => unknown) => void }): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'sd-cpm-')))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

async function put(path: string, text: string): Promise<void> {
  await mkdir(join(path, '..'), { recursive: true })
  await writeFile(path, text)
}

type StoryText = { n: number; title: string; status: string; blockedBy?: string; criteria: string[] }

function epicText(opts: { status?: string; blockedBy?: string; stories: StoryText[] }): string {
  const head = `# Fixture epic\n\n**Source spec**: docs/specifications/01-spec-x.md  \n**Date**: 2026-12-14  \n**Status**: ${opts.status ?? 'In Progress'}  \n**Blocked by**: ${opts.blockedBy ?? '—'}\n\n`
  const stories = opts.stories.map(s => [
    `## ${s.title}`,
    `**Story**: ${s.n}  `,
    `**Status**: ${s.status}  `,
    `**Blocked by**: ${s.blockedBy ?? '—'}  `,
    '',
    '**Acceptance Criteria**:',
    '',
    ...s.criteria,
    '',
    `### Task ${s.n}`,
    `**Task**: ${s.n}.1  `,
    '**Status**: Pending',
    '',
    '---',
    '',
  ].join('\n'))

  return head + stories.join('\n')
}

const proven = '- a proven thing `[unit]`\n  - Evidence: a test, x.test.ts:1 — red: no'
const openUnit = '- an unproven thing `[unit]`'
const openUser = '- a thing the user checks `[user]`'
const waitingLine = '- a page check `[browser]`\n  - Waiting on user: open the page and look'

const SEVEN: StoryText[] = [
  { n: 1, title: 'In progress story', status: 'In Progress', criteria: [openUnit] },
  { n: 2, title: 'Blocked story', status: 'Pending — blocked: the API is down', criteria: [openUnit] },
  { n: 3, title: 'In progress and blocked story', status: 'In Progress — blocked: a failing test', criteria: [openUnit] },
  { n: 4, title: 'User-only story', status: 'Pending', criteria: [proven, openUser] },
  { n: 5, title: 'Waiting-line story', status: 'Pending', criteria: [proven, waitingLine] },
  { n: 6, title: 'Complete story', status: 'Complete', criteria: [proven] },
  { n: 7, title: 'Pending story', status: 'Pending', criteria: [openUnit, openUser] },
]

test('the cpm section lists In Progress, blocked and waiting-on-user stories, each once', async t => {
  const dir = await tempDir(t)
  await put(join(dir, 'docs/epics/01-01-epic-fixture.md'), epicText({ stories: SEVEN }))

  const section = await readCpm(dir, { cache: new Map() })
  assert.ok(section)
  const got = section.stories.map(s => [s.epic, s.story, s.title, s.kind, s.reason ?? ''])

  assert.deepEqual(got, [
    ['01-01-epic-fixture', 1, 'In progress story', 'in-progress', ''],
    ['01-01-epic-fixture', 2, 'Blocked story', 'blocked', 'the API is down'],
    ['01-01-epic-fixture', 3, 'In progress and blocked story', 'blocked', 'a failing test'],
    ['01-01-epic-fixture', 4, 'User-only story', 'waiting', ''],
    ['01-01-epic-fixture', 5, 'Waiting-line story', 'waiting', ''],
  ])
})

test('a user-only story is not listed while its story or epic blocker is open; control: listed once Complete', async t => {
  const dir = await tempDir(t)
  const epics = join(dir, 'docs/epics')
  const story = (blockedBy: string, blockerStatus: string): StoryText[] => [
    { n: 1, title: 'Blocker', status: blockerStatus, criteria: [blockerStatus === 'Complete' ? proven : openUnit] },
    { n: 2, title: 'User-only', status: 'Pending', blockedBy, criteria: [proven, openUser] },
  ]

  await put(join(epics, '01-01-epic-a.md'), epicText({ stories: story('Story 1', 'Pending') }))
  await put(join(epics, '01-02-epic-b.md'), epicText({ status: 'Pending', blockedBy: 'Epic 01-03-epic-c', stories: [{ n: 1, title: 'User-only in b', status: 'Pending', criteria: [proven, openUser] }] }))
  await put(join(epics, '01-03-epic-c.md'), epicText({ status: 'In Progress', stories: [{ n: 1, title: 'Open c', status: 'In Progress', criteria: [openUnit] }] }))

  const blocked = await readCpm(dir, { cache: new Map() })
  assert.ok(blocked)
  const titles = (s: typeof blocked) => s.stories.filter(x => x.kind === 'waiting').map(x => x.title)
  assert.deepEqual(titles(blocked), [])

  await put(join(epics, '01-01-epic-a.md'), epicText({ stories: story('Story 1', 'Complete') }))
  await put(join(epics, '01-03-epic-c.md'), epicText({ status: 'Complete', stories: [{ n: 1, title: 'Done c', status: 'Complete', criteria: [proven] }] }))
  const unblocked = await readCpm(dir, { cache: new Map() })
  assert.ok(unblocked)
  assert.deepEqual(titles(unblocked), ['User-only', 'User-only in b'])
})

test('a checkout with both layouts reads docs/epics only; control: docs/cpm/epics is read once docs/epics is gone', async t => {
  const dir = await tempDir(t)
  await put(join(dir, 'docs/epics/01-01-epic-new.md'), epicText({ stories: [{ n: 1, title: 'New layout story', status: 'In Progress', criteria: [openUnit] }] }))
  await put(join(dir, 'docs/cpm/epics/01-01-epic-old.md'), epicText({ stories: [{ n: 1, title: 'Old layout story', status: 'In Progress', criteria: [openUnit] }] }))

  const both = await readCpm(dir, { cache: new Map() })
  assert.deepEqual(both?.stories.map(s => s.title), ['New layout story'])

  await rm(join(dir, 'docs/epics'), { recursive: true })
  const old = await readCpm(dir, { cache: new Map() })
  assert.deepEqual(old?.stories.map(s => s.title), ['Old layout story'])
})

test('the section lists every decisions entry of every build-order file beside the epics folder', async t => {
  const dir = await tempDir(t)
  await put(join(dir, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [] }))
  const specs = join(dir, 'docs/specifications')
  await put(join(specs, '01-build-order.json'), JSON.stringify({ decisions: ['[01-01 S1, input] first', '[01-01 S2, review] second', '[01-02 S1, user] third'] }))
  await put(join(specs, '02-build-order.json'), JSON.stringify({ title: 't', decisions: ['[02-01 S1, input] fourth', '[02-01 S3, review] fifth'] }))
  await put(join(specs, '03-build-order.json'), JSON.stringify({ title: 'no decisions key' }))
  await put(join(specs, '04-build-order.json'), '{ not json')

  const section = await readCpm(dir, { cache: new Map() })
  assert.deepEqual(section?.decisions, [
    '[01-01 S1, input] first',
    '[01-01 S2, review] second',
    '[01-02 S1, user] third',
    '[02-01 S1, input] fourth',
    '[02-01 S3, review] fifth',
  ])
})

test('the cpm/ layout reads its decisions from docs/cpm/specifications', async t => {
  const dir = await tempDir(t)
  await put(join(dir, 'docs/cpm/epics/01-01-epic-x.md'), epicText({ stories: [] }))
  await put(join(dir, 'docs/cpm/specifications/01-build-order.json'), JSON.stringify({ decisions: ['old layout decision'] }))
  await put(join(dir, 'docs/specifications/01-build-order.json'), JSON.stringify({ decisions: ['not this one'] }))

  assert.deepEqual((await readCpm(dir, { cache: new Map() }))?.decisions, ['old layout decision'])
})

test('a checkout without cpm-next docs gives no section; control: adding docs/epics gives one', async t => {
  const dir = await tempDir(t)
  await mkdir(join(dir, 'docs'), { recursive: true })

  assert.equal(await readCpm(dir, { cache: new Map() }), undefined)

  await put(join(dir, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [{ n: 1, title: 'Now here', status: 'In Progress', criteria: [openUnit] }] }))
  assert.deepEqual((await readCpm(dir, { cache: new Map() }))?.stories.map(s => s.title), ['Now here'])
})

test("a group with sessions in two worktrees has one cpm section per worktree, from each worktree's own docs", async t => {
  const dir = await tempDir(t)
  const main = join(dir, 'main')
  await mkdir(main)
  await git(main, 'init', '-q', '-b', 'main')
  await put(join(main, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [{ n: 1, title: 'Main story', status: 'In Progress', criteria: [openUnit] }] }))
  await git(main, 'add', '-A')
  await git(main, 'commit', '-q', '-m', 'init')
  const wt = join(dir, 'wt')
  await git(main, 'worktree', 'add', '-q', '-b', 'feature', wt)
  await put(join(wt, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [{ n: 1, title: 'Worktree story', status: 'In Progress', criteria: [openUnit] }] }))
  await mkdir(join(main, 'sub'))

  const home = join(dir, 'home')
  const base = { sessionId: 's', title: 't', state: 'idle', waitingFor: null, subagents: 0 }
  await put(join(home, '.claude/monitor/sessions.json'), JSON.stringify({
    appPid: process.pid,
    sessions: [{ ...base, pid: 1, cwd: main }, { ...base, pid: 2, cwd: join(main, 'sub') }, { ...base, pid: 3, cwd: wt }],
  }))

  const snap = await snapshot({ home })
  assert.equal(snap.groups.length, 1)
  const sections = snap.groups[0]?.cpm ?? []
  assert.deepEqual(sections.map(s => [s.checkout, s.branch, s.stories.map(x => x.title)]), [
    [main, 'main', ['Main story']],
    [wt, 'feature', ['Worktree story']],
  ])
})

test('parsed epics are cached by path, modification time and size', async t => {
  const dir = await tempDir(t)
  const epics = join(dir, 'docs/epics')
  const old = new Date('2026-01-01T00:00:00Z')
  for (let i = 1; i <= 120; i++) {
    const path = join(epics, `01-${String(i).padStart(3, '0')}-epic-e.md`)
    await put(path, epicText({ stories: [{ n: 1, title: `Story ${i}`, status: 'In Progress', criteria: [openUnit] }] }))
    await utimes(path, old, old)
  }

  const cache: EpicCache = new Map()
  const parsed: string[] = []
  const onParse = (path: string) => parsed.push(path)

  const first = await readCpm(dir, { cache, onParse })
  assert.equal(parsed.length, 120)
  assert.equal(first?.stories.length, 120)

  parsed.length = 0
  const changed = join(epics, '01-007-epic-e.md')
  await utimes(changed, new Date('2026-02-01T00:00:00Z'), new Date('2026-02-01T00:00:00Z'))
  await readCpm(dir, { cache, onParse })
  assert.deepEqual(parsed, [changed])

  parsed.length = 0
  await unlink(join(epics, '01-050-epic-e.md'))
  const added = join(epics, '01-121-epic-e.md')
  await put(added, epicText({ stories: [{ n: 1, title: 'Story 121', status: 'In Progress', criteria: [openUnit] }] }))
  const last = await readCpm(dir, { cache, onParse })
  assert.deepEqual(parsed, [added])
  assert.equal(last?.stories.length, 120)
  assert.ok(!last?.stories.some(s => s.title === 'Story 50'))
  assert.ok(!cache.has(join(epics, '01-050-epic-e.md')))
})

test('an In Progress story whose only open criteria are [user] is listed as waiting, not in progress', async t => {
  const dir = await tempDir(t)
  await put(join(dir, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [
    { n: 1, title: 'In progress, waiting on the user', status: 'In Progress', criteria: [proven, openUser] },
    { n: 2, title: 'In progress, still building', status: 'In Progress', criteria: [proven, openUnit, openUser] },
  ] }))

  const section = await readCpm(dir, { cache: new Map() })
  assert.deepEqual(section?.stories.map(s => [s.story, s.kind]), [[1, 'waiting'], [2, 'in-progress']])
})

test('stories of Complete, Superseded and Withdrawn epics are not listed, and status case does not matter', async t => {
  const dir = await tempDir(t)
  const epics = join(dir, 'docs/epics')
  const blockedStory = (title: string): StoryText[] => [{ n: 1, title, status: 'In Progress — blocked: gone', criteria: [openUnit] }]
  await put(join(epics, '01-01-epic-w.md'), epicText({ status: 'Withdrawn', stories: blockedStory('Withdrawn epic story') }))
  await put(join(epics, '01-02-epic-s.md'), epicText({ status: 'Superseded', stories: blockedStory('Superseded epic story') }))
  await put(join(epics, '01-03-epic-c.md'), epicText({ status: 'Complete', stories: [{ n: 1, title: 'Complete epic story', status: 'In Progress', criteria: [openUnit] }] }))
  await put(join(epics, '01-04-epic-live.md'), epicText({ status: 'in progress', stories: [
    { n: 1, title: 'Lower-case in progress', status: 'in progress', criteria: [openUnit] },
    { n: 2, title: 'Lower-case complete', status: 'complete', criteria: [proven] },
  ] }))

  const section = await readCpm(dir, { cache: new Map() })
  assert.deepEqual(section?.stories.map(s => s.title), ['Lower-case in progress'])
})

test('pruneCache drops the parses of epics folders not read, so a removed worktree is not kept', async t => {
  const dir = await tempDir(t)
  const keep = join(dir, 'keep')
  const gone = join(dir, 'gone')
  for (const checkout of [keep, gone]) {
    await put(join(checkout, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [{ n: 1, title: 'S', status: 'In Progress', criteria: [openUnit] }] }))
  }
  const cache: EpicCache = new Map()
  await readCpm(keep, { cache })
  await readCpm(gone, { cache })
  assert.equal(cache.size, 2)

  pruneCache(new Set([join(keep, 'docs/epics')]), cache)
  assert.deepEqual([...cache.keys()], [join(keep, 'docs/epics/01-01-epic-x.md')])
})

test('a snapshot prunes the shared cache to the checkouts its sessions run in', async t => {
  const dir = await tempDir(t)
  const checkout = join(dir, 'repo')
  await put(join(checkout, 'docs/epics/01-01-epic-x.md'), epicText({ stories: [{ n: 1, title: 'S', status: 'In Progress', criteria: [openUnit] }] }))
  const home = join(dir, 'home')
  const base = { sessionId: 's', title: 't', state: 'idle', waitingFor: null, subagents: 0 }
  const write = (sessions: unknown[]) => put(join(home, '.claude/monitor/sessions.json'), JSON.stringify({ appPid: process.pid, sessions }))

  await write([{ ...base, pid: 1, cwd: checkout }])
  await snapshot({ home })
  assert.ok(defaultCache.has(join(checkout, 'docs/epics/01-01-epic-x.md')))

  await write([])
  await snapshot({ home })
  assert.ok(!defaultCache.has(join(checkout, 'docs/epics/01-01-epic-x.md')))
})
