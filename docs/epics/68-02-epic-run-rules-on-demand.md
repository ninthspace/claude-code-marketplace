# Run rules load when a run needs them

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Pending  
**Blocked by**: Epic 68-01-epic-signals-and-overlay-provenance  
**Lessons**: docs/overlays/plan.md → "The reader must actually load the rule" (Story 1), docs/overlays/plan.md → "The reader must actually load the rule" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 3), docs/overlays/plan.md → "A removal keeps the old code's duties" (Story 2), docs/overlays/plan.md → "Measure before setting a limit" (Story 3), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## Run records live with the run procedure
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR5, FR10, NFR2, NFR3  
**Amended**: the kept sentence named as an exception, the form's mentions resolve, a ceiling for `artifacts.md` (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `watch.md` holds `test-runs.md`'s **Run lengths** and the contract's bullet on `run-lengths`, `reference/` and `runs/`, and neither source file holds them, but for the sentence the next criterion keeps, which `watch.md` names instead of repeating; the unit check lists only recorded units. `watch.md`'s and `test-runs.md`'s mentions of the run record's and the store's form resolve to where it now stands, in `watch.md` `[manual]`
- `test-runs.md` keeps one sentence with the path `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}` for a small change) and that a test the reference lists failing is pre-existing; the contract's `existing` rule and `test-runs.md` **A failing targeted run** resolve to it `[manual]`
- `do`'s pinning step (**Before the first story**) names `watch.md` **Run lengths**, before the first run `[manual]`
- `artifacts.md` is at most 22,700 bytes by `wc -c` `[manual]`
- `watch.md` is at most 8,750 bytes by `wc -c`: 5,713, the 2,734 moved, and 300 `[manual]`
- Walks C1 (whose file for a reference still to take is `test-runs.md` until Story 2) and C2 pass; control: C2 over a copy without the sentence or any other mention of the reference's path treats the pre-existing failure as the story's `[manual]`
- No line the story adds to the plugin records history, read through line by line `[manual]`

### Move and point
**Task**: 1.1  
**Description**: `watch.md`, `test-runs.md`, `artifacts.md`, `do/SKILL.md`, `worktree.md`  
**Status**: Pending  

---

## Full-run rules load once a full run is due
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR4, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: resuming needs the file only for a story closing its spec, step 4 holds the full pointer, B3's control has one outcome, ceilings for each file (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `cpm-next/shared/full-runs.md` holds **Split runs** and **The deferred full run**, and `test-runs.md` holds neither; the unit check lists only recorded units, the two sentences below among them `[manual]`
- "Every story of the batch waits for it, so none closes before it" is in `test-runs.md` **When the run is full**, with a lead-in naming the batch's shared deferred run, and the sentence on a sibling's fix to a shared file is in `worktree.md`, each once in the plugin; `do` **Audit rounds** names `worktree.md` for the second `[manual]`
- `do` reads the file at each of FR4's five points: a story **When the run is full** gives a full run, before its audit; before the fan-out of a batch holding one; at a small change's start; when pinning a reference means taking a run; and on resuming a `full run due` or `fix due` story that closes its spec (one that does not only loses its suffix). Step 4's is the full pointer with the read-again clause, since the small-change and resume text leaves `do/SKILL.md` in Story 3, and the others name the file `[manual]`
- `do` **Audit** gives the auditor the file's path for a small change and says so, and the auditor's **What you are given** names it for a small change only; its **A later audit** describes the scoped round's prompt without naming a file `[manual]`
- By `wc -c`, `test-runs.md` is at most 10,900 bytes, `artifacts.md` 22,800 and `do/SKILL.md` 46,500 `[manual]`
- Walks B1 to B7 and C1 pass; controls: B3 over a copy without the fan-out pointer does not open the file before the fan-out, and the reference check finds a pointer to `full-runs.md` planted in the auditor for an ordinary story `[manual]`
- No line the story adds to the plugin records history, read through line by line `[manual]`

### Move the sections
**Task**: 2.1  
**Description**: `full-runs.md`, `test-runs.md`, `worktree.md`  
**Status**: Pending  

### Point to them
**Task**: 2.2  
**Description**: `do/SKILL.md`, `watch.md`, `agents/auditor.md`, `artifacts.md`  
**Status**: Pending  

---

## Resuming and small changes load on demand
**Story**: 3  
**Status**: Pending  
**Blocked by**: Story 2  
**Satisfies**: FR6, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: overlays found from disk, the controls remove every route, the ceiling raised by the user's decision (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `skills/do/resume.md` holds the **Resume honestly** bullet and its sub-bullets but for the one on a story marked blocked, which stays in **Before the first story**; `skills/do/small-change.md` holds the block of **Scope and finish line** from "For a small change" to the end of its bullets. The unit check lists only recorded units `[manual]`
- The headings **Before the first story**, **Scope and finish line** and **Signals** stay in `do/SKILL.md`, and each `**Step**` in every `docs/overlays/` found under `~/Work/git` and `~/code` (this repository, pro-wave, cross-agent, cpm-pi and hbox at least) still names a heading or item the plugin's file holds; control: one `**Step**` changed in a copy to a heading that does not exist is reported `[manual]`
- `do` points to `resume.md` from each route into it: a story, or a quick record, `In Progress` from an earlier session and neither blocked nor waiting on the user, and **Finishing**'s settled blocker. It points to `small-change.md` from the scope table's description row and from a resumed quick record. Every mention of `do`'s resume bullets elsewhere (`artifacts.md`, `full-runs.md`, **Audit rounds**, which cites **Before the first story** for a resumed `fix due` story) names `resume.md` `[manual]`
- `do/SKILL.md` is at most 43,600 bytes by `wc -c` `[manual]`
- Walks D1 to D5 pass; controls: D1 and D4 over copies without any mention of their files do not open the files `[manual]`
- No line the story adds to the plugin records history, read through line by line `[manual]`

### Move the two routes
**Task**: 3.1  
**Description**: `do/SKILL.md`, `resume.md`, `small-change.md`  
**Status**: Pending  

### Carry the references
**Task**: 3.2  
**Description**: Every place the reference check lists  
**Status**: Pending  
