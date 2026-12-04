# Walks and release 0.25.0

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — the walk's worktree carries the uncommitted build, `learn` is walked twice, the floors match real records, further routing cases are added, searches are re-run after fixes, the root README and the maintenance `**Class**` entry are covered, the release-wide FR9 and single-owner searches are added, Story 2's criterion is split, and Story 3 depends on Story 1 only (review 19)  
**Status**: Pending  
**Blocked by**: Epic 62-02-epic-readers-apply-overlays, Epic 62-03-epic-do-learns-from-repeats, Epic 62-04-epic-library-learn-and-status  
**Lessons**: docs/library/01-library-lessons-learned.md → "A control is only a control once you have watched it fail, and read why" (Story 1), docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 2), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 3), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 4), docs/library/01-library-lessons-learned.md → "A sweep that reads this repository's own text will read its prose and its planted controls" (Story 4)

The walk records live in `{git common dir}/cpm-next/checks/62/` (from `git rev-parse --path-format=absolute --git-common-dir`), called the checks directory below.

## Walks over the final text
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR16  
**Effort**: high

**Acceptance Criteria**:

- `library learn` is followed by hand, from the source `cpm-next/skills/library/SKILL.md` (not the installed copy), on a disposable `git worktree` of this repository at a recorded HEAD.
  - Every changed and untracked file of the working tree is copied into the worktree first, so it holds the uncommitted build and records.
  - `git status --porcelain` of the main working tree, recorded before and after, is identical.
  - `learn.md` in the checks directory records the items collected by kind, with counts compared against an independent `grep` of the same sources; the groups and their proposed outcomes; the answer given at each per-overlay question; the files written and deleted in the worktree; and the amendment handled.
  - Floor: the collected items include at least one entry from `docs/library/01-library-lessons-learned.md`, the `## Amendment` in `docs/cpm/library/lessons-learned.md`, one retro observation, and one recurring signal with no mark.

  `[manual]`

- `learn` is then walked a second time on the same worktree. It proposes nothing already converted, and it reports "nothing to collect" for each source it emptied. A third walk, in which one delete is undone, finds that group's rules already held and acts only on the source `[manual]`
- `routes.md` in the checks directory walks `do`'s source **Signals** and **Finishing** on real signals from this repository. All cases run in the walk's worktree, where the converted overlays exist. The cases:
  - an FR6 candidate where the plugin's-repository test fails (the `plugin.json` renamed in the worktree);
  - the same signal with the test passing (FR8);
  - a repeat against an overlay rule (FR7);
  - a match on a waiting candidate, including one raised in an earlier run;
  - a match on a declined signal;
  - a match on a promoted signal whose rule is deleted (FR5);
  - a candidate proposing rules in two overlays;
  - a signal matching both an overlay rule and a declined signal, which shows the order;
  - the auditor reading a `do` build-step rule and a `do` non-build rule (FR13);
  - an overlay rule that departs from a stop rule, reported with its override note (FR1, FR3).

  Each case records its input, the route the text gives, and its control: the same input with the deciding fact removed, shown taking the next route in order `[manual]`

- Each walk's evidence names every point where the text gave no route, or two. Each such point is fixed in the source and walked again, and the searches in Epics 62-01 to 62-04 that cover the fixed file are run again, before the story closes `[manual]`

## Docs, versions and maintenance
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR14, FR15

**Acceptance Criteria**:

- `cpm-next/README.md` **How cpm-next learns** describes overlays, the repeat routes and the plugin's-repository route. A 0.25.0 **What changed** entry and upgrade note tell an existing user three things:
  - to run `/cpm-next:library learn` in each repository, expecting one long session and large overlays at first;
  - that `~/.claude/cpm-next/repos.txt` is no longer read and can be deleted;
  - that until `learn` runs, the repository's lessons are not read.

  `[manual]`

- The version is 0.25.0 in `cpm-next/.claude-plugin/plugin.json` and in `.claude-plugin/marketplace.json` `[manual]`
- Neither manifest's description, nor the root `README.md`'s cpm-next passage, names a sweep, `process` failures or cross-repository learning, and the root README describes overlays. A search of `cpm-next/README.md`, the root `README.md` and both manifests for `sweep`, `fixed.md` and `repos.txt` finds hits only in `cpm-next/README.md`'s **What changed** and upgrade notes. Floor: the 0.25.0 upgrade note names `repos.txt` `[manual]`
- `docs/maintenance/README.md` changes:
  - it drops the entries on the sweep's repository list, what the sweep reads of a lesson, and the fixed list and issue draft;
  - it removes `sweep.md` from the on-demand files entry;
  - it moves the plugin's-own-repository test to `do`;
  - it rewrites the `**Signal**` contract string without the `process` field and version;
  - it replaces "`**Class**` in library lessons and amendments" with the overlay `**Class**`;
  - it adds `docs/overlays/` to the folders the mods do not read, and adds an overlay entry.

  `[manual]`

## The guides
**Story**: 3  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR18

**Acceptance Criteria**:

- `cpm-next-training-guide.html`, `cpm-next-onboarding.html` and `cpm-next-presentation.html` describe overlays, the repeat routes and `library learn` in place of the sweep, the fixed list and retros. A search of each for `sweep`, `fixed.md`, `repos.txt`, `retro` and `process` is read hit by hit, and no hit describes them as current behaviour. Floor: each file names `docs/overlays/` `[manual]`

## Release checks
**Story**: 4  
**Status**: Pending  
**Blocked by**: Story 2  
**Satisfies**: FR1, FR9, NFR2, NFR3

**Acceptance Criteria**:

- FR9's search over all of `cpm-next/`, `agents/` included, with `cpm-next/README.md`'s **What changed** and upgrade notes excluded: each of `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process`, `project |`, `cpm-next {version}` and `retros/` is read hit by hit, and no hit describes a removed mechanism. Floors: `cpm-next {version}` finds the contract's `**Started**` field, and `retros/` finds `library` **Learn** `[manual]`
- Epic 62-01 Story 1's single-owner search is run again, over all of `cpm-next/`, with the same terms and floor. Every reader's hit refers to the contract and restates none of its rules `[manual]`
- The NFR2 search of the lines this spec added in `cpm-next/skills/`, `cpm-next/shared/` and `cpm-next/agents/` (the diff against 566e6c4) for `removed`, `no longer`, `used to`, `previously`, `instead of`, `sweep`, `fixed list` and `retro` is read hit by hit, and no hit is history. Control: the same search over a scratch copy with one planted history sentence finds it `[manual]`
- `claude plugin test cpm-next`, `claude plugin test cpm-next-progress`, `claude plugin test whats-next`, `claude plugin validate cpm-next` and `claude plugin validate .` pass, cited as a regression guard only `[manual]`

### Walks
**Task**: 1.1  
**Description**: the learn walks on a worktree holding the build, and the do routing walk with controls  
**Status**: Pending

### Release
**Task**: 2.1  
**Description**: cpm-next README, root README, manifests, maintenance README  
**Status**: Pending

### Guides
**Task**: 3.1  
**Description**: the three HTML guides  
**Status**: Pending

### Checks
**Task**: 4.1  
**Description**: release-wide FR9 and single-owner searches, history search with its control, plugin tests and validation  
**Status**: Pending

---
