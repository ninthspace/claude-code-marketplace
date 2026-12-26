// Acceptance tests for epic 68-01, story 4: what move-sources.sh moves, what it leaves, and what it prints.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import {
  assertOutput, assertOverlay, entry, overlay, overlaysDir, OVERLAYS, read, runOk, sources, sourcesText,
} from './fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs';
import { FULL } from './fixtures/68-01-epic-signals-and-overlay-provenance-4/overlays.mjs';

const FENCE = '```';
const LONG_FENCE = '````';

// The entries whose rule exists; `gone` ones are checked to be there and set aside.
function ruledEntries(dir, gone = []) {
  const entries = sources(dir);
  for (const orphan of gone) assert.deepEqual(entries.find(({ name }) => name === orphan.name), orphan);
  return entries.filter(({ name }) => !gone.some((orphan) => orphan.name === name));
}

test('five overlays in every state end with the right overlays, entries, order and output', (t) => {
  const dir = overlaysDir(t, FULL.before);
  const { stdout } = runOk(dir);
  for (const [name, text] of Object.entries(FULL.after)) assertOverlay(dir, name, text);
  assert.deepEqual(ruledEntries(dir, FULL.gone), FULL.entries);
  const groups = sources(dir).map(({ name }) => OVERLAYS.indexOf(name.split(' → ')[0]));
  assert.deepEqual(groups, [...groups].sort((a, b) => a - b), 'entries stand in overlay order');
  assertOutput(stdout, { left: FULL.left, gone: FULL.gone.map(({ name }) => name), counts: FULL.counts });
});

test('every form of reference moves byte for byte, from above or below the text', (t) => {
  const moved = {
    contract: '**Source**: docs/epics/41-01-epic-a.md → Story 3 → check-cannot-fail, docs/epics/41-02-epic-b.md → Story 1 → spec-drift',
    noStory: '**Source**: docs/quick/19-quick-story-cards.md → check-cannot-fail',
    oneStory: '**Source**: docs/epics/42-01-epic-c.md (Story 7) → identity-key',
    stories: '**Source**: docs/epics/43-01-epic-d.md (Stories 9, 12, 13) → identity-key',
    heading: String.raw`**Source**:   docs/retros/05-retro-x.md → "Pattern · Testing — a \t & 100% *caf` + '\u00e9' + String.raw`*",  spaced   `,
    reworded: '**Reworded**: 2026-04-04 — docs/epics/44-01-epic-e.md → Story 2 → spec-drift',
    bracketed: '**Reworded**: 2026-04-05 (Stories 9, 12, 13)',
  };
  const fixture = overlay(`
 # Overlay: do

 ## Contract form
 **Added**: 2026-03-01 — cpm-next 0.20.0
-${moved.contract}

 Text.

 ## No story
 **Added**: 2026-03-01 — cpm-next 0.20.0

 Text above.

-${moved.noStory}

 ## One story
-${moved.oneStory}
 **Added**: 2026-03-01 — cpm-next 0.20.0

 Text.

 ## Several stories
 **Added**: 2026-03-01 — cpm-next 0.20.0

 Text above.
-${moved.stories}
 Text below.

 ## Quoted heading
 **Added**: 2026-03-01 — cpm-next 0.20.0
-${moved.heading}

 Text.

 ## Reworded with no source
 **Added**: 2026-03-01 — cpm-next 0.20.0
+**Reworded**: 2026-04-04

 Text above.

-${moved.reworded}

 ## Reworded in brackets
 **Added**: 2026-03-01 — cpm-next 0.20.0
-${moved.bracketed}
+**Reworded**: 2026-04-05

 Text.
`);
  const dir = overlaysDir(t, { 'do.md': fixture.before });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'do.md', fixture.after);
  assert.deepEqual(sources(dir), [
    entry('do → Contract form', moved.contract),
    entry('do → No story', moved.noStory),
    entry('do → One story', moved.oneStory),
    entry('do → Several stories', moved.stories),
    entry('do → Quoted heading', moved.heading),
    entry('do → Reworded with no source', moved.reworded),
    entry('do → Reworded in brackets', moved.bracketed),
  ]);
  assertOutput(stdout, { counts: [7, 0, 0, 0] });
});

