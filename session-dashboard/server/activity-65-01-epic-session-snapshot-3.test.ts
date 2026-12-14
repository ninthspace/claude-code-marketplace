// Acceptance tests for epic 65-01, story 3: live activity from transcripts.
//
// Entry point: readActivity(transcriptPath, subagentDir, opts) in ./activity.ts.
// Shapes these tests assume:
//   type ChunkReader = (path: string, position: number, length: number) => Promise<Buffer>
//     returns the bytes of `path` from `position`, at most `length` of them (fewer at the end of the file).
//     readActivity learns a transcript's size and modification time itself (from the file system);
//     the reader is the seam for the transcript's content only.
//   readActivity(...) resolves to { activity: { command?: string, tool?: string, at?: string }, epic?: string, lastActive?: number }
//   An empty value is undefined (null and '' are also accepted as empty).
// Fixtures are the redacted samples with lines appended in the samples' own shapes
// (./fixtures/65-01-epic-session-snapshot-3/lines.ts), written to temp directories.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, appendFile, rm, realpath, open, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CHUNK,
  CAP,
  sampleText,
  subagentText,
  subagentPrefix,
  parseLines,
  toolCall,
  toolResult,
  typedCommand,
  attachmentLine,
  blobLine,
  commandText,
  padding,
  jsonl,
  ts,
  SAMPLE_LATEST_COMMAND,
  SAMPLE_LATEST_TOOL,
  SAMPLE_LATEST_TOOL_AT,
  SUB16_TOOL,
  SUB16_TOOL_AT,
  SUB12_FILE,
  SUB12_TOOL_AT,
} from './fixtures/65-01-epic-session-snapshot-3/lines.ts';

const SID = '00000000-0000-4000-8000-000000000001';

type Reader = (path: string, position: number, length: number) => Promise<Buffer>;

async function readActivityFn(): Promise<(path: string, subagentDir: string, opts?: { read?: Reader }) => Promise<any>> {
  const mod: any = await import('./activity.ts');
  return mod.readActivity;
}

async function tempDir(t: any): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'sd-act-')));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

// A transcript file in its own temp directory, and a subagent directory that does not exist.
async function transcript(t: any, content: string | Buffer): Promise<{ path: string; subDir: string; dir: string }> {
  const dir = await tempDir(t);
  const path = join(dir, `${SID}.jsonl`);
  await writeFile(path, content);
  return { path, subDir: join(dir, 'no-subagents', SID), dir };
}

async function activityOf(t: any, content: string | Buffer, read?: Reader): Promise<any> {
  const { path, subDir } = await transcript(t, content);
  const readActivity = await readActivityFn();
  return await readActivity(path, subDir, read ? { read } : {});
}

const act = (r: any) => r?.activity ?? {};

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function assertNoActivity(r: any, label: string): void {
  const a = act(r);
  assert.ok(isEmpty(a.command), `${label}: no command, got ${JSON.stringify(a.command)}`);
  assert.ok(isEmpty(a.tool), `${label}: no tool, got ${JSON.stringify(a.tool)}`);
  assert.ok(isEmpty(a.at), `${label}: no time, got ${JSON.stringify(a.at)}`);
  assert.ok(isEmpty(r?.epic), `${label}: no epic, got ${JSON.stringify(r?.epic)}`);
}

// A reader that reads the file at the requested offset and records every read.
function countingReader(): { read: Reader; reads: { position: number; length: number; bytes: number }[]; total: () => number } {
  const reads: { position: number; length: number; bytes: number }[] = [];
  const read: Reader = async (path, position, length) => {
    const fh = await open(path, 'r');
    try {
      const buf = Buffer.alloc(length);
      const { bytesRead } = await fh.read(buf, 0, length, position);
      reads.push({ position, length, bytes: bytesRead });
      return buf.subarray(0, bytesRead);
    } finally {
      await fh.close();
    }
  };
  return { read, reads, total: () => reads.reduce((s, r) => s + r.bytes, 0) };
}

