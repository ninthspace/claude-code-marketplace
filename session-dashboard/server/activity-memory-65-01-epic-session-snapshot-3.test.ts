// Acceptance tests for epic 65-01, story 3: memory bounds of the transcript reader (NFR1).
//
// A 50 MB transcript is a sparse file: ftruncate makes the front (zeros, no blocks on disk), then a
// 4 MB tail of lines in the sample's shape holding no command, tool call or epic write is written at
// the end. Files live in temp directories and are removed.
//
// The unit test injects a recording ChunkReader into readActivity(path, subagentDir, { read }):
//   type ChunkReader = (path: string, position: number, length: number) => Promise<Buffer>
// It records every read, and keeps a high-water mark of the bytes held at once: before each read it
// forces a garbage collection and adds the backing stores of the buffers it returned earlier that are
// still reachable to the bytes this read returns.
//
// The integration test runs a child process that calls snapshot({ home }) over ten sessions, and for
// its control snapshot({ home, read }) with a whole-file reader: the child chooses that reader when its
// environment holds SD_READER=whole. This assumes snapshot accepts an optional `read` and passes it
// to readActivity.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, realpath, open, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import v8 from 'node:v8';
import vm from 'node:vm';
import { CHUNK, CAP, toolResult, padding, jsonl, ts, slug } from './fixtures/65-01-epic-session-snapshot-3/lines.ts';

v8.setFlagsFromString('--expose-gc');
const gc: () => void = vm.runInNewContext('gc');

const SIZE = 50 * 1024 * 1024;
const MARK = 512 * 1024;
const RSS_BOUND_KB = 64 * 1024;

type Reader = (path: string, position: number, length: number) => Promise<Buffer>;

async function tempDir(t: any, prefix: string): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), prefix)));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

// Exactly 4 MB, starting at a line boundary, of tool results and attachments only.
function tail(): Buffer {
  const lines = [toolResult('stand-in', ts(1)), ...padding(CAP - 1 - (Buffer.byteLength(toolResult('stand-in', ts(1))) + 1), ts(2))];
  const buf = Buffer.from(`\n${jsonl(lines)}`);
  assert.equal(buf.length, CAP, 'precondition: the tail is 4 MB');
  return buf;
}

async function sparseTranscript(path: string, end: Buffer): Promise<void> {
  const fh = await open(path, 'w');
  try {
    await fh.truncate(SIZE - end.length);
    await fh.write(end, 0, end.length, SIZE - end.length);
  } finally {
    await fh.close();
  }
}

type ReadLog = { reads: { position: number; length: number; bytes: number }[]; total: number; mark: number };

// A reader that records every read and its high-water mark of bytes held. With `whole`, each call
// reads the whole file and returns the requested part of it.
function recordingReader(whole: boolean): { read: Reader; record: ReadLog } {
  const record: ReadLog = { reads: [], total: 0, mark: 0 };
  const held: { ref: WeakRef<ArrayBufferLike>; size: number }[] = [];
  const read: Reader = async (path, position, length) => {
    await new Promise((resolve) => setImmediate(resolve));
    gc();
    let alive = 0;
    for (const h of held) if (h.ref.deref() !== undefined) alive += h.size;
    let result: Buffer;
    let bytes: number;
    if (whole) {
      const all = await readFile(path);
      bytes = all.length;
      result = all.subarray(position, position + length);
    } else {
      const fh = await open(path, 'r');
      try {
        const buf = Buffer.alloc(length);
        const { bytesRead } = await fh.read(buf, 0, length, position);
        bytes = bytesRead;
        result = buf.subarray(0, bytesRead);
      } finally {
        await fh.close();
      }
    }
    const backing = result.buffer;
    record.reads.push({ position, length, bytes });
    record.total += bytes;
    record.mark = Math.max(record.mark, alive + backing.byteLength);
    held.push({ ref: new WeakRef(backing), size: backing.byteLength });
    return result;
  };
  return { read, record };
}

function checks(record: ReadLog): { eachRead: boolean; total: boolean; mark: boolean } {
  return {
    eachRead: record.reads.every((r) => r.length <= CHUNK && r.bytes <= CHUNK),
    total: record.total <= CAP,
    mark: record.mark <= MARK,
  };
}

