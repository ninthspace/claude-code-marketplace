# The watch

**Source spec**: docs/specifications/60-spec-watched-and-split-test-runs.md  
**Date**: 2026-11-26  
**Status**: Complete  
**Blocked by**: —  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 2), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 2), docs/library/01-library-lessons-learned.md → "Ask the runtime the question rather than modelling its answer" (Story 3), docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (Story 3), docs/library/01-library-lessons-learned.md → "A control is only a control once you have watched it fail, and read why" (Story 3)

## Run lengths are recorded
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR3, FR4, NFR1, NFR2  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Test run**: 2 (1 full, 1 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0s; claude plugin test cpm-next-models: 20 passed, 0 failed in 1s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1s; claude plugin test whats-next: 35 passed, 0 failed in 0s — tree 2d43e5f6e5a5032044d2e3ccca3f0bc4b7f04baa — untested: cpm-next/skills/do/SKILL.md — cpm-next-progress/hooks/testrun.test.ts → cpm-next-progress: every test; whats-next/hooks/testrun.test.ts → whats-next: every test; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/shared/artifacts.md, cpm-next/shared/test-runs.md → exempt  
**Audit**: pass (2026-11-26), 1 findings fixed  
**Inline change**: criterion 2 reads a runner run's length from the latest entry that has that runner, where "the latest store entry of its kind" could be another runner's runner run (2026-11-26) — cited: cpm-next/shared/test-runs.md:59  
**Signal**: spec-drift — project — criterion 2 and FR3 gave a runner run "the latest entry of its kind", which can be a different runner's runner entry (docs/epics/60-01-epic-the-watch.md Story 1, audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A criterion's factual claim is checked against the code and its sibling criteria before the epic runs" (a criterion's claim not checked against the store's per-runner entries when written) — promoted 2026-12-26

**Acceptance Criteria**:

- `cpm-next/shared/artifacts.md` gives, once each: the run-length store `{git common dir}/cpm-next/run-lengths` (one dated entry per full or runner run: date, kind, tree, each runner's and each part's serial length in seconds), the run record `{git common dir}/cpm-next/runs/{run}` (process group, command, parts, start time, expected length, output and exit-code paths, `tree`), and the `**Test run**` line's ` in {length}` after each runner's counts, which nothing parses. Control: neither path appears in any other cpm-next file except where that file names it without restating its fields. `[manual]`
  - Evidence: `cpm-next/shared/artifacts.md:198` adds ` in {length}` after each runner's counts, `{length}` "the runner's serial length (`95s`, `31m 4s`), for readers, absent on lines written before 0.23.0"; `:199` gives the store (`{YYYY-MM-DD} {full | runner} tree {hash} — {runner}: {seconds}s{ ({part}: {seconds}s, …)}; …`, serial, parts summed) and the run record (process group, command, parts, start time, expected length, output and exit-code paths, `tree`); control: `grep -rn 'run-lengths\|cpm-next/runs' cpm-next` gives only `artifacts.md:199`, and `test-runs.md:59` names "the run-length store (the contract gives its path and form)" without its fields — red: n/a — static
- `cpm-next/shared/test-runs.md` gives the expected length once (FR3): a full run reads the latest full entry, each runner's serial length summed over its parts; a runner run reads that runner's length in the latest entry that has it; any other run has none. Floor: each kind of run `test-runs.md` names (full, runner, targeted, fix, by-path) is placed under one of the two. `[manual]`
  - Evidence: `cpm-next/shared/test-runs.md:57`-`:59` **Run lengths**: a full run's expected length is the latest full entry's runners' lengths summed, a runner run's that runner's length in the latest entry that has it, a fix rerun its kind's; a targeted run, a run alone by path and a red-pass test have none; floor: full, runner, fix, targeted and by-path are each placed — red: n/a — static
- `do` appends a store entry after every full and runner run, the baseline included, at the point each is recorded (the baseline bullet of **Before the first story**, step 4's run, **The deferred full run**, a batch's shared deferred run). Floor: each of those four routes names the entry. `[manual]`
  - Evidence: the rule is `test-runs.md:59`, naming all four; the baseline bullet `do/SKILL.md:48` ("writing its run-length entry (`test-runs.md`)"), step 4 `:69` ("and a full or runner run's run-length entry"), **The deferred full run** `test-runs.md:85` ("it writes its run-length entry (**Run lengths**)"), **A batch** `:97` ("one shared deferred run, with one run-length entry") — red: n/a — static
- A test in `cpm-next-progress/hooks/testrun.test.ts` and one in `whats-next/hooks/testrun.test.ts` parse an epic whose `**Test run**` line carries ` in {length}` after each runner's counts, and read it the same as without the line. Control: each test fails when the line is parsed into a criterion or a story field (shown by its red). `[unit]`
  - Evidence: a **Test run** line giving each runner's length changes nothing the tracker reads, `cpm-next-progress/hooks/testrun.test.ts:50` (claude plugin test cpm-next-progress) — red: Expected: 2 Received: 3 with mutation of `cpm-next-progress/hooks/progress.ts:179`: a line holding ` in {n}s ` pushed as a criterion before the criteria heading
  - Evidence: a **Test run** line giving each runner's length changes nothing the plan reads, `whats-next/hooks/testrun.test.ts:52` (claude plugin test whats-next) — red: Expected: 2 Received: 3 with mutation of `whats-next/hooks/plan.ts:114`: the same push; under both mutations the pre-existing line test without a length still passed
- `wc -w`: the contract at most 4,180, `test-runs.md` at most 3,250. `[manual]`
  - Evidence: `wc -w`: `artifacts.md` 4,169, `test-runs.md` 2,831 — red: n/a — static
- `claude plugin test` passes for cpm-next, cpm-next-models, cpm-next-progress and whats-next, and `claude plugin validate cpm-next` and `claude plugin validate .` pass. `[manual]`
  - Evidence: `claude plugin test`: cpm-next 15, cpm-next-models 20 passed at the baseline (unchanged), cpm-next-progress 109, whats-next 35 passed, 0 failed (the step-4 run); `claude plugin validate cpm-next` and `claude plugin validate .` passed at the baseline, no manifest changed — red: n/a — manual

### The contract's forms
**Task**: 1.1  
**Description**: The store, the run record and the line's length in `shared/artifacts.md`  
**Status**: Complete

### The expected length and the store entries
**Task**: 1.2  
**Description**: FR3 in `test-runs.md`; the four routes that write an entry in `do/SKILL.md` and `test-runs.md`  
**Status**: Complete

### The mod tests
**Task**: 1.3  
**Description**: One test in each mod's `hooks/testrun.test.ts`  
**Status**: Complete

---

## Runs are watched and reported
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR1, FR2, FR5, FR6, FR7, FR8, NFR1, NFR3  
**Effort**: high  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Probed**: a Monitor's printed line resumes the lead after its turn has ended → it did (a 20-second Monitor with the turn ended, its line arrived as a notification); a Monitor that expires gives a notice → stated in the Monitor tool's start result, not observed; a command started with `nohup sh -c '…' &` from a foreground Bash call outlives the call and writes its exit file → it did, exit 0 after 30 s, process gone; a `run_in_background` command gives its own completion notice → it did, a second event beside the Monitor's; a bare `sleep` in a watch script sleeps → contradicted: this user's shell defines `sleep` as `sudo pmset -a disablesleep 0` (shell snapshot `snapshot-zsh-…sh:5090`), which returned at once and changed a system setting, so `watch.md` uses `/bin/sleep`; `pkill -TERM -P` on the wrapper's child ends the run without its exit file → contradicted: the wrapper went on and would write the killed child's code, so `watch.md` lists the descendants and kills the wrapper with them, and records the run errored whatever file is left; `ps -o lstart= -p {pid}` gives a process's start time and nothing once it has gone → it did (audit round 1's fix) (2026-11-26)  
**Audit**: pass (2026-11-26), 4 findings fixed  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1s; claude plugin test whats-next: 35 passed, 0 failed in 0s — tree f8d9e64b8b28fdf150afe5184e4f8f1858025b40 — untested: cpm-next/skills/do/watch.md; untested: cpm-next/skills/do/SKILL.md — cpm-next/skills/do/watch.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/shared/test-runs.md, cpm-next/shared/artifacts.md → exempt  
**Inline change**: criteria 3, 4 and 5 read "the process" (the detached wrapper's PID and its descendants) for "the process group", and criterion 1's background command is started with `nohup … &` from a foreground call (2026-11-26) — cited: probe: `nohup sh -c '…' &` from a foreground Bash call → outlived the call and wrote its exit file, with no completion notice besides the watch's; probe: `pkill -TERM -P` on the wrapper's child → the wrapper went on  
**Signal**: runtime-claim-unprobed — project — the spec assumed `run_in_background` for the run (two end events against NFR3), a process group to kill, and a bare `sleep` in watch scripts, which this user's shell redefines as `sudo pmset -a disablesleep 0` (docs/specifications/60-spec-watched-and-split-test-runs.md AD1, FR5; step 1 probe) — recurs: docs/library/01-library-lessons-learned.md → "Ask the runtime the question rather than modelling its answer" (the spec modelled the harness and shell instead of asking them) — promoted 2026-12-14  
**Signal**: procedure-gap — project — a resumed run's PID was trusted without its start time, a resumed run had no start snapshot or stated use, and the route list put a full run under 5 minutes in both lists (cpm-next/skills/do/watch.md:7, :13, :42; audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (the resume route lacked the inputs the end step needs) — promoted 2026-12-26

**Acceptance Criteria**:

- A new `cpm-next/skills/do/watch.md` defines a watched run once (FR1): a background command, stdout and stderr to a file in the run directory, the exit code from the test command itself written to its own file (no pipe), and lists every route `do` takes a run on as watched or foreground: the baseline, targeted, runner, fix, by-path, union, deferred and shared deferred runs, the second targeted run of **A failing targeted run**, the lead's run after merging, a resumed story's step-4 run, the pre-build run of independent tests and a red-pass test; a foreground run that reaches the foreground limit is retaken watched. Control: `run_in_background` appears in no other cpm-next file. Floor: every route `test-runs.md`, `do/SKILL.md`, `worktree.md` and `independent-tests.md` name for a run is in the list. `[manual]`
  - Evidence: `cpm-next/skills/do/watch.md:7` defines the watched run once and lists as watched the baseline, every full and runner run, the union and shared deferred runs, the deferred full run, the run after merging, every targeted run and fix rerun (the second targeted run of **A failing targeted run** included), the conflict reruns after merging, a resumed story's step-4 run and the pre-build run; as foreground a run by path and a red-pass test, retaken watched at the foreground limit; a worktree subagent's runs are `worktree.md`'s (Epic 60-02's FR13); `:12` starts the command detached with `{command} > {out} 2>&1; echo $? > {exit}` (the test command's own code, never a pipe's); control: `grep -rn run_in_background cpm-next` finds nothing; floor: the routes in `test-runs.md` (`:5`, `:71`, `:76`, `:84`-`:97`), `do/SKILL.md` (`:49`, `:53`, `:69`, `:92`), `worktree.md` (`:18`, `:24`) and `independent-tests.md:9` are each in the list — red: n/a — static