const SAMPLE = sampleText();
const EPIC_DIR = '/Users/user/Work/git/repo-a/docs/epics';

// --- The samples' identity ------------------------------------------------------------

test('samples: every line uuid (the documented identity) is unique, and each file holds one sessionId', () => {
  for (const [name, text] of [
    ['transcript.jsonl', SAMPLE],
    ['subagent-transcript.jsonl', subagentText()],
  ] as const) {
    const lines = parseLines(text);
    const uuids = lines.filter((l) => typeof l.uuid === 'string').map((l) => l.uuid);
    assert.ok(uuids.length > 10, `${name}: lines carry uuids`);
    assert.equal(new Set(uuids).size, uuids.length, `${name}: uuids unique`);
    const sessions = new Set(lines.filter((l) => typeof l.sessionId === 'string').map((l) => l.sessionId));
    assert.deepEqual([...sessions], [SID], `${name}: one sessionId`);
  }
});

// --- The sample as it is ----------------------------------------------------------------

test('the sample gives its latest typed command, its latest Bash call (the newer of two) and that call\'s time', async (t) => {
  const r = await activityOf(t, SAMPLE);
  const a = act(r);
  assert.equal(a.command?.trim(), SAMPLE_LATEST_COMMAND);
  assert.equal(a.tool, SAMPLE_LATEST_TOOL);
  assert.equal(a.at, SAMPLE_LATEST_TOOL_AT);
  assert.ok(isEmpty(r.epic), 'the sample holds no epic-doc write');
});

// --- activity.tool for each kind --------------------------------------------------------

type Kind = {
  name: string;
  older: [string, Record<string, unknown>];
  newer: [string, Record<string, unknown>];
  check: (tool: string) => void;
};

const LONG_COMMAND = 'stand-in-newer-command --with many arguments that run well past sixty characters in all';

const KINDS: Kind[] = [
  {
    name: 'Bash with a description gives the description',
    older: ['Bash', { command: 'stand-in old', description: 'stand-in bash older' }],
    newer: ['Bash', { command: 'stand-in new', description: 'stand-in bash newer' }],
    check: (tool) => assert.equal(tool, 'stand-in bash newer'),
  },
  {
    name: 'Bash without a description gives its command\'s first 60 characters',
    older: ['Bash', { command: 'stand-in-older-command --flag' }],
    newer: ['Bash', { command: LONG_COMMAND }],
    check: (tool) => assert.equal(tool, LONG_COMMAND.slice(0, 60)),
  },
  {
    name: 'Skill gives "Skill: {skill}"',
    older: ['Skill', { skill: 'commit:commit' }],
    newer: ['Skill', { skill: 'cpm-next:do', args: 'stand-in args' }],
    check: (tool) => assert.equal(tool, 'Skill: cpm-next:do'),
  },
  {
    name: 'Agent gives "Agent: {description}"',
    older: ['Agent', { description: 'stand-in agent older', prompt: 'stand-in' }],
    newer: ['Agent', { description: 'stand-in agent newer', prompt: 'stand-in' }],
    check: (tool) => assert.equal(tool, 'Agent: stand-in agent newer'),
  },
  ...(['Edit', 'Write', 'MultiEdit'] as const).map((name) => ({
    name: `${name} gives "${name}" with the file's base name`,
    older: [name, { file_path: `/Users/user/Work/git/repo-a/src/older-${name}.php`, old_string: 'a', new_string: 'b', content: 'c', edits: [] }] as [string, Record<string, unknown>],
    newer: [name, { file_path: `/Users/user/Work/git/repo-a/src/newer-${name}.php`, old_string: 'a', new_string: 'b', content: 'c', edits: [] }] as [string, Record<string, unknown>],
    check: (tool: string) => {
      assert.ok(tool.includes(name), `names ${name}: ${tool}`);
      assert.ok(tool.includes(`newer-${name}.php`), `names the newer file's base name: ${tool}`);
      assert.ok(!tool.includes('older-'), `not the older file: ${tool}`);
      assert.ok(!tool.includes('/'), `the base name only: ${tool}`);
    },
  })),
  {
    name: 'another tool with file_path gives its name and the base name',
    older: ['Read', { file_path: '/Users/user/Work/git/repo-a/src/read-older.php' }],
    newer: ['Read', { file_path: '/Users/user/Work/git/repo-a/src/read-newer.php', limit: 25 }],
    check: (tool) => {
      assert.ok(tool.includes('Read'), tool);
      assert.ok(tool.includes('read-newer.php'), tool);
      assert.ok(!tool.includes('read-older'), tool);
      assert.ok(!tool.includes('/'), `the base name only: ${tool}`);
    },
  },
  {
    name: 'another tool with pattern gives its name and the pattern\'s base name',
    older: ['Glob', { pattern: 'src/older/**/*.php' }],
    newer: ['Glob', { pattern: 'src/newer/**/*.blade.php' }],
    check: (tool) => {
      assert.ok(tool.includes('Glob'), tool);
      assert.ok(tool.includes('*.blade.php'), tool);
      assert.ok(!tool.includes('/'), `the base name only: ${tool}`);
    },
  },
  {
    name: 'another tool (MCP) with neither gives its name',
    older: ['mcp__claude-in-chrome__navigate', { url: 'stand-in 179', tabId: 70026633 }],
    newer: ['mcp__claude-in-chrome__get_page_text', { tabId: 70026633 }],
    check: (tool) => assert.equal(tool, 'mcp__claude-in-chrome__get_page_text'),
  },
  {
    name: 'another tool (ToolSearch) with neither gives its name',
    older: ['ToolSearch', { query: 'stand-in older' }],
    newer: ['ToolSearch', { query: 'stand-in newer' }],
    check: (tool) => assert.equal(tool, 'ToolSearch'),
  },
];

