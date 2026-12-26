// States of move-sources.sh that the acceptance tests beside this file leave open.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  SCRIPT, assertOutput, assertRefused, changedFiles, overlaysDir, read, run, runOk, snapshot, sources, tempDir,
} from './fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs';

const rule = (title, ...lines) => `## ${title}\n**Step**: s\n**Class**: c\n**Added**: 2026-01-01 — cpm-next 0.1.0\n${lines.join('\n')}\n\nThe rule.\n`;
const overlay = (name, ...rules) => `# Overlay: ${name}\n\n${rules.join('\n')}`;
const healthy = overlay('plan', rule('Healthy', '**Source**: docs/a.md → x'));

function refusedUnchanged(dir, ...patterns) {
  const before = snapshot(dir);
  assertRefused(run([dir]), ...patterns);
  assert.deepEqual(changedFiles(before, snapshot(dir)), []);
}

test('an overlay whose fence is never closed is refused and named, since it hides the rules after it', (t) => {
  const open = `${overlay('do', rule('One', '**Source**: docs/b.md → y'))}\n\`\`\`\nnever closed\n\n${rule('Hidden', '**Source**: docs/c.md → z')}`;
  refusedUnchanged(overlaysDir(t, { 'plan.md': healthy, 'do.md': open }), /fence|cannot list/);
  const dir = overlaysDir(t, { 'do.md': open });
  assert.match(run([dir]).stderr, /move-sources: a fence is not closed in .*do\.md/);
});

test('a folder where an overlay should be is refused', (t) => {
  const dir = overlaysDir(t, { 'plan.md': healthy });
  mkdirSync(join(dir, 'do.md'));
  refusedUnchanged(dir, /do\.md is not a file/);
});

test('an overlays directory that cannot be written is refused', { skip: process.getuid?.() === 0 }, (t) => {
  const dir = overlaysDir(t, { 'plan.md': healthy });
  chmodSync(dir, 0o500);
  try {
    refusedUnchanged(dir, /cannot write to/);
  } finally {
    chmodSync(dir, 0o700);
  }
});

test('a copy of the script with no program beside it is refused', (t) => {
  const script = join(tempDir(t), 'move-sources.sh');
  copyFileSync(SCRIPT, script);
  const dir = overlaysDir(t, { 'plan.md': healthy });
  const before = snapshot(dir);
  assertRefused(run([dir], { script }), /cannot read .*move-sources\.awk/);
  assert.deepEqual(changedFiles(before, snapshot(dir)), []);
});

test('a Reworded line with no date gives no date to keep, so it stays', (t) => {
  const text = overlay('do', rule('Undated', '**Reworded**: some day — docs/a.md → x'));
  const dir = overlaysDir(t, { 'do.md': text });
  assertOutput(runOk(dir).stdout, { counts: [0, 0, 1, 0] });
  assert.equal(read(dir, 'do.md'), text);
});

test('a source line outside every rule belongs to none, so it stays', (t) => {
  const text = `# Overlay: do\n\n**Source**: a note at the top\n\n${rule('One', '**Source**: docs/a.md → x')}`;
  const dir = overlaysDir(t, { 'do.md': text });
  assertOutput(runOk(dir).stdout, { counts: [1, 0, 0, 0] });
  assert.equal(read(dir, 'do.md'), text.replace('**Source**: docs/a.md → x\n', ''));
  assert.deepEqual(sources(dir), [{ name: 'do → One', lines: ['**Source**: docs/a.md → x'] }]);
});

test('of two rules with one title, only the one with inline lines is left inline and named', (t) => {
  const text = overlay('do', rule('Twin', '**Source**: docs/a.md → x'), `## Twin\n**Step**: s\n\nThe other.\n`);
  const dir = overlaysDir(t, { 'do.md': text });
  assertOutput(runOk(dir).stdout, { left: ['do → Twin'], counts: [0, 0, 1, 1] });
  assert.equal(read(dir, 'do.md'), text);
});

test('a rule whose rewordings stand only in its entry gets their latest date when a line of it moves', (t) => {
  const dir = overlaysDir(t, {
    'do.md': overlay('do', rule('Half', '**Source**: docs/a.md → x')),
    'sources.md': '# Overlay sources\n\n## do → Half\n**Reworded**: 2026-03-02 — docs/b.md → y\n**Reworded**: 2026-02-01 — docs/c.md → z\n',
  });
  assertOutput(runOk(dir).stdout, { counts: [0, 1, 0, 0] });
  assert.match(read(dir, 'do.md'), /0\.1\.0\n\*\*Reworded\*\*: 2026-03-02\n\nThe rule/);
});

test('a line above the first entry of sources.md is kept', (t) => {
  const dir = overlaysDir(t, { 'do.md': overlay('do', rule('One', '**Source**: docs/a.md → x')), 'sources.md': '# Overlay sources\n\nA note.\n' });
  runOk(dir);
  assert.equal(read(dir, 'sources.md'), '# Overlay sources\n\nA note.\n\n## do → One\n**Source**: docs/a.md → x\n');
});
