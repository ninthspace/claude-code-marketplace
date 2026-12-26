// Five overlays and a sources.md holding every state at once, modelled on the forms this repository's
// overlays use, with invented titles and references. Each of the five has something to move.
import { entry, overlay, sourcesText } from './harness.mjs';

const FENCE = '```';

const plan = overlay(String.raw`
 # Overlay: plan

 ## Zebra comes before apple
 **Step**: skills/plan/SKILL.md → Epics
 **Class**: check-cannot-fail
 **Added**: 2026-03-01 — cpm-next 0.20.0
-**Source**: docs/epics/11-01-epic-alpha.md → Story 3 → check-cannot-fail, docs/library/01-notes.md → "A "quoted" heading — with a dash"
-**Reworded**: 2026-04-02 — docs/epics/12-01-epic-beta.md → Story 1 → check-cannot-fail
+**Reworded**: 2026-04-02

 The first paragraph of the zebra rule.


 The second, after two blank lines.

 ## Shared title
 **Step**: skills/plan/SKILL.md → Epics
 **Class**: spec-drift
 **Added**: 2026-03-02 — cpm-next 0.20.0

 The same words in three overlays.

-**Source**: docs/quick/19-quick-cards.md → spec-drift

 ## Apple already has an entry
 **Step**: skills/plan/SKILL.md → Spec
 **Class**: identity-key
 **Added**: 2026-03-03 — cpm-next 0.20.0
-**Reworded**: 2026-04-10
-**Source**: docs/epics/20-01-epic-held.md → Story 2 → identity-key
-**Reworded**: 2026-07-20 — docs/epics/21-01-epic-late.md → Story 4 → identity-key
-**Reworded**: 2026-05-05 — docs/epics/22-01-epic-early.md → Story 5 → identity-key
+**Reworded**: 2026-07-20

 Apple's text.
`);

const doing = overlay(String.raw`
 # Overlay: do

 ## Reworded and never sourced
 **Step**: skills/do/SKILL.md → The loop 3
 **Class**: thin-fixture
 **Added**: 2026-03-04 — cpm-next 0.20.0
-**Reworded**: 2026-06-09 — docs/epics/13-01-epic-gamma.md (Story 7) → thin-fixture
-**Reworded**: 2026-05-01 — docs/epics/14-01-epic-delta.md (Stories 9, 12, 13) → thin-fixture
+**Reworded**: 2026-06-09

 Text of the rule with no source.

 ## Two of a kind
 **Step**: skills/do/SKILL.md → The loop 4
 **Class**: spec-drift
 **Added**: 2026-03-05 — cpm-next 0.20.0
 **Source**: docs/epics/15-01-epic-twin.md → Story 1 → spec-drift

 The first twin.

 ## Shared title
 **Step**: skills/plan/SKILL.md → Epics
 **Class**: spec-drift
 **Added**: 2026-03-02 — cpm-next 0.20.0

 The same words in three overlays.

-**Source**: docs/quick/20-quick-other-cards.md → spec-drift

 ## Two of a kind
 **Step**: skills/do/SKILL.md → The loop 5
 **Class**: spec-drift
 **Added**: 2026-03-06 — cpm-next 0.20.0
 **Source**: docs/epics/15-01-epic-twin.md → Story 2 → spec-drift
 **Reworded**: 2026-04-06 — docs/epics/15-02-epic-twin.md → Story 3 → spec-drift

 The second twin.

 ## Nothing to move
 **Step**: skills/do/SKILL.md → Audit
 **Class**: spec-drift
 **Added**: 2026-03-07 — cpm-next 0.20.0
 **Reworded**: 2026-04-07

 A rule in the new form.
`);

const review = overlay(String.raw`
 # Overlay: review

 ## Shared title
 **Step**: skills/plan/SKILL.md → Epics
 **Class**: spec-drift
 **Added**: 2026-03-02 — cpm-next 0.20.0

 The same words in three overlays.

-**Source**: docs/quick/21-quick-more-cards.md → spec-drift
`);

