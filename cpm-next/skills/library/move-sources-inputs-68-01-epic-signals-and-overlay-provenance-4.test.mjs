// Acceptance tests for epic 68-01, story 4: odd inputs, those the script takes and those it refuses.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  assertOutput, assertOverlay, assertRefused, changedFiles, contents, entry, LIBRARY, overlaysDir, read, run, runOk,
  snapshot, sources, sourcesText, tempDir,
} from './fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs';
import { FULL } from './fixtures/68-01-epic-signals-and-overlay-provenance-4/overlays.mjs';

test('no overlays finishes and counts nothing', (t) => {
  const dir = overlaysDir(t, {});
  const { stdout } = runOk(dir);
  assertOutput(stdout, { counts: [0, 0, 0, 0] });
});

test('some of the five are moved and the others are not created', (t) => {
  const names = ['do.md', 'test-writer.md'];
  const dir = overlaysDir(t, Object.fromEntries(names.map((name) => [name, FULL.before[name]])));
  const { stdout } = runOk(dir);
  for (const name of names) assertOverlay(dir, name, FULL.after[name]);
  assert.deepEqual(Object.keys(contents(dir)), ['do.md', 'sources.md', 'test-writer.md']);
  assert.deepEqual(sources(dir), FULL.entries.filter(({ name }) => /^(do|test-writer) → /.test(name)));
  assertOutput(stdout, { left: FULL.left, counts: [3, 0, 1, 2] });
});

test('overlays with no inline lines stay as they are', (t) => {
  const files = {
    'plan.md': '# Overlay: plan\n\n## One\n**Added**: 2026-03-01 — cpm-next 0.20.0\n**Reworded**: 2026-04-01\n\nText.\n',
    'review.md': '# Overlay: review\n\n## Two\n**Added**: 2026-03-02 — cpm-next 0.20.0\n\nText.\n\n## Three\n\nText.\n',
  };
  const dir = overlaysDir(t, files);
  const { stdout } = runOk(dir);
  for (const [name, text] of Object.entries(files)) assert.equal(read(dir, name), text);
  assertOutput(stdout, { counts: [0, 0, 3, 0] });
});

test('paths with spaces work, for the overlays and for the script', (t) => {
  const dir = overlaysDir(t, FULL.before, 'my  own overlays');
  const bin = join(tempDir(t), 'a folder with  spaces');
  mkdirSync(bin);
  for (const name of ['move-sources.sh', 'move-sources.awk']) copyFileSync(join(LIBRARY, name), join(bin, name));
  runOk(dir, { script: join(bin, 'move-sources.sh') });
  for (const [name, text] of Object.entries(FULL.after)) assertOverlay(dir, name, text);
});

test('the directory may be given relative to where the script is run', (t) => {
  const dir = overlaysDir(t, FULL.before, 'docs/overlays');
  const result = run(['docs/overlays'], { cwd: dirname(dirname(dir)) });
  assert.equal(result.code, 0, result.stderr);
  for (const [name, text] of Object.entries(FULL.after)) assertOverlay(dir, name, text);
});

test('a sixth file keeps its bytes and modification time, and gives sources.md nothing', (t) => {
  const sixth = FULL.before['plan.md'].replaceAll('docs/epics/', 'docs/sixth/').replace('# Overlay: plan', '# Overlay: notes');
  const dir = overlaysDir(t, { ...FULL.before, 'notes.md': sixth });
  const before = snapshot(dir);
  runOk(dir);
  const after = snapshot(dir);
  assert.deepEqual(after['notes.md'], before['notes.md']);
  assert.ok(changedFiles(before, after).includes('plan.md'), 'the run did move something');
  assert.ok(!read(dir, 'sources.md').includes('docs/sixth/'));
});

test('a missing argument is refused', (t) => {
  assertRefused(run([], { cwd: tempDir(t) }), /argument|directory|usage/i);
});

test('a missing directory is refused and not created', (t) => {
  const dir = join(tempDir(t), 'no-such-overlays');
  assertRefused(run([dir]), /no-such-overlays/);
  assert.ok(!existsSync(dir));
});

// Each plants one defect among healthy overlays that have lines to move, before and after it in order.
const root = process.getuid?.() === 0 && 'root reads and writes any file';
const inReview = (from, to) => (dir) => {
  const text = read(dir, 'review.md');
  assert.ok(text.includes(from));
  writeFileSync(join(dir, 'review.md'), text.replaceAll(from, to));
};
for (const [what, plant, patterns, skip] of [
  ['an unreadable overlay', (dir) => chmodSync(join(dir, 'review.md'), 0o200), [/review/, /read/i], root],
  ['an unwritable overlay', (dir) => chmodSync(join(dir, 'review.md'), 0o444), [/review/, /writ/i], root],
  ['a symlinked overlay', (dir) => {
    renameSync(join(dir, 'review.md'), join(dirname(dir), 'elsewhere.md'));
    symlinkSync('../elsewhere.md', join(dir, 'review.md'));
  }, [/review/, /link/i]],
  ['an overlay with CR line ends', inReview('\n', '\r\n'), [/review/, /\bCR\b|carriage return|\\r/i]],
  ['an overlay with one CR in its text', inReview('three overlays', 'three\r overlays'), [/review/, /\bCR\b|carriage return|\\r/i]],
  ['an overlay with a NUL byte', inReview('three overlays', 'three\0 overlays'), [/review/, /\bNUL\b|null|\\0/i]],
  ['a sources.md with no header', (dir) => {
    const text = read(dir, 'sources.md');
    writeFileSync(join(dir, 'sources.md'), text.replace('# Overlay sources\n\n', ''));
  }, [/sources\.md/, /head/i]],
  ['a sources.md with two entries of one name', (dir) => {
    writeFileSync(join(dir, 'sources.md'), sourcesText(
      entry('do → Shared title', '**Source**: docs/epics/61-01-epic-a.md → Story 1 → spec-drift'),
      entry('review → Shared title', '**Source**: docs/epics/61-02-epic-b.md → Story 2 → spec-drift'),
      entry('do → Shared title', '**Source**: docs/epics/61-03-epic-c.md → Story 3 → spec-drift'),
    ));
  }, [/sources\.md/, /do → Shared title/]],
]) {
  test(`${what} is refused, with nothing changed`, { skip }, (t) => {
    const dir = overlaysDir(t, FULL.before);
    plant(dir);
    const before = snapshot(dir);
    const result = run([dir]);
    assertRefused(result, ...patterns);
    assert.deepEqual(snapshot(dir), before);
    if (before['review.md'].link) {
      assert.equal(readFileSync(join(dirname(dir), 'elsewhere.md'), 'utf8'), FULL.before['review.md']);
    }
  });
}
