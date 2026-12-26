# Split runs

**Source spec**: docs/specifications/60-spec-watched-and-split-test-runs.md  
**Date**: 2026-11-26  
**Status**: Complete  
**Blocked by**: Epic 60-01-epic-the-watch  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A control is only a control once you have watched it fail, and read why" (Story 2), docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (Story 2)

## The split rule
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR9, FR10, FR11, FR12, FR13, FR15, NFR1  
**Effort**: high  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Probed**: `pest --list-tests --testsuite {name}` lists one suite's tests as `Class::test` IDs → it did: hlh-splash (read only, `--do-not-cache-result`) gave Unit 15 and Feature 1,606, together the 1,621 of the unsplit list; `vitest list --project {name}` lists one project's tests as `[project] file > test` → it did (Vitest 3.2.4, installed through safe-chain in a scratch directory); `jest --listTests --selectProjects {name}` lists one project's test files → it did, files only, one path a line (Jest 29.7.0); `pytest --collect-only -q {dir}` lists node IDs → it did (`a/test_a.py::test_one`, pytest 8.3.3 through `uvx`) ; `phpunit --list-tests --testsuite {name}` lists one suite's tests as `Class::test` IDs → it did in hlh-cgo (read only): Unit 6, Feature 303, unsplit 309; in a Pest project (hlh-splash) PHPUnit's own command errors, so a Pest suite lists with `pest` (2026-11-26)  
**Inline change**: criterion 2's unit for Jest is the file, the parts' files together equal to the unsplit list's as a set, in place of "file and project" (2026-11-26) — cited: probe: `jest --listTests --selectProjects beta` → one file path a line, no project  
**Amended**: criterion 6: a worktree subagent runs its own runs in the foreground, a run that reaches the foreground limit left to the lead's run after merging, in place of runs "whose expected length is under 5 minutes", which no targeted run has (2026-11-26) — cited: cpm-next/shared/test-runs.md:59; the user's decision  
**Amended**: criterion 7: `test-runs.md`'s ceiling 3,250 → 3,450 and `watch.md`'s 1,000 → 1,100, the split section, its references and audit round 1's fixes drafted at 3,385 and 1,006 (2026-11-26) — cited: NFR1 ("Re-budgeted, by amendment, once the epics are drafted, never by terser rules")  
**Audit**: pass (2026-11-26), 8 findings fixed  
**Test run**: 4 (4 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 2s; claude plugin test whats-next: 35 passed, 0 failed in 0s — tree 08413e11ed7bde042631e4d70b013d5adbbe622b — untested: cpm-next/skills/do/SKILL.md; untested: cpm-next/skills/do/watch.md; untested: cpm-next/skills/do/worktree.md — cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/watch.md → deferred full run; cpm-next/skills/do/worktree.md → deferred full run; cpm-next/shared/test-runs.md → exempt  
**Signal**: procedure-gap — project — the split's watch, part list and order rules left routes without inputs or outcomes: in-turn parts and per-part ends, a `do` run with no fresh baseline, a test passing in its part, and what follows a split artefact (cpm-next/skills/do/watch.md:16, cpm-next/shared/test-runs.md:63, :68; audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (each caller of the split lacked an input or an outcome) — promoted 2026-12-26  
**Signal**: spec-drift — project — criterion 6 limited a worktree subagent to runs under 5 minutes' expected length, which no targeted run has (docs/epics/60-02-epic-split-runs.md Story 1; FR13) — recurs: docs/library/01-library-lessons-learned.md → "A criterion's factual claim is checked against the code and its sibling criteria before the epic runs" (FR13 was not checked against test-runs.md's expected-length rule) — promoted 2026-12-26

**Acceptance Criteria**:

- `cpm-next/shared/test-runs.md` gains one section for split runs (FR9): a runner whose latest full-run serial length in the store is over 10 minutes is split, by the runner's declared groups (PHPUnit or Pest `<testsuite>` entries, Vitest or Jest projects, workspace packages), else its top-level test directories, never splitting a test file; decided once at the baseline, the part list written in the run record, used by every full and runner run of that `do` run or by none; targeted runs never split. Control: a runner under 10 minutes in a project whose total is over 10 is not split. Floor: the first-baseline case (no entry: not split, its length written) is stated. `[manual]`
  - Evidence: `cpm-next/shared/test-runs.md:61`-`:63` **Split runs**: a full or runner run split when its runner's serial length in the latest full store entry is over 10 minutes, by the runner's declared groups (`<testsuite>`, Vitest or Jest projects, workspace packages), else top-level test directories, never splitting a test file; the first full or runner run of a `do` run (the baseline when one is taken) decides from the store as it stood before it and writes the part list, or `none`, to a `split` file in the run directory, which every later full and runner run reads; any other run, targeted ones among them, never split; control: the threshold is per runner ("its runner's serial length"), so a runner under 10 minutes is not split whatever the project's total; floor: "A baseline with no store entry is not split; its length decides the next `do` run's" — red: n/a — static
- The section gives the list check (FR10): each part's tests by the runner's list command restricted to that part, against the unsplit command's, equal as a multiset of test IDs, the unit named per runner (test ID for Pest and PHPUnit, project and test line for Vitest, node ID for pytest; for Jest, which lists files only, the parts' files equal the unsplit list's as a set); a runner with no list command, or a mismatch, is not split. `[manual]`
  - Evidence: `test-runs.md:65` **The list check**: each part listed by the runner's list command restricted to it (`pest` or `phpunit --list-tests --testsuite`, `vitest list --project`, `jest --listTests --selectProjects`, `pytest --collect-only -q`, each probed: see **Probed**), and the unsplit command's list; equal as a multiset of test IDs, the unit named per runner, Jest's files as a set (**Inline change**); no list command or a mismatch, no split — red: n/a — static
- The section says when parts run at the same time (FR11): the suite isolated as `do` **Scratch directories and isolation** defines it, and the project's test command not already using the runner's parallel mode; otherwise one after another. The lead starts each part as its own background command (the watch file's watched run) and watches them all; a failing part's output is read by a `scout` subagent, which reports its failing tests and failure text. `do/SKILL.md`'s rule that two test runs never overlap gains one clause, that a split run's parts are one run. Control: no isolation, port or code-change term is added outside the existing definition and rule. `[manual]`
  - Evidence: `test-runs.md:66` **Together or in turn**: at the same time only when the suite is isolated (`do` **Scratch directories and isolation**) and the test command does not already use the runner's parallel mode, else in turn; the lead starts the parts as one watched run (`watch.md:16`: one record listing each part; parts together each with their own PID and start time, parts in turn as one detached command; each part's length; **The end** and the resume rules read each part); a `scout` subagent reads a failing part; `do/SKILL.md:144`: "two test runs … never overlap in one checkout, a split run's parts (`test-runs.md`) being one run"; control: neither adds an isolation, port or code-change term — red: n/a — static
- The section gives the result and the order (FR12): a split run's result is its parts' summed per runner; a part is the unit of order; a test that fails in a split run and passes alone is rerun in its part, then, failing there, in the unsplit runner, whose pass is a split artefact (not flaky, not order-dependent on that evidence; that runner unsplit for the rest of the `do` run; named under **Found**). **A failing targeted run**, **A flaky test** and **The deferred full run** refer to the section and hold none of its terms. Control: `grep -n split` finds the word in those three sections only as a reference to the new section. `[manual]`
  - Evidence: `test-runs.md:67` **The result** (parts' counts and failures summed per runner, read by every rule that reads a result) and `:68` **The order** (a part the unit of order; a test failing in a split run and passing alone → its part, once for all such tests of one part, standing for the referring rule's runner run: a pass names no test itself, the rule going on as after a passing runner run, naming what it names, with that part's counts in place; a failure → its runner unsplit, once per runner: a pass a split artefact, neither flaky nor order-dependent on that evidence, the runner unsplit for the rest of the `do` run, under **Found**, the rule going on as after a passing runner run naming no test flaky, with the unsplit counts; a failure as after a failing runner run); the part rerun is a watched run (`watch.md:7`); **A flaky test** `:76`, **A failing targeted run** `:80` and **The deferred full run** `:97` each refer to **Split runs**; control: `grep -n -i split cpm-next/shared/test-runs.md` outside `:61`-`:68` gives only `:76`, `:80` and `:97`, each a reference to **Split runs** — red: n/a — static
- `watch.md`'s report gives each part's state, and a part that fails is reported when it ends, with its failing tests, while the others run (FR15). `[manual]`
  - Evidence: `cpm-next/skills/do/watch.md:24`: "A split run gives each part's state, and a part's end also ends the report's Monitor, so a part that fails is reported when it ends, with its failing tests, while the others run"; `:16` starts each part with its own output and exit-code files under one record — red: n/a — static
- `cpm-next/skills/do/worktree.md` says a worktree subagent runs its own runs in the foreground, and leaves a run that reaches the foreground limit to the lead's run after merging (FR13), by the watch file's term. `[manual]`
  - Evidence: `cpm-next/skills/do/worktree.md:18`: the subagent takes its targeted run "in the foreground; a run that reaches the foreground limit is left to the lead's run after merging (`watch.md`)" — red: n/a — static
- `wc -w`: `test-runs.md` at most 3,450, `do/SKILL.md` at most 7,650, `watch.md` at most 1,100, `worktree.md` at most 700. `[manual]`
  - Evidence: `wc -w`: `test-runs.md` 3,436, `do/SKILL.md` 7,628, `watch.md` 1,015, `worktree.md` 678, within the amended ceilings — red: n/a — static
- `claude plugin test` passes for the four plugins, and both `claude plugin validate` runs pass. `[manual]`
  - Evidence: `claude plugin test`: cpm-next 15, cpm-next-models 20, cpm-next-progress 109, whats-next 35 passed, 0 failed (the step-4 full run); `claude plugin validate cpm-next` and `claude plugin validate .` passed — red: n/a — manual

### test-runs.md's split section
**Task**: 1.1  
**Description**: The threshold, the sources, the list check, parallel or sequential, the summed result, the split artefact  
**Status**: Complete

### The references
**Task**: 1.2  
**Description**: The overlap clause in `do/SKILL.md`, the three sections of `test-runs.md`, `watch.md`'s part state, `worktree.md`  
**Status**: Complete

---

## Walk B: a split on a real runner
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR9, FR10, FR11, FR12, FR15  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Probed**: Vitest runs a project's files in the order a custom `sequence.sequencer` gives, one at a time with `fileParallelism: false`, across projects in one unsplit run → it did (`b/1-dirty`, `a/2-clean`, `b/3-check`, 3 passed), and `--project beta` alone failed `b/3-check` (2026-11-26)  
**Test run**: 0 (0 full, 0 targeted) — none  
**Audit**: pass (2026-11-26), 2 findings fixed  
**Signal**: evidence-overstated — project — the walk B record swapped the two rules' outcomes for a failing unsplit run, and its Evidence claimed a decision no later run had read (.git/cpm-next/checks/60/walk-b.md, audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (claims went past what the runs showed) — promoted 2026-12-26

**Acceptance Criteria**:

- In a scratch repository with Vitest installed and two declared projects, the store seeded with an 11-minute full run, a baseline followed by hand from the source `test-runs.md` splits the runner into the two projects, and the list check passes. Controls: a part list missing a file fails the check; a part list that selects a file twice outside a declared second project fails it. Floor: the unsplit list is non-empty and each part holds a named test. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **Case 2**: `art` (Vitest 3.2.4, projects alpha and beta) with the store seeded `vitest: 660s` → split into alpha and beta, written to the run directory's `split` file; `vitest list --project alpha` and `--project beta` together equal `vitest list` (3 lines, sorted, duplicates kept); control 1: alpha's list alone differs → not split; control 2: beta's list plus `--project beta b/3-check` (the file twice) differs → not split; floor: 3 lines, alpha holds `[alpha] a/2-clean.test.js > alpha cleans the marker`, beta `[beta] b/1-dirty.test.js > beta leaves a marker` — red: n/a — manual
- In walk B, with no store entry, the baseline is not split and writes its length; seeded, the next baseline splits. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **Case 1**–**Case 2**: with the store absent the baseline was not split (`split` none), ran unsplit (exit 0) and wrote `vitest: 2s`; with the store seeded at 660 s the next decision split into alpha and beta. The baseline ran in the foreground, not watched (record, **What this walk does not show**) — red: n/a — manual
- In walk B, an isolated suite's parts run at the same time, and the same suite with a shared file both parts write runs them one after another. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **Case 4**: `early` (no test writes a file; the command has no parallel flag) → parts together, alpha and beta both started 11:58:22; control: `shared` (both projects append to `./shared.txt`) → in turn, alpha 11:58:41–11:58:43, beta 11:58:43–12:01:14, one detached command — red: n/a — manual
- In walk B, a test that passes only after a test in the other project has run fails in the split run, passes alone, fails in its part, passes in the unsplit runner, and ends as a split artefact: not named flaky or order-dependent, the runner unsplit for the rest of the walk, named under **Found**. Control: a test that fails in the unsplit runner too is handled as a regression. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **Case 3**: `art` split in turn (alpha and beta share `./marker`): beta's `b/3-check` failed (`Tests 1 failed | 1 passed (2)`), passed alone (`1 passed (1)`), failed in its part again, passed with the runner unsplit (`3 passed (3)`) → split artefact: named neither flaky nor order-dependent, `split` set to none, and the next full run of `art` (12:05:28) read it and ran unsplit, 3 passed; the **Found** line written, counts the unsplit run's; control: `reg` (`2-clean` emptied) failed the same way but also unsplit (`1 failed | 2 passed (3)`) → goes on as after a failing runner run, a regression. The reruns ran in the foreground (record, **What this walk does not show**) — red: n/a — manual
- In walk B, the run's result is the parts' counts summed per runner, and a part that fails early has its failing tests in the next report while the other part runs. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **Case 4**: `early`'s report Monitor ended at 11:58:27 on alpha's end with `alpha: exit=1 … failing: × alpha fails at once | beta: running`; the run ended at 12:00:57 with alpha 1 passed 1 failed and beta 3 passed, summed per runner to 4 passed 1 failed, the store entry it would write `vitest: 152s (alpha: 1s, beta: 151s)` (not appended: `early` holds no store) — red: n/a — manual
- Read against `~/Work/git/hlh-splash/phpunit.xml` (read only), the split rule gives its two declared test suites as the parts, and the list check's command for each is named. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758), **hlh-splash**: `phpunit.xml` declares the `Unit` and `Feature` testsuites, which **Split runs** takes as the parts; list check `pest --list-tests --testsuite Unit` and `--testsuite Feature` against `pest --list-tests`, 1,621 IDs each side, equal — red: n/a — manual
- The walk's record is kept under `{git common dir}/cpm-next/checks/60/walk-b.md`, and each `Evidence` line cites its lines and claims only what its runs show. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-b.md` (`git hash-object` ce5b35cba6f5b0ca9944c41767767441de3fd758) holds each case's commands, events with times, counts and decisions, the hlh-splash reading and **What this walk does not show** (foreground reruns and baseline; a seeded length, not an 11-minute suite; the in-turn Monitor waited for the end; report lines name the record); each Evidence line above cites its case — red: n/a — manual

### The scratch repository
**Task**: 2.1  
**Description**: Vitest suite with two projects, a cross-project dependence, an early failure; the seeded store  
**Status**: Complete

### The walk
**Task**: 2.2  
**Description**: Each case and its control, recorded; the hlh-splash reading  
**Status**: Complete

---
