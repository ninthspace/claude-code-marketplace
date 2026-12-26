# Watching a test run

Read by `do` before it pins a reference and before its first watched run, and again if it is not in context. `SKILL.md` beside this file defines the run directory; `shared/test-runs.md` defines a run's kinds and its snapshot; **Run lengths**, below, gives its expected length and the run record's form.

## Watched and foreground runs

A **watched run** is started detached, reported on while it runs, and ended as below. These are watched: the reference run; every full and runner run; a batch's union run and its shared deferred run; the spec's deferred full run; the lead's run after merging worktrees; every targeted run and fix rerun; the targeted sets the lead reruns after resolving a merge conflict; a resumed story's step-4 run; the pre-build run of independent tests; and a part run again by `full-runs.md` (**The order**). A run alone by path and a red-pass test run in the foreground; one that reaches the foreground limit is retaken as a watched run. A worktree subagent's own runs are `worktree.md`'s, and the auditor's are its own. A watched run that ends before its first report is due costs one event.

## Starting one

1. Take the run's snapshot (`test-runs.md` **Exempt files and the snapshot**).
2. Start the test command detached from a foreground call, so that no completion notice arrives besides the watch's own: `nohup sh -c '{command} > {out} 2>&1; echo $? > {exit}' > /dev/null 2>&1 &`, then record `$!`. `{out}` and `{exit}` are files in the run directory; the exit code is the test command's own, never a pipe's. Make the runner write each test as it finishes where it can (its per-test reporter, `PYTHONUNBUFFERED=1`), without changing which tests run or their order.
3. Write the run record (the form in **Run lengths**) under `{git common dir}/cpm-next/runs/`, named `{epic file stem}-{story}-{kind}-{n}` (`reference-{n}`, `quick-{nn}-{kind}-{n}`), with the PID as its process, the process's start time as `ps -o lstart= -p {pid}` gives it, and the snapshot of step 1. **The process** is that PID only while `ps -o lstart=` still gives the recorded start time; otherwise it is gone.
4. Start the first report's Monitor.

A split run (`full-runs.md` **Split runs**) has one record listing each part with its own output and exit-code files. Parts that run together start as step 2 says, each with its own PID and start time in the record; parts that run in turn start as one detached command that runs each part after the one before, writing each part's exit code as it ends, with that command's PID. A part's length runs from its start, or the previous part's exit-code file, to its own exit-code file. **The end** and **A run an earlier session left** read each part: the run ends when every part has its exit-code file; one part that errors or hangs errors the run, and every part still running is killed with it.

## Reports

The first report is due 5 minutes after the start, whatever the expected length. Later reports follow at a sixth of the expected length, at least 5 and at most 15 minutes; with no expected length, every 5 minutes.

Each report is one Monitor. Its script reads the run record, waits with `/bin/sleep` in steps of at most 10 seconds (never a bare `sleep`, which a user's shell may redefine) until the report is due or the run ends or hangs (**The end**), prints one line and exits. Its `timeout_ms` is the wait plus 2 minutes, so it always ends by printing, never by expiry. When its line arrives, the lead gives the user the report and starts the next Monitor, from the record; a report that finds the run ended is the run's last.

A report is one line: the run's kind and story, the elapsed time, the expected length when there is one, and what the output shows (tests finished and failures so far where the runner writes them, else the output's last line and its size). A split run gives each part's state, and a part's end also ends the report's Monitor, so a part that fails is reported when it ends, with its failing tests, while the others run. A run that ends before its first report is due gets no progress report.

## The end

A watched run ends when:

- its exit-code file appears: read the result, report it in one line with its counts and failing tests, and go on as `test-runs.md` says for a targeted run, `full-runs.md` for a full or runner run;
- its process is gone with no exit-code file: the run errored;
- it hangs: its output has not grown for 15 minutes, or it has run three times its expected length (two hours with none). List the process's descendants (`pgrep -P {pid}`, repeated down the tree), then `kill -TERM` the process and each of them; the run errored, whatever exit-code file the kill leaves.

An errored run is a failure **When to stop and when to keep going** treats as one that cannot be explained; it has no counts, and its result never stands. At the end the lead compares the snapshot recorded at the start (`test-runs.md`) and removes the run record by its literal, quoted path.

## Waiting

While a watched run goes on, the lead carries on with any work that `SKILL.md` allows beside a test run. When none remains it may end its turn on the report, since the next Monitor's line resumes it; that is not a stop.

## A run an earlier session left

**Before the first story**, for each record under `{git common dir}/cpm-next/runs/`:

- its `tree` is this checkout and its process is alive: watch it from the record, as above, before any other test run; its result is that of the run the record names, for the story it names, compared with the record's snapshot;
- its `tree` is this checkout and its process is gone: remove the record, discard its result, and name it under **Found**;
- its `tree` is another existing checkout: leave it;
- its `tree` no longer exists: remove the record.

## Run lengths

Every full and runner run appends its entry to the run-length store (its path and form end this section), the reference run, the deferred full run and its runner runs. The entry gives its spec (`spec {nn}`, `spec {epic file stem}` for a `00-` or legacy flat epic, `quick {nn}`, or `reference` for a reference run), whether it passed (`full-runs.md` **A pass**), and per runner its passed count and failing tests, leaving out a failure `test-runs.md` (**An open story's independent tests**) sets aside and a test the run names flaky. A deferred run that passes through its runner runs records `pass`. A run's **expected length** is, for a full run, the latest full entry's runners' lengths summed; for a runner run, that runner's length in the latest entry that has it. A targeted run, a run alone by path and a red-pass test have none.

**The reference.** A spec's reference is pinned when a story of the spec is about to be set `In Progress` and none is pinned, or at once when a story of the spec is already started; a small change's before its build. It is the latest full entry that passed and whose result stands (`test-runs.md` **Standing**) and that no reference file names; a runner run's entry, and an entry with no spec or pass field, never qualify. When none does, `do` takes one full run then and appends it as a `reference` entry, whatever its result. The chosen entry is written to the file `test-runs.md` names (**The pinned reference**) and is never chosen again; an entry written after the pin does not replace it.

- `{git common dir}/cpm-next/run-lengths`, not a story field: one line appended after every full and runner run, `{YYYY-MM-DD} {full | runner} tree {hash} — {spec} — {pass | fail} — {runner}: {seconds}s{ ({part}: {seconds}s, …)}, {passed} passed{, failing: `{test}` `{test}` …}; …`, each runner's length serial (its parts' lengths summed). `{spec}` is `spec {nn}`, `spec {epic file stem}` for a `00-` or legacy flat epic, `quick {nn}`, or `reference`; `{pass | fail}` is whether the run passed (`full-runs.md` **A pass**), or for a reference run whether any test failed; each failing test sits in backticks. Entries written without these fields stay valid and are never pinned as a reference. `{git common dir}/cpm-next/runs/{run}`, while a watched run goes on: its PID and that process's start time (one of each per part a split run starts on its own), command, parts, snapshot, expected length, output and exit-code paths, and a `tree` line naming the checkout.
