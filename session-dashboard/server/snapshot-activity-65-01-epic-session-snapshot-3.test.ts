// Acceptance tests for epic 65-01, story 3: the row-level criteria, through snapshot({ home }).
//
// Each row gains `activity` ({ command?, tool?, at? }), `epic?` and `lastActive?`
// (assumed: milliseconds since the epoch, the transcript's modification time as fs.stat's mtimeMs gives it).
// State read: {home}/.claude/monitor/sessions.json, {home}/.claude/projects/{slug}/{sessionId}.jsonl
// (or {home}/.claude/projects/*/{sessionId}.jsonl), and {home}/.claude/monitor/subagents/{sessionId}/*.
// Session cwds are paths that do not exist, so each session groups by its cwd with no git repository.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, realpath, utimes, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  sampleText,
  subagentPrefix,
  toolCall,
  toolResult,
  jsonl,
  ts,
  slug,
  SAMPLE_LATEST_COMMAND,
  SAMPLE_LATEST_TOOL,
  SUB16_TOOL,
} from './fixtures/65-01-epic-session-snapshot-3/lines.ts';

const SID = '00000000-0000-4000-8000-000000000001';
const PID = 10111;
// Holds a '.', so the slug rule's '.' replacement is exercised.
const CWD = '/sd-65-01-3-missing/repo.name/work';
const SLUG = '-sd-65-01-3-missing-repo-name-work';
const SAMPLE = sampleText();
const MAIN_AGENT = 'stand-in main agent';

async function takeSnapshot(home: string): Promise<any> {
  const mod: any = await import('./snapshot.ts');
  return await mod.snapshot({ home });
}

async function makeHome(t: any): Promise<string> {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-snapact-')));
  t.after(() => rm(home, { recursive: true, force: true }));
  const monitor = join(home, '.claude', 'monitor');
  await mkdir(monitor, { recursive: true });
  const session = {
    cwd: CWD,
    displayName: 'Session title 1',
    folder: 'work',
    pid: PID,
    sessionId: SID,
    state: 'busy',
    subagents: 0,
    terminal: 'Ghostty',
    title: 'Session title 1',
    waitingFor: null,
  };
  await writeFile(join(monitor, 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [session] }));
  return home;
}

async function writeTranscript(home: string, folder: string, content: string): Promise<string> {
  const dir = join(home, '.claude', 'projects', folder);
  await mkdir(dir, { recursive: true });
  const path = join(dir, `${SID}.jsonl`);
  await writeFile(path, content);
  return path;
}

function theRow(snap: any): any {
  const rows = snap.groups.flatMap((g: any) => g.rows);
  const row = rows.find((r: any) => r.pid === PID);
  assert.ok(row, `row for pid ${PID} in ${JSON.stringify(snap)}`);
  return row;
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

const secondsAgo = (ago: number) => Math.floor(Date.now() / 1000) - ago;

async function setTime(path: string, ago: number): Promise<number> {
  const at = secondsAgo(ago);
  await utimes(path, at, at);
  return (await stat(path)).mtimeMs;
}

// --- Where the transcript is found -------------------------------------------------------

test('precondition: the slug of the fixture cwd replaces every / and . with -', () => {
  assert.equal(slug(CWD), SLUG);
});

test('transcript at {home}/.claude/projects/{slug}/{sessionId}.jsonl gives the row its activity', async (t) => {
  const home = await makeHome(t);
  await writeTranscript(home, SLUG, SAMPLE);
  // A transcript under the slug that keeps the '.' must not be the one read.
  await writeTranscript(home, '-sd-65-01-3-missing-repo.name-work', SAMPLE + jsonl([toolCall('Bash', { command: 'x', description: 'stand-in wrong slug' }, ts(1))]));
  const row = theRow(await takeSnapshot(home));
  assert.equal(row.activity?.tool, SAMPLE_LATEST_TOOL);
  assert.equal(row.activity?.command?.trim(), SAMPLE_LATEST_COMMAND);
});

test('transcript found by searching {home}/.claude/projects/*/{sessionId}.jsonl when the slugged path is missing', async (t) => {
  const home = await makeHome(t);
  await writeTranscript(home, '-some-other-folder', SAMPLE + jsonl([toolCall('Bash', { command: 'x', description: 'stand-in found elsewhere' }, ts(1))]));
  const row = theRow(await takeSnapshot(home));
  assert.equal(row.activity?.tool, 'stand-in found elsewhere');
});

test('the slugged path wins over another folder holding the same session id', async (t) => {
  const home = await makeHome(t);
  await writeTranscript(home, SLUG, SAMPLE);
  await writeTranscript(home, '-another-folder', SAMPLE + jsonl([toolCall('Bash', { command: 'x', description: 'stand-in not this one' }, ts(1))]));
  assert.equal(theRow(await takeSnapshot(home)).activity?.tool, SAMPLE_LATEST_TOOL);
});

test('a session with no transcript is a row with no activity, without error', async (t) => {
  const home = await makeHome(t);
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'running');
  const row = theRow(snap);
  assert.ok(isEmpty(row.activity?.tool) && isEmpty(row.activity?.command) && isEmpty(row.activity?.at), JSON.stringify(row.activity));
  assert.ok(isEmpty(row.epic));
});

