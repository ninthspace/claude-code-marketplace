# Test runs

How `do` chooses, records and reuses the test runs of a story. `do` and the `auditor` read this file; the `**Test run**` and `**Audit**` fields it fills are defined in `artifacts.md`.

A run is **full** (every test of every runner the project's test command runs) or **targeted** (the set below). A **runner run** is every test of one runner the project's test command runs; it is recorded as `full` when the command runs one runner, which makes it a full run, and otherwise as `targeted`, its mapping `{runner}: every test`. Every run of a story is targeted, its fix reruns included, except the deferred full run of a story that closes its spec, a small change's runs (**When the run is full**), and the runner runs a full run's failures take. The only other full run is a spec's reference run (**Run lengths**).

## The targeted set

- the tests its `Evidence` lines cite;
- the test files the story added or changed;
- the files on the story's `**Independent tests**` line, in either build mode;
- for each changed code file (any file that is not exempt, below), the tests that run it: tests that call it, or reach it through one caller, directly or by the name the framework resolves it by (a route's URL or name, a view name, a component tag, a command signature, an event it handles), and tests that iterate its directory, namespace or registry (architecture tests, snapshot and route-list sweeps).

A test that fakes or mocks the file does not run it. Tests are selected by file path, never by a name filter.

On every story, a changed file of wide reach, an untested, deleted or renamed code file, and a file a merge conflict's resolution changed contribute no tests to the set; the `**Test run**` line maps each `{file} → deferred full run`. A wide-reach file's own tests are not listed for that file. The set still holds the tests the `Evidence` lines cite and the test files the story added or changed. A story other than a small change whose set holds none of the above has no targeted set: it takes no run before its audit and records `none` with its mapping.

## When the run is full

A story takes a full run, its deferred full run (below), only when one of these holds:

- **closes spec**: the story closes its spec: at its step 4 run, every other story of every epic whose prefix is the spec's number, leaving out `Superseded` and `Withdrawn` epics, is `Complete`, has only `[user]` criteria (or criteria treated as `[user]`) left, or is in its batch. A `00-` epic, and a legacy flat `{nn}-epic-` file, count as their own spec;
- **small change**: the work is a small change (`docs/quick/`). Its every run is full, fix reruns included, its failures sorted as **A failure** says, and its run before the audit stands for the deferred run while its result stands.

A story whose diff holds no non-exempt file takes the deferred full run only when it closes its spec and no recorded passing full run stands for it (**A pass**).

A fix rerun is the story's targeted set, the fix's tests, the tests that run any newly changed code file and every test that failed in the previous run. A file the fix changes that has wide reach, or is untested, deleted or renamed, maps `→ deferred full run` as **The targeted set** says; the rerun stays targeted.

A spec whose every story is `Complete`, blocked or waiting on the user, with no passing deferred run that closed it, takes no full run; `do` lists it under **Needs you** with the story that holds it back.

## Wide reach

- a migration or schema;
- a dependency manifest or lock file;
- config, environment and test-runner config (`phpunit.xml`, `.env.testing`, the jest or vitest config);
- shared test setup (the base test case, `Pest.php`, `conftest.py`), fixtures, factories and seeders; a fixture or factory file a story's test-writer or builder added that only that story's tests read is not wide reach, the writer's files committed before fan-out included;
- boot-time registration and route files, console routes included (service providers, container bindings, `bootstrap/`);
- anything the framework wires by convention or by a string rather than an import: event listeners, observers, policies and gates, middleware, layouts and view components, translations, scheduled and console commands, model events and global scopes;
- a change to what callers can observe (signature, return value, side effects, thrown exceptions) of an existing symbol that more than one non-test file uses, found by a grep for its qualified use (`Class::method`, `->method(` on that type), not the bare method name.

A symbol added that nothing uses yet is not wide reach.

## Exempt files and the snapshot

Exempt files, by kind, are the epic doc, the `docs/quick/` record, and prose (Markdown and plain text) that no code, test, test config or build config reads, prose that only skills read among it. A skill or agent file is not exempt, since the harness loads it. Every code, config, fixture, test, view, template, translation or asset file, and every skill or agent file, is a code file and makes a run stale.

Each run takes a snapshot: a watched run (`do`'s `watch.md`) at its start, compared again at its end, a difference in a file that is neither exempt nor test output (below), nor a batch sibling's own path that **The deferred full run** lets change during it, leaving its result not standing; any other run after it.

- **Its hash.** The snapshot is the git tree ID of the working tree, every file git does not ignore: with `GIT_INDEX_FILE` set to a path outside the working tree (in the run directory), holding a copy of the index (`git rev-parse --git-path index`, resolved before the variable is set) or, when there is no index, a path that does not exist yet, which git creates, run `git add -A` and then `git write-tree`, which gives the `{hash}`. The real index is never touched. A commit changes no file, so it leaves the hash as it was.
- **Test output.** A file a run writes that git does not ignore is part of the snapshot but is test output, not story work: it is neither a changed code file for the targeted set and the `untested` reason nor a reason a story is not `none`, and one that a red pass rewrites makes the result stale, so a project ignores it.
- **Standing.** A result stands while `git diff --no-renames --name-only {recorded} {fresh}` lists no path that is not exempt. A snapshot that was not recorded, or whose `{hash}` `git cat-file -t` does not give as a `tree`, never stands, and none stands while `git submodule foreach --quiet --recursive 'git status --porcelain'` prints anything, since the tree records a submodule only by its checked-out commit; a run taken while it prints anything records its snapshot as `none`, which never stands.

The **story snapshot** covers only the story's own paths: each changed code file and each test file the story added or changed, which its `**Test run**` mapping lists as left-hand sides, as `{path} {blob hash}` lines (`git hash-object`; `deleted` for a path that no longer exists), sorted and hashed with `git hash-object --stdin`, and it too holds across a commit. The deferred run's `**Test run**` line keeps that mapping after its reasons, so a resumed run recomputes the snapshot from the line and compares it with the one in the `**Audit**` line.

## Run lengths

Every full and runner run appends its entry to the run-length store (the contract gives its path and form), the reference run, the deferred full run and its runner runs. The entry gives its spec (`spec {nn}`, `spec {epic file stem}` for a `00-` or legacy flat epic, `quick {nn}`, or `reference` for a reference run), whether it passed (**A pass**), and per runner its passed count and failing tests, leaving out a failure **An open story's independent tests** sets aside and a test the run names flaky. A deferred run that passes through its runner runs records `pass`. A run's **expected length** is, for a full run, the latest full entry's runners' lengths summed; for a runner run, that runner's length in the latest entry that has it. A targeted run, a run alone by path and a red-pass test have none.

**The reference.** A spec's reference is pinned when a story of the spec is about to be set `In Progress` and none is pinned, or at once when a story of the spec is already started; a small change's before its build. It is the latest full entry that passed and whose result stands (**Standing**) and that no reference file names; a runner run's entry, and an entry with no spec or pass field, never qualify. When none does, `do` takes one full run then and appends it as a `reference` entry, whatever its result. The chosen entry is written to `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}` for a small change) and is never chosen again; an entry written after the pin does not replace it. A test the reference lists failing is **pre-existing**.

## Split runs

A full or runner run is split into parts when its runner's serial length in the latest full entry of the run-length store is over 10 minutes; any other run, a targeted run among them, is never split. The parts are the runner's own declared groups (PHPUnit or Pest `<testsuite>` entries, Vitest or Jest projects, workspace packages), else its top-level test directories; a part never splits a test file. The first full or runner run of a `do` run decides the split from the store as it stood before that run, and writes its part list, or `none`, to a `split` file in the run directory; every later full and runner run of that `do` run reads that file, so all use one list or none. A first run with no full entry in the store is not split.

- **The list check.** Before a split is used, the lead lists each part's tests with the runner's own list command restricted to that part (`pest` or `phpunit --list-tests --testsuite {part}`, `vitest list --project {part}`, `jest --listTests --selectProjects {part}`, `pytest --collect-only -q {dir}`), and the unsplit command's tests. The parts' lists together must equal the unsplit list as a multiset of test IDs: the test ID for Pest and PHPUnit, the project and test line for Vitest, the node ID for pytest; Jest lists files only, so its parts' files together must equal the unsplit list's as a set. A runner with no list command, or a mismatch, is not split.
- **Together or in turn.** Parts run at the same time only when the suite is isolated (`do` **Scratch directories and isolation**) and the project's test command does not already use the runner's parallel mode; otherwise one after another. The lead starts the parts as one watched run (`watch.md`); a `scout` subagent reads a failing part's output and reports its failing tests and their failure text.
- **The result.** A split run's result is its parts' counts and failures summed per runner, and every rule in this file that reads a run's result reads those sums.
- **The order.** A part is the unit of order. A test that fails in a split run and passes alone by path is run again in its part, once for all such tests of one part, and that run stands for the runner run the referring rule calls for. A pass there names no test itself: the rule goes on as after its runner run passed, naming what that rule names, the runner's counts the split run's with that part's counts in place of its first run's. A failure there is followed by its runner unsplit, once for all such tests of one runner: a pass is a **split artefact**, its tests named neither flaky nor order-dependent on that evidence, its runner not split again in this `do` run, and the split named under **Found**, after which the rule goes on as after its runner run passed, naming no test flaky, its counts the unsplit run's; a failure goes on as after its runner run failed.

## An open story's independent tests

A failing test in a file on the `**Independent tests**` line of a story not yet Complete belongs to that story, and every rule in this file and in `do` that reads a failure sorts it by this one first. In a run that covers that story (its own targeted or deferred run, or a batch's shared deferred run) it is a failure of the run, fixed in that story. In any other run it is set aside: it is not pre-existing, not a regression another story must fix, and not a failure that keeps that run from passing, and it takes no run alone by path and no flaky or order-dependent check. That story closes only when its own independent tests pass.

## A flaky test

A test this file names flaky (**A failing targeted run**, **The deferred full run**) is named so by `flaky: {test}` among the reasons of that run's `**Test run**` line and under **Found**. It is **known flaky** while it was named flaky earlier in this `do` run, or a `**Test run**` line of an epic of the same spec, or of the same `docs/quick/` record, carries `flaky: {test}` for it. A test a split run fails is judged by **Split runs** before this section. A rewritten `**Test run**` line keeps every `flaky: {test}` the story's earlier lines carried.

## A failing targeted run

A targeted run that fails or errors in a test the story did not add or change and that is not on its `**Independent tests**` line runs that test alone by path, before any fix:

- A pass names it flaky (**A flaky test**), and the run counts it as passed.
- A failure the reference lists failing is pre-existing: the run's line records `pre-existing: {test}` among its reasons, `do` names it under **Found**, and it is left.
- Any other failure is the story's to fix, wherever its cause lies, each rerun a fix rerun.

A run whose only failures are flaky or pre-existing passes. A failure in a test the story added or changed, or in a test on its own `**Independent tests**` line, is fixed in the story, with no run alone.

## The deferred full run

A story that needs a deferred full run (**When the run is full**) takes it once its audits are done (`do`'s **Audit rounds**), against the code being closed, and closes only when it passes.

- **Timing.** In a single build no other story's work starts between the audits' end and the run. No edit to the story's own paths (as the story snapshot defines them) is made from then until the run has finished, except by a fix below; in a batch, siblings' audit fixes to their own paths go on, and nothing else runs in the checkout while the run does.
- **The line.** The run rewrites the `**Test run**` line as a `full` run with its reasons (**Reasons a full run records**), and the counts include it; it writes its run-length entry (**Run lengths**).
- **The snapshot comparison.** Before the run, the story snapshot is compared with the one in the `**Audit**` line: when they differ, the story is audited again as a whole story, as `do`'s **Audit rounds** (**A whole-story audit after a pass**) says, before the run is taken.
- **A pass.** The run passes when it shows no failing test the reference does not list and its passed count, per runner, is at least the reference's less the test cases removed between the reference's `tree` and the run's snapshot (`git diff` of the two). A pass closes the story with no further audit when the snapshot compared before the run equalled the one recorded in its `**Audit**` line, or when the whole-story audit a mismatch gives has passed. A recorded passing full run whose result stands (**Standing**) stands for the deferred run.
- **A failure.** A test the reference lists failing is pre-existing. Any other failing test is run alone by path (in a split run, as **Split runs** says): a failure there is a regression. Every pass there, known flaky or not, is followed by one runner run of that test's runner, once for all such tests of one runner, while the deferred run's result stands (**Standing**). Its pass names each such test flaky (**A flaky test**) and, with the deferred run's results for the other runners, is the deferred run's pass, the line giving that runner's counts from the runner run; its failure names the test order-dependent, a regression too. A passed count below the floor with no failing test marks the story blocked, naming the runner and both counts.
- **Every regression** is fixed, wherever its cause lies, in the story that took the run (in a batch, the lowest-numbered open story). For each regression a `Complete` story's change explains, the story that took the run writes a `missed-regression` signal on it; no rule edits a `Complete` story's status, criteria or `Evidence`.
  - The story's `**Audit**` line reads `fix due` from the failure, before the fix is made.
  - The fix's red is the failing test with its failure text from the deferred run, recorded `red: {failure text} — deferred full run, before the fix`; a red-pass red whose file the fix changed, or whose test file it changed, is retaken before the audit below, and the fix's red only when the fix changed its test file.
  - The fix rerun is the one **When the run is full** gives; its `**Test run**` line keeps the deferred run's reasons, which the audit's prompt and the `full run due` line need.
  - The fix is audited once, in a **scoped round** outside the rounds `do`'s **Audit rounds** counts, whose prompt holds the failing tests, their failure text and the fix's files, the files being in scope wherever they lie. Every scoped round writes a `missed-regression` signal on the story it is made in and counts in that story's `n findings fixed`.
  - A resumed `fix due` story, whose earlier session held the scoped round's inputs, retakes the reds and is audited as a whole story, which stands as its scoped round, as `do`'s resume bullet says.
  - When the scoped round passes, the `**Audit**` line is rewritten as `full run due` with a story snapshot taken after the fix, and the deferred run is taken again.
- **A second failure.** A retaken run that shows a regression not shown before starts another fix as **Every regression** says. A regression that fails again after its fix, or a scoped round that returns `fix needed` (not one `do` step 5 counts as a pass), marks the story blocked as `do`'s **Audit rounds** says.
- **A batch** takes one shared deferred run, with one run-length entry, only when a story of the batch closes its spec, once each story's audits are done, it is blocked, or it waits on the user. Every story of the batch waits for it, so none closes before it. A regression a blocked batch story explains blocks the batch's other stories too, listed under **Needs you** with it. In a worktree batch whose stories share files, a sibling's fix to a shared file gives the other story a whole-story audit.

## Reasons a full run records

`closes spec`, `small change`, `wide reach: {file} ({entry})`, `untested: {file}`, `deleted: {file}`, `renamed: {file}`, `merge conflict: {file}`, `order-dependent: {test}`, `deferred: {file}`, `audit: run too narrow`. The spec's run records `deferred: {file}` for each file any story of the spec maps `→ deferred full run`, read from their `**Test run**` lines. Only a small change's run records `audit: run too narrow`, when it settles an audit's Warning that the run was missing or too narrow; on any other story that Warning is settled by running the tests it names, targeted (`do` step 5).

For a targeted run the line records each changed code file and each test file the story added or changed, with the tests that run it, or `{file} → deferred full run` for a file that contributes no tests, and the auditor checks that mapping against the test tree; its reasons are its `flaky: {test}` and `pre-existing: {test}` names.
