// Acceptance tests for epic 65-01, story 1: every source file under server/ imports under
// Node's type stripping, and main.ts starts nothing on import.
//
// Each import runs in a fresh child Node process, so no module is already cached from an
// earlier test and anything a module starts on import is seen and cannot hold this process open.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdir, mkdtemp, cp, appendFile, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER_DIR = fileURLToPath(new URL('.', import.meta.url));

// Every non-test .ts file under `dir`, found at test time.
async function sourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.ts') && !e.name.endsWith('.test.ts'))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}

// The child: imports every non-test .ts file under SD_DIR in sorted order, then writes one
// JSON line: the files imported, and the first failure (file and error code) if any. It then
// exits, whatever the imported modules started.
const IMPORT_ALL = `
import { readdirSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = process.env.SD_DIR;
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.ts') && !e.name.endsWith('.test.ts'))
  .map((e) => join(e.parentPath, e.name))
  .sort();
const imported = [];
let failure = null;
for (const file of files) {
  try {
    await import(pathToFileURL(file).href);
    imported.push(file);
  } catch (err) {
    failure = { file, code: err && err.code, message: String(err && err.message).split('\\n')[0] };
    break;
  }
}
writeSync(1, '\\n' + JSON.stringify({ imported, failure }) + '\\n');
process.exit(failure ? 1 : 0);
`;

// The child: imports every other source file under SD_DIR, then main.ts, and writes one JSON
// line naming the watched resources the main.ts import added. It does not exit itself: it
// must end on its own, which it cannot while main.ts holds a server, watcher or timer open.
const IMPORT_MAIN = `
import { readdirSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const WATCHED = new Set(['TCPServerWrap', 'TCPWrap', 'FSEventWrap', 'StatWatcher', 'Timeout', 'Immediate', 'ProcessWrap']);
const counts = () => {
  const c = new Map();
  for (const n of process.getActiveResourcesInfo()) if (WATCHED.has(n)) c.set(n, (c.get(n) ?? 0) + 1);
  return c;
};
const dir = process.env.SD_DIR;
const main = join(dir, 'main.ts');
const others = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.ts') && !e.name.endsWith('.test.ts'))
  .map((e) => join(e.parentPath, e.name))
  .filter((f) => f !== main)
  .sort();
for (const file of others) await import(pathToFileURL(file).href);
const before = counts();
await import(pathToFileURL(main).href);
const started = [];
for (const [name, n] of counts()) if (n > (before.get(name) ?? 0)) started.push(name);
writeSync(1, '\\n' + JSON.stringify({ started }) + '\\n');
`;

type Child = { status: number | null; signal: string | null; result: any; stderr: string };

function runChild(script: string, dir: string, timeout = 10_000): Child {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    env: { ...process.env, SD_DIR: dir },
    encoding: 'utf8',
    timeout,
  });
  const line = (r.stdout ?? '')
    .split('\n')
    .reverse()
    .find((l) => l.startsWith('{'));
  return { status: r.status, signal: r.signal, result: line ? JSON.parse(line) : null, stderr: r.stderr ?? '' };
}

test('every non-test .ts file under server/ imports, snapshot.ts among them', async () => {
  const files = await sourceFiles(SERVER_DIR);
  const names = files.map((f) => relative(SERVER_DIR, f));
  assert.ok(names.includes('snapshot.ts'), `snapshot.ts among ${JSON.stringify(names)}`);

  const child = runChild(IMPORT_ALL, SERVER_DIR);
  assert.ok(child.result, `child reported nothing; stderr: ${child.stderr}`);
  assert.equal(child.result.failure, null, `import failed: ${JSON.stringify(child.result.failure)}`);
  assert.deepEqual(child.result.imported, files);
});

test('main.ts starts nothing on import', async (t) => {
  const files = await sourceFiles(SERVER_DIR);
  if (!files.some((f) => relative(SERVER_DIR, f) === 'main.ts')) {
    t.skip('main.ts does not exist yet');
    return;
  }
  const child = runChild(IMPORT_MAIN, SERVER_DIR, 5_000);
  assert.ok(child.result, `child reported nothing; stderr: ${child.stderr}`);
  assert.deepEqual(child.result.started, [], `importing main.ts started ${child.result.started.join(', ')}`);
  assert.equal(child.signal, null, 'the process that imported main.ts did not end on its own');
  assert.equal(child.status, 0, `the process that imported main.ts exited ${child.status}; stderr: ${child.stderr}`);
});

test('control: a copy of the tree with an enum added to one file fails the import', async (t) => {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'sd-imports-')));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const clean = join(dir, 'clean');
  const broken = join(dir, 'broken');
  const filter = (src: string) => !src.endsWith('.test.ts');
  await cp(SERVER_DIR, clean, { recursive: true, filter });
  await cp(SERVER_DIR, broken, { recursive: true, filter });

  // The unmodified copy imports under the same check, so the failure below comes from the enum.
  const cleanFiles = await sourceFiles(clean);
  assert.ok(cleanFiles.some((f) => relative(clean, f) === 'snapshot.ts'));
  const cleanRun = runChild(IMPORT_ALL, clean);
  assert.ok(cleanRun.result, `child reported nothing; stderr: ${cleanRun.stderr}`);
  assert.equal(cleanRun.result.failure, null, `clean copy failed: ${JSON.stringify(cleanRun.result.failure)}`);

  // The same check over the copy with an enum in snapshot.ts must fail there, as non-erasable syntax.
  await appendFile(join(broken, 'snapshot.ts'), '\nexport enum InjectedForControl { A, B }\n');
  const brokenRun = runChild(IMPORT_ALL, broken);
  assert.ok(brokenRun.result, `child reported nothing; stderr: ${brokenRun.stderr}`);
  assert.deepEqual(
    brokenRun.result.failure && {
      file: relative(broken, brokenRun.result.failure.file),
      code: brokenRun.result.failure.code,
    },
    { file: 'snapshot.ts', code: 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX' },
    'the enum copy did not fail at snapshot.ts as non-erasable syntax',
  );
});