test('in an entry the source line comes first, then rewordings as found, whatever their order inline', (t) => {
  const fixture = overlay(`
 # Overlay: plan

 ## Reworded above its source
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Reworded**: 2026-06-06 — docs/epics/45-02-epic-b.md → Story 2 → spec-drift
-**Reworded**: 2026-05-05 — docs/epics/45-01-epic-a.md → Story 1 → spec-drift
+**Reworded**: 2026-06-06

 Text.

-**Source**: docs/epics/45-03-epic-c.md → Story 3 → spec-drift
`);
  const dir = overlaysDir(t, { 'plan.md': fixture.before });
  runOk(dir);
  assertOverlay(dir, 'plan.md', fixture.after);
  assert.deepEqual(sources(dir), [
    entry(
      'plan → Reworded above its source',
      '**Source**: docs/epics/45-03-epic-c.md → Story 3 → spec-drift',
      '**Reworded**: 2026-06-06 — docs/epics/45-02-epic-b.md → Story 2 → spec-drift',
      '**Reworded**: 2026-05-05 — docs/epics/45-01-epic-a.md → Story 1 → spec-drift',
    ),
  ]);
});

test('every other line keeps its bytes and place, blank lines included', (t) => {
  const fixture = overlay(String.raw`
 # Overlay: review


 A preamble, after two blank lines.  

 ## Many blank lines

 **Step**: skills/review/SKILL.md → Checks
 **Class**: spec-drift
 **Added**: 2026-03-01 — cpm-next 0.20.0

-**Source**: docs/epics/46-01-epic-a.md → Story 1 → spec-drift



 Text with trailing spaces   
 	a tab, a \t backslash, & and %s, — café 日本


 ### A subheading is rule text
  **Source**: an indented line is not a field
 See **Source**: and **Reworded**: 2026-01-01 — in mid-line
 **Sources**: nor is this

-**Source**: docs/epics/46-02-epic-b.md → Story 2 → spec-drift


 ## Never touched


 **Added**: 2026-03-02 — cpm-next 0.20.0
 **Reworded**: 2026-03-03

 Its date line names no signals, so it stays.


`);
  const dir = overlaysDir(t, { 'review.md': fixture.before });
  const { stdout } = runOk(dir);
  assert.equal(read(dir, 'review.md'), fixture.after);
  assert.deepEqual(sources(dir), [
    entry(
      'review → Many blank lines',
      '**Source**: docs/epics/46-01-epic-a.md → Story 1 → spec-drift',
      '**Source**: docs/epics/46-02-epic-b.md → Story 2 → spec-drift',
    ),
  ]);
  assertOutput(stdout, { counts: [1, 0, 1, 0] });
});

test('the date line replaces an existing one where it stands, and otherwise follows Added', (t) => {
  const fixture = overlay(`
 # Overlay: plan

 ## Older date line at the end
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Reworded**: 2026-05-05 — docs/epics/47-01-epic-a.md → Story 1 → spec-drift

 Text.

-**Reworded**: 2026-04-04
+**Reworded**: 2026-05-05

 ## Date line and a source only
 **Added**: 2026-03-01 — cpm-next 0.20.0
 **Reworded**: 2026-04-14
-**Source**: docs/epics/47-02-epic-b.md → Story 2 → spec-drift

 Text.

 ## No date line
 **Added**: 2026-03-01 — cpm-next 0.20.0
+**Reworded**: 2026-05-25
 **Class**: spec-drift

 Text.
-**Reworded**: 2026-05-25 — docs/epics/47-03-epic-c.md → Story 3 → spec-drift

 ## Never reworded
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/47-04-epic-d.md → Story 4 → spec-drift

 Text.
`);
  const dir = overlaysDir(t, { 'plan.md': fixture.before });
  runOk(dir);
  assertOverlay(dir, 'plan.md', fixture.after);
});