for (const kind of KINDS) {
  test(`tool: ${kind.name}; the newer of two calls, with that call's time`, async (t) => {
    const content =
      SAMPLE +
      jsonl([
        toolCall(kind.older[0], kind.older[1], ts(1)),
        toolResult('stand-in result', ts(2)),
        toolCall(kind.newer[0], kind.newer[1], ts(3)),
        toolResult('stand-in result', ts(4)),
      ]);
    const a = act(await activityOf(t, content));
    assert.equal(typeof a.tool, 'string', `a tool description: ${JSON.stringify(a)}`);
    kind.check(a.tool);
    assert.equal(a.at, ts(3));
  });
}

// --- activity.command -------------------------------------------------------------------

test('command: the latest typed slash command with its arguments', async (t) => {
  const content =
    SAMPLE +
    jsonl([
      typedCommand('/cpm-next:do', 'all 03', ts(1)),
      toolCall('Bash', { command: 'x', description: 'stand-in between' }, ts(2)),
      toolResult('stand-in', ts(3)),
      typedCommand('/cpm-next:do', 'all 04', ts(4)),
      toolCall('Bash', { command: 'y', description: 'stand-in after' }, ts(5)),
      toolResult('stand-in', ts(6)),
    ]);
  assert.equal(act(await activityOf(t, content)).command, '/cpm-next:do all 04');
});

// Each decoy is newer than the typed command and holds a full command tag set, so a reader that
// took a tag from it would show the decoy.
const DECOYS: [string, () => string][] = [
  ['a tool result', () => toolResult(commandText('/decoy-result', 'x'), ts(10))],
  ['a tool result with text blocks', () => toolResult([{ type: 'text', text: commandText('/decoy-result-blocks', 'x') }], ts(10))],
  ['an attachment', () => attachmentLine(commandText('/decoy-attachment', 'x'), ts(10))],
  ['an api-request-blob (the sample\'s shape)', () => blobLine([{ type: 'text', text: `stand-in ${commandText('/decoy-blob', 'x')}` }])],
  ['an api-request-blob whose content is a string', () => blobLine(commandText('/decoy-blob-string', 'x'))],
];

