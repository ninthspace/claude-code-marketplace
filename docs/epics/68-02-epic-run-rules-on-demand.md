# Run rules load when a run needs them

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Complete  
**Blocked by**: Epic 68-01-epic-signals-and-overlay-provenance  
**Lessons**: docs/overlays/plan.md → "The reader must actually load the rule" (Story 1), docs/overlays/plan.md → "The reader must actually load the rule" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 3), docs/overlays/plan.md → "A removal keeps the old code's duties" (Story 2), docs/overlays/plan.md → "Measure before setting a limit" (Story 3), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## Run records live with the run procedure
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR5, FR10, NFR2, NFR3  
**Amended**: the kept sentence named as an exception, the form's mentions resolve, a ceiling for `artifacts.md` (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/test-runs.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/watch.md → deferred full run  
**Amended**: C2's control takes the reference file away, not the text's mentions of it, since a walker finds the file in the project (2026-12-26) — cited: probe: C2 twice over a copy with the sentence and every mention of the path removed → each opened `.git/cpm-next/reference/01` and named the failure pre-existing  
**Audit**: pass (2026-12-26)  
**Signal**: criteria-contradiction — C2's control asked for an outcome the walked project cannot give (docs/epics/68-02-epic-run-rules-on-demand.md, skills/review/SKILL.md 2. Review independently) — recurs: docs/overlays/review.md → "Criteria against each other and the facts" (a criterion the facts contradict, missed by the review) — raised 2026-12-26 — promoted 2026-12-26  

**Acceptance Criteria**:

- `watch.md` holds `test-runs.md`'s **Run lengths** and the contract's bullet on `run-lengths`, `reference/` and `runs/`, and neither source file holds them, but for the sentence the next criterion keeps, which `watch.md` names instead of repeating; the unit check lists only recorded units. `watch.md`'s and `test-runs.md`'s mentions of the run record's and the store's form resolve to where it now stands, in `watch.md` `[manual]`
  - Evidence: `watch.md:49` to `:55` holds both; `test-runs.md:7` is the sentence kept, which `watch.md:53` names; the run record's form is named at `watch.md:3` and `:13` and `test-runs.md:5`, the store's at `watch.md:51` and `test-runs.md:89`; `unit_check.py` lists 0 units after the 89 recorded in `units.md`, 17 of them under this story — red: n/a — manual
- `test-runs.md` keeps one sentence with the path `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}` for a small change) and that a test the reference lists failing is pre-existing; the contract's `existing` rule and `test-runs.md` **A failing targeted run** resolve to it `[manual]`
  - Evidence: `test-runs.md:7`; the contract's `existing` rule names it (`artifacts.md:164`), and **A failing targeted run** reads "the reference lists failing" in the same file; `ref_check.py` gives the base text's 5 failures and no other — red: n/a — manual
- `do`'s pinning step (**Before the first story**) names `watch.md` **Run lengths**, before the first run `[manual]`
  - Evidence: `do/SKILL.md:51`: `watch.md` (**Run lengths**), read before pinning a reference and before the first run — red: n/a — manual
- `artifacts.md` is at most 22,700 bytes by `wc -c` `[manual]`
  - Evidence: `wc -c`: 22,520 — red: n/a — manual
- `watch.md` is at most 8,750 bytes by `wc -c`: 5,713, the 2,734 moved, and 300 `[manual]`
  - Evidence: `wc -c`: 8,243 — red: n/a — manual
- Walks C1 (whose file for a reference still to take is `test-runs.md` until Story 2) and C2 pass; control: C2 over the same text and project with no `{git common dir}/cpm-next/reference/01` treats the failure as the story's `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `r1`: C1-take, C1-reuse and C2 as the base text; control `C2-nofile`: the failure is the story's to fix — red: n/a — manual
- No line the story adds to the plugin records history, read through line by line `[manual]`
  - Evidence: the added lines of the four files, read one by one in the diff between the text before and after the story: each states a rule or where one stands — red: n/a — manual

### Move and point
**Task**: 1.1  
**Description**: `watch.md`, `test-runs.md`, `artifacts.md`, `do/SKILL.md`, `worktree.md`  
**Status**: Complete  

---