for (const [name, open, close, inner] of [
  ['backticks', `${FENCE}markdown`, FENCE, '~~~'],
  ['tildes', '~~~', '~~~', FENCE],
  ['a longer fence round a shorter one', LONG_FENCE, LONG_FENCE, FENCE],
]) {
  test(`heading-like and field-like lines inside a fenced block are rule text: ${name}`, (t) => {
    const fixture = overlay(`
 # Overlay: auditor

 ## Outside
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Reworded**: 2026-04-04 — docs/epics/48-01-epic-a.md → Story 1 → spec-drift
+**Reworded**: 2026-04-04

 ${open}
 ${inner}
 ## Outside
 **Added**: 2020-01-01 — cpm-next 0.1.0
 **Source**: docs/epics/99-01-epic-example.md → Story 9 → example
 **Reworded**: 2099-01-01 — docs/epics/99-02-epic-example.md → Story 9 → example
 **Reworded**: 2099-01-02
 ${close}

-**Source**: docs/epics/48-02-epic-b.md → Story 2 → spec-drift

 ## After the fence
 **Added**: 2026-03-02 — cpm-next 0.20.0
-**Source**: docs/epics/48-03-epic-c.md → Story 3 → spec-drift

 Text.
`);
    const dir = overlaysDir(t, { 'auditor.md': fixture.before });
    const { stdout } = runOk(dir);
    assertOverlay(dir, 'auditor.md', fixture.after);
    assert.deepEqual(sources(dir), [
      entry(
        'auditor → Outside',
        '**Source**: docs/epics/48-02-epic-b.md → Story 2 → spec-drift',
        '**Reworded**: 2026-04-04 — docs/epics/48-01-epic-a.md → Story 1 → spec-drift',
      ),
      entry('auditor → After the fence', '**Source**: docs/epics/48-03-epic-c.md → Story 3 → spec-drift'),
    ]);
    assertOutput(stdout, { counts: [2, 0, 0, 0] });
  });
}

test('a missing final newline loses nothing, in an overlay or in sources.md', (t) => {
  const last = overlay(`
 # Overlay: do

 ## Ends in its source
 **Added**: 2026-03-01 — cpm-next 0.20.0

 Text.
-**Source**: docs/epics/49-01-epic-a.md → Story 1 → spec-drift
`);
  const text = overlay(`
 # Overlay: review

 ## Ends in its text
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/49-02-epic-b.md → Story 2 → spec-drift

 The last words
`);
  const held = entry('review → Ends in its text', '**Source**: docs/epics/49-03-epic-c.md → Story 3 → spec-drift');
  const dir = overlaysDir(t, {
    'do.md': last.before.slice(0, -1),
    'review.md': text.before.slice(0, -1),
    'sources.md': sourcesText(held).slice(0, -1),
  });
  runOk(dir);
  assertOverlay(dir, 'do.md', last.after);
  assertOverlay(dir, 'review.md', text.after);
  assert.deepEqual(sources(dir), [
    entry('do → Ends in its source', '**Source**: docs/epics/49-01-epic-a.md → Story 1 → spec-drift'),
    entry('review → Ends in its text', ...held.lines, '**Source**: docs/epics/49-02-epic-b.md → Story 2 → spec-drift'),
  ]);
});

test('file modes are kept', (t) => {
  const dir = overlaysDir(t, FULL.before);
  const modes = { 'plan.md': 0o640, 'do.md': 0o600, 'review.md': 0o664, 'sources.md': 0o604 };
  for (const [name, mode] of Object.entries(modes)) chmodSync(join(dir, name), mode);
  runOk(dir);
  for (const [name, mode] of Object.entries(modes)) {
    assert.notEqual(read(dir, name), FULL.before[name], `${name} was rewritten`);
    assert.equal((lstatSync(join(dir, name)).mode & 0o777).toString(8), mode.toString(8), name);
  }
});

test('rules alike in all but their overlay each keep their own entry', (t) => {
  const twin = (name, source) => overlay(`
 # Overlay: ${name}

 ## The same title
 **Step**: skills/do/SKILL.md → The loop 3
 **Class**: identity-key
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: ${source}
-**Reworded**: 2026-04-01 — docs/epics/50-02-epic-b.md → Story 2 → identity-key
+**Reworded**: 2026-04-01

 The same text.

 ## The same title and source
 **Step**: skills/do/SKILL.md → The loop 3
 **Class**: identity-key
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/50-03-epic-c.md → Story 3 → identity-key

 The same text.
`);
  const own = (name) => `docs/epics/50-01-epic-a.md → Story ${OVERLAYS.indexOf(name) + 1} → identity-key`;
  const twins = Object.fromEntries(OVERLAYS.map((name) => [name, twin(name, own(name))]));
  const dir = overlaysDir(t, Object.fromEntries(OVERLAYS.map((name) => [`${name}.md`, twins[name].before])));
  const { stdout } = runOk(dir);
  for (const name of OVERLAYS) assertOverlay(dir, `${name}.md`, twins[name].after);
  assert.deepEqual(sources(dir), OVERLAYS.flatMap((name) => [
    entry(
      `${name} → The same title`,
      `**Source**: ${own(name)}`,
      '**Reworded**: 2026-04-01 — docs/epics/50-02-epic-b.md → Story 2 → identity-key',
    ),
    entry(`${name} → The same title and source`, '**Source**: docs/epics/50-03-epic-c.md → Story 3 → identity-key'),
  ]));
  assertOutput(stdout, { counts: [10, 0, 0, 0] });
});