for (const [where, decoy] of DECOYS) {
  test(`command: the tag inside ${where} is not taken`, async (t) => {
    const content =
      SAMPLE +
      jsonl([
        typedCommand('/cpm-next:do', 'all 04', ts(1)),
        toolCall('Bash', { command: 'x', description: 'stand-in tool' }, ts(2)),
        toolResult('stand-in', ts(3)),
        decoy(),
      ]);
    const a = act(await activityOf(t, content));
    assert.equal(a.command, '/cpm-next:do all 04');
  });
}

// --- activity.at ------------------------------------------------------------------------

test('at: the timestamp of the latest tool call\'s line, not of later lines', async (t) => {
  const content =
    SAMPLE +
    jsonl([
      toolCall('Bash', { command: 'x', description: 'stand-in timed' }, ts(1)),
      toolResult('stand-in', ts(5)),
      attachmentLine('stand-in later', ts(9)),
    ]);
  const a = act(await activityOf(t, content));
  assert.equal(a.tool, 'stand-in timed');
  assert.equal(a.at, ts(1));
});

// --- Chunk edges ------------------------------------------------------------------------

test('chunks: the latest tool call more than 256 KB from the end is found', async (t) => {
  const tail = jsonl([toolResult('stand-in', ts(2)), ...padding(300 * 1024, ts(3))]);
  assert.ok(Buffer.byteLength(tail) > CHUNK, 'precondition: more than 256 KB after the call');
  const content = SAMPLE + jsonl([toolCall('Bash', { command: 'x', description: 'stand-in far tool' }, ts(1))]) + tail;
  const a = act(await activityOf(t, content));
  assert.equal(a.tool, 'stand-in far tool');
  assert.equal(a.at, ts(1));
  assert.equal(a.command?.trim(), SAMPLE_LATEST_COMMAND);
});

test('chunks: an epic write more than 256 KB before the latest tool call is found', async (t) => {
  const gap = jsonl([toolResult('stand-in', ts(2)), ...padding(300 * 1024, ts(3))]);
  assert.ok(Buffer.byteLength(gap) > CHUNK, 'precondition: more than 256 KB between them');
  const content =
    SAMPLE +
    jsonl([toolCall('Write', { file_path: `${EPIC_DIR}/07-02-epic-stand-in-title.md`, content: 'stand-in' }, ts(1))]) +
    gap +
    jsonl([toolCall('Bash', { command: 'x', description: 'stand-in latest' }, ts(4)), toolResult('stand-in', ts(5))]);
  const r = await activityOf(t, content);
  assert.equal(r.epic, '07-02-epic-stand-in-title');
  assert.equal(act(r).tool, 'stand-in latest');
});

test('chunks: a last line longer than 256 KB that holds the latest tool call is read', async (t) => {
  const big = toolCall('Write', { file_path: '/Users/user/Work/git/repo-a/src/file-big.php', content: 'c'.repeat(300 * 1024) }, ts(1));
  assert.ok(Buffer.byteLength(big) > CHUNK, 'precondition: the last line is longer than a chunk');
  const a = act(await activityOf(t, SAMPLE + jsonl([big])));
  assert.ok(a.tool?.includes('Write') && a.tool.includes('file-big.php'), `got ${JSON.stringify(a.tool)}`);
  assert.equal(a.at, ts(1));
});

test('chunks: a last line longer than 256 KB with no tool call leaves the earlier call found', async (t) => {
  const big = toolResult('r'.repeat(300 * 1024), ts(1));
  assert.ok(Buffer.byteLength(big) > CHUNK, 'precondition: the last line is longer than a chunk');
  const a = act(await activityOf(t, SAMPLE + jsonl([big])));
  assert.equal(a.tool, SAMPLE_LATEST_TOOL);
  assert.equal(a.command?.trim(), SAMPLE_LATEST_COMMAND);
});

// The latest tool call's line straddles the byte 256 KB from the end (the first chunk boundary
// when chunks are read back from the end), with the boundary inside a multi-byte character.
const DESCRIPTION = 'stand-in ünïcödé 日本語 😀 done';
const SPLITS: [string, number][] = [
  ['ü', 1],
  ['日', 1],
  ['日', 2],
  ['😀', 1],
  ['😀', 2],
  ['😀', 3],
];

