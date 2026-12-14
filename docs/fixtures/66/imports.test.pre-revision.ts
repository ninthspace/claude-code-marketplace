// Acceptance tests for epic 65-01, story 1: every source file under server/ imports under
// Node's type stripping, and main.ts starts nothing on import.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, mkdtemp, cp, appendFile, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SERVER_DIR = fileURLToPath(new URL('.', import.meta.url));

// Every non-test .ts file under `dir`, found at test time.
async function sourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.ts') && !e.name.endsWith('.test.ts'))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}

async function importAll(files: string[]): Promise<void> {
  for (const file of files) await import(pathToFileURL(file).href);
}

const WATCHED = new Set(['TCPServerWrap', 'TCPWrap', 'FSEventWrap', 'StatWatcher', 'Timeout', 'Immediate', 'ProcessWrap']);

function startedResources(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const name of process.getActiveResourcesInfo()) {
    if (WATCHED.has(name)) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

test('every non-test .ts file under server/ imports, snapshot.ts among them', async () => {
  const files = await sourceFiles(SERVER_DIR);
  const names = files.map((f) => relative(SERVER_DIR, f));
  assert.ok(names.includes('snapshot.ts'), `snapshot.ts among ${JSON.stringify(names)}`);
  await importAll(files);
});

test('main.ts starts nothing on import', async (t) => {
  const files = await sourceFiles(SERVER_DIR);
  const main = files.find((f) => relative(SERVER_DIR, f) === 'main.ts');
  if (!main) {
    t.skip('main.ts does not exist yet');
    return;
  }
  await importAll(files.filter((f) => f !== main));
  const before = startedResources();
  await import(pathToFileURL(main).href);
  const after = startedResources();
  for (const [name, count] of after) {
    assert.ok(count <= (before.get(name) ?? 0), `importing main.ts started a ${name}`);
  }
});

test('control: a copy of the tree with an enum added to one file fails the import', async (t) => {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'sd-imports-')));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const clean = join(dir, 'clean');
  const broken = join(dir, 'broken');
  const filter = (src: string) => !src.endsWith('.test.ts');
  await cp(SERVER_DIR, clean, { recursive: true, filter });
  await cp(SERVER_DIR, broken, { recursive: true, filter });

  // The unmodified copy imports, so the failure below comes from the enum.
  const cleanFiles = await sourceFiles(clean);
  assert.ok(cleanFiles.some((f) => relative(clean, f) === 'snapshot.ts'));
  await importAll(cleanFiles.filter((f) => relative(clean, f) !== 'main.ts'));

  await appendFile(join(broken, 'snapshot.ts'), '\nexport enum InjectedForControl { A, B }\n');
  await assert.rejects(importAll(await sourceFiles(broken)));
});
