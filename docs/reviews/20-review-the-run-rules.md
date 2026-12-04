# Review: The run rules

**Date**: 2026-12-04  
**Source**: docs/epics/63-01-epic-the-run-rules.md  
**Reviewers**: Jordan, Margot, Casey — reused from the challenge: architect  
**Findings**: 24 (3 critical, 18 warnings, 3 suggestions)

## Summary

The split and dependency order hold, and every Must Have is named by a story here or in 63-02. The criteria left out passages the new rules depend on, and several controls could not fail against the real files. The walk could not test the closing run, because no 62-02 story closes spec 62. All of these are fixed in the epic. One Critical reaches back into the spec: the reference is identified by a commit, but `do` runs on uncommitted trees. That one is listed for `/cpm-next:plan`. No overlay rules applied (the repository has none).

## Findings

- **[Critical]** 🏗️ **Margot**: an ancestor commit does not identify the tree that ran, since `do` leaves commits to the user (`do/SKILL.md:106`); a small change's run or another spec's closing run in the same checkout can pass while listing spec 63's uncommitted regressions as failing, and become its reference  
  → Story 2, the reference criterion: FR3 needs the reference fixed when the spec starts
- **[Critical]** 🏗️ **Margot**: "an entry that passed" lets a runner run's entry, which covers one runner, be the reference, and "passed" can mean zero failures or **A pass**  
  → Story 2, the reference criterion
- **[Critical]** 🧪 **Casey**: the reference's control (a failing `spec 63` entry) is already excluded by failing, so it cannot show the "belongs to no story of that spec" clause removed; nothing covers a failing reference entry  
  → Story 2, the reference criterion
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 🏗️ **Margot**: the `closes epic` control greps only `test-runs.md` and misses the phrase "closes its epic" (`test-runs.md:24`, `do/SKILL.md:72`, `:95`); FR1's grep over every rule directory is in no story  
  → Story 2 criterion 1, Story 5
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: "FR8's sentence on 0.25.0 lines" points at no passage of `test-runs.md`  
  → Story 2 criterion 1
- **[Warning]** 🧪 **Casey**: `test-runs.md:30` makes a story with no targeted set rerun full and a wide-reach fix make the story full, and no criterion covers it  
  → Story 2
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 🏗️ **Margot**: no criterion has the spec's run record every story's `→ deferred full run` mappings, or says which run records `audit: run too narrow`  
  → Story 2
- **[Warning]** 🧪 **Casey** / 🏗️ **Margot**: FR8's "an entry with no spec, commit or pass field is no spec's reference" is in no story, and every entry in this repository's store has that form  
  → Story 2
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: the `order-dependent` grep hits **An open story's independent tests** (`test-runs.md:72`), which nothing asks to change  
  → Story 5
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 🏗️ **Margot**: no 62-02 story closes spec 62, so the walk never reaches FR1's full-run case; the three stories share one batch run, so summing rows overcounts  
  → Story 1
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 🏗️ **Margot**: `.git/cpm-next/checks/` fails in a worktree; the timing proof cannot be checked afterwards; "Story 1's commit" may not exist  
  → Story 1 criterion 1, Story 5 criterion 4
- **[Warning]** 🧪 **Casey**: check 8 already says what Story 4's criterion asks (`auditor.md:54`), so the criterion cannot fail  
  → Story 4 criterion 2
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: FR5's floor (two regressions from two `Complete` stories give two signals and one cycle) is replaced by another, and the passed-count floor's removed cases have no source  
  → Story 2 criterion 5
- **[Warning]** 🧪 **Casey** / 🏗️ **Margot**: "every rule FR6 lists is stated once" names no rules  
  → Story 3 criterion 6
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 🏗️ **Margot**: step 4 (`do/SKILL.md:72`), the audit prompt's run lines (`:145`-`:147`) and `worktree.md:18` have no criterion  
  → Story 3
- **[Warning]** 📋 **Jordan** / 🏗️ **Margot**: `watch.md:7` keeps "the second targeted run of **A failing targeted run**", which FR4 removes, and no grep for "baseline" finds it  
  → Story 3 criterion 5
- **[Warning]** 📋 **Jordan**: a 0.25.0 `fix due` story that loses its suffix has a known failing test that its targeted run must hold  
  → Story 3 criterion 3