for (const [char, into] of SPLITS) {
  test(`chunks: a line and the character ${char} split ${into} byte(s) in across a chunk boundary`, async (t) => {
    const line = Buffer.from(`${toolCall('Bash', { command: 'x', description: DESCRIPTION }, ts(1))}\n`);
    const at = line.indexOf(Buffer.from(char));
    assert.ok(at > 0, 'precondition: the character is in the line');
    const split = at + into;
    const afterInLine = line.length - split;
    const fill = Buffer.from(jsonl(padding(CHUNK - afterInLine, ts(2))));
    const prefix = Buffer.from(SAMPLE);
    const file = Buffer.concat([prefix, line, fill]);
    assert.equal(file.length - CHUNK, prefix.length + split, 'precondition: the boundary falls inside the character');
    const a = act(await activityOf(t, file));
    assert.equal(a.tool, DESCRIPTION);
    assert.equal(a.at, ts(1));
  });
}

test('chunks: the cap is reached with the tool call found but not the command (tool shown, command and epic empty)', async (t) => {
  const counter = countingReader();
  const content =
    SAMPLE +
    jsonl([
      toolCall('Write', { file_path: `${EPIC_DIR}/07-03-epic-beyond-cap.md`, content: 'stand-in' }, ts(1)),
      toolResult('stand-in', ts(2)),
      ...padding(CAP + 64 * 1024, ts(3)),
      toolCall('Bash', { command: 'x', description: 'stand-in after cap' }, ts(4)),
      toolResult('stand-in', ts(5)),
    ]);
  const r = await activityOf(t, content, counter.read);
  const a = act(r);
  assert.equal(a.tool, 'stand-in after cap');
  assert.ok(isEmpty(a.command), `no command within the cap, got ${JSON.stringify(a.command)}`);
  assert.ok(isEmpty(r.epic), `no epic within the cap, got ${JSON.stringify(r.epic)}`);
  assert.ok(counter.reads.length > 0, 'the injected reader was used');
  for (const rd of counter.reads) assert.ok(rd.length <= CHUNK && rd.bytes <= CHUNK, `read of ${rd.length} at ${rd.position}`);
  assert.ok(counter.total() <= CAP, `read ${counter.total()} bytes`);
});

test('chunks: control: the same transcript with the command and epic write within the cap finds both', async (t) => {
  const content =
    SAMPLE +
    jsonl([
      toolCall('Write', { file_path: `${EPIC_DIR}/07-03-epic-beyond-cap.md`, content: 'stand-in' }, ts(1)),
      toolResult('stand-in', ts(2)),
      ...padding(1024 * 1024, ts(3)),
      toolCall('Bash', { command: 'x', description: 'stand-in after cap' }, ts(4)),
      toolResult('stand-in', ts(5)),
    ]);
  const r = await activityOf(t, content);
  assert.equal(act(r).tool, 'stand-in after cap');
  assert.equal(act(r).command?.trim(), SAMPLE_LATEST_COMMAND);
  assert.equal(r.epic, '07-03-epic-beyond-cap');
});

test('chunks: the reader stops once it has the command, the tool call and the epic write', async (t) => {
  const counter = countingReader();
  const content = jsonl([
    ...padding(2 * 1024 * 1024, ts(0)),
    typedCommand('/cpm-next:do', 'all 04', ts(1)),
    toolCall('Edit', { file_path: `${EPIC_DIR}/07-04-epic-near-end.md`, old_string: 'a', new_string: 'b' }, ts(2)),
    toolResult('stand-in', ts(3)),
    toolCall('Bash', { command: 'x', description: 'stand-in near end' }, ts(4)),
    toolResult('stand-in', ts(5)),
  ]);
  const r = await activityOf(t, content, counter.read);
  assert.equal(act(r).command, '/cpm-next:do all 04');
  assert.equal(act(r).tool, 'stand-in near end');
  assert.equal(r.epic, '07-04-epic-near-end');
  assert.ok(counter.total() > 0, 'the injected reader was used');
  assert.ok(counter.total() <= CHUNK, `all three lie in the last chunk, yet ${counter.total()} bytes were read`);
});

