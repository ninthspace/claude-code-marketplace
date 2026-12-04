# The overlay contract and the signal form

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — `**Step**` and `**Source**` value forms, the plan overlay for criteria `do` writes, the discussion record `do` writes, the amendment form kept for `consolidate`, the start-up line's item list, the neighbour list, and floors that cannot be optional; the single-owner search also re-runs at release (review 19)  
**Status**: Pending  
**Blocked by**: —  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 2)

Every change in this epic is to `cpm-next/shared/artifacts.md`. The other epics refer to what it defines and restate none of it. Epic 62-05 Story 4 runs this epic's single-owner search again, once every reader exists.

## The overlay section
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR1, FR3, FR10

**Acceptance Criteria**:

- The contract has an **Overlays** section stating, once each:
  - the path `docs/overlays/{name}.md` and the five names (`plan`, `do`, `review`, `auditor`, `test-writer`);
  - the `# Overlay: {name}` header;
  - the `## {rule title}` entry, with its `**Step**`, `**Class**`, `**Added**: {YYYY-MM-DD} — cpm-next {version}` and `**Source**` lines and the rule text;
  - the `**Reworded**: {YYYY-MM-DD} — {signal reference}` line;
  - retirement by deleting the entry.

  `[manual]`

- The section gives the `**Step**` value form `{file under the plugin root} → {heading}{ {n}}`, where `{n}` is a numbered item under that heading, with two examples: `skills/do/SKILL.md → The loop 4` and `agents/auditor.md → What to check 4`. It defines a build step as `skills/do/SKILL.md → The loop` items 1 to 5, or any heading of `skills/do/worktree.md` `[manual]`
- The section gives the `**Source**` value form: signal references for a rule `do` wrote, or, for a rule `library learn` converted, `{former path} → "{heading or opening words}"`, kept as provenance after its source is deleted `[manual]`
- The section states precedence: `CLAUDE.md` over an overlay, an overlay over the plugin's text and `docs/library/`. Between two rules the later `**Added**` or `**Reworded**` date wins, then the later in the file `[manual]`
- The section has the readers table from FR1:
  - `plan` reads `plan`;
  - `review` reads `plan` and `review`;
  - `do` reads `do`, and `plan` whenever it writes or edits a criterion (a small change's record included);
  - the auditor reads `auditor` and `do`;
  - the test-writer reads `test-writer`;
  - `do`'s recurrence check reads all five.

  `[manual]`

- The section owns two report lines that the readers refer to:
  - the `Applied: {overlay path} → "{heading}"` line, with ` — overrides {skill} {step}` where a rule departs from the plugin's text;
  - the start-up line: one line giving the count of items `library learn` collects (by reference to `library` **Learn**) and `/cpm-next:library learn`, after which the reader carries on. It is not written when the count is zero.

  `[manual]`

- **Where things live** has an overlay row naming its writers (`do` on a yes, `library learn`) and its readers (the table), and the section says no mod parses overlays `[manual]`
- Single owner: a search of `cpm-next/` for `**Reworded**`, `**Added**`, `# Overlay:` and `overrides {skill}` finds the definitions only in the contract. Every other hit is a passage that names the contract and restates none of the section's rules, read hit by hit. Floor: the contract hit for each term `[manual]`

## Signals, lessons and the removed rows
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR4, FR8, FR9, FR10, FR11

**Acceptance Criteria**:

- The **Signals** form is `**Signal**: {class-slug} — {what failed, one line} ({file and step, rule or check involved}){ — recurs: …}{ — raised …}{ — promoted …}{ — declined …}`. No form, example line or bullet in the section holds `project`, `process` or ` — cpm-next {version}`. One sentence says that a signal in the old form is read as it stands, with its extra field and version ignored `[manual]`
- The slug rule names overlay `**Class**` lines as the first source to reuse a slug from, then existing signals, then the seeds `[manual]`
- `promoted` is defined as written to an overlay, or, in the plugin's own repository, to a discussion record. `raised` and `declined` keep their meanings `[manual]`
- **Fields on the epic header** gives `{overlay path} → "{heading, verbatim}"` as the `**Lessons**` reference form, says older forms are read as they stand, and says a `**Lessons**` or `recurs:` reference whose target no longer exists is spent, not a finding `[manual]`
- The Discussion row in **Where things live** names `do` as a writer, in place of `library sweep`. The contract gives the form of the record `do` writes: `**Status**: Concluded`, and for each candidate its signal references, the cpm-next file and step, and the change proposed. The record is created at the run's first yes, and later yeses in the same run are appended to it `[manual]`
- The contract no longer has the fixed-list row, the legacy retro row, the **Retro (legacy)** section, the lesson entry form (moved to `library` **Learn** in Epic 62-04), or `do` as a writer of `lessons-learned.md` entries. The `## Amendment` block form stays, since `consolidate` reads it. The library-document paragraph says `do` writes no lessons and does not name `library learn` as a writer of amendments `[manual]`
- Neighbours agree with the new form:
  - the story-field bullet for `**Signal**`;
  - the `recurs:` reference form;
  - the **Where things live** writer cells for epics, quick records and the library;
  - the library-document paragraph on lessons.

  A search of the contract for `process`, `project |`, `cpm-next {version}`, `fixed`, `sweep`, `lessons-learned` and `retros/` is read hit by hit, and no hit describes a removed mechanism. Floor: `cpm-next {version}` finds the `**Started**` field and the overlay's `**Added**` line `[manual]`

### Overlay section
**Task**: 1.1  
**Description**: write the Overlays section, its value forms, readers table, report lines and Where things live row  
**Status**: Pending

### Signals and removals
**Task**: 2.1  
**Description**: the signal form, slug rule, marks, Lessons form, discussion writer and form, removing the retro, fixed-list and lesson-entry text  
**Status**: Pending

---
