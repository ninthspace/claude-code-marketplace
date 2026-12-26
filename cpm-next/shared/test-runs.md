# Test runs

How `do` chooses, records and reuses the test runs of a story. `do` and the `auditor` read this file; the `**Test run**` and `**Audit**` fields it fills are defined in `artifacts.md`. The rules of a full run that is due are in `full-runs.md`, which `do` reads then; an auditor opens it for a small change only, not in another story's scoped round.

A run is **full** (every test of every runner the project's test command runs) or **targeted** (the set below). A **runner run** is every test of one runner the project's test command runs; it is recorded as `full` when the command runs one runner, which makes it a full run, and otherwise as `targeted`, its mapping `{runner}: every test`. Every run of a story is targeted, its fix reruns included, except the deferred full run of a story that closes its spec, a small change's runs (**When the run is full**), and the runner runs a full run's failures take. The only other full run is a spec's reference run (`do`'s `watch.md`, **Run lengths**).

**The pinned reference.** A spec's reference, one recorded full run, is the entry in `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}` for a small change), and a test it lists failing is **pre-existing**.

## The targeted set

- the tests its `Evidence` lines cite;
- the test files the story added or changed;
- the files on the story's `**Independent tests**` line, in either build mode;
- for each changed code file (any file that is not exempt, below), the tests that run it: tests that call it, or reach it through one caller, directly or by the name the framework resolves it by (a route's URL or name, a view name, a component tag, a command signature, an event it handles), and tests that iterate its directory, namespace or registry (architecture tests, snapshot and route-list sweeps).

A test that fakes or mocks the file does not run it. Tests are selected by file path, never by a name filter.

On every story, a changed file of wide reach, an untested, deleted or renamed code file, and a file a merge conflict's resolution changed contribute no tests to the set; the `**Test run**` line maps each `{file} → deferred full run`. A wide-reach file's own tests are not listed for that file. The set still holds the tests the `Evidence` lines cite and the test files the story added or changed. A story other than a small change whose set holds none of the above has no targeted set: it takes no run before its audit and records `none` with its mapping.

## When the run is full

A story takes a full run, its deferred full run (`full-runs.md`), only when one of these holds:

- **closes spec**: the story closes its spec: at its step 4 run, every other story of every epic whose prefix is the spec's number, leaving out `Superseded` and `Withdrawn` epics, is `Complete`, has only `[user]` criteria (or criteria treated as `[user]`) left, or is in its batch. A `00-` epic, and a legacy flat `{nn}-epic-` file, count as their own spec;
- **small change**: the work is a small change (`docs/quick/`). Its every run is full, fix reruns included, its failures sorted as `full-runs.md` (**A failure**) says, and its run before the audit stands for the deferred run while its result stands.

A story whose diff holds no non-exempt file takes the deferred full run only when it closes its spec and no recorded passing full run stands for it (`full-runs.md` **A pass**).

A batch that holds a story closing its spec takes one shared deferred run. Every story of the batch waits for it, so none closes before it.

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

Each run takes a snapshot: a watched run (`do`'s `watch.md`) at its start, compared again at its end, a difference in a file that is neither exempt nor test output (below), nor a batch sibling's own path that `full-runs.md` (**The deferred full run**) lets change during it, leaving its result not standing; any other run after it.

- **Its hash.** The snapshot is the git tree ID of the working tree, every file git does not ignore: with `GIT_INDEX_FILE` set to a path outside the working tree (in the run directory), holding a copy of the index (`git rev-parse --git-path index`, resolved before the variable is set) or, when there is no index, a path that does not exist yet, which git creates, run `git add -A` and then `git write-tree`, which gives the `{hash}`. The real index is never touched. A commit changes no file, so it leaves the hash as it was.
- **Test output.** A file a run writes that git does not ignore is part of the snapshot but is test output, not story work: it is neither a changed code file for the targeted set and the `untested` reason nor a reason a story is not `none`, and one that a red pass rewrites makes the result stale, so a project ignores it.
- **Standing.** A result stands while `git diff --no-renames --name-only {recorded} {fresh}` lists no path that is not exempt. A snapshot that was not recorded, or whose `{hash}` `git cat-file -t` does not give as a `tree`, never stands, and none stands while `git submodule foreach --quiet --recursive 'git status --porcelain'` prints anything, since the tree records a submodule only by its checked-out commit; a run taken while it prints anything records its snapshot as `none`, which never stands.

The **story snapshot** covers only the story's own paths: each changed code file and each test file the story added or changed, which its `**Test run**` mapping lists as left-hand sides, as `{path} {blob hash}` lines (`git hash-object`; `deleted` for a path that no longer exists), sorted and hashed with `git hash-object --stdin`, and it too holds across a commit. The deferred run's `**Test run**` line keeps that mapping after its reasons, so a resumed run recomputes the snapshot from the line and compares it with the one in the `**Audit**` line.

## An open story's independent tests

A failing test in a file on the `**Independent tests**` line of a story not yet Complete belongs to that story, and every rule in this file, in `full-runs.md` and in `do` that reads a failure sorts it by this one first. In a run that covers that story (its own targeted or deferred run, or a batch's shared deferred run) it is a failure of the run, fixed in that story. In any other run it is set aside: it is not pre-existing, not a regression another story must fix, and not a failure that keeps that run from passing, and it takes no run alone by path and no flaky or order-dependent check. That story closes only when its own independent tests pass.

## A flaky test

A test named flaky (**A failing targeted run**, or `full-runs.md` **The deferred full run**) is named so by `flaky: {test}` among the reasons of that run's `**Test run**` line and under **Found**. It is **known flaky** while it was named flaky earlier in this `do` run, or a `**Test run**` line of an epic of the same spec, or of the same `docs/quick/` record, carries `flaky: {test}` for it. A test a split run fails is judged by `full-runs.md` (**Split runs**) before this section. A rewritten `**Test run**` line keeps every `flaky: {test}` the story's earlier lines carried.

## A failing targeted run

A targeted run that fails or errors in a test the story did not add or change and that is not on its `**Independent tests**` line runs that test alone by path, before any fix:

- A pass names it flaky (**A flaky test**), and the run counts it as passed.
- A failure the reference lists failing is pre-existing: the run's line records `pre-existing: {test}` among its reasons, `do` names it under **Found**, and it is left.
- Any other failure is the story's to fix, wherever its cause lies, each rerun a fix rerun.

A run whose only failures are flaky or pre-existing passes. A failure in a test the story added or changed, or in a test on its own `**Independent tests**` line, is fixed in the story, with no run alone.

## Reasons a full run records

`closes spec`, `small change`, `wide reach: {file} ({entry})`, `untested: {file}`, `deleted: {file}`, `renamed: {file}`, `merge conflict: {file}`, `order-dependent: {test}`, `deferred: {file}`, `audit: run too narrow`. The spec's run records `deferred: {file}` for each file any story of the spec maps `→ deferred full run`, read from their `**Test run**` lines. Only a small change's run records `audit: run too narrow`, when it settles an audit's Warning that the run was missing or too narrow; on any other story that Warning is settled by running the tests it names, targeted (`do` step 5).

For a targeted run the line records each changed code file and each test file the story added or changed, with the tests that run it, or `{file} → deferred full run` for a file that contributes no tests, and the auditor checks that mapping against the test tree; its reasons are its `flaky: {test}` and `pre-existing: {test}` names.