test('chunks: control: with no epic write the reader goes on past the last chunk', async (t) => {
  const counter = countingReader();
  const content = jsonl([
    ...padding(2 * 1024 * 1024, ts(0)),
    typedCommand('/cpm-next:do', 'all 04', ts(1)),
    toolCall('Bash', { command: 'x', description: 'stand-in near end' }, ts(4)),
    toolResult('stand-in', ts(5)),
  ]);
  const r = await activityOf(t, content, counter.read);
  assert.equal(act(r).tool, 'stand-in near end');
  assert.ok(counter.total() > CHUNK, `read ${counter.total()} bytes`);
});

// --- Truncated, missing, empty ----------------------------------------------------------

test('a truncated last line is skipped and earlier lines are read; control: without it, the same activity', async (t) => {
  const whole = SAMPLE + jsonl([toolCall('Bash', { command: 'x', description: 'stand-in before truncation' }, ts(1)), toolResult('stand-in', ts(2))]);
  const cut = toolCall('Bash', { command: 'y', description: 'stand-in truncated' }, ts(3));
  const truncated = whole + cut.slice(0, Math.floor(cut.length / 2));
  const withCut = await activityOf(t, truncated);
  const without = await activityOf(t, whole);
  assert.equal(act(without).tool, 'stand-in before truncation');
  assert.deepEqual(act(withCut), act(without));
  assert.equal(act(withCut).command?.trim(), SAMPLE_LATEST_COMMAND);
});

test('a missing file gives no activity, without error', async (t) => {
  const dir = await tempDir(t);
  const readActivity = await readActivityFn();
  const r = await readActivity(join(dir, 'missing.jsonl'), join(dir, 'subagents', SID), {});
  assertNoActivity(r, 'missing file');
});

test('an empty file gives no activity, without error', async (t) => {
  assertNoActivity(await activityOf(t, ''), 'empty file');
});

test('an unparseable file gives no activity, without error', async (t) => {
  assertNoActivity(await activityOf(t, 'not json\n{"half": \n<command-name>/x</command-name>\n'), 'unparseable file');
});

// --- epic ---------------------------------------------------------------------------------

test('epic: the file stem of the latest epic-doc write (Edit or Write named -epic-*.md)', async (t) => {
  const content =
    SAMPLE +
    jsonl([
      toolCall('Write', { file_path: `${EPIC_DIR}/07-01-epic-older.md`, content: 'stand-in' }, ts(1)),
      toolResult('stand-in', ts(2)),
      toolCall('Edit', { file_path: `${EPIC_DIR}/07-02-epic-newer.md`, old_string: 'a', new_string: 'b' }, ts(3)),
      toolResult('stand-in', ts(4)),
      toolCall('Edit', { file_path: '/Users/user/Work/git/repo-a/src/file-9.php', old_string: 'a', new_string: 'b' }, ts(5)),
      toolResult('stand-in', ts(6)),
      toolCall('Write', { file_path: '/Users/user/Work/git/repo-a/docs/epic-notes.md', content: 'stand-in' }, ts(7)),
      toolResult('stand-in', ts(8)),
    ]);
  assert.equal((await activityOf(t, content)).epic, '07-02-epic-newer');
});

test('epic: a newer Read of an epic doc is not a write', async (t) => {
  const base = SAMPLE + jsonl([toolCall('Edit', { file_path: `${EPIC_DIR}/07-02-epic-newer.md`, old_string: 'a', new_string: 'b' }, ts(1)), toolResult('stand-in', ts(2))]);
  const read = base + jsonl([toolCall('Read', { file_path: `${EPIC_DIR}/09-01-epic-read-only.md` }, ts(3)), toolResult('stand-in', ts(4))]);
  assert.equal((await activityOf(t, read)).epic, '07-02-epic-newer');
});