test('titles that only look alike are different rules', (t) => {
  const titles = ['10', '1e1', '010', 'Keep it', 'keep it', 'Keep it all', 'do → Keep it', 'Keep.it'];
  const rule = (title, index) => ` ## ${title}
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/51-01-epic-a.md → Story ${index + 1} → identity-key

 Text.
`;
  const fixture = overlay(` # Overlay: plan\n\n${titles.map(rule).join('\n')}`);
  const dir = overlaysDir(t, { 'plan.md': fixture.before });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'plan.md', fixture.after);
  assert.deepEqual(sources(dir), titles.map((title, index) => entry(
    `plan → ${title}`,
    `**Source**: docs/epics/51-01-epic-a.md → Story ${index + 1} → identity-key`,
  )));
  assertOutput(stdout, { counts: [titles.length, 0, 0, 0] });
});

test('merging keeps every distinct line once, those of the entry first', (t) => {
  const source = '**Source**: docs/epics/52-01-epic-a.md → Story 1 → spec-drift';
  const shared = '**Reworded**: 2026-04-01 — docs/epics/52-02-epic-b.md → Story 2 → spec-drift';
  const sameDay = '**Reworded**: 2026-04-01 — docs/epics/52-03-epic-c.md → Story 3 → spec-drift';
  const other = '**Source**: docs/epics/52-04-epic-d.md → Story 4 → spec-drift';
  const fixture = overlay(`
 # Overlay: do

 ## Before it
 **Added**: 2026-03-01 — cpm-next 0.20.0
-${source}

 Text.

 ## Held in both places
 **Added**: 2026-03-01 — cpm-next 0.20.0
-${source}
-${source} 
-${other}
-${shared}
-${sameDay}
-${sameDay}
+**Reworded**: 2026-04-01

 Text.
`);
  const dir = overlaysDir(t, {
    'do.md': fixture.before,
    'sources.md': sourcesText(entry('do → Held in both places', source, shared)),
  });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'do.md', fixture.after);
  assert.deepEqual(sources(dir), [
    entry('do → Before it', source),
    entry('do → Held in both places', source, `${source} `, other, shared, sameDay),
  ]);
  assertOutput(stdout, { counts: [1, 1, 0, 0] });
});

for (const [place, held, inline, dateLine] of [
  ['in the entry', ['2026-01-02', '2025-12-31'], ['2025-11-30', '2025-10-29'], '2025-09-28'],
  ['inline', ['2025-11-30', '2025-10-29'], ['2026-01-02', '2025-12-31'], '2025-09-28'],
  ['on the date line', ['2025-11-30', '2025-10-29'], ['2025-12-31', '2025-08-27'], '2026-01-02'],
]) {
  test(`a merged rule's date line is the latest of its dates: ${place}`, (t) => {
    const line = (date, story) => `**Reworded**: ${date} — docs/epics/53-01-epic-a.md → Story ${story} → spec-drift`;
    const heldLines = held.map((date, index) => line(date, index + 1));
    const inlineLines = inline.map((date, index) => line(date, index + 5));
    const fixture = overlay(`
 # Overlay: plan

 ## Reworded often
 **Added**: 2025-01-01 — cpm-next 0.10.0
-**Reworded**: ${dateLine}
+**Reworded**: 2026-01-02
-${inlineLines[0]}
-${inlineLines[1]}

 Text.
`);
    const dir = overlaysDir(t, {
      'plan.md': fixture.before,
      'sources.md': sourcesText(entry('plan → Reworded often', ...heldLines)),
    });
    const { stdout } = runOk(dir);
    assertOverlay(dir, 'plan.md', fixture.after);
    assert.deepEqual(sources(dir), [entry('plan → Reworded often', ...heldLines, ...inlineLines)]);
    assertOutput(stdout, { counts: [0, 1, 0, 0] });
  });
}