## Full-run rules load once a full run is due
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR4, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: resuming needs the file only for a story closing its spec, step 4 holds the full pointer, B3's control has one outcome, ceilings for each file (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/agents/auditor.md → deferred full run; cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/full-runs.md → deferred full run; cpm-next/shared/test-runs.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/watch.md → deferred full run; cpm-next/skills/do/worktree.md → deferred full run  
**Amended**: B3's control stops once the batch's subagents are started, since a walk of the whole batch reads ahead to the shared run (2026-12-26) — cited: probe: B3 over a copy without the fan-out pointer → `full-runs.md` opened before the fan-out was told, as over the text with it  
**Audit**: pass (2026-12-26), 2 findings fixed  
**Signal**: criteria-contradiction — B3's control asked a whole-batch walk to show what only its start shows (docs/epics/68-02-epic-run-rules-on-demand.md, skills/review/SKILL.md 2. Review independently) — recurs: docs/overlays/review.md → "Criteria against each other and the facts" (a criterion the facts contradict, missed by the review) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: evidence-overstated — the walks' evidence left out runs with no kept record and runs over an earlier wording (docs/epics/68-02-epic-run-rules-on-demand.md, .git/cpm-next/checks/68/walks/collect.py) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (a record that claims more than the kept output shows) — raised 2026-12-26 — promoted 2026-12-26  

**Acceptance Criteria**:

- `cpm-next/shared/full-runs.md` holds **Split runs** and **The deferred full run**, and `test-runs.md` holds neither; the unit check lists only recorded units, the two sentences below among them `[manual]`
  - Evidence: `full-runs.md:5` and `:14`; `test-runs.md` has neither heading; `unit_check.py` lists 0 units after the 133 recorded in `units.md`, 47 of them under this story, both sentences among them — red: n/a — manual
- "Every story of the batch waits for it, so none closes before it" is in `test-runs.md` **When the run is full**, with a lead-in naming the batch's shared deferred run, and the sentence on a sibling's fix to a shared file is in `worktree.md`, each once in the plugin; `do` **Audit rounds** names `worktree.md` for the second `[manual]`
  - Evidence: `test-runs.md:29`; `worktree.md:28`; a search of the plugin finds each once; `do/SKILL.md:118` names `worktree.md` — red: n/a — manual
- `do` reads the file at each of FR4's five points: a story **When the run is full** gives a full run, before its audit; before the fan-out of a batch holding one; at a small change's start; when pinning a reference means taking a run; and on resuming a `full run due` or `fix due` story that closes its spec (one that does not only loses its suffix). Step 4's is the full pointer with the read-again clause, since the small-change and resume text leaves `do/SKILL.md` in Story 3, and the others name the file `[manual]`
  - Evidence: in `do/SKILL.md`: `:71` (step 4, with the read-again clause), `:95` (fan-out), `:31` (a small change), `:51` (pinning), `:56` (resuming a story that closes its spec, and only then) — red: n/a — manual
- `do` **Audit** gives the auditor the file's path for a small change and says so, and the auditor's **What you are given** names it for a small change only; its **A later audit** describes the scoped round's prompt without naming a file `[manual]`
  - Evidence: `do/SKILL.md:147`, `agents/auditor.md:26` and `:90`; `test-runs.md:3` tells the auditor the same — red: n/a — manual
- By `wc -c`, `test-runs.md` is at most 10,900 bytes, `artifacts.md` 22,800 and `do/SKILL.md` 46,500 `[manual]`
  - Evidence: `wc -c`: 10,900; 22,645; 46,382 — red: n/a — manual
- Walks B1 to B7 and C1 pass; controls: B3's start, walked until its subagents are started, opens the file, and over a copy without the fan-out pointer does not, and the reference check finds a pointer to `full-runs.md` planted in the auditor for an ordinary story `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `r2`, each run's record in `walks/out/`: every run as the base text, which runs came before a rewording, and why they stand, being said there. Files a row excludes were seen in 4 of the runs: `full-runs.md` by B5-audit in run 1 of 8, over a `test-runs.md:3` that said nothing of an auditor, and in run 3, over its first wording that did, but in none of runs 4 to 8, over the two that name the scoped round; part of `watch.md` by B7 in run 2 of 5 and part of `signals.md` in run 3, each through a search over several files. Controls: `B3-start` opened the file over `r2` (1 run) and in neither of 2 over `r2-nofanout`; `ref_check.py` over a copy with the planted pointer fails on `agents/auditor.md:28` — red: n/a — manual
- No line the story adds to the plugin records history, read through line by line `[manual]`
  - Evidence: the added lines of the seven files, read one by one in the diff between the text before and after the story: each states a rule or where one stands — red: n/a — manual

