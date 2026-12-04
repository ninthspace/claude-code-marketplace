# Review: cpm-next learns within each repository — epics

**Date**: 2026-12-04  
**Source**: docs/epics/62-01-epic-overlay-contract.md, docs/epics/62-02-epic-readers-apply-overlays.md, docs/epics/62-03-epic-do-learns-from-repeats.md, docs/epics/62-04-epic-library-learn-and-status.md, docs/epics/62-05-epic-walks-and-release.md, docs/epics/62-06-epic-user-checks.md  
**Reviewers**: Ren, Bella, Tomas  
**Findings**: 36 (5 critical, 23 warnings, 8 suggestions)

## Summary

The epics cover every Must Have, and the only `[user]` criterion is in the final epic, which nothing depends on. The faults were in three places.

- **Floors.** Three criteria had floors that cannot be met, because what they name does not exist after the change or never existed: a `version` hit in `do`, an unmarked `raised` signal, and a library amendment outside `docs/cpm/`.
- **Undefined value forms.** `**Step**` had no value form, while the build-step limit and the stale-step check depend on numbered items that are not headings.
- **Ordering.** Two removal searches ran before the epics that remove their hits.

Everything is fixed in the Pending stories, and no decision waits on the user.

## Findings

- **[Critical]** 🔄 **Ren**: the whole-skills search in 62-04 can run before 62-02 and 62-03 remove `retro` and `sweep` text  
  → 62-04 Story 2, criterion 4: the search fails, or gets narrowed to pass
- **[Critical]** 🔍 **Tomas** / 🔄 **Ren**: the `version` floor in 62-03 has no hit once the signal version is removed  
  → 62-03 Story 1, last criterion: `do` names `version` only at `do/SKILL.md:160,162`, both removed
- **[Critical]** 💻 **Bella**: the batch list and haiku route are named in ways `do` does not use  
  → 62-02 Story 2, criterion 2: **A batch** is a heading in `test-runs.md:106`; the list in `do` is unnamed (`do/SKILL.md:92-100`)
- **[Critical]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: `**Step**` has no value form, and build steps are numbered items, not headings  
  → 62-01 Story 1; 62-02 Story 3; 62-04 Story 2: the builder filter, check 4's limit and the stale-step flag cannot be applied
- **[Critical]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: removing the amendment form leaves it defined nowhere, while `consolidate.md:3` reads it  
  → 62-01 Story 2
- **[Warning]** 💻 **Bella**: the walk's floor needs an unmarked `raised` signal, and none exists  
  → 62-05 Story 1, criterion 1
- **[Warning]** 💻 **Bella**: in the plugin's repository, a promoted match has no overlay rule and would be raised again every run  
  → 62-03 Story 1
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: the `## Amendment` at `docs/cpm/library/lessons-learned.md:35` is both a lesson entry and an amendment  
  → 62-04 Story 1
- **[Warning]** 💻 **Bella** / 🔄 **Ren**: folding "as `consolidate.md` folds one" brings in its own approval question  
  → 62-04 Story 1
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: the stale `learn` row, line 10, the description and the `project`/`process` text in `library/SKILL.md` are untouched  
  → 62-04 Story 1
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: FR9's search across all of `cpm-next/` (`process`, `project |`, `cpm-next {version}`, `agents/`) has no owner, and `test-runs.md:102` keeps `(project)`  
  → 62-01 Story 2, 62-03 Story 1, 62-04 Story 2
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: the single-owner search runs before any reader exists, and drops `**Added**`  
  → 62-01 Story 1, last criterion
- **[Warning]** 💻 **Bella** / 🔄 **Ren**: builders are never asked to report `Applied:` lines  
  → 62-02 Story 2, criterion 4
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: no order is set between routing cases when several hold, a waiting candidate is undefined across runs, and a rejected overlay match has no rule  
  → 62-03 Story 1
- **[Warning]** 💻 **Bella** / 🔄 **Ren**: `do`'s discussion record has no writer row or form  
  → 62-01 Story 2, 62-03 Story 1
- **[Warning]** 💻 **Bella**: `status` must read installed plugin files and map overlay names to files  
  → 62-04 Story 2
- **[Warning]** 💻 **Bella** / 🔄 **Ren**: the walk's worktree at HEAD lacks the uncommitted build, and the FR7 case's location is unstated  
  → 62-05 Story 1
- **[Warning]** 🔄 **Ren**: 62-01's `retro` allowance contradicts 62-04's  
  → 62-01 Story 2, 62-04 Story 2
- **[Warning]** 🔄 **Ren**: the general `docs/library/` read still takes in `lessons-learned.md`  
  → 62-02 Stories 1 and 2
- **[Warning]** 🔄 **Ren**: `review`'s persona subagents never see `review` rules  
  → 62-02 Story 1
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: the start-up line depends on 62-04's definition, but 62-02 is not blocked by it  
  → 62-02
- **[Warning]** 🔍 **Tomas**: `review/SKILL.md:26`'s "retro observations" survives a search for `docs/retros/`  
  → 62-02 Story 1
- **[Warning]** 🔍 **Tomas**: the repository with no overlays is in no criterion  
  → 62-02
- **[Warning]** 🔍 **Tomas**: FR8's no-overlay and no answers, and a `plugin.json` that is not cpm-next's, are missing  
  → 62-03 Story 1
