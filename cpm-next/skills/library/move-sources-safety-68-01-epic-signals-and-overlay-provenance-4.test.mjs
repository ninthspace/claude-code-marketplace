// Acceptance tests for epic 68-01, story 4: a second run, the script's own check, and an interrupted run.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  age, assertOutput, assertRefused, changedFiles, contents, failingMv, OVERLAYS, overlaysDir, read, run, runOk,
  snapshot, standIn, WORKING,
} from './fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs';
import { FULL, PROVENANCE } from './fixtures/68-01-epic-signals-and-overlay-provenance-4/overlays.mjs';

// What an uninterrupted run gives.
function finished(t) {
  const dir = overlaysDir(t, FULL.before);
  runOk(dir);
  return contents(dir);
}

test('a second run changes no file', (t) => {
  const dir = overlaysDir(t, FULL.before);
  runOk(dir);
  assert.notDeepEqual(contents(dir), FULL.before);
  age(dir);
  const before = snapshot(dir);
  const { stdout } = runOk(dir);
  assert.deepEqual(snapshot(dir), before);
  assertOutput(stdout, { left: FULL.left, gone: FULL.gone.map(({ name }) => name), counts: FULL.secondCounts });
});

test('control: one inline line planted between the runs changes that overlay and sources.md', (t) => {
  const dir = overlaysDir(t, FULL.before);
  runOk(dir);
  const planted = '**Source**: docs/epics/60-01-epic-planted.md → Story 1 → spec-drift';
  const moved = read(dir, 'do.md');
  const text = 'Text of the rule with no source.\n';
  assert.ok(moved.includes(text));
  writeFileSync(join(dir, 'do.md'), moved.replace(text, `${text}${planted}\n`));
  age(dir);
  const before = snapshot(dir);
  runOk(dir);
  assert.deepEqual(changedFiles(before, snapshot(dir)), ['do.md', 'sources.md']);
  assert.equal(read(dir, 'do.md'), moved);
  assert.ok(read(dir, 'sources.md').split('\n').includes(planted));
});

test('control: the stand-in changes nothing when it tampers with nothing', (t) => {
  const dir = overlaysDir(t, FULL.before);
  const { script } = standIn(t, dir, 'none');
  runOk(dir, { script });
  assert.deepEqual(contents(dir), finished(t));
});

const line = (start) => {
  const found = Object.values(FULL.before).join('').split('\n').filter((text) => text.startsWith(start));
  assert.equal(found.length, 1, `one fixture line starts ${start}`);
  return found[0];
};

for (const [what, op, ...starts] of [
  ['lacks a source line', 'remove', '**Source**: docs/epics/16-01-epic-fence.md'],
  ['lacks a rewording', 'remove', '**Reworded**: 2026-05-01 — docs/epics/14-01'],
  ['lacks a line sources.md already held', 'remove', '**Source**: docs/epics/20-01-epic-held.md → Story 2'],
  ['lacks a line of an entry with no rule', 'remove', '**Source**: docs/epics/31-01-epic-gone.md'],
  ['lacks a line of rule text', 'remove', 'The second, after two blank lines.'],
  ['lacks a line of the last overlay', 'remove', 'Two of whatever is selected.'],
  ['lacks a field line', 'remove', '**Added**: 2026-03-08'],
  ['has the lines of two rules exchanged', 'swap', '**Source**: docs/quick/19-quick-cards.md', '**Source**: docs/quick/21-quick-more-cards.md'],
  ['is whole but ends in failure', 'fail'],
]) {
  // The held line is in the fixture twice, in the overlay and in the entry.
  const twice = what.includes('already held');
  test(`a move whose output ${what} is refused, with every file as it was`, (t) => {
    const lines = twice
      ? ['**Source**: docs/epics/20-01-epic-held.md → Story 2 → identity-key']
      : starts.map(line);
    const dir = overlaysDir(t, FULL.before);
    const before = snapshot(dir);
    const { script, hits } = standIn(t, dir, op, ...lines);
    const result = run([dir], { script });
    assert.ok(hits() > 0, `the stand-in found nothing to tamper with; exit ${result.code}: ${result.stderr}`);
    assertRefused(result);
    assert.deepEqual(snapshot(dir), before);
  });
}

const provenanceIn = (dir) => {
  const lines = new Set(Object.values(contents(dir)).join('\n').split('\n'));
  return PROVENANCE.filter((text) => lines.has(text));
};

test('a run whose first mv fails changes nothing', (t) => {
  const dir = overlaysDir(t, FULL.before);
  const before = snapshot(dir);
  const { bin, calls } = failingMv(t, 1);
  assertRefused(run([dir], { path: bin }));
  assert.equal(calls() > 0, true);
  assert.deepEqual(snapshot(dir), before);
});

test('a run stopped at its second mv or any later one loses no line, and the next run completes it', (t) => {
  const expected = finished(t);
  const counted = overlaysDir(t, FULL.before);
  const counting = failingMv(t, 0);
  runOk(counted, { path: counting.bin });
  const total = counting.calls();
  assert.ok(total >= 1 + OVERLAYS.length, `sources.md and five overlays each have their own mv, not ${total}`);

  let earlier = 0;
  for (let nth = 2; nth <= total; nth++) {
    const dir = overlaysDir(t, FULL.before);
    const { bin, calls } = failingMv(t, nth);
    const result = run([dir], { path: bin });
    assert.ok(calls() >= nth, `mv ${nth} was reached`);
    assertRefused(result);
    assert.ok(!existsSync(join(dir, WORKING)), `mv ${nth}: the working directory is removed`);
    assert.deepEqual(provenanceIn(dir), PROVENANCE, `mv ${nth}: every provenance line is still there`);

    const now = contents(dir);
    const replaced = OVERLAYS.filter((name) => now[`${name}.md`] !== FULL.before[`${name}.md`]).length;
    if (replaced) assert.equal(now['sources.md'], expected['sources.md'], `mv ${nth}: sources.md went first`);
    assert.ok(replaced < OVERLAYS.length, `mv ${nth}: an overlay is still to come`);
    assert.ok(replaced - earlier <= 1, `mv ${nth}: one overlay to one mv`);
    earlier = replaced;

    runOk(dir);
    assert.deepEqual(contents(dir), expected, `mv ${nth}: the next run completes it`);
  }
  assert.equal(earlier, OVERLAYS.length - 1, 'the last mv is the last overlay');
});

test('a working directory left by an earlier run is removed and not read', (t) => {
  const dir = overlaysDir(t, FULL.before);
  mkdirSync(join(dir, WORKING, 'deeper'), { recursive: true });
  for (const name of [...OVERLAYS.map((overlay) => `${overlay}.md`), 'sources.md', 'deeper/plan.md']) {
    writeFileSync(join(dir, WORKING, name), '# Left over\n\n## Left over\n**Source**: left over\n');
  }
  runOk(dir);
  assert.deepEqual(contents(dir), finished(t));
});