test('epic: control: the same newer access as a Write gives that epic', async (t) => {
  const base = SAMPLE + jsonl([toolCall('Edit', { file_path: `${EPIC_DIR}/07-02-epic-newer.md`, old_string: 'a', new_string: 'b' }, ts(1)), toolResult('stand-in', ts(2))]);
  const write = base + jsonl([toolCall('Write', { file_path: `${EPIC_DIR}/09-01-epic-read-only.md`, content: 'stand-in' }, ts(3)), toolResult('stand-in', ts(4))]);
  assert.equal((await activityOf(t, write)).epic, '09-01-epic-read-only');
});

// --- Live subagents -------------------------------------------------------------------------

// Seconds since the epoch, `ago` seconds before now.
const secondsAgo = (ago: number) => Math.floor(Date.now() / 1000) - ago;

const MAIN_AGENT = 'stand-in main agent';

type Sub = { id: string; content?: string; stopped?: boolean; entryAgo: number; transcriptAgo?: number };

// A main transcript whose latest tool call is an Agent call, and subagent entries under subDir.
async function sessionWithSubagents(t: any, subs: Sub[]): Promise<{ path: string; subDir: string }> {
  const dir = await tempDir(t);
  const project = join(dir, 'projects', '-Users-user-Work-git-repo-a');
  const path = join(project, `${SID}.jsonl`);
  const subDir = join(dir, 'monitor', 'subagents', SID);
  await mkdir(join(project, SID, 'subagents'), { recursive: true });
  await mkdir(subDir, { recursive: true });
  await writeFile(path, SAMPLE + jsonl([toolCall('Agent', { description: MAIN_AGENT, prompt: 'stand-in' }, ts(1))]));
  for (const sub of subs) {
    const transcriptPath = join(project, SID, 'subagents', `agent-${sub.id}.jsonl`);
    if (sub.content !== undefined) {
      await writeFile(transcriptPath, sub.content);
      const at = secondsAgo(sub.transcriptAgo ?? 0);
      await utimes(transcriptPath, at, at);
    }
    const entry = join(subDir, sub.stopped ? `${sub.id}.stopped` : sub.id);
    await writeFile(entry, transcriptPath);
    const at = secondsAgo(sub.entryAgo);
    await utimes(entry, at, at);
  }
  return { path, subDir };
}

async function subActivity(t: any, subs: Sub[]): Promise<any> {
  const { path, subDir } = await sessionWithSubagents(t, subs);
  const readActivity = await readActivityFn();
  return act(await readActivity(path, subDir, {}));
}

const A16 = () => subagentPrefix(16); // latest tool: Bash "stand-in 77"
const B12 = () => subagentPrefix(12); // latest tool: Write file-3.ts

test('subagents: precondition: the subagent fixtures end with the calls these tests expect', async (t) => {
  assert.equal(act(await activityOf(t, A16())).tool, SUB16_TOOL);
  assert.ok(act(await activityOf(t, B12())).tool?.includes(SUB12_FILE));
});

test('subagents: with no subagent the main transcript\'s Agent call is shown', async (t) => {
  assert.equal((await subActivity(t, [])).tool, `Agent: ${MAIN_AGENT}`);
});

test('subagents: two live subagents: the one whose transcript changed last is shown (B newer)', async (t) => {
  const a = await subActivity(t, [
    { id: 'a1111111111111111', content: A16(), entryAgo: 25 * 60, transcriptAgo: 20 * 60 },
    { id: 'b2222222222222222', content: B12(), entryAgo: 25 * 60, transcriptAgo: 2 * 60 },
  ]);
  assert.ok(a.tool?.includes('Write') && a.tool.includes(SUB12_FILE), `got ${JSON.stringify(a.tool)}`);
  assert.equal(a.at, SUB12_TOOL_AT);
});

