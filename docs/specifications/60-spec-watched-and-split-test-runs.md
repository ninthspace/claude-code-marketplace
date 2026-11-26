# Spec: Watched and split test runs

**Date**: 2026-11-26  
**Amended**: 2026-11-26 — FR1, FR3, FR5, FR13, AD1, NFR1 and an Assumption brought to what was built (the Pivot deferred lines of Epics 60-01 and 60-02: the probes of 60-01 Story 2, audit findings, and the user's decision on FR13); AD4 confirmed by the user  
**Source**: conversation (2026-11-26): the user's request that `do` report the progress of a long test run at a regular interval proportional to its expected length, the first report 5 minutes after launch, stopping when the run ends; and that a big suite's full runs be split by what is being tested, parts run in parallel, with subagents where possible, where they cannot interfere. The user's decisions: cpm-next only; targeted runs are not split. Motivating record: opendaw-trak `docs/epics/03-01-epic-live-playback-load.md` under cpm-next 0.21.0, whose full runs took about 30 minutes each (`docs/quick/17-quick-fewer-extra-full-runs.md`)

## Problem Summary

`do` makes test runs of many kinds: the baseline, a story's targeted and runner runs, fix reruns, a test run alone by path, the deferred full run, a batch's union and shared deferred runs, the lead's run after merging worktrees, and a worktree subagent's own runs. `shared/test-runs.md` decides which tests each run holds; nothing says how a long run is carried out once it starts. In opendaw-trak a full run takes about 30 minutes, and during it the user sees nothing: no elapsed time, no count, no failure so far, no estimate of the end. `do` says only that a story is not finished while a background command it started is still running (`do/SKILL.md:194`). Nothing records how long a run took, so nothing can say how long the next will take; nothing records that a run is in flight, so a resumed `do` cannot find one an earlier session left running.

The same suites run as one process from start to finish. A suite whose tests fall into separate areas (one runner's declared test suites, projects or packages) could run those areas as parts, side by side where they share no state, and report a failing area while the others still run.

## Functional Requirements

### Must Have

- **FR1**: Every run `do` takes is a **watched run** except a run alone by path and a red-pass test, which run in the foreground (one that reaches the foreground limit is retaken as a watched run): started detached, its output (stdout and stderr) and exit code going to files in the run directory, the exit code taken from the test command itself, not from a pipe. A worktree subagent's runs are FR13's, and the auditor's its own. — AC: `do`'s watch file defines a watched run once, naming each route `do` takes a run on (the baseline, targeted, runner, fix, by-path, union, deferred and shared deferred runs, the second targeted run of **A failing targeted run**, the lead's run after merging, a resumed story's step-4 run, the pre-build run of independent tests, a red-pass test) as watched or foreground; control: `run_in_background` appears in no other cpm-next file; floor: every route `test-runs.md` and `do` name is in the list `[manual]`
- **FR2**: The user gets a progress report 5 minutes after a watched run starts, whatever its expected length, then at an interval of a sixth of its expected length, at least 5 and at most 15 minutes (every 5 minutes with no expected length); reports stop when the run ends, and the end is reported with its result. A report is one line: the run's kind and story, elapsed and expected time, and what the output shows (tests finished and failures so far where the runner writes them as it goes, else the output's last line and size), and for a split run each part's state. — AC: walk A (Testing Strategy) with a recorded expected length of 60 minutes and a run of 34 minutes reports at 5, 15 and 25 minutes (±30 s) and at the end, and emits no line between reports; control: the same command with no recorded length reports at 5, 10, 15, 20, 25 and 30 minutes `[manual]`
- **FR3**: A run's expected length is read from the run-length store (FR4): for a full run, the latest full entry, each runner's serial length summed over its parts; for a runner run, that runner's length in the latest entry that has it; for any other run, none. — AC: the rule is stated once, in `test-runs.md`, naming each kind of run; control: a targeted run in walk A reports every 5 minutes though the store holds full-run entries `[manual]`
- **FR4**: Every full and runner run, the baseline included, appends a dated entry to `{git common dir}/cpm-next/run-lengths`: the date, the kind, the tree, and each runner's and each part's serial length in seconds. The `**Test run**` line gives each runner's length too, for readers; nothing parses it. — AC: the contract gives the store's form and the line's `in {length}` once; a line written before this release still parses, and `cpm-next-progress` and `whats-next` read an epic the same with or without the length (`hooks/testrun.test.ts` in each) `[unit]`
- **FR5**: A watched run is recorded at launch in `{git common dir}/cpm-next/runs/{run}`: its PID and that process's start time (one of each per part a split run starts on its own), the command, the parts, the start time, the expected length, the output and exit-code paths and the `tree` of the checkout. The watch reads its schedule from that record, not from the conversation, so a compacted context or a later session finds it. The process is that PID only while it still has the recorded start time. **Before the first story**, a record whose `tree` is this checkout and whose process is alive is waited on and watched, its result the named run's against the record's snapshot; one whose process is gone is removed and its result discarded; one whose `tree` is another existing checkout is left to it. — AC: walk A interrupted after its first report and resumed in a new session finds the run and reports it; control: a record whose process was killed is removed and named under **Found** `[manual]`
- **FR6**: A watched run ends when its exit-code file appears, when its process is gone with no exit-code file (an error), or when it hangs: no growth in its output for 15 minutes, or elapsed time over three times its expected length (two hours with none). A hung run's process and its descendants are killed and the run is recorded as errored, a failure **When to stop and when to keep going** treats as one it cannot explain. — AC: walk A's hang case (a test that sleeps without output past the limit) is killed and recorded as errored; control: a test that writes a line every minute for 20 minutes is not `[manual]`
- **FR7**: The tree snapshot of a watched run is taken at launch, and taken again at its end; when they differ in a file that is not exempt, the result does not stand. — AC: `test-runs.md` **Exempt files and the snapshot** says so once; control: walk A edits a test file during a run and the result does not stand `[manual]`
- **FR8**: Waiting on a watched run is not a stop. While one is watched and no other work can go on, the lead may end its turn on a progress report, since the watch's next event resumes it. — AC: **When to stop and when to keep going** says so in the paragraph that forbids ending on a progress summary, and `do/SKILL.md:194` names the watch; walk A ends the lead's turn after its first report and the next report arrives with no user input `[manual]`
- **FR9**: A runner whose full-run serial length in the store is over 10 minutes is split into parts by what is being tested: the runner's own declared groups (PHPUnit or Pest `<testsuite>` entries, Vitest or Jest projects, workspace packages), else its top-level test directories. A part never splits a test file. The split is decided once, at the baseline, and its part list written in the run record; every full and runner run in that `do` run uses it, or none is split. Targeted runs are never split. — AC: `test-runs.md` gives the rule once, with the order of the sources and the threshold per runner; control: a runner under 10 minutes in a project whose total is over 10 is not split; first-baseline case: with no store entry the baseline is not split and writes its length, and the next `do` run's baseline splits (walk B, the store seeded) `[manual]`
- **FR10**: Before a split is used, the lead lists the tests each part selects with the runner's own list command restricted to that part, and the unsplit command's tests: the parts' lists together must equal the unsplit list as a multiset of test IDs (the unit named per runner: test ID for Pest and PHPUnit, file and project for Vitest and Jest, node ID for pytest). A runner with no list command, or a mismatch, is not split. — AC: walk B's split passes the check; controls: a part list missing a file fails it, and one that selects a file twice outside a declared second project fails it; floor: the unsplit list is non-empty and each part holds a named test `[manual]`
- **FR11**: Parts run at the same time only when the suite is isolated as `do` **Scratch directories and isolation** defines it and the project's test command does not already use the runner's parallel mode; otherwise they run one after another. A split run's parts are one run under the rule that two test runs never overlap. The lead starts each part as its own background command and watches them all; when a part fails, a subagent reads that part's output and reports its failing tests and failure text. — AC: `do/SKILL.md`'s overlap rule names a split run's parts as one run, and adds no isolation or port term of its own; walk B runs an isolated split at the same time and a non-isolated one part after part `[manual]`
- **FR12**: A split run's result is its parts' results summed per runner, and the rules that read a run's result read those sums. A part is the unit of order: a test that fails in a split run and passes alone is rerun in its part; failing there, it is rerun in the unsplit runner. A pass in the unsplit runner is a **split artefact**: the test is neither flaky nor order-dependent on that evidence, that runner is not split again in this `do` run, and it is named under **Found**. A failure there is handled as **A failing targeted run** and **The deferred full run** already say. — AC: `test-runs.md` **A failing targeted run** and **The deferred full run** refer to the split section and hold none of its terms; walk B has a test that depends on state left by a test in another part, and it ends as a split artefact, not a regression `[manual]`
- **FR13**: A worktree subagent runs its own runs in the foreground; a run that reaches the foreground limit is left to the lead's run after merging. — AC: `worktree.md` says so, referring to the watch file's term `[manual]`
- **FR14**: Release 0.23.0: README log, the three guides, `docs/maintenance/README.md` (the harness behaviour the watch rests on, the two new folders under the common directory, a containerised runner's processes), plugin and marketplace versions. — AC: as Epic 60-03 gives `[manual]`

### Should Have

- **FR15**: A part that fails is reported when it ends, with its failing tests, while the other parts still run. — AC: walk B, one part failing early, shows that part's failures in the next report `[manual]`

### Won't Have (this iteration)

- Splitting targeted runs (the user's decision).
- Dependence between tests in different parts: a part is the unit of order, so a dependence across parts that the unsplit runner would show is caught only by the split-artefact route, not by the order-dependent rule.
- Watching the auditor's runs: `do` gives every audit the run's result, and the auditor's own probe runs are short.
- Rebalancing parts by recorded length, or splitting below a test file.
- Watching runs outside cpm-next (the user's decision); push notifications.

## Non-Functional Requirements

- **NFR1**: words, by `wc -w`, at most: a new `do/watch.md` 1,100; `shared/test-runs.md` 3,450 (2,723 before); `do/SKILL.md` 7,650 (7,522); the contract 4,250 (4,078); `worktree.md` 700 (645). Raised by amendment for `watch.md`, `test-runs.md` and the contract once the split and its audit fixes were drafted (Epic 60-02 Story 1). Re-budgeted, by amendment, once the epics are drafted, never by terser rules.
- **NFR2**: every parsed form reads as before: `**Test run**` lines written before 0.23.0 are valid, and `cpm-next-progress` and `whats-next` read an epic the same with the new line form.
- **NFR3**: a watched run costs one conversation event per report and one at its end, and none between.

## Architecture Decisions

### AD1: One Monitor per report
The test command is started with `nohup sh -c '…' &` from a foreground Bash call, its output and exit code written to files in the run directory, so no completion notice arrives besides the watch's own (`run_in_background` gives a second event at each run's end; probed in Epic 60-01 Story 2). For each report the lead starts a `Monitor` whose script sleeps until the report's time or until the run ends (the exit-code file appears, or the process is gone), prints one line, and exits; the lead reports and starts the next. Every interval is at most 15 minutes, under the Monitor's 30-minute cap, so an expiry, which may not wake an idle lead, never happens. Alternatives considered: one Monitor re-armed at expiry (silent if expiry does not resume the lead); `ScheduleWakeup`, which runs only in `/loop` mode; a chain of background `sleep` commands, which works as well but splits the end signal from the report. The harness behaviour the watch rests on is recorded in `docs/maintenance/README.md`, not in a skill.

### AD2: The watch is `do`'s procedure, the split is `test-runs.md`'s
How a run is launched, watched, reported and ended is `do`'s own procedure, in a new `do/watch.md` that `SKILL.md` names and the lead reads before its first watched run; the auditor, which reads `test-runs.md` on every audit, does not pay for it. The split, the expected length and the summed result change what a run holds and how its result is read, so they are in `test-runs.md`.

### AD3: Run lengths have one dated store
`{git common dir}/cpm-next/run-lengths`, beside `rounds/` and `scratch/`, shared by every checkout. The `**Test run**` line describes only a story's last run and carries no date, and the baseline is written to no line, so neither can give "the latest full run". Lengths are serial (a parallel split records each part's own length, summed per runner), so a split that runs in parallel does not shorten the figure that decides the next split.

### AD4: The lead starts the parts; a subagent reads a failing part
Each part is one command in the lead's checkout. A subagent that only starts a background command and waits costs a full context per part, and a subagent's foreground run stops at 10 minutes; whether a subagent is resumed by its own background command is unknown. So the lead starts every part and watches all of them with one Monitor, and a subagent (`scout`) reads a failing part's output and reports its failing tests and failure text, which keeps long output out of the lead's context. This narrows the user's "use subagents where possible" to the part where a subagent helps; confirmed by the user (2026-11-26).

### AD5: Splitting follows the project's own grouping, decided once
The groups the project declares are what it treats as separate areas, and they have names a report can show; a split by recorded length or by a fixed shard count mixes areas in one part. The split is decided at the baseline so that every run compared with the baseline holds the same parts.

### AD6: The runner's own parallel mode comes first
Where the project's test command already runs the runner in parallel (paratest, `pest --parallel`, Vitest or Jest workers), parts run one after another, each in that mode: parts run at the same time on top of it compete for the same cores, and timing-sensitive tests fail under the contention. The split then serves reporting by area and earlier failure, not speed.

## Scope

### In Scope
A new `cpm-next/skills/do/watch.md`; `cpm-next/shared/test-runs.md` (a split section; the expected length; **Exempt files and the snapshot**; **A failing targeted run** and **The deferred full run** by reference); `cpm-next/skills/do/SKILL.md` (the baseline paragraph and bullet, **Before the first story**, step 4, **Scratch directories and isolation**, **When to stop and when to keep going**, the background-command line); `cpm-next/shared/artifacts.md` (the `**Test run**` length, the store and run-record forms); `cpm-next/skills/do/worktree.md`; one test in each of `cpm-next-progress/hooks/testrun.test.ts` and `whats-next/hooks/testrun.test.ts`; the README, the three guides, `docs/maintenance/README.md`.

### Out of Scope
`plan`, `review`, `status`, `library`, the auditor, the mods' code, and splitting targeted runs.

## Testing Strategy

The test command is `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, with `claude plugin validate cpm-next` and `claude plugin validate .`. `claude plugin test` has no list command, so this repository's own runs are never split: the release's own runs are no evidence for FR9 to FR12 or FR15.

The changes are instructions, proved `[manual]` by reading the text against each criterion, with a control, and by two walks in a scratch repository, following the source `watch.md` and `test-runs.md` by hand with the session's own Monitor and Bash tools:

- **Walk A** (the watch): a real runner that prints each test as it finishes, installed in the scratch repository (Vitest; pytest is not installed on this machine), with tests that sleep so a run lasts 34 minutes; the run-length store seeded with a 60-minute full run; cases for the schedule, the no-length control, a targeted run, an ended turn, an interrupted and resumed session, a killed process, a hang, and a test file edited mid-run.
- **Walk B** (the split): the same runner with two declared groups, one test depending on state left by a test in the other group, one group failing early, the store seeded above 10 minutes; cases for the list check and its controls, parallel and sequential parts, the summed result, and the split artefact.

The test config of a Laravel repository on this machine (`~/Work/git/hlh-splash/phpunit.xml`, read only) is read to check the split rule gives sensible parts on a real suite; opendaw-trak is not on this machine. NFR2 is proved by the two mod tests.

## Assumptions

- The interval is a sixth of the expected length, between 5 and 15 minutes (the upper bound keeps every Monitor under its cap, AD1); the user asked for an interval proportional to the expected length and a first report at 5 minutes, and gave no formula.
- A runner is split when its recorded full-run length is over 10 minutes; the first baseline in a project, with no entry, is not split.
- Progress reports go to the user in unattended runs too ("regardless", in the user's request), one line each.
- A watched run that ends before its first report is due gets only its result; a targeted run has no expected length, so it is watched however short.
- The hang limits (15 minutes without output; three times the expected length, two hours with none) are defaults; a suite with a test that is silent for longer is rare, and a hang is reported, not hidden.
- Killing a hung run reaches a process inside a container only when the test command runs there in the foreground of its own process group; a containerised runner (`lbox`, `docker compose exec`) is recorded in the maintenance record, and the lead checks the container's process after a kill.
- 0.23.0, since the watch and the split change what `do` does on every long run.

## Challenge
**Personas**: architect, test, devops (2026-11-26)

- architect / test / devops: the expected lengths FR3 read were not recorded anywhere (the `**Test run**` line keeps only the last run and has no date; the baseline goes to no line), and a parallel split's elapsed time would flip the split decision each run → Folded in: FR3, FR4, AD3 (one dated store of serial lengths; targeted runs have none)
- architect / test / devops: a Monitor re-armed at expiry stops reporting once the lead has ended its turn, if expiry does not wake it → Folded in: AD1 (one Monitor per report, every interval under the cap)
- architect / test: a split runner run cannot tell a dependence the split broke from a regression, and a split run compared with an unsplit baseline holds different tests → Folded in: FR9 (split decided once at the baseline), FR12 (a part is the unit of order; the split-artefact route), Won't Have
- test / architect: the file-level conservation check can pass while the parts run different tests (substring filters, overlapping suites, projects running a file twice, a default suite that leaves groups out) → Folded in: FR10 (each part's own list against the unsplit list, by test ID)
- architect / devops: a subagent per part costs a context each, is cut off at 10 minutes in the foreground, and may not be resumed by its own background command → Folded in: AD4, FR11 (the lead starts the parts; a subagent reads a failing part) — narrows the user's instruction — confirmed by the user (2026-11-26)
- devops: parts run at the same time compete with the runner's own parallel mode and make timing tests fail under contention → Folded in: AD6, FR11
- devops: a killed or hung test process leaves the watch running with no end → Folded in: FR6
- devops: a resumed `do` cannot find a run an earlier session left going, and a compacted lead loses the schedule → Folded in: FR5
- devops: background runs let code change during a run that the snapshot after it then records as tested → Folded in: FR7
- devops / architect: FR1 left out routes (a by-path run, the second targeted run, union and shared deferred runs, the run after merging, a worktree subagent's runs, a resumed step-4 run, the pre-build run, red-pass tests), and short runs paid for a watch → Folded in: FR1 (each route named; runs under 5 minutes, by-path and red-pass runs in the foreground), FR13 — superseded (2026-11-26): every listed run is watched; only a run by path and a red-pass test run in the foreground (FR1, FR13)
- test / devops: many runners write nothing useful to a file until the end, buffer output, or lose the exit code through a pipe; a walk with `sleep` scripts proves none of it → Folded in: FR1, FR2, Testing Strategy (a real runner that prints as it goes)
- architect / test: watching the auditor's runs clashes with the foreground wait of a "free" suite, and the auditor is always given a result → Folded in: Won't Have (FR9 of the first draft dropped)
- architect: the watch procedure in `test-runs.md` would be paid for on every audit → Folded in: AD2
- architect: FR7 of the first draft restated the overlap, port and code-change rules and contradicted `test-runs.md:80` → Folded in: FR11 (one clause in the existing overlap rule)
- test: several criteria could not fail as written → Folded in: a control or floor on each criterion, and walks A and B
- devops: a split with sequential parts can take longer than the unsplit run (bootstrap and migrations per part) → Rejected: the split's purpose there is reporting by area and earlier failure (AD6); the run-length store shows the cost, and the user can turn the split down at review — confirmed by the user (2026-11-26)
- test: this repository's own suite is never split, so the release's own run proves nothing about the split → Folded in: Testing Strategy
