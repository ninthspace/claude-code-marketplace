# The overlay contract and the signal form

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — `**Step**` and `**Source**` value forms, the plan overlay for criteria `do` writes, the discussion record `do` writes, the amendment form kept for `consolidate`, the start-up line's item list, the neighbour list, and floors that cannot be optional; the single-owner search also re-runs at release (review 19)  
**Status**: Complete  
**Blocked by**: —  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 2)

Every change in this epic is to `cpm-next/shared/artifacts.md`. The other epics refer to what it defines and restate none of it. Epic 62-05 Story 4 runs this epic's single-owner search again, once every reader exists.

## The overlay section
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR1, FR3, FR10  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 0 (0 full, 0 targeted) — none  
**Audit**: pass (2026-12-04)
**Inline change**: the `**Step**` criterion's `{n}` includes a bullet's bold lead-in, and the `**Source**` criterion gives `learn` signal references for signals (2026-12-04) — cited: 62-05 Story 1 learn walk gaps 16 and 5 (.git/cpm-next/checks/62/learn.md), cpm-next/shared/artifacts.md:251, :254  

**Acceptance Criteria**:

- The contract has an **Overlays** section stating, once each:
  - the path `docs/overlays/{name}.md` and the five names (`plan`, `do`, `review`, `auditor`, `test-writer`);
  - the `# Overlay: {name}` header;
  - the `## {rule title}` entry, with its `**Step**`, `**Class**`, `**Added**: {YYYY-MM-DD} — cpm-next {version}` and `**Source**` lines and the rule text;
  - the `**Reworded**: {YYYY-MM-DD} — {signal reference}` line;
  - retirement by deleting the entry.

  `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:233-255 — path and five names :235, header :238, entry with `**Step**`, `**Class**`, `**Added**`, `**Source**` and rule text :240-247, `**Reworded**` line :245 and :254, retirement :255 — red: n/a — static

- The section gives the `**Step**` value form `{file under the plugin root} → {heading}{ {n}}`, where `{n}` is a numbered item or a bullet's bold lead-in under that heading, with two examples: `skills/do/SKILL.md → The loop 4` and `agents/auditor.md → What to check 4`. It defines a build step as `skills/do/SKILL.md → The loop` items 1 to 5, or any heading of `skills/do/worktree.md` `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:242 (form) and :251 (`{n}` a numbered item or a bullet's bold lead-in, both examples and the build-step definition) — red: n/a — static
- The section gives the `**Source**` value form: signal references for a rule `do` wrote, or, for a rule `library learn` converted, a signal's reference for a signal and `{former path} → "{heading or opening words}"` for any other item, kept as provenance after its source is deleted `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:245 (form) and :254 (signal references for `do`; for `learn` a signal's reference and `{former path} → "{heading or opening words}"` for any other item, kept after deletion) — red: n/a — static
- The section states precedence: `CLAUDE.md` over an overlay, an overlay over the plugin's text and `docs/library/`. Between two rules the later `**Added**` or `**Reworded**` date wins, then the later in the file `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:257 — CLAUDE.md over overlay, overlay over plugin text and `docs/library/`, later `**Added**`/`**Reworded**` date, then later in the file — red: n/a — static
- The section has the readers table from FR1:
  - `plan` reads `plan`;
  - `review` reads `plan` and `review`;
  - `do` reads `do`, and `plan` whenever it writes or edits a criterion (a small change's record included);
  - the auditor reads `auditor` and `do`;
  - the test-writer reads `test-writer`;
  - `do`'s recurrence check reads all five.

  `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:261-268 — one row per reader as listed, `do` reading `plan` when it writes or edits a criterion, a small change's record included — red: n/a — static

- The section owns two report lines that the readers refer to:
  - the `Applied: {overlay path} → "{heading}"` line, with ` — overrides {skill} {step}` where a rule departs from the plugin's text;
  - the start-up line: one line giving the count of items `library learn` collects (by reference to `library` **Learn**) and `/cpm-next:library learn`, after which the reader carries on. It is not written when the count is zero.

  `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:270-273 — the `Applied:` form with the ` — overrides {skill} {step}` suffix, and the start-up line with the count by reference to `library` **Learn**, carry-on, and none at zero — red: n/a — static

- **Where things live** has an overlay row naming its writers (`do` on a yes, `library learn`) and its readers (the table), and the section says no mod parses overlays `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:18 (row: writers `do` on a yes and `library learn`, readers by the table) and :235 ("No mod parses an overlay.") — red: n/a — static
- Single owner: a search of `cpm-next/` for `**Reworded**`, `**Added**`, `# Overlay:` and `overrides {skill}` finds the definitions only in the contract. Every other hit is a passage that names the contract and restates none of the section's rules, read hit by hit. Floor: the contract hit for each term `[manual]`
  - Evidence: `grep -rnF` over cpm-next/ for each of the four terms (2026-12-04): every hit is in cpm-next/shared/artifacts.md (`**Reworded**` :245, :254, :257; `**Added**` :243, :252, :257; `# Overlay:` :238; `overrides {skill}` :272); no other file hits; floor met by the contract hit for each term — red: n/a — static

## Signals, lessons and the removed rows
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR4, FR8, FR9, FR10, FR11  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 0 (0 full, 0 targeted) — none; closes epic, and the baseline full run (2026-12-04, 179 passed, 0 failed, tree ef5fa3ba2f65d37a4fd9d9fe1253ad476a51fb98) stands for its deferred run  
**Audit**: pass (2026-12-04)

**Acceptance Criteria**:

- The **Signals** form is `**Signal**: {class-slug} — {what failed, one line} ({file and step, rule or check involved}){ — recurs: …}{ — raised …}{ — promoted …}{ — declined …}`. No form, example line or bullet in the section holds `project`, `process` or ` — cpm-next {version}`. One sentence says that a signal in the old form is read as it stands, with its extra field and version ignored `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:215 (form), :219-222 (examples), :224-227 (bullets) — none holds `project`, `process` or ` — cpm-next {version}` (grep over :211-231 finds none); the old-form reading sentence :229 — red: n/a — static
- The slug rule names overlay `**Class**` lines as the first source to reuse a slug from, then existing signals, then the seeds `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:225 — overlay `**Class**` lines first, then a slug already in a signal, then a seed — red: n/a — static
- `promoted` is defined as written to an overlay, or, in the plugin's own repository, to a discussion record. `raised` and `declined` keep their meanings `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:227 — `promoted` written to an overlay or, in the plugin's own repository, to a discussion record; `raised` and `declined` as before — red: n/a — static
- **Fields on the epic header** gives `{overlay path} → "{heading, verbatim}"` as the `**Lessons**` reference form, says older forms are read as they stand, and says a `**Lessons**` or `recurs:` reference whose target no longer exists is spent, not a finding `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:209 — `{overlay path} → "{heading, verbatim}"`, older forms read as they stand, a missing `**Lessons**` or `recurs:` target spent and not a finding — red: n/a — static
- The Discussion row in **Where things live** names `do` as a writer, in place of `library sweep`. The contract gives the form of the record `do` writes: `**Status**: Concluded`, and for each candidate its signal references, the cpm-next file and step, and the change proposed. The record is created at the run's first yes, and later yeses in the same run are appended to it `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:9 (Discussion row names `do`, not `library sweep`) and :275-289 (record form with `**Status**: Concluded`, per candidate `**Signals**`, the cpm-next file and step as its heading, the change proposed; created at the run's first yes, later yeses appended) — red: n/a — static
- The contract no longer has the fixed-list row, the legacy retro row, the **Retro (legacy)** section, the lesson entry form (moved to `library` **Learn** in Epic 62-04), or `do` as a writer of `lessons-learned.md` entries. The `## Amendment` block form stays, since `consolidate` reads it. The library-document paragraph says `do` writes no lessons and does not name `library learn` as a writer of amendments `[manual]`
  - Evidence: read cpm-next/shared/artifacts.md:5-19 (no fixed-list or retro row), no `## Retro (legacy)` section and no lesson entry form remain (grep for `Retro`, `Promoted Lessons`, `**Promoted**` finds none); :16 names no `do` writer; :351-362 keeps the `## Amendment` form, says `do` writes no lessons, names the user as the amendment's writer and `consolidate` as its folder, and does not name `library learn` — red: n/a — static
- Neighbours agree with the new form:
  - the story-field bullet for `**Signal**`;
  - the `recurs:` reference form;
  - the **Where things live** writer cells for epics, quick records and the library;
  - the library-document paragraph on lessons.

  A search of the contract for `process`, `project |`, `cpm-next {version}`, `fixed`, `sweep`, `lessons-learned` and `retros/` is read hit by hit, and no hit describes a removed mechanism. Floor: `cpm-next {version}` finds the `**Started**` field and the overlay's `**Added**` line `[manual]`
  - Evidence: neighbours read: the story-field bullet for `**Signal**` at :196 has the new form; `recurs:` form :226; writer cells :13, :15, :16; library paragraph :351. `grep -n` of cpm-next/shared/artifacts.md for the seven terms (2026-12-04): `process` → :198 (a watched run's process), `fixed` → :200 (`n findings fixed`), `cpm-next {version}` → :201 (`**Started**`) and :243 (`**Added**`); `project |`, `sweep`, `lessons-learned`, `retros/` → no hit; none describes a removed mechanism; floor met — red: n/a — static

### Overlay section
**Task**: 1.1  
**Description**: write the Overlays section, its value forms, readers table, report lines and Where things live row  
**Status**: Complete

### Signals and removals
**Task**: 2.1  
**Description**: the signal form, slug rule, marks, Lessons form, discussion writer and form, removing the retro, fixed-list and lesson-entry text  
**Status**: Complete

---