### Move the sections
**Task**: 2.1  
**Description**: `full-runs.md`, `test-runs.md`, `worktree.md`  
**Status**: Complete  

### Point to them
**Task**: 2.2  
**Description**: `do/SKILL.md`, `watch.md`, `agents/auditor.md`, `artifacts.md`  
**Status**: Complete  

---

## Resuming and small changes load on demand
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 2  
**Satisfies**: FR6, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: overlays found from disk, the controls remove every route, the ceiling raised by the user's decision (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/full-runs.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/resume.md → deferred full run; cpm-next/skills/do/small-change.md → deferred full run  
**Audit**: pass (2026-12-26)  

**Acceptance Criteria**:

- `skills/do/resume.md` holds the **Resume honestly** bullet and its sub-bullets but for the one on a story marked blocked, which stays in **Before the first story**; `skills/do/small-change.md` holds the block of **Scope and finish line** from "For a small change" to the end of its bullets. The unit check lists only recorded units `[manual]`
  - Evidence: `resume.md:5` to `:8`; `small-change.md:5` to `:11`; the bullet on a story marked blocked is `do/SKILL.md:48`; `unit_check.py` lists 0 units after the 153 recorded in `units.md`, 22 of them under this story — red: n/a — manual
- The headings **Before the first story**, **Scope and finish line** and **Signals** stay in `do/SKILL.md`, and each `**Step**` in every `docs/overlays/` found under `~/Work/git` and `~/code` (this repository, pro-wave, cross-agent, cpm-pi and hbox at least) still names a heading or item the plugin's file holds; control: one `**Step**` changed in a copy to a heading that does not exist is reported `[manual]`
  - Evidence: `do/SKILL.md:12`, `:33`, `:152`; `step_check.py` finds the five repositories' overlays from disk and resolves their 95 steps (38, 35, 14, 5 and 3); controls: a heading that does not exist, and an item that does not, each written into one step of a copy, are reported (`{git common dir}/cpm-next/checks/68/step_check.out`) — red: n/a — manual
- `do` points to `resume.md` from each route into it: a story, or a quick record, `In Progress` from an earlier session and neither blocked nor waiting on the user, and **Finishing**'s settled blocker. It points to `small-change.md` from the scope table's description row and from a resumed quick record. Every mention of `do`'s resume bullets elsewhere (`artifacts.md`, `full-runs.md`, **Audit rounds**, which cites **Before the first story** for a resumed `fix due` story) names `resume.md` `[manual]`
  - Evidence: `do/SKILL.md:47` and `:213` for `resume.md`, `:22`, `:31` and `:47` for `small-change.md`; `artifacts.md:178`, `full-runs.md:28` and `do/SKILL.md:109` name `resume.md`; a search of the plugin for "resume bullet" finds nothing — red: n/a — manual
- `do/SKILL.md` is at most 43,600 bytes by `wc -c` `[manual]`
  - Evidence: `wc -c`: 43,567 — red: n/a — manual
- Walks D1 to D5 pass; controls: D1 and D4 over copies without any mention of their files do not open the files `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `r3`, each run's record in `walks/out/`: every run as the base text, which runs came before a rewording being said there. D2-open opened `full-runs.md`, which its row excludes, in 2 of 3 runs: run 1 over an ambiguous clause since reworded, run 2 in a batch read before `resume.md`. Controls, text `r3-unnamed`: D1 did not open `resume.md`, D4 did not open `small-change.md` — red: n/a — manual
- No line the story adds to the plugin records history, read through line by line `[manual]`
  - Evidence: the added lines of the five files, read one by one in the diff between the text before and after the story: each states a rule or where one stands — red: n/a — manual

### Move the two routes
**Task**: 3.1  
**Description**: `do/SKILL.md`, `resume.md`, `small-change.md`  
**Status**: Complete  

### Carry the references
**Task**: 3.2  
**Description**: Every place the reference check lists  
**Status**: Complete  
