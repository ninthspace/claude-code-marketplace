# Watching a test run

Read by `do` before its first watched run, and again if it is not in context. `SKILL.md` beside this file defines the run directory; `shared/test-runs.md` defines a run's kinds, its expected length (**Run lengths**) and its snapshot; the contract gives the run record's form.

## Watched and foreground runs

A **watched run** is started detached, reported on while it runs, and ended as below. These are watched: the baseline; every full and runner run; a batch's union run and its shared deferred run; the deferred full run; the lead's run after merging worktrees; every targeted run and fix rerun, the second targeted run of **A failing targeted run** included; the targeted sets the lead reruns after resolving a merge conflict; a resumed story's step-4 run; the pre-build run of independent tests; and a part run again by **Split runs**' **The order**. A run alone by path and a red-pass test run in the foreground; one that reaches the foreground limit is retaken as a watched run. A worktree subagent's own runs are `worktree.md`'s, and the auditor's are its own. A watched run that ends before its first report is due costs one event.

## Starting one

1. Take the run's snapshot (`test-runs.md` **Exempt files and the snapshot**).
2. Start the test command detached from a foreground call, so that no completion notice arrives besides the watch's own: `nohup sh -c '{command} > {out} 2>&1; echo $? > {exit}' > /dev/null 2>&1 &`, then record `$!`. `{out}` and `{exit}` are files in the run directory; the exit code is the test command's own, never a pipe's. Make the runner write each test as it finishes where it can (its per-test reporter, `PYTHONUNBUFFERED=1`), without changing which tests run or their order.
3. Write the run record (the contract's form) under `{git common dir}/cpm-next/runs/`, named `{epic file stem}-{story}-{kind}-{n}` (`baseline-{n}`, `quick-{nn}-{kind}-{n}`), with the PID as its process, the process's start time as `ps -o lstart= -p {pid}` gives it, and the snapshot of step 1. **The process** is that PID only while `ps -o lstart=` still gives the recorded start time; otherwise it is gone.
4. Start the first report's Monitor.

A split run (`test-runs.md` **Split runs**) has one record listing each part with its own output and exit-code files. Parts that run together start as step 2 says, each with its own PID and start time in the record; parts that run in turn start as one detached command that runs each part after the one before, writing each part's exit code as it ends, with that command's PID. A part's length runs from its start, or the previous part's exit-code file, to its own exit-code file. **The end** and **A run an earlier session left** read each part: the run ends when every part has its exit-code file; one part that errors or hangs errors the run, and every part still running is killed with it.

## Reports

The first report is due 5 minutes after the start, whatever the expected length. Later reports follow at a sixth of the expected length, at least 5 and at most 15 minutes; with no expected length, every 5 minutes.

Each report is one Monitor. Its script reads the run record, waits with `/bin/sleep` in steps of at most 10 seconds (never a bare `sleep`, which a user's shell may redefine) until the report is due or the run ends or hangs (**The end**), prints one line and exits. Its `timeout_ms` is the wait plus 2 minutes, so it always ends by printing, never by expiry. When its line arrives, the lead gives the user the report and starts the next Monitor, from the record; a report that finds the run ended is the run's last.

A report is one line: the run's kind and story, the elapsed time, the expected length when there is one, and what the output shows (tests finished and failures so far where the runner writes them, else the output's last line and its size). A split run gives each part's state, and a part's end also ends the report's Monitor, so a part that fails is reported when it ends, with its failing tests, while the others run. A run that ends before its first report is due gets no progress report.

## The end

A watched run ends when:

- its exit-code file appears: read the result, report it in one line with its counts and failing tests, and go on as `test-runs.md` says;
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