async function readActivityFn(): Promise<(path: string, subagentDir: string, opts?: { read?: Reader }) => Promise<any>> {
  const mod: any = await import('./activity.ts');
  return mod.readActivity;
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

test('a 50 MB transcript: each read at most 256 KB, at most 4 MB in all, at most 512 KB held at once', async (t) => {
  const dir = await tempDir(t, 'sd-mem-unit-');
  const path = join(dir, 'big.jsonl');
  await sparseTranscript(path, tail());
  const { read, record } = recordingReader(false);
  const readActivity = await readActivityFn();
  const r = await readActivity(path, join(dir, 'subagents'), { read });

  assert.ok(record.reads.length > 0, 'the injected reader was used');
  const c = checks(record);
  assert.ok(c.eachRead, `a read over 256 KB: ${JSON.stringify(record.reads.filter((x) => x.length > CHUNK || x.bytes > CHUNK))}`);
  assert.ok(c.total, `read ${record.total} bytes in all`);
  assert.ok(c.mark, `held ${record.mark} bytes at once`);
  const a = r?.activity ?? {};
  assert.ok(isEmpty(a.command) && isEmpty(a.tool) && isEmpty(a.at) && isEmpty(r?.epic), `nothing found: ${JSON.stringify(r)}`);
});

test('control: a reader that reads the whole file fails each check', async (t) => {
  const dir = await tempDir(t, 'sd-mem-unit-');
  const path = join(dir, 'big.jsonl');
  await sparseTranscript(path, tail());
  const { read, record } = recordingReader(true);
  const readActivity = await readActivityFn();
  await readActivity(path, join(dir, 'subagents'), { read });

  assert.ok(record.reads.length > 0, 'the injected reader was used');
  const c = checks(record);
  assert.equal(c.eachRead, false, 'each-read check fails');
  assert.equal(c.total, false, 'total check fails');
  assert.equal(c.mark, false, 'high-water check fails');
});

// --- maxRSS in a child process -------------------------------------------------------------

const CHILD = `
import { readFile } from 'node:fs/promises';
import { writeSync } from 'node:fs';
const { snapshot } = await import(process.env.SD_SNAPSHOT);
await snapshot({ home: process.env.SD_EMPTY_HOME });
const baseline = process.resourceUsage().maxRSS;
let reads = 0;
const opts = { home: process.env.SD_HOME };
if (process.env.SD_READER === 'whole') {
  opts.read = async (path, position, length) => {
    reads++;
    const all = await readFile(path);
    return all.subarray(position, position + length);
  };
}
const snap = await snapshot(opts);
const after = process.resourceUsage().maxRSS;
const rows = snap.groups.flatMap((g) => g.rows).length;
writeSync(1, '\\n' + JSON.stringify({ baseline, after, rows, reads }) + '\\n');
process.exit(0);
`;

async function tenSessionHome(t: any): Promise<{ home: string; empty: string }> {
  const root = await tempDir(t, 'sd-mem-int-');
  const empty = join(root, 'empty');
  await mkdir(join(empty, '.claude', 'monitor'), { recursive: true });
  await writeFile(join(empty, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }));

  const home = join(root, 'home');
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true });
  const end = tail();
  const sessions = [];
  for (let i = 1; i <= 10; i++) {
    const sessionId = `00000000-0000-4000-8000-0000000001${String(i).padStart(2, '0')}`;
    const cwd = `/sd-65-01-3-memory/session-${i}`;
    sessions.push({ cwd, pid: 20000 + i, sessionId, state: 'idle', subagents: 0, title: `Session ${i}`, waitingFor: null });
    const folder = join(home, '.claude', 'projects', slug(cwd));
    await mkdir(folder, { recursive: true });
    await sparseTranscript(join(folder, `${sessionId}.jsonl`), end);
  }
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions }));
  return { home, empty };
}

function runChild(home: string, empty: string, reader?: 'whole'): { baseline: number; after: number; rows: number; reads: number } {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    SD_SNAPSHOT: pathToFileURL(join(import.meta.dirname, 'snapshot.ts')).href,
    SD_HOME: home,
    SD_EMPTY_HOME: empty,
  };
  delete env.SD_READER;
  if (reader) env.SD_READER = reader;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', CHILD], { env, encoding: 'utf8', timeout: 240_000 });
  const line = (r.stdout ?? '')
    .split('\n')
    .reverse()
    .find((l) => l.startsWith('{'));
  assert.ok(line, `child reported nothing (status ${r.status}, signal ${r.signal}); stderr: ${r.stderr}`);
  return JSON.parse(line);
}

test('[integration] a snapshot of ten sessions with 50 MB transcripts keeps maxRSS within 64 MB of its baseline', { timeout: 300_000 }, async (t) => {
  const { home, empty } = await tenSessionHome(t);
  const result = runChild(home, empty);
  assert.equal(result.rows, 10, 'all ten sessions are rows');
  const grew = result.after - result.baseline;
  assert.ok(grew <= RSS_BOUND_KB, `maxRSS grew ${grew} KB (baseline ${result.baseline} KB, after ${result.after} KB)`);
});

test('[integration] control: the same run with the whole-file reader exceeds that bound', { timeout: 300_000 }, async (t) => {
  const { home, empty } = await tenSessionHome(t);
  const result = runChild(home, empty, 'whole');
  assert.equal(result.rows, 10, 'all ten sessions are rows');
  assert.ok(result.reads > 0, 'snapshot passed the injected reader on to the transcript reader');
  const grew = result.after - result.baseline;
  assert.ok(grew > RSS_BOUND_KB, `maxRSS grew only ${grew} KB`);
});