const auditor = overlay(String.raw`
 # Overlay: auditor

 ## Show the form
 **Step**: agents/auditor.md → What to check 4
 **Class**: instance-not-rule
 **Added**: 2026-03-08 — cpm-next 0.20.0
-**Source**: docs/epics/16-01-epic-fence.md → Story 1 → instance-not-rule

 An entry looks like this:

 ${FENCE}markdown
 ## A title in a fence
 **Source**: docs/epics/99-01-epic-example.md → Story 9 → example
 **Reworded**: 2099-01-01 — docs/epics/99-02-epic-example.md → Story 9 → example
 ${FENCE}

 and that is all.
`);

const testWriter = overlay(String.raw`
 # Overlay: test-writer

 ## The last rule
 **Step**: agents/test-writer.md → What you write
 **Class**: thin-fixture
 **Added**: 2026-03-09 — cpm-next 0.20.0
+**Reworded**: 2026-08-08

 Two of whatever is selected.

-**Source**: docs/epics/17-01-epic-last.md → Story 1 → thin-fixture
-**Reworded**: 2026-08-08 — docs/epics/17-02-epic-last.md → Story 2 → thin-fixture
`);

const apple = [
  '**Source**: docs/epics/20-01-epic-held.md → Story 2 → identity-key',
  '**Reworded**: 2026-04-10 — docs/epics/23-01-epic-first.md → Story 6 → identity-key',
];
const planGone = entry('plan → Left the plan long ago', '**Source**: docs/epics/30-01-epic-gone.md → Story 1 → spec-drift');
const reviewGone = entry('review → Left the review', '**Source**: docs/epics/31-01-epic-gone.md → Story 2 → spec-drift');

export const FULL = {
  before: {
    'plan.md': plan.before,
    'do.md': doing.before,
    'review.md': review.before,
    'auditor.md': auditor.before,
    'test-writer.md': testWriter.before,
    'sources.md': sourcesText(entry('plan → Apple already has an entry', ...apple), planGone, reviewGone),
  },
  after: {
    'plan.md': plan.after,
    'do.md': doing.after,
    'review.md': review.after,
    'auditor.md': auditor.after,
    'test-writer.md': testWriter.after,
  },
  // Entries whose rule exists, in the order the criterion gives.
  entries: [
    entry(
      'plan → Zebra comes before apple',
      '**Source**: docs/epics/11-01-epic-alpha.md → Story 3 → check-cannot-fail, docs/library/01-notes.md → "A "quoted" heading — with a dash"',
      '**Reworded**: 2026-04-02 — docs/epics/12-01-epic-beta.md → Story 1 → check-cannot-fail',
    ),
    entry('plan → Shared title', '**Source**: docs/quick/19-quick-cards.md → spec-drift'),
    entry(
      'plan → Apple already has an entry',
      ...apple,
      '**Reworded**: 2026-07-20 — docs/epics/21-01-epic-late.md → Story 4 → identity-key',
      '**Reworded**: 2026-05-05 — docs/epics/22-01-epic-early.md → Story 5 → identity-key',
    ),
    entry(
      'do → Reworded and never sourced',
      '**Reworded**: 2026-06-09 — docs/epics/13-01-epic-gamma.md (Story 7) → thin-fixture',
      '**Reworded**: 2026-05-01 — docs/epics/14-01-epic-delta.md (Stories 9, 12, 13) → thin-fixture',
    ),
    entry('do → Shared title', '**Source**: docs/quick/20-quick-other-cards.md → spec-drift'),
    entry('review → Shared title', '**Source**: docs/quick/21-quick-more-cards.md → spec-drift'),
    entry('auditor → Show the form', '**Source**: docs/epics/16-01-epic-fence.md → Story 1 → instance-not-rule'),
    entry(
      'test-writer → The last rule',
      '**Source**: docs/epics/17-01-epic-last.md → Story 1 → thin-fixture',
      '**Reworded**: 2026-08-08 — docs/epics/17-02-epic-last.md → Story 2 → thin-fixture',
    ),
  ],
  gone: [planGone, reviewGone],
  left: ['do → Two of a kind', 'do → Two of a kind'],
  counts: [7, 1, 1, 2],
  secondCounts: [0, 0, 9, 2],
};

// Every provenance line there is to lose, the example in the fence left out.
export const PROVENANCE = [...new Set([
  ...FULL.entries.flatMap(({ lines }) => lines),
  ...FULL.gone.flatMap(({ lines }) => lines),
  ...FULL.before['do.md'].split('\n').filter((line) => line.includes('epic-twin')),
])];
