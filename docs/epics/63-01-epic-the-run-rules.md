# The run rules

**Source spec**: docs/specifications/63-spec-full-run-at-spec-end.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — review 20: the walk covers spec 62's closing story; controls that could not fail replaced; criteria added for the uncovered passages (fix reruns, the spec run's reasons, batches, `none`, step 4, the audit prompt, watch.md's second targeted run, the auditor's all-deferred clause); a word budget per story; Story 4 blocked by Story 3  
**Status**: Complete  
**Blocked by**: —

## The walk table, before the rules change
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR2  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Test run**: 0 (0 full, 0 targeted) — none  
**Audit**: pass (2026-12-04), 1 finding fixed  
**Signal**: evidence-overstated — the walk table classed the exempt `cpm-next/shared/fixed.md` as `deleted` by copying 62-04 S2's recorded reason, not deriving its class from 0.25.0's `test-runs.md` (.git/cpm-next/checks/63/walk-table.md row 8; audit 1) — recurs: docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → evidence-overstated (a walk record claiming what its sources do not show) — raised 2026-12-04 — promoted 2026-12-04  
**Amended**: the walk covers every story of spec 62's epics 62-01 to 62-05, so the closing story (62-05 Story 4) is walked; the table sits under the git common directory and records its own starting state; a shared run counts once (2026-12-04) — cited: review 20 (Casey, Jordan, Margot)

**Acceptance Criteria**:

