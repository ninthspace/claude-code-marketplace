# Walks and release 0.25.0

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — the walk's worktree carries the uncommitted build, `learn` is walked twice, the floors match real records, further routing cases are added, searches are re-run after fixes, the root README and the maintenance `**Class**` entry are covered, the release-wide FR9 and single-owner searches are added, Story 2's criterion is split, and Story 3 depends on Story 1 only (review 19)  
**Status**: Complete  
**Blocked by**: Epic 62-02-epic-readers-apply-overlays, Epic 62-03-epic-do-learns-from-repeats, Epic 62-04-epic-library-learn-and-status  
**Lessons**: docs/library/01-library-lessons-learned.md → "A control is only a control once you have watched it fail, and read why" (Story 1), docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 2), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 3), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 4), docs/library/01-library-lessons-learned.md → "A sweep that reads this repository's own text will read its prose and its planted controls" (Story 4)

The walk records live in `{git common dir}/cpm-next/checks/62/` (from `git rev-parse --path-format=absolute --git-common-dir`), called the checks directory below.

## Walks over the final text
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR16  
**Effort**: high  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 3 (3 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.69s; claude plugin test cpm-next-models: 20 passed, 0 failed in 1.33s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 6.42s; claude plugin test whats-next: 35 passed, 0 failed in 1.01s — tree da3bbab0e127e0e56e96ff32a966bdff43bf74db — untested: cpm-next/skills/do/SKILL.md, cpm-next/skills/library/SKILL.md, cpm-next/skills/status/SKILL.md — cpm-next/skills/do/SKILL.md, cpm-next/skills/library/SKILL.md, cpm-next/skills/status/SKILL.md → deferred full run  
**Audit**: pass (2026-12-04), 3 findings fixed

**Signal**: rule-reads-two-ways — project — the N3 fix said an item an overlay rule states is never dropped, while **Already held** still asked for the same `**Class**`, so an item a rule of another class states had neither route (cpm-next/skills/library/SKILL.md:47 against :48; audit 1) — cpm-next 0.24.0 — recurs: docs/epics/62-02-epic-readers-apply-overlays.md → Story 1 → rule-reads-two-ways (two sentences of one skill giving one input two readings) — raised 2026-12-04 — promoted 2026-12-04  
**Signal**: fix-not-carried-through — project — the walks' fixes changed text that Complete criteria and Evidence lines in 62-01, 62-03 and 62-04 described, and those were not updated (audit 1) — cpm-next 0.24.0 — recurs: docs/epics/60-03-epic-release-0-23.md → Story 1 → fix-not-carried-through (a change made at one place and not carried to the records that state it) — raised 2026-12-04 — promoted 2026-12-04  
**Signal**: evidence-unrecorded — project — criterion 4's Evidence cited a second search pass whose output was not kept (audit 1) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show" (evidence claiming a run with no record) — promoted 2026-12-26

**Acceptance Criteria**:

- `library learn` is followed by hand, from the source `cpm-next/skills/library/SKILL.md` (not the installed copy), on a disposable `git worktree` of this repository at a recorded HEAD.
  - Every changed and untracked file of the working tree is copied into the worktree first, so it holds the uncommitted build and records.
  - `git status --porcelain` of the main working tree, recorded before and after, is identical.
  - `learn.md` in the checks directory records the items collected by kind, with counts compared against an independent `grep` of the same sources; the groups and their proposed outcomes; the answer given at each per-overlay question; the files written and deleted in the worktree; and the amendment handled.
  - Floor: the collected items include at least one entry from `docs/library/01-library-lessons-learned.md`, the `## Amendment` in `docs/cpm/library/lessons-learned.md`, one retro observation, and one recurring signal with no mark.

  `[manual]`
  - Evidence: walked library **Learn** from the source on worktree /private/tmp/claude-501/s/972097549464/scratchpad/walk62 at HEAD 6a1ffed (checks/62/worktree.txt), every changed and untracked file copied in and both deletions applied (cmp found no mismatch); main `git status --porcelain` before and after identical (checks/62/porcelain-before.txt, 17 lines). /Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/learn.md Walk 1: 492 items — 19 entries in 01-library-lessons-learned.md, 2 in docs/cpm/library/lessons-learned.md (1 entry and its `## Amendment — 2026-08-13 (via retro)`), 0 amendments elsewhere, 374 unretired observations of 404 (30 retired) in 35 retros, 97 unmarked recurring signals; grep/awk counts identical on every figure; 24 groups (18 rules, 6 drops); answers per overlay (plan accepted with group 18 moved to do, do accepted, review left for now, drops accepted); 23 rules written to docs/overlays/{plan,do,review,auditor}.md, 36 files deleted; the amendment deleted as an entry of its lessons-learned file, its rule carried in do.md's "A pass is believed only once the wrong reason for it is ruled out" — red: n/a — static

- `learn` is then walked a second time on the same worktree. It proposes nothing already converted, and it reports "nothing to collect" for each source it emptied. A third walk, in which one delete is undone, finds that group's rules already held and acts only on the source `[manual]`
  - Evidence: /Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/learn.md Walk 2 collects 2 items, both of left-for-now group 19 (O339, 62-02:22), nothing already converted; "Second re-walk" N1: step 1 as fixed names each emptied source (docs/library/02–04, docs/archive/epics/, docs/quick/) as holding nothing to collect. Walk 3: O329 restored into retro 55, both group-13 rules found held (plan.md, review.md), O329 deleted again, overlay md5 sums unchanged — red: n/a — static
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
  - Evidence: /Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/routes.md walks all ten cases in the worktree on real signals (61-01:22/:62, do.md:11, 62-02:22 raised, 49-03:18/51-02:17/55-05:18, 61-01:21 with its rule deleted, 61-02:21/:120, do.md:3 and an added When-to-stop rule), each with input, the deciding do/SKILL.md sentence and its control taking the next route; worktree status before and after identical (86 lines) — red: n/a — static

- Each walk's evidence names every point where the text gave no route, or two. Each such point is fixed in the source and walked again, and the searches in Epics 62-01 to 62-04 that cover the fixed file are run again, before the story closes `[manual]`
  - Evidence: learn.md Gaps 1–17 and routes.md G1–G13 fixed in cpm-next/skills/library/SKILL.md (**Learn**), cpm-next/skills/do/SKILL.md (**Signals**, **Finishing**), cpm-next/shared/artifacts.md (**Step**, **Source**, mark placement, `Applied:`, declined sentence) and cpm-next/skills/status/SKILL.md:30; re-walked ("Re-walk on the fixed text" in both records: all 30 routed), the 3 new points it raised (N1–N3) fixed and walked again ("Second re-walk": remaining gaps none); the 62-01 S3, 62-01 contract, 62-03 and 62-04 searches run again over the fixed files (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/searches-rerun.txt, and after the last fix /Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/searches-rerun-2.txt); the criteria and Evidence lines of Complete stories that the fixes changed carry `**Inline change**` lines (62-01 Story 1, 62-03 Story 1, 62-04 Stories 1 and 2), no hit describing a removed mechanism; the walk also found 62-02 Story 1's `recurs:` naming Story 2 for a Story 3 signal, corrected — red: n/a — static

## Docs, versions and maintenance
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR14, FR15  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 3 (3 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.62s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.63s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.53s; claude plugin test whats-next: 35 passed, 0 failed in 0.62s — tree 631eae6166b28128682667d679dc1388c62a4a26 — untested: cpm-next/.claude-plugin/plugin.json, .claude-plugin/marketplace.json — cpm-next/.claude-plugin/plugin.json, .claude-plugin/marketplace.json → deferred full run    
**Audit**: pass (2026-12-04), 1 finding fixed

**Signal**: spec-drift — project — the maintenance overlay entry met the story's wording but not FR15's "the path, the `## {rule title}` entries, and the field lines", which the criterion had dropped (docs/maintenance/README.md:102; audit 1) — cpm-next 0.24.0 — recurs: docs/epics/62-04-epic-library-learn-and-status.md → Story 2 → spec-drift (a criterion that says less than its requirement) — raised 2026-12-04 — promoted 2026-12-26

**Acceptance Criteria**:

- `cpm-next/README.md` **How cpm-next learns** describes overlays, the repeat routes and the plugin's-repository route. A 0.25.0 **What changed** entry and upgrade note tell an existing user three things:
  - to run `/cpm-next:library learn` in each repository, expecting one long session and large overlays at first;
  - that `~/.claude/cpm-next/repos.txt` is no longer read and can be deleted;
  - that until `learn` runs, the repository's lessons are not read.

  `[manual]`
  - Evidence: read cpm-next/README.md:14-31 — **How cpm-next learns**: overlays (:18, files, readers, `Applied:`, precedence), the four repeat routes (:20-25), the plugin's-repository route (:27), `library learn` (:29); 0.25.0 entries :162-167; **Upgrading to 0.25.0** :238-240 tells the user to run `/cpm-next:library learn` in each repository expecting one long session and large overlays at first, that `~/.claude/cpm-next/repos.txt` is no longer read and can be deleted, and that until it runs the repository's lessons are not read — red: n/a — static

- The version is 0.25.0 in `cpm-next/.claude-plugin/plugin.json` and in `.claude-plugin/marketplace.json` `[manual]`
  - Evidence: read cpm-next/.claude-plugin/plugin.json:4 and .claude-plugin/marketplace.json:46 (the cpm-next entry) — both `"version": "0.25.0"`; both parse as JSON — red: n/a — static
- Neither manifest's description, nor the root `README.md`'s cpm-next passage, names a sweep, `process` failures or cross-repository learning, and the root README describes overlays. A search of `cpm-next/README.md`, the root `README.md` and both manifests for `sweep`, `fixed.md` and `repos.txt` finds hits only in `cpm-next/README.md`'s **What changed** and upgrade notes. Floor: the 0.25.0 upgrade note names `repos.txt` `[manual]`
  - Evidence: ran `grep -n -i -E 'sweep|fixed\.md|repos\.txt'` over cpm-next/README.md, README.md, cpm-next/.claude-plugin/plugin.json and .claude-plugin/marketplace.json — no hit in the root README or either manifest; cpm-next/README.md hits at :83, 92, 95, 96, 129-135, 145-148, 165, 167 (the version log of **What changed**, under its **Additions** list) and :176, 184, 220, 228, 240 (upgrade notes), none in **How cpm-next learns** or the skills table; `grep -n -i -E 'process|cross-repo|across repo|other repositories'` over README.md and both manifests finds nothing; manifests' library description now reads "reference documents, and converting what a repository has learned into its own overlay rules"; the root README describes overlays at :15 and :97 (**Overlays.**); floor: :240 names `repos.txt` — red: n/a — static
- `docs/maintenance/README.md` changes:
  - it drops the entries on the sweep's repository list, what the sweep reads of a lesson, and the fixed list and issue draft;
  - it removes `sweep.md` from the on-demand files entry;
  - it moves the plugin's-own-repository test to `do`;
  - it rewrites the `**Signal**` contract string without the `process` field and version;
  - it replaces "`**Class**` in library lessons and amendments" with the overlay `**Class**`;
  - it adds `docs/overlays/` to the folders the mods do not read, and adds an overlay entry.

  `[manual]`
  - Evidence: read docs/maintenance/README.md — the sweep's repository list, what the sweep reads of a lesson, and the fixed list and issue draft entries are gone; :105 on-demand files no longer lists `sweep.md`; :104 **The plugin's own repository** gives the test as `do` (**Signals**) states it; :110 gives the `**Signal**` string as the contract's form without the `process` field or version, and "`**Class**` in overlay rules"; :109 adds `docs/overlays/` to the folders the mods do not read; :102 **Overlay files** is the overlay entry (path, `## {rule title}` entries, the `**Step**`, `**Class**`, `**Added**`, `**Source**` and `**Reworded**` lines, and who reads each), with :103 **Overlay steps** — red: n/a — static

## The guides
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR18  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 3 (3 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.55s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.58s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.65s; claude plugin test whats-next: 35 passed, 0 failed in 0.63s — tree 623a7ecc139a525ce61d29c4dac0fd354e36aa77 — untested: cpm-next-training-guide.html, cpm-next-onboarding.html, cpm-next-presentation.html — cpm-next-training-guide.html, cpm-next-onboarding.html, cpm-next-presentation.html → deferred full run    
**Audit**: pass (2026-12-04), 2 findings fixed

**Signal**: fix-not-carried-through — project — the onboarding epic example cited `docs/overlays/do.md` in a `**Lessons**` line, which `plan` fills only from the plan overlay, while the training guide's example was carried over correctly (cpm-next-onboarding.html:305; audit 1) — cpm-next 0.24.0 — recurs: docs/epics/60-03-epic-release-0-23.md → Story 1 → fix-not-carried-through (a guide left describing the old form at one of its places) — raised 2026-12-04 — promoted 2026-12-04

**Acceptance Criteria**:

- `cpm-next-training-guide.html`, `cpm-next-onboarding.html` and `cpm-next-presentation.html` describe overlays, the repeat routes and `library learn` in place of the sweep, the fixed list and retros. A search of each for `sweep`, `fixed.md`, `repos.txt`, `retro` and `process` is read hit by hit, and no hit describes them as current behaviour. Floor: each file names `docs/overlays/` `[manual]`
  - Evidence: read the three guides' changed sections (training guide: contents, header 0.25.0, skills table, per-project setup, Where things live, fields and signals, new **Overlays** subsection, plan/review/do/library/status cards, signals and recurrence, Finishing, FAQ, cheat sheet; onboarding: version, skills table, epic example, plan and status slides, How it learns, cheat sheet; presentation: version, plan and library cards, artefacts chain, How it learns slide, summary); `grep -n -i -E 'sweep|fixed\.md|repos\.txt|retro|process'` read hit by hit — training guide 19 lines, onboarding 4, presentation 2, each either `learn`'s input or deletion of retros and lessons, a statement of the removal (training guide FAQ :1499-1504), or an OS or test process (:1063, :1120, :1163); none describes them as current behaviour; html.parser finds no unclosed or stray tag in any; floor: `docs/overlays/` in training guide 13 times, onboarding 5, presentation 4 — red: n/a — static

## Release checks
**Story**: 4  
**Status**: Complete  
**Blocked by**: Story 2  
**Satisfies**: FR1, FR9, NFR2, NFR3  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 0 (0 full, 0 targeted) — none; closes epic: the full run at tree 623a7ecc139a525ce61d29c4dac0fd354e36aa77 (Story 3's last, 179 passed, 0 failed) stands, only the epic doc changed since  
**Audit**: pass (2026-12-04)

**Acceptance Criteria**:

- FR9's search over all of `cpm-next/`, `agents/` included, with `cpm-next/README.md`'s **What changed** and upgrade notes excluded: each of `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process`, `project |`, `cpm-next {version}` and `retros/` is read hit by hit, and no hit describes a removed mechanism. Floors: `cpm-next {version}` finds the contract's `**Started**` field, and `retros/` finds `library` **Learn** `[manual]`
  - Evidence: ran the search over cpm-next/ (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/fr9-search.txt), cpm-next/README.md hits taken only before its **What changed** heading (:31): none there; the other hits read one by one: `process` — an OS or test process (shared/artifacts.md:198, do/watch.md:13, :31, :32, :44, :45, do/SKILL.md:133) and the roster's "process, delivery" persona (agents/roster.yaml:136, :138); `retros/` — plan/SKILL.md:30 leaving `docs/retros/` out, library/SKILL.md:33, :39, :42, :63 Learn reading, converting and removing retros; `cpm-next {version}` — shared/artifacts.md:201 (`**Started**`) and :244 (`**Added**`); `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `project |` — no hit; none describes a removed mechanism; floors: `cpm-next {version}` finds the `**Started**` field at :201, `retros/` finds library **Learn** at :39 — red: n/a — static
- Epic 62-01 Story 1's single-owner search is run again, over all of `cpm-next/`, with the same terms and floor. Every reader's hit refers to the contract and restates none of its rules `[manual]`
  - Evidence: ran the four terms over cpm-next/ (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/single-owner.txt): definitions only in shared/artifacts.md (:239 `# Overlay:`, :244 and :253 `**Added**`, :246 and :255 `**Reworded**`, :273 `overrides {skill}`); reader hits do/SKILL.md:169 (finds a promoted signal's rule by its `**Source**` or `**Reworded**` line "in the contract's reference forms"), :219 (appends a `**Reworded**` line "in the contract's form") and library/SKILL.md:54 (creates a missing file "with its `# Overlay: {name}` header", the form in the contract's **Overlays**) each name the contract's form and restate no rule of it; floor: the contract hit for each term — red: n/a — static
- The NFR2 search of the lines this spec added in `cpm-next/skills/`, `cpm-next/shared/` and `cpm-next/agents/` (the diff against 566e6c4) for `removed`, `no longer`, `used to`, `previously`, `instead of`, `sweep`, `fixed list` and `retro` is read hit by hit, and no hit is history. Control: the same search over a scratch copy with one planted history sentence finds it `[manual]`
  - Evidence: `git diff 566e6c4 -U0` over cpm-next/skills, cpm-next/shared and cpm-next/agents, 163 added lines (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/nfr2-added.txt); the eight terms give 15 hits (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/nfr2-hits.txt), read one by one: Learn's inputs and removals (retro observations, emptied files, "about code since removed", an amendment's block removed on folding), routing ("joins that candidate instead of becoming another"), an older reference form being read, and a control removed in the contract's example signal; none is history. Control: in a scratch worktree at 566e6c4 holding the current files, one planted sentence "The sweep used to read every listed repository before this release removed it." in status/SKILL.md was found by the same search (16 hits; /Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/nfr2-control.txt) — red: n/a — static
- `claude plugin test cpm-next`, `claude plugin test cpm-next-progress`, `claude plugin test whats-next`, `claude plugin validate cpm-next` and `claude plugin validate .` pass, cited as a regression guard only `[manual]`
  - Evidence: ran `claude plugin test cpm-next` 15 passed, 0 failed; `claude plugin test cpm-next-progress` 109 passed, 0 failed; `claude plugin test whats-next` 35 passed, 0 failed; `claude plugin validate cpm-next` and `claude plugin validate .` "Validation passed" (/Users/chris/Work/git/claude-code-marketplace/.git/cpm-next/checks/62/release-checks.txt), cited as a regression guard only — red: n/a — static

### Walks
**Task**: 1.1  
**Description**: the learn walks on a worktree holding the build, and the do routing walk with controls  
**Status**: Complete

### Release
**Task**: 2.1  
**Description**: cpm-next README, root README, manifests, maintenance README  
**Status**: Complete

### Guides
**Task**: 3.1  
**Description**: the three HTML guides  
**Status**: Complete

### Checks
**Task**: 4.1  
**Description**: release-wide FR9 and single-owner searches, history search with its control, plugin tests and validation  
**Status**: Complete

---