test('subagents: two live subagents: the one whose transcript changed last is shown (A newer)', async (t) => {
  const a = await subActivity(t, [
    { id: 'a1111111111111111', content: A16(), entryAgo: 25 * 60, transcriptAgo: 2 * 60 },
    { id: 'b2222222222222222', content: B12(), entryAgo: 25 * 60, transcriptAgo: 20 * 60 },
  ]);
  assert.equal(a.tool, SUB16_TOOL);
  assert.equal(a.at, SUB16_TOOL_AT);
});

test('subagents: control: the two-live case with both entries stopped before their last change gives the main Agent call', async (t) => {
  // Stop time (the entry's mtime) 30 s before each transcript's last change, which is over 10 s ago.
  const a = await subActivity(t, [
    { id: 'a1111111111111111', content: A16(), stopped: true, entryAgo: 20 * 60 + 30, transcriptAgo: 20 * 60 },
    { id: 'b2222222222222222', content: B12(), stopped: true, entryAgo: 2 * 60 + 30, transcriptAgo: 2 * 60 },
  ]);
  assert.equal(a.tool, `Agent: ${MAIN_AGENT}`);
});

test('subagents: a stopped entry whose transcript changed after the stop and within 10 s is live', async (t) => {
  const a = await subActivity(t, [{ id: 'a1111111111111111', content: A16(), stopped: true, entryAgo: 5, transcriptAgo: 1 }]);
  assert.equal(a.tool, SUB16_TOOL);
});

test('subagents: a live entry whose transcript is missing is ignored', async (t) => {
  const a = await subActivity(t, [{ id: 'a1111111111111111', entryAgo: 0 }]);
  assert.equal(a.tool, `Agent: ${MAIN_AGENT}`);
});

test('subagents: a live entry whose transcript is missing is ignored beside a live one', async (t) => {
  const a = await subActivity(t, [
    { id: 'a1111111111111111', entryAgo: 0 },
    { id: 'b2222222222222222', content: B12(), entryAgo: 25 * 60, transcriptAgo: 5 * 60 },
  ]);
  assert.ok(a.tool?.includes(SUB12_FILE), `got ${JSON.stringify(a.tool)}`);
});

test('subagents: an entry not stopped but idle for 31 minutes is not live', async (t) => {
  const a = await subActivity(t, [{ id: 'a1111111111111111', content: A16(), entryAgo: 31 * 60, transcriptAgo: 31 * 60 }]);
  assert.equal(a.tool, `Agent: ${MAIN_AGENT}`);
});

test('subagents: an entry not stopped whose entry changed within 30 minutes is live though its transcript is older', async (t) => {
  const a = await subActivity(t, [{ id: 'a1111111111111111', content: A16(), entryAgo: 60, transcriptAgo: 40 * 60 }]);
  assert.equal(a.tool, SUB16_TOOL);
});

// --- Per-transcript cache -------------------------------------------------------------------

test('cache: a transcript whose size and modification time have not changed is not read again', async (t) => {
  const { path, subDir } = await transcript(t, SAMPLE);
  const readActivity = await readActivityFn();
  const first = countingReader();
  const r1 = await readActivity(path, subDir, { read: first.read });
  assert.ok(first.reads.length > 0, 'the first call reads through the injected reader');
  const second = countingReader();
  const r2 = await readActivity(path, subDir, { read: second.read });
  assert.equal(second.reads.length, 0, `read again: ${JSON.stringify(second.reads)}`);
  assert.deepEqual(act(r2), act(r1));
});

test('cache: control: a transcript that changed is read again', async (t) => {
  const { path, subDir } = await transcript(t, SAMPLE);
  const readActivity = await readActivityFn();
  await readActivity(path, subDir, { read: countingReader().read });
  await appendFile(path, jsonl([toolCall('Bash', { command: 'x', description: 'stand-in appended' }, ts(1))]));
  const later = secondsAgo(-5);
  await utimes(path, later, later);
  const again = countingReader();
  const r = await readActivity(path, subDir, { read: again.read });
  assert.ok(again.reads.length > 0, 'the changed transcript is read');
  assert.equal(act(r).tool, 'stand-in appended');
});