- `{git common dir}/cpm-next/checks/63/walk-table.md` has one row per story of `docs/epics/62-01-*` to `62-05-*` (row count equal to `grep -c '^\*\*Story\*\*'` over those five files), each giving: the story's recorded `**Test run**` line's run count, kind and reasons, copied from the epic doc; each file in its mapping, classed under 0.25.0 (`targeted`, `wide reach`, `untested`, `deleted`, `renamed`, `exempt`) so that the class reproduces the recorded kind; and the kind, reasons and mapping FR1 and FR2 give it. Its last row totals the full runs recorded, counting a run several stories' lines share (the same `tree`) once, and the full runs FR1 gives. `[manual]`
  - Evidence: `.git/cpm-next/checks/63/walk-table.md` rows 1–12, one per story of 62-01 to 62-05 (`grep -c '^\*\*Story\*\*'` over the five files: 2+3+1+2+4 = 12), each copying the recorded `**Test run**` line and classing its files; total row gives 15 story full runs plus the baseline (16, matching the run-length store's spec 62 entries) and FR1's 1 (62-05 S4), 2 with a reference run — red: n/a — manual
- The table's first lines give `git rev-parse HEAD`, the date, and the output of `git status --short -- cpm-next` taken when it was written, which lists no `cpm-next/` path. `[manual]`
  - Evidence: walk-table.md lines 3–5: HEAD c7aa1eb, 2026-12-04, `git status --short -- cpm-next` empty — red: n/a — manual

### Walk the 0.25.0 lines
**Task**: 1.1  
**Description**: Read each spec 62 story's `**Test run**` line, class its files and write the rows under FR1 and FR2  
**Status**: Complete

---

## The rules in `test-runs.md` and the contract
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR1, FR2, FR3, FR4, FR5, FR8  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Effort**: high  
**Test run**: 3 (3 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.15s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.20s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.18s; claude plugin test whats-next: 35 passed, 0 failed in 0.17s — tree 705394fc3971e594f882a8d3fa79f82e6328ac66 — untested: cpm-next/skills/do/SKILL.md — cpm-next/skills/do/SKILL.md → deferred full run  
**Audit**: pass (2026-12-04), 8 findings fixed  
**Signal**: case-unhandled — the new run rules left a deferred run failing only on its pass floor with no route, and let a test named flaky enter the next spec's reference as failing (cpm-next/shared/test-runs.md **The deferred full run**, **Run lengths**; audit 1) — recurs: docs/epics/61-01-epic-the-evidence-first.md → Story 1 → case-unhandled (a rule written for one path that leaves another reachable path with no handling) — raised 2026-12-04 — promoted 2026-12-04  
**Signal**: rule-reads-two-ways — `test-runs.md` gave a story changing only exempt files `none` while **The targeted set** kept its cited tests, and the contract's `none` held both readings (cpm-next/shared/test-runs.md:25 against :16, artifacts.md:197; audit 1) — recurs: docs/epics/62-02-epic-readers-apply-overlays.md → Story 1 → rule-reads-two-ways (two sentences of one rule file giving one input two readings) — raised 2026-12-04 — promoted 2026-12-04  
**Amended**: controls that could not fail replaced; criteria added for fix reruns, the spec run's reasons, the run-too-narrow reason, batches, a story with no non-exempt file, `none`, FR8's entry rule and FR5's floor; the reference limited to full entries; a word budget; the reference pinned at the spec's start (2026-12-04) — cited: review 20 (Casey, Jordan, Margot)

**Acceptance Criteria**:

- `cpm-next/shared/test-runs.md` **When the run is full** gives exactly two triggers, a story that closes its spec (as FR1 defines it) and a small change; its overview paragraph says every other run is targeted and the reference run is the only other full run. Floor: `closes spec` and `small change` are both in **Reasons a full run records**; control: `grep -rn 'closes \(its \)\?epic' cpm-next/skills cpm-next/agents cpm-next/shared` hits only the contract's sentence that reads 0.25.0 lines (FR8). `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:18-24 gives `closes spec` and `small change` only; :5 says every other run is targeted and the reference run is the only other full run; floor: both in **Reasons** (cpm-next/shared/test-runs.md:109); control: `grep -rn 'closes \(its \)\?epic' cpm-next/skills cpm-next/agents cpm-next/shared` hits only cpm-next/shared/artifacts.md:200 (the 0.25.0 sentence) — red: n/a — static
- A story closes its spec when every other story of every epic with the spec's prefix is `Complete`, has only `[user]` criteria left or is in its batch; `Superseded` and `Withdrawn` epics are left out; a `00-` epic and a legacy flat epic count as their own spec. Control: a story whose epic closes while a `Pending` code story remains in another epic of the spec does not close its spec. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:22 — every other story of every epic with the spec's prefix, `Superseded`/`Withdrawn` left out, `00-` and legacy flat epics their own spec; control: a `Pending` story in another epic of the spec is not `Complete`, user-only or in the batch, so the story does not close its spec — red: n/a — static
- A fix rerun is the story's targeted set, the fix's tests, the tests that run a newly changed code file and every test that failed in the previous run; a fix of wide reach maps its file `→ deferred full run` and makes no run full. Control: no sentence of `test-runs.md` makes a fix rerun or a story with no targeted set run full. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:27 gives the rerun set and maps a wide-reach, untested, deleted or renamed fix file `→ deferred full run`, "the rerun stays targeted"; control: no sentence makes a fix rerun or a story with no targeted set full (:16 gives such a story no run before its audit and `none`) — red: n/a — static
- **The targeted set** maps every wide-reach, untested, deleted, renamed and merge-conflict file `→ deferred full run` on every story, keeps the cited tests and the story's added or changed test files in the set, and gives `none` with the mapping only to a story whose set holds none of those; the contract's `**Test run**` definition lets a `none` line carry that mapping. Control: a story whose `Evidence` cites a test, with every changed code file mapped to the deferred run, still has a targeted set; floor: a story that changed only a migration and cites and adds no test records `none`. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:16 maps the five kinds on every story and keeps cited and added tests; `none` with its mapping only when the set holds none; cpm-next/shared/artifacts.md:197 lets `none` carry the mapping; control: a story citing a test keeps it in the set; floor: a migration is wide reach (:33), so a migration-only story citing and adding no test records `none` — red: n/a — static
- **Reasons a full run records** has the spec's run record among its reasons each `→ deferred full run` mapping of every story of the spec (read from their `**Test run**` lines), and gives no run that records `audit: run too narrow` other than a small change's. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:109 records `deferred: {file}` for each file any story of the spec maps `→ deferred full run`, and only a small change's run records `audit: run too narrow` — red: n/a — static
- **Run lengths** and the contract's run-length entry form give each entry's spec (`spec {nn}`, `spec {epic file stem}` for a `00-` or legacy flat epic, `quick {nn}` or `reference`), whether it passed (**A pass**, or a reference run), and per runner its passed count and failing tests in backticks, leaving out tests an open story's independent tests set aside. **Run lengths** pins a spec's reference when a story of the spec is about to be set `In Progress` and none is pinned (a small change's before its build): the latest full entry that passed and whose result stands (**Standing**), else a `reference` run taken then; the chosen entry is written to `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}`) and never chosen again. Controls: a passing entry written after the pin does not replace it; a runner run's entry, a passing full entry whose result does not stand and an entry with no spec or pass field are never pinned; floor: a passing `spec 62` closing run that still stands is pinned for spec 63 with no run taken. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:57 and cpm-next/shared/artifacts.md:198 give spec, pass and per-runner passed count and backticked failing tests, set-aside failures left out; cpm-next/shared/test-runs.md:59 pins at the first story set `In Progress` (a small change's before its build), the latest passing full entry that stands and no reference file names, else a `reference` run, written to `reference/{spec}`; controls: a later entry does not replace the pin; runner-run entries and entries with no spec or pass field never qualify; one that does not stand fails **Standing**; floor: a passing `spec 62` entry that stands qualifies with no run — red: n/a — static
- **A failing targeted run** gives, for a failing test the story did not add or change and that is not on its `**Independent tests**` line: a run alone by path, a pass naming it flaky, a failure the reference lists named `pre-existing: {test}`, any other failure the story's to fix; it names no runner run and no rule that makes a story's runs full. **A flaky test** makes a test known flaky across the spec's epics. Control: a test the story added or changed is fixed in the story with no run alone; floor: a failing untouched test the reference does not list is fixed in the story. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:78-86 — run alone by path; pass → flaky; reference-listed → `pre-existing: {test}`; any other → the story's; no runner run or full-run rule; cpm-next/shared/test-runs.md:76 makes known flaky span the spec's epics; control and floor: :86 (added or changed test fixed with no run alone) and :84 (any other failure the story's) — red: n/a — static
- **The deferred full run** compares the spec's run with the reference: no failing test the reference does not list, and per runner a passed count at least the reference's less the test cases removed between the reference's `tree` and the run's snapshot (`git diff`). Control: a retaken run that still fails a regression the first run showed is not a pass and blocks; floor: a run that removes two test cases and passes the rest passes with a count two below the reference's. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:95 — no failing test the reference does not list, passed count ≥ reference less cases removed between the reference's `tree` and the snapshot; control: a regression still failing is unlisted, so no pass, and :104 blocks it; a count below the floor with no failing test blocks (:96); floor: two removed cases lower the floor by two — red: n/a — static
- The spec's run gives every test that fails there and passes alone one runner run, known flaky or not; fixes every regression in the story that took the run (in a batch, the lowest-numbered open story); writes a `missed-regression` signal on each `Complete` story whose change explains one; starts another fix cycle when a retaken run shows a regression not shown before; and blocks when a fixed regression fails again or a scoped round returns `fix needed`. Floor: two regressions explained by two `Complete` stories give two signals and one fix cycle; a known-flaky test that fails in the spec's run and passes alone takes the runner run. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:96 (runner run known flaky or not), :97 (fixed in the story that took the run, lowest-numbered open story in a batch; a `missed-regression` signal per explaining `Complete` story), :104 (new regression another cycle; one failing again or a `fix needed` scoped round blocks); floor: two regressions → two signals, one cycle; a known-flaky test takes the runner run (:96, "known flaky or not") — red: n/a — static
- No rule in `test-runs.md` sets a `Complete` story's status or edits its criteria or `Evidence`: **Every regression**, **A second failure** and **A batch** are each read. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:97, :104, :105 read: none sets a `Complete` story's status or edits its criteria or `Evidence` (:97 says so) — red: n/a — static
- **A batch** takes a shared deferred run only when a batch story closes its spec, and a story with no non-exempt file takes the deferred run only when it closes its spec and no passing full run stands for it. Control: a batch whose stories close an epic but not its spec takes no full run. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:105 (only when a batch story closes its spec) and :25 (no non-exempt file: deferred run only when closing its spec and no passing full run stands); control: a batch closing only an epic meets no trigger at :18-24 — red: n/a — static
- The full run and the runner run are defined by the runners the project's test command runs; **Split runs** has the first full or runner run of a `do` run decide the split from the store; **An open story's independent tests** sets a failure aside without naming a baseline. `[manual]`
  - Evidence: cpm-next/shared/test-runs.md:5 (the project's test command's runners), :63 (first full or runner run of a `do` run decides the split from the store), :72 (set aside with no baseline) — red: n/a — static
- `grep -n -i 'baseline' cpm-next/shared/test-runs.md cpm-next/shared/artifacts.md` finds nothing. `[manual]`
  - Evidence: the grep prints nothing — red: n/a — static
- The contract's `existing` paragraph requires the test not to be listed failing in the spec's reference, and one sentence of the contract reads a `closes epic` reason, and `full run due` and `fix due` lines, written by 0.25.0 (FR8). `[manual]`
  - Evidence: cpm-next/shared/artifacts.md:186 (not listed failing in the spec's reference) and :200 (0.25.0 `closes epic`, `full run due`, `fix due` read as written) — red: n/a — static
- `wc -w cpm-next/shared/test-runs.md` is at most 3,434. `[manual]`
  - Evidence: `wc -w` gives 3433 — red: n/a — static

### test-runs.md
**Task**: 2.1  
**Description**: Triggers, fix reruns, the targeted set, reasons, run lengths and the reference, failing targeted runs, flaky tests, the deferred run, batches, split runs  
**Status**: Complete

### The contract
**Task**: 2.2  
**Description**: The run-length entry form, `none` with a mapping, the `existing` paragraph, the sentence on 0.25.0 lines  
**Status**: Complete

---

## `do`, its worktree and watch files
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 2  
**Satisfies**: FR1, FR3, FR5, FR6, FR8  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.15s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.19s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.18s; claude plugin test whats-next: 35 passed, 0 failed in 0.17s — tree 370e08894d681fef357072edcff4ac595c14b771 — untested: cpm-next/skills/do/SKILL.md; untested: cpm-next/skills/do/worktree.md; untested: cpm-next/skills/do/watch.md — cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/worktree.md → deferred full run; cpm-next/skills/do/watch.md → deferred full run  
**Audit**: pass (2026-12-04), 1 finding fixed  
**Signal**: case-unhandled — `do` pinned a spec's reference only when a story was set `In Progress`, so a run that only resumes a spec begun under 0.25.0 pinned none (cpm-next/skills/do/SKILL.md **Before the first story**; audit 1) — recurs: docs/epics/63-01-epic-the-run-rules.md → Story 2 → case-unhandled (a run rule written for one path that leaves another reachable path with no handling) — raised 2026-12-04 — promoted 2026-12-04  
**Effort**: high  
**Amended**: criteria added for step 4, the audit prompt's reference result, the worktree's own run, watch.md's second targeted run and a 0.25.0 `fix due` story's failing test; FR6's rules named; a word budget; the reference pinned (2026-12-04) — cited: review 20 (Casey, Jordan, Margot)

**Acceptance Criteria**:

- `cpm-next/skills/do/SKILL.md`'s run paragraph says stories and epics take targeted runs, the spec's closing story its deferred full run and a small change its full run, and its finish line requires a passing full run for every spec the run closed and every failure left in the suite to be listed failing in the reference or named `pre-existing`. Control: the paragraph names no full run for an epic. `[manual]`
  - Evidence: cpm-next/skills/do/SKILL.md:29 — targeted runs for stories and epics, the closing story's deferred full run, a small change's full run; finish line: every spec closed on a passing full run, failures left listed in the reference or `pre-existing`; control: the paragraph names no epic full run — red: n/a — static
- **Before the first story** holds no baseline bullet and no bullet sorting baseline failures, and pins the spec's reference as `test-runs.md` **Run lengths** says before a story of a spec with none pinned is set `In Progress` (a small change's before its build), saying under **Found** when the spec already had a story started. Floor: a `do` run on a spec whose reference is pinned takes no full run before its first story. `[manual]`
  - Evidence: cpm-next/skills/do/SKILL.md:41-57 hold neither (the baseline bullet and the baseline-failure bullet are gone); :51 pins the reference before step 1 sets a spec's first story `In Progress`, or at once when one is started (a small change's before its build), and gives the **Found** line; step 1 (:63) pins it first; floor: with a reference pinned, :51 takes no run, and no other bullet takes a full run — red: n/a — static
- The resume bullets give FR8: a 0.25.0 `full run due` or `fix due` story that does not close its spec has the suffix removed and closes on a passing targeted run, a `fix due` story's run holding every test its `**Audit**` line names as failing; one that closes its spec keeps the suffix. `[manual]`
  - Evidence: cpm-next/skills/do/SKILL.md:56 — no closing → suffix removed, closes on a passing targeted run holding the `**Audit**` line's failing tests; closing → keeps it; :57 limits the `fix due` route to a story that closes its spec — red: n/a — static
- Step 4 decides the story's run by `test-runs.md` with no full run except the spec's closing run and a small change's; step 5 settles a run-too-narrow Warning by running the named tests, targeted, on every story; step 6 and **Finishing** list under **Needs you**, every run, a spec whose every story is `Complete`, blocked or waiting on the user with no passing spec run, with the story that holds it back; **Changed**'s run counts name the reference run. `[manual]`
  - Evidence: cpm-next/skills/do/SKILL.md:71 (full runs only those **When the run is full** gives: the closing story's and a small change's, cpm-next/shared/test-runs.md:18-24), :84 (run-too-narrow settled by running the named tests, targeted, on every story), :88 and :207 (a spec held back listed under **Needs you** every run, with the story holding it back), :208 (**Changed** names the reference run) — red: n/a — static
- **Audit**'s prompt gives the reference's result for each test an `existing` reason cites, and says that the deferred run follows only for the story that closes its spec. `[manual]`
  - Evidence: cpm-next/skills/do/SKILL.md:144 (reference result per `existing` test) and :145 (deferred full run follows for the story that closes its spec, or a small change, and for no other story) — red: n/a — static
- `cpm-next/skills/do/worktree.md` has the worktree story learn from `test-runs.md` whether it closes its spec, and a merge conflict's resolved files mapped `→ deferred full run` with both stories' targeted sets run again and no full run for the conflict. `[manual]`
  - Evidence: cpm-next/skills/do/worktree.md:18 (whether it closes its spec) and :25 (resolved files mapped `→ deferred full run`, both targeted sets rerun, no full run for the conflict) — red: n/a — static
- `cpm-next/skills/do/watch.md`'s list of watched runs names the reference run and the spec's deferred run, and no second targeted run of **A failing targeted run**; its run-record names give `reference-{n}`. `[manual]`
  - Evidence: cpm-next/skills/do/watch.md:7 names the reference run and the spec's deferred full run, no second targeted run; :13 gives `reference-{n}` — red: n/a — static
- Each of these rules is stated in `test-runs.md` and only referred to in `do`'s files, with none of its terms restated: the deferred full run's triggers, the reference, the runner run, known flaky, `pre-existing`. `[manual]`
  - Evidence: `grep -n -i 'runner run\|flaky\|pre-existing\|order-dependent\|reference'` over cpm-next/skills/do/*.md: `runner run`, `flaky` and `order-dependent` absent; `pre-existing` only named at SKILL.md:29; `reference` only pointed to (:29, :51 to **Run lengths**, :63, :144, :208, watch.md:7, :13; :168 is the signal reference, unrelated); the deferred run's triggers only at :29 and :145 (the run paragraph and audit prompt the first and fifth criteria require) and :71 by reference to **When the run is full** — red: n/a — static
- `grep -rn -i 'baseline' cpm-next/skills/do` finds nothing. `[manual]`
  - Evidence: the grep prints nothing — red: n/a — static
- `wc -w` over `do/SKILL.md`, `do/worktree.md` and `do/watch.md` totals at most 9,228. `[manual]`
  - Evidence: `wc -w` gives 7490 + 719 + 1007 = 9216 — red: n/a — static

### do/SKILL.md
**Task**: 3.1  
**Description**: The run paragraph, before the first story, resume, steps 4 to 6, the audit prompt, finishing  
**Status**: Complete

### worktree.md and watch.md
**Task**: 3.2  
**Description**: The worktree's runs and the merge conflict; the watched runs and their names  
**Status**: Complete

---

## The auditor
**Story**: 4  
**Status**: Complete  
**Blocked by**: Story 3  
**Satisfies**: FR4, FR6  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.20s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.20s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.23s; claude plugin test whats-next: 35 passed, 0 failed in 0.17s — tree a984ae0a2538f41af6a56c4a98a8e6bad39ab860 — untested: cpm-next/agents/auditor.md — cpm-next/agents/auditor.md → deferred full run  
**Audit**: pass (2026-12-04), 1 finding fixed  
**Signal**: rule-reads-two-ways — check 5 warned a closing story whose prompt said a passing full run stands for it, though the inputs list at :23 gives that statement as correct, and dropped the small change (cpm-next/agents/auditor.md:51 against :23; audit 1) — recurs: docs/epics/63-01-epic-the-run-rules.md → Story 2 → rule-reads-two-ways (two passages of one rule file giving one input two readings) — raised 2026-12-04 — promoted 2026-12-04  
**Amended**: blocked by Story 3, so the auditor's inputs match `do`'s prompt; the all-deferred clause of check 5 and input 23 named; check 8's criterion made one that can fail; a word budget (2026-12-04) — cited: review 20 (Margot, Jordan, Casey)

**Acceptance Criteria**:

- `cpm-next/agents/auditor.md`'s prompt inputs match `do`'s **Audit** prompt bullets for the run (each input read against the bullet that supplies it): the reference's result for each test an `existing` reason cites, and the deferred run that follows only for a story that closes its spec. `[manual]`
  - Evidence: cpm-next/agents/auditor.md:25 (the spec's reference result per `existing` test, or none) reads against cpm-next/skills/do/SKILL.md:144 word for word; cpm-next/agents/auditor.md:23 (deferred full run follows for the story that closes its spec, or a small change, and no other) against do/SKILL.md:145; cpm-next/agents/auditor.md:27 against :146 — red: n/a — static
- Check 5's `existing` rule reads the cited test against the reference; **The run** reads a mapping with wide-reach, untested, deleted, renamed and merge-conflict files `→ deferred full run` as correct on any story and a `none` line with its mapping as correct for a story with no targeted set, holds no clause that a story should have taken a full run before its audit, and raises a Warning for a story that closes its spec and was not told its deferred run follows. Control: a story that closes an epic but not its spec, with no deferred run, raises no Warning for it. `[manual]`
  - Evidence: cpm-next/agents/auditor.md:48 reads the cited test against the prompt's reference result; :51 (**The run**) takes the five kinds' `→ deferred full run` mapping as correct on any story and `none` with that mapping for a story with no targeted set, has no clause asking for a full run before the audit, and raises a Warning for a story that closes its spec, or a small change, told neither that its deferred run follows nor that a passing full run stands (matching :23); control: :51 says a story that closes an epic but not its spec takes no deferred run, so no Warning — red: n/a — static
- Check 8 names a small change as the only story whose run before the audit is full. `[manual]`
  - Evidence: cpm-next/agents/auditor.md:54 — the full suite is run only for a small change, "the only story whose run before the audit is full" — red: n/a — static
- `grep -n -i 'baseline' cpm-next/agents/auditor.md` finds nothing, and `wc -w cpm-next/agents/auditor.md` is at most 2,240. `[manual]`
  - Evidence: the grep prints nothing; `wc -w` gives 2240 — red: n/a — static

### auditor.md
**Task**: 4.1  
**Description**: Prompt inputs, check 5, check 8  
**Status**: Complete

---

## Grade the walk and the controls
**Story**: 5  
**Status**: Complete  
**Blocked by**: Story 2, Story 3, Story 4  
**Satisfies**: FR1, FR2, FR6, NFR2, NFR3  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Test run**: 0 (0 full, 0 targeted) — none; closes epic: the full run at tree a984ae0a2538f41af6a56c4a98a8e6bad39ab860 (Story 4's last, 179 passed, 0 failed) stands, only the epic doc changed since  
**Audit**: pass (2026-12-04)  
**Amended**: the `closes epic` grep covers every rule directory; the `order-dependent` grep's allowed hits include the independent-tests section; the diff is taken from the walk table's first-line commit (2026-12-04) — cited: review 20 (Casey, Jordan, Margot)

**Acceptance Criteria**:

- Every row of Story 1's walk table is checked against the changed text, each row's new kind, reasons and mapping found where the text gives them (file:line in a new column); 62-05 Story 4 is the only row given a full run (or a passing full run that stands for it), and every other row is targeted or `none`. A row the text gives differently from the table is corrected in the table with the line that decides it. `[manual]`
  - Evidence: .git/cpm-next/checks/63/walk-table.md: new column on all 12 rows and the total, each citing cpm-next/shared/test-runs.md lines (:16, :22, :25, :109); rows 1–11 `none` (with their mappings for 3–11), row 12 (62-05 S4) the only full run; row 12 corrected to record `deferred: {file}` reasons (:109) — red: n/a — static
- `grep -rn 'closes \(its \)\?epic' cpm-next/skills cpm-next/agents cpm-next/shared` hits only the contract's sentence on 0.25.0 lines, and `grep -rn -i 'baseline' cpm-next/skills cpm-next/agents cpm-next/shared` finds nothing. `[manual]`
  - Evidence: the first grep hits only cpm-next/shared/artifacts.md:200 (the 0.25.0 sentence); the `baseline` grep prints nothing — red: n/a — static
- `grep -n 'order-dependent' cpm-next/shared/test-runs.md` hits only **An open story's independent tests**, **Split runs**, **A failure** and **Reasons a full run records**. `[manual]`
  - Evidence: hits :68 (**Split runs**), :72 (**An open story's independent tests**), :96 (**A failure**), :109 (**Reasons a full run records**) — red: n/a — static
- `wc -w` over `cpm-next/skills/do/SKILL.md`, `cpm-next/shared/test-runs.md`, `cpm-next/agents/auditor.md`, `cpm-next/skills/do/worktree.md` and `cpm-next/skills/do/watch.md` totals at most 14,902. `[manual]`
  - Evidence: 7490 + 3433 + 2240 + 719 + 1007 = 14889 — red: n/a — static
- The added lines under `cpm-next/skills`, `cpm-next/agents` and `cpm-next/shared` (`git diff -U0 {the walk table's first-line commit}`) are grepped for `no longer`, `instead`, `rather than`, `used to`, `previously`, `now` (`grep -w`) and `0.25`, and each hit is accounted for, only FR8's version cut-over standing. `[manual]`
  - Evidence: `git diff -U0 c7aa1eb` added lines: one hit, `0.25` in cpm-next/shared/artifacts.md:200 (FR8's version cut-over); no `no longer`, `instead`, `rather than`, `used to`, `previously` or `now` — red: n/a — static

### Grade
**Task**: 5.1  
**Description**: Grade the walk table, run the greps and the word counts  
**Status**: Complete

---