test('two rules of one title stay inline, with an entry of that title or without, and are named', (t) => {
  const twins = (name, title) => `
 # Overlay: ${name}

 ## ${title}
 **Added**: 2026-03-01 — cpm-next 0.20.0
 **Source**: docs/epics/54-01-epic-a.md → Story 1 → spec-drift

 The first.

 ## Alone in the ${name} overlay
 **Added**: 2026-03-02 — cpm-next 0.20.0
-**Source**: docs/epics/54-02-epic-b.md → Story 2 → spec-drift

 On its own.

 ## ${title}
 **Added**: 2026-03-03 — cpm-next 0.20.0
 **Source**: docs/epics/54-03-epic-c.md → Story 3 → spec-drift
 **Reworded**: 2026-04-04 — docs/epics/54-04-epic-d.md → Story 4 → spec-drift

 The second.
`;
  const plan = overlay(twins('plan', 'Without an entry'));
  const review = overlay(twins('review', 'With an entry'));
  const held = entry('review → With an entry', '**Source**: docs/epics/54-05-epic-e.md → Story 5 → spec-drift');
  const dir = overlaysDir(t, { 'review.md': review.before, 'plan.md': plan.before, 'sources.md': sourcesText(held) });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'plan.md', plan.after);
  assertOverlay(dir, 'review.md', review.after);
  const moved = '**Source**: docs/epics/54-02-epic-b.md → Story 2 → spec-drift';
  const entries = sources(dir);
  assert.deepEqual(entries.map(({ name }) => name).sort(), [
    'plan → Alone in the plan overlay', 'review → Alone in the review overlay', 'review → With an entry',
  ]);
  for (const expected of [
    entry('plan → Alone in the plan overlay', moved), entry('review → Alone in the review overlay', moved), held,
  ]) assert.deepEqual(entries.find(({ name }) => name === expected.name), expected);
  assertOutput(stdout, {
    left: ['plan → Without an entry', 'plan → Without an entry', 'review → With an entry', 'review → With an entry'],
    counts: [2, 0, 0, 4],
  });
});

test('entries with no rule are kept and named in overlay order, one of a missing overlay included', (t) => {
  const fixture = overlay(`
 # Overlay: do

 ## Still here
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/55-01-epic-a.md → Story 1 → spec-drift

 Text.
`);
  // The title is a rule's, but of another overlay; and the entries are not in overlay order.
  const gone = [
    entry('test-writer → Renamed', '**Source**: docs/epics/55-02-epic-b.md → Story 2 → spec-drift'),
    entry('plan → Still here', '**Source**: docs/epics/55-03-epic-c.md → Story 3 → spec-drift'),
  ];
  const dir = overlaysDir(t, { 'do.md': fixture.before, 'plan.md': '# Overlay: plan\n', 'sources.md': sourcesText(...gone) });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'do.md', fixture.after);
  assert.deepEqual(ruledEntries(dir, gone), [
    entry('do → Still here', '**Source**: docs/epics/55-01-epic-a.md → Story 1 → spec-drift'),
  ]);
  assertOutput(stdout, { gone: ['plan → Still here', 'test-writer → Renamed'], counts: [1, 0, 0, 0] });
  assert.ok(!existsSync(join(dir, 'test-writer.md')), 'no overlay is created');
});

test('a title with a backslash is moved and printed as it is written', (t) => {
  const odd = String.raw`Use \t, \n and \\ & not C:\new, 100%s`;
  const twin = String.raw`Twice \t\c`;
  const lost = entry(String.raw`plan → Gone \n\0101`, '**Source**: docs/epics/56-01-epic-a.md → Story 1 → spec-drift');
  const fixture = overlay(`
 # Overlay: plan

 ## ${odd}
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/56-02-epic-b.md → Story 2 → spec-drift

 Text.

 ## ${twin}
 **Source**: docs/epics/56-03-epic-c.md → Story 3 → spec-drift

 ## ${twin}
 **Source**: docs/epics/56-04-epic-d.md → Story 4 → spec-drift
`);
  const dir = overlaysDir(t, { 'plan.md': fixture.before, 'sources.md': sourcesText(lost) });
  const { stdout } = runOk(dir);
  assertOverlay(dir, 'plan.md', fixture.after);
  assert.deepEqual(ruledEntries(dir, [lost]), [
    entry(`plan → ${odd}`, '**Source**: docs/epics/56-02-epic-b.md → Story 2 → spec-drift'),
  ]);
  assertOutput(stdout, {
    left: [`plan → ${twin}`, `plan → ${twin}`], gone: [lost.name], counts: [1, 0, 0, 2],
  });
});