// --- epic on the row -------------------------------------------------------------------------

test('row epic: the file stem of the latest epic-doc write; none without one', async (t) => {
  const home = await makeHome(t);
  await writeTranscript(
    home,
    SLUG,
    SAMPLE +
      jsonl([
        toolCall('Edit', { file_path: '/Users/user/Work/git/repo-a/docs/epics/07-02-epic-stand-in.md', old_string: 'a', new_string: 'b' }, ts(1)),
        toolResult('stand-in', ts(2)),
      ]),
  );
  assert.equal(theRow(await takeSnapshot(home)).epic, '07-02-epic-stand-in');

  const plain = await makeHome(t);
  await writeTranscript(plain, SLUG, SAMPLE);
  assert.ok(isEmpty(theRow(await takeSnapshot(plain)).epic));
});

// --- Live subagent and lastActive --------------------------------------------------------------

type Sub = { stopped?: boolean; entryAgo: number; transcriptAgo: number };

// The main transcript (latest tool call an Agent call) and one subagent whose latest tool call is
// the Bash "stand-in 77". Returns the two transcripts' modification times in milliseconds.
async function withSubagent(t: any, mainAgo: number, sub: Sub): Promise<{ home: string; main: number; subagent: number }> {
  const home = await makeHome(t);
  const mainPath = await writeTranscript(home, SLUG, SAMPLE + jsonl([toolCall('Agent', { description: MAIN_AGENT, prompt: 'stand-in' }, ts(1))]));
  const subDir = join(home, '.claude', 'projects', SLUG, SID, 'subagents');
  await mkdir(subDir, { recursive: true });
  const subPath = join(subDir, 'agent-a1111111111111111.jsonl');
  await writeFile(subPath, subagentPrefix(16));
  const entries = join(home, '.claude', 'monitor', 'subagents', SID);
  await mkdir(entries, { recursive: true });
  const entry = join(entries, sub.stopped ? 'a1111111111111111.stopped' : 'a1111111111111111');
  await writeFile(entry, subPath);
  await setTime(entry, sub.entryAgo);
  const subagent = await setTime(subPath, sub.transcriptAgo);
  const main = await setTime(mainPath, mainAgo);
  return { home, main, subagent };
}

test('row: a live subagent\'s tool call is shown in place of the main transcript\'s Agent call', async (t) => {
  const { home } = await withSubagent(t, 5 * 60, { entryAgo: 10 * 60, transcriptAgo: 20 });
  assert.equal(theRow(await takeSnapshot(home)).activity?.tool, SUB16_TOOL);
});

test('row: with the subagent not live (idle 31 minutes) the main transcript\'s Agent call is shown', async (t) => {
  const { home } = await withSubagent(t, 5 * 60, { entryAgo: 31 * 60, transcriptAgo: 31 * 60 });
  assert.equal(theRow(await takeSnapshot(home)).activity?.tool, `Agent: ${MAIN_AGENT}`);
});

test('lastActive: the live subagent transcript\'s time when it is the newer', async (t) => {
  const { home, subagent, main } = await withSubagent(t, 5 * 60, { entryAgo: 10 * 60, transcriptAgo: 20 });
  assert.ok(subagent > main, 'precondition: the subagent transcript is newer');
  assert.equal(theRow(await takeSnapshot(home)).lastActive, subagent);
});

test('lastActive: the main transcript\'s time when it is the newer', async (t) => {
  const { home, subagent, main } = await withSubagent(t, 20, { entryAgo: 10 * 60, transcriptAgo: 5 * 60 });
  assert.ok(main > subagent, 'precondition: the main transcript is newer');
  assert.equal(theRow(await takeSnapshot(home)).lastActive, main);
});

test('lastActive: a newer subagent transcript that is not live does not count', async (t) => {
  // Stopped 30 s ago; its transcript last changed 60 s ago, before the stop: not live.
  const { home, subagent, main } = await withSubagent(t, 10 * 60, { stopped: true, entryAgo: 30, transcriptAgo: 60 });
  assert.ok(subagent > main, 'precondition: the subagent transcript is newer');
  assert.equal(theRow(await takeSnapshot(home)).lastActive, main);
});