- **[Warning]** 📋 **Jordan** / 🏗️ **Margot**: `auditor.md:51` says an all-deferred story should have taken a full run, and `auditor.md:23` lets an earlier full run stand for the deferred run; Story 4 names neither, and its inputs need not match `do`'s prompt while Stories 3 and 4 run in parallel  
  → Story 4
- **[Warning]** 📋 **Jordan** / 🏗️ **Margot**: the 14,902-word cap is checked only in Story 5, so an overrun means reworking Stories 2 to 4  
  → Stories 2 to 4
- **[Warning]** 📋 **Jordan**: the `Pest.php` floor is wide reach, and a builder could read it as a changed test file  
  → Story 2 criterion 2
- **[Warning]** 📋 **Jordan** / 🏗️ **Margot**: **A batch** (`test-runs.md:106`) and the story with no non-exempt file (`:28`) still turn on closing an epic, with no criterion  
  → Story 2
- **[Warning]** 🏗️ **Margot**: the contract's `none` (`artifacts.md:197`) carries no mapping, which contradicts FR2's `none`  
  → Story 2
- **[Warning]** 🏗️ **Margot**: `spec {nn}` cannot name a `00-` or legacy flat epic, which FR1 counts as its own spec; a small change has no reference to sort its failures by  
  → Story 2 criterion 3
- **[Suggestion]** 🧪 **Casey** / 📋 **Jordan**: Story 1's first criterion combines two proofs; several criteria mix a read with a grep; Story 2 could split off the contract task  
  → Stories 1 to 3

## Remediation

- Reopens challenge: an ancestor commit does not identify the tree a run tested → spec 63 **Challenge** (2026-12-04): architect / qa: the reference is a passing or reference entry of another spec on an ancestor commit, Folded in; settled by `/cpm-next:plan` with the user (2026-12-04): FR3 pins the reference at the spec's start from a passing full run that still stands, a small change pinning its own; Story 2's reference criterion and Story 3's start-up criterion amended, the challenge bullet marked superseded
- Fixed: a runner run's entry, and the meaning of "passed" → Story 2: the reference is a full entry that passed by **A pass**, or a reference entry
- Fixed: the reference's control cannot fail → Story 2: controls are a passing `spec 63` entry, a runner run's entry and a legacy entry; floor is a passing `spec 62` full entry
- Fixed: the `closes epic` grep → Story 2 criterion 1 and Story 5 grep `closes \(its \)\?epic` over skills, agents and shared
- Fixed: FR8's sentence → placed in the contract (Story 2's contract criterion)
- Fixed: fix reruns → new Story 2 criterion with a control
- Fixed: the spec run's reasons and `audit: run too narrow` → new Story 2 criterion
- Fixed: FR8's entry rule → a control of Story 2's reference criterion
- Fixed: the `order-dependent` grep → Story 5's allowed hits include **An open story's independent tests**
- Fixed: the walk → Story 1 covers 62-01 to 62-05, so 62-05 Story 4 (spec 62's closing story) is walked, and a shared run counts once
- Fixed: the table's path, timing proof and commit → `{git common dir}/cpm-next/checks/63/`, a separate criterion recording `git status --short -- cpm-next`, and Story 5 diffs from the table's first-line commit
- Fixed: check 8's criterion → it names a small change as the only story with a full run before its audit
- Fixed: FR5's floor and the removed cases → Story 2 has the two-signal floor and counts removed cases between the reference's tree and the run's snapshot
- Fixed: FR6's unnamed rules → Story 3 names them
- Fixed: step 4, the audit prompt, worktree.md → new Story 3 criteria
- Fixed: watch.md's second targeted run → Story 3's watch.md criterion
- Fixed: a 0.25.0 `fix due` story's failing test → Story 3's resume criterion
- Fixed: auditor clauses and input match → Story 4 blocked by Story 3; its criteria name the all-deferred clause and match inputs to `do`'s prompt
- Fixed: the word budget → Stories 2, 3 and 4 each carry a `wc -w` ceiling that sums to 14,902
- Fixed: the `Pest.php` floor → a migration
- Fixed: batches and the no-non-exempt story → new Story 2 criterion with a control
- Fixed: `none` with a mapping → Story 2's targeted-set criterion and its contract task
- Fixed: `00-` and legacy epics in the entry → `spec {epic file stem}`; the small change's sorting goes with the Needs-you item
- Not acted on: splitting combined proofs and Story 2's contract task → each criterion's Evidence can cite the read and the grep together; the contract change is small