- **[Warning]** 🔍 **Tomas**: already-held and dropped items have no source action, a group spanning two overlays has none, and the rerun after a failed delete is unstated  
  → 62-04 Story 1
- **[Warning]** 🔍 **Tomas**: `docs/archive/retros/` is neither in nor out of scope  
  → 62-04 Story 1
- **[Warning]** 🔍 **Tomas**: the walk exercises neither the second run nor join, declined or multi-overlay cases, and does not re-run searches after fixes  
  → 62-05 Story 1
- **[Warning]** 🔍 **Tomas**: the root `README.md:97` still describes the sweep  
  → 62-05 Story 2
- **[Warning]** 🔍 **Tomas**: 62-06 passes when every answer is "leave for now", and it skips `docs/cpm/`  
  → 62-06 Story 1
- **[Suggestion]** 🔄 **Ren**: 62-05 Story 2 is not `low` effort  
  → 62-05 Story 2
- **[Suggestion]** 💻 **Bella** / 🔄 **Ren**: 62-05 Story 3 needs only Story 1  
  → 62-05 Story 3
- **[Suggestion]** 💻 **Bella** / 🔍 **Tomas**: an overlay rule's `**Source**` has no value form  
  → 62-01 Story 1
- **[Suggestion]** 💻 **Bella**: auditor `Applied:` lines repeat every round and sit outside its report format  
  → 62-02 Story 3
- **[Suggestion]** 💻 **Bella**: the start-up line runs the whole learn collection on every start  
  → 62-01 Story 1
- **[Suggestion]** 💻 **Bella** / 🔍 **Tomas**: `docs/maintenance/README.md:110`'s library `**Class**` entry is missed  
  → 62-05 Story 2
- **[Suggestion]** 💻 **Bella**: `do`'s small-change path writes criteria, so the readers table should cover it  
  → 62-01 Story 1
- **[Suggestion]** 🔄 **Ren**: `plan/SKILL.md:70` restates precedence, and `status` runs on haiku at low effort for heavier work  
  → 62-02 Story 1, 62-04 Story 2

## Remediation

- Fixed: 62-04 whole-skills search → narrowed to `library/` and `status/`; the release-wide search moved to 62-05 Story 4
- Fixed: `version` floor in 62-03 → the floor is now `**Signal**`, which finds the Signals section
- Fixed: batch list and haiku route → named as they stand in `do`, with the lone haiku builder covered
- Fixed: `**Step**` value form → `{file} → {heading}{ {n}}` with examples, and build steps defined in the contract
- Fixed: amendment form → kept in the contract for `consolidate`; only the retro and lesson entry forms move
- Fixed: walk floor → an unmarked recurring signal and the `docs/cpm/` amendment
- Fixed: promoted match in the plugin's repository → goes under **Found**, naming its discussion record
- Fixed: amendment inside a lessons-learned file → treated as a lesson entry
- Fixed: folding → happens inside the accepted group, with no separate approval
- Fixed: stale `library/SKILL.md` passages → a 62-04 Story 1 criterion removes them
- Fixed: FR9 search owner → 62-05 Story 4 runs it across all of `cpm-next/`; `test-runs.md`'s signal is in 62-03
- Fixed: single-owner search → `**Added**` added, and the search re-runs in 62-05 Story 4
- Fixed: builders' `Applied:` lines → requested in every builder route
- Fixed: routing order → cases checked in a stated order, a waiting candidate defined, and a rejected overlay match re-slugged
- Fixed: discussion record → `do` added as a writer, with its form, in 62-01 Story 2
- Fixed: `status` and plugin files → it reads the file the `**Step**` names under the plugin root, named in its read list
- Fixed: walk worktree → working-tree changes copied in, main tree status compared, all cases run in the worktree
- Fixed: `retro` allowance → each epic searches only its own files; release-wide reading in 62-05
- Fixed: `docs/library/` read → excludes files ending `lessons-learned.md`
- Fixed: `review` personas → given rules under **2. Review independently**
- Fixed: start-up line dependency → 62-02 blocked by 62-04
- Fixed: `retro` search → 62-02 searches `retro`, `lessons-learned` and `recurring signals`
- Fixed: repository with no overlays → passed over without a word, in 62-02's criteria
- Fixed: FR8 answers and `plugin.json` parsing → stated in 62-03
- Fixed: source actions → converted, already-held and dropped groups act alike; multi-overlay groups asked once; rerun stated
- Fixed: `docs/archive/retros/` → stated as not read
- Fixed: walk coverage → second and third `learn` walks, the further routing cases, and searches re-run after fixes
- Fixed: root README → covered in 62-05 Story 2
- Fixed: 62-06 → requires one accepted rule and checks `docs/cpm/`
- Fixed: 62-05 Story 2 effort → `low` removed
- Fixed: 62-05 Story 3 → blocked by Story 1 only
- Fixed: `**Source**` form → defined in 62-01 Story 1
- Fixed: auditor `Applied:` lines → follow the findings, carried once per story
- Not acted on: start-up line cost → the count is what makes the line useful; the presence test is left to the builder's judgement
- Fixed: maintenance `**Class**` entry → in 62-05 Story 2
- Fixed: small-change path → in the readers table
- Fixed: `plan` precedence sentence → refers to the contract; `status`'s model → Not acted on, `do` sets no effort for skills