- `watch.md` gives the report schedule and content once (FR2): first report at 5 minutes, then every sixth of the expected length, at least 5 and at most 15 minutes, every 5 with none; one line each, with the run's kind and story, elapsed and expected time, what the output shows (tests finished and failures so far where the runner writes them as it goes, else the last line and size) and each part's state; the end reported with the result; none after. It says that the runner is made to write as it goes where it can (the runner's per-test reporter, `PYTHONUNBUFFERED=1`). `[manual]`
  - Evidence: `watch.md:18` (first at 5 minutes; then a sixth of the expected length, 5 to 15 minutes; 5 with none), `:22` (one line: kind and story, elapsed, expected, tests finished and failures so far else the last line and size, each part's state; a run ending before its first report gets none), `:28` (the end reported in one line with counts and failing tests), `:20` (a report that finds the run ended is the last), `:12` (per-test reporter, `PYTHONUNBUFFERED=1`) — red: n/a — static
- `watch.md` gives the mechanism (AD1): one Monitor per report, whose script sleeps until the report's time or the run's end (exit-code file present, or process group gone), prints one line and exits, its schedule read from the run record; every interval under the Monitor's cap. Control: no text re-arms a Monitor at expiry. `[manual]`
  - Evidence: `watch.md:20`: one Monitor per report, its script reading the run record, waiting with `/bin/sleep` until the report is due or the run ends or hangs, printing one line and exiting, `timeout_ms` the wait plus 2 minutes so it never ends by expiry; the longest wait is 15 minutes, under the 30-minute cap; control: `grep -n -i 'expir\|re-arm' cpm-next/skills/do/watch.md` finds only "never by expiry" — red: n/a — static
- `watch.md` writes the run record at launch, and `do/SKILL.md` **Before the first story** handles a record (FR5): this checkout's and alive, waited on and watched; this checkout's and gone, removed, its result discarded, named under **Found**; another existing checkout's, left to it; a `tree` that no longer exists, removed. The record is removed when its run ends. Floor: each of the four cases is named. `[manual]`
  - Evidence: `watch.md:13` writes the record at launch with the PID, its `ps -o lstart=` start time and the start snapshot, and defines the process as that PID only while its start time matches; `do/SKILL.md:48` settles earlier runs as `watch.md` says; `watch.md:40`-`:45` names the four cases (alive, watched from the record before any other test run, its result the named run's for the named story against the record's snapshot; gone, removed, result discarded, named under **Found**; another checkout's, left; a `tree` that no longer exists, removed); `:32` compares the recorded snapshot and removes the record at the end — red: n/a — static
- `watch.md` gives the run's end once (FR6): the exit-code file; the process group gone with no exit-code file, an error; a hang (no output growth for 15 minutes, or elapsed over three times the expected length, two hours with none), on which the process group is killed and the run recorded as errored, a failure **When to stop and when to keep going** treats as one it cannot explain. `[manual]`
  - Evidence: `watch.md:26`-`:32`: the exit-code file; the process gone with no exit-code file, errored; a hang (output not grown for 15 minutes, or three times the expected length, two hours with none), the descendants listed and killed with the process, errored whatever exit-code file the kill leaves (per the step-1 probe); an errored run is a failure **When to stop** treats as unexplained — red: n/a — static
- `test-runs.md` **Exempt files and the snapshot** takes a watched run's snapshot at launch and compares it at the end; a difference in a file that is not exempt leaves the result not standing (FR7), and the rule is stated there only. Control: the 0.22.0 text takes the snapshot only "after each run" (`test-runs.md:48`). `[manual]`
  - Evidence: `cpm-next/shared/test-runs.md:48`: a watched run's snapshot at its start, compared at its end, a difference in a file neither exempt nor test output nor a batch sibling's own path leaving its result not standing; `watch.md:11` and `:32` refer to it; control: `git show HEAD:cpm-next/shared/test-runs.md` line 48 reads "After each run `do` takes a snapshot:" — red: n/a — static
- **When to stop and when to keep going** says, in the paragraph that forbids ending a turn on a progress summary, that while a watched run is going and no other work can, the lead may end its turn on a progress report, since the watch's next event resumes it; `do/SKILL.md:194`'s background-command line names the watch. Control: the paragraph allows no other progress-only ending. `[manual]`
  - Evidence: `do/SKILL.md:185`, the paragraph that forbids ending on a progress summary: "Waiting on a watched run is the exception: while one goes on and no other work can, end the turn on its report, since its watch resumes the run (`watch.md`)"; `:195`: "a subagent, background command or watched run … wait for its output, or its watch's last report"; control: the paragraph's only other change-free sentences still forbid every other progress-only ending — red: n/a — static
- `do/SKILL.md` names `watch.md` and says when the lead reads it (before its first watched run, and again if it is not in context), and holds none of its terms. `[manual]`
  - Evidence: `do/SKILL.md:49`: "Every test run is started, watched and ended as `watch.md` in this skill's directory says: read it before the first run, and again if it is not in context"; `:48`, `:185` and `:195` name it; none restates its schedule, its foreground list or its end conditions — red: n/a — static
- `wc -w`: `watch.md` at most 1,000, `do/SKILL.md` at most 7,650, `test-runs.md` at most 3,250. `[manual]`
  - Evidence: `wc -w`: `watch.md` 852, `do/SKILL.md` 7,620, `test-runs.md` 2,880 — red: n/a — static
- `claude plugin test` passes for the four plugins, and both `claude plugin validate` runs pass. `[manual]`
  - Evidence: `claude plugin test`: cpm-next 15, cpm-next-models 20, cpm-next-progress 109, whats-next 35 passed, 0 failed (the step-4 full run); `claude plugin validate cpm-next` and `claude plugin validate .` passed — red: n/a — manual

### watch.md
**Task**: 2.1  
**Description**: The watched run, its routes, the schedule, the report, the Monitor, the run record, the end  
**Status**: Complete

### do/SKILL.md and test-runs.md
**Task**: 2.2  
**Description**: The pointer to `watch.md`, **Before the first story**, **When to stop**, the background-command line, the snapshot at launch  
**Status**: Complete

---

## Walk A: the watch on a real runner
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 2  
**Satisfies**: FR1, FR2, FR3, FR5, FR6, FR7, FR8, NFR3  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Probed**: Node's own test runner (`node --test --test-reporter=spec`, Node 24.22.2) writes each test's line to a redirected file as the test finishes and runs one file's tests in order → it did (three 2-second tests, `duration_ms 6048`, one `✔` line each); npm installs Vitest under this user's malware guard → contradicted: the guard wraps package managers and reports itself unavailable ("safe-chain is not available … will run without it"), so an install would run unguarded (2026-11-26)  
**Inline change**: criterion 1's scratch repository uses Node's built-in test runner in place of Vitest, which needs no install (2026-11-26) — cited: probe: `node --test --test-reporter=spec` on three 2-second tests → one line per test as it finished  
**Signal**: runtime-claim-unprobed — project — the walk named Vitest, which needs an npm install that would run without this user's malware guard (docs/epics/60-01-epic-the-watch.md Story 3; step 1 probe) — recurs: docs/library/01-library-lessons-learned.md → "Ask the runtime the question rather than modelling its answer" (the walk's runner was chosen without asking the machine how it would be installed) — promoted 2026-12-26  
**Signal**: evidence-overstated — project — the walk record and criterion 5's Evidence put the hang kill at detection, where the output shows it 2m17s later after a failed zsh loop (.git/cpm-next/checks/60/walk-a.md, audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (the record claimed a timing its files did not show) — promoted 2026-12-26  
**Test run**: 0 (0 full, 0 targeted) — none  
**Audit**: pass (2026-11-26), 1 findings fixed

**Acceptance Criteria**:

- In a scratch repository with Vitest installed, its tests sleeping so a run lasts 34 minutes and printing each test as it finishes, and the store seeded with a 60-minute full run, a full run followed by hand from the source `watch.md` reports at 5, 15 and 25 minutes (±30 s) and at its end, with no Monitor event between reports. Control: the same run with no store entry reports at 5, 10, 15, 20, 25 and 30 minutes. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Results** rows 1–2: the schedule case (`node --test`, 34 × 60 s, store seeded with a 3600 s full entry) reported at 5m3s, 15m4s and 25m3s and ended at 34m3s, each report Monitor printing one line; control: the same suite with no store entry reported at 5m2s, 10m10s, 15m3s, 20m1s, 25m1s and 30m6s, ending at 34m2s — red: n/a — manual
- In walk A, a targeted run reports every 5 minutes though the store holds full-run entries. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Results** row 3: a targeted run of `test/a.test.mjs` in a repository whose store held a 3600 s full entry reported at 5m2s and 10m9s and ended at 11m5s — red: n/a — manual
- In walk A, the lead ends its turn after the first report, and the next report arrives with no user input. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Events** 10:12:04 and **Results** row 4: the lead ended its turn after launching the runs at 10:07; the first reports arrived at 10:12:04 as Monitor notifications, and every later report and end the same way, with no user message in the session — red: n/a — manual
- In walk A, a session interrupted after the first report and resumed finds the run record and goes on reporting the run. Control: a record whose process was killed before the resume is removed and named under **Found**. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Events** ~10:12:55 and **Results** rows 5–6: a fresh subagent given only `watch.md` and the repositories found `resume-full-1` alive (`ps -o lstart= -p 9112` equal to the record's), started the next report's Monitor from the record and received `report resume-full-1 at=10:17:07 elapsed=10m5s … finished=10`; the run was watched to its end at 12m1s; control: it found `kill-full-1`'s process 9058 gone with no exit file, removed the record and gave the **Found** line. The stand-in was a subagent with no conversation, not a separate Claude Code session — red: n/a — manual
- In walk A, a test that sleeps with no output past 15 minutes is killed and the run recorded as errored. Control: a test that writes a line every minute for 20 minutes is not killed. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Events** 10:22:05 and **Results** rows 7–8: the suite with a silent 20-minute test reported `hang-silent … elapsed=15m3s`, the lead's first, inline zsh kill loop sent no signal, and at 10:24:22 (17m20s, 2m17s after detection, before the silent test's own end) `kill.sh` listed the tree (8754 → 8758 → 8784) and sent each `kill -TERM`, all gone, no exit file, recorded errored; control: 20 × 60 s tests ran to 20m1s, exit 0, never killed — red: n/a — manual
- In walk A, a test file edited during a run leaves the result not standing. Control: an edit to an exempt file during a run leaves it standing. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228), **Events** 10:13:11 and **Results** rows 9–10: `test/a.test.mjs` appended at 10:09:33 during a 6-minute run; the record's start snapshot 3b6270c5 against the end 4042c72a differs in `test/a.test.mjs` → the result does not stand; control: `README.md` appended in the same way, start f3af3d12 against end a29ec402 differs only in `README.md` (exempt) → it stands — red: n/a — manual
- The walk's record (commands, Monitor events with their times, the reports, each case's result) is kept under `{git common dir}/cpm-next/checks/60/walk-a.md`, and each `Evidence` line cites its lines and claims only what its runs show. `[manual]`
  - Evidence: `.git/cpm-next/checks/60/walk-a.md` (`git hash-object` e523c40d33bebe03cf0ca5fff956eb2a6127b228) holds the launch table, every Monitor line with its time, each case's end step and a **Results** table, with what the walk does not show (a subagent stood in for a new session; `TZ=UTC LC_ALL=C` on `ps`; the lead's zsh kill loop rerun under `sh`); each Evidence line above cites its rows — red: n/a — manual

### The scratch repository
**Task**: 3.1  
**Description**: Vitest suite that sleeps and prints per test; the seeded store  
**Status**: Complete

### The walk
**Task**: 3.2  
**Description**: Each case and its control, recorded  
**Status**: Complete

---
