# Review: Fewer standing instructions — epics

**Date**: 2026-12-09  
**Source**: docs/epics/64-01-epic-the-four-changes.md, docs/epics/64-02-epic-release-0-27.md  
**Reviewers**: Jordan, Bella, Tomas  
**Findings**: 33 (1 critical, 25 warnings, 7 suggestions)

## Summary

Every Must Have is named by a story, the epic chain is sound, and every line, block and word count the epics cite holds at 1dc6551. Three problems reached back into the spec and were settled by the user: FR4's answers do not fit one AskUserQuestion and leave no way to decline (Critical); FR1 prescribes a snapshot method that breaks for resumed stories, batches, worktrees, renames and untracked files; and NFR2's word budgets look unreachable with FR4's text in `do/SKILL.md`. Spec 64 was amended with those answers, and Stories 1 and 4 rewritten. The rest is fixed in the epics: Story 2's checks made exact, Story 3's dependency and grep, 64-02's floors and maintenance entries, and 64-03's check. No overlay rules applied (the repository has none).

## Findings

- **[Critical]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: FR4's "each fitting option as its own answer in the one AskUserQuestion" does not fit a question's 2 to 4 options beside the recommendation and `Leave it for now`, and no answer declines every option, which the 0.26.0 plain no did  
  → Story 4, criteria 3 and 4 (walks i and v)
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: FR1's snapshot count has no source for a resumed story's files, a `HEAD` fallback that counts earlier uncommitted stories, a tree that `git diff` against the working tree miscounts, renames counted twice, and no rule for who counts and runs the simplifier in a batch, a `haiku` story or a worktree (`worktree.md:16-23`)  
  → Story 1, criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: the snapshot is taken for every story in every project, a standing step only Laravel stories use  
  → Story 1, criterion 1
- **[Warning]** 📋 **Jordan** / 🔍 **Tomas**: AD1 says migrations do not trigger the simplifier, but FR1 counts them, and `tests/TestCase.php`, `tests/Pest.php` and fixtures outside the declared directories count too  
  → Story 1, criterion 1 and walk (c)
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: NFR2's budgets are checked only at the release; `do/SKILL.md`'s +250 words likely cannot hold FR1's and FR4's text, nor the two files' +60 words Story 2's and Story 4's additions  
  → 64-02 Story 1, criterion 5; 64-01 Stories 1, 2, 4
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: "`grep -c` for its opening phrase gives 1" lets the builder choose the phrase, so it cannot fail  
  → Story 1, criterion 1; Story 4, criterion 1
- **[Warning]** 💻 **Bella**: no criterion covers FR1's "a story run without it records nothing"  
  → Story 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: walk (i) expects (b) listed with no rule named that caused the failure; "passed over" reads two ways; criterion 1 drops "that caused or allowed the failure"  
  → Story 4, criteria 1 and 4
- **[Warning]** 📋 **Jordan**: (a) fits whenever two stories share a kind of criterion, with no test that more effort could have prevented the failure  
  → Story 4, criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: an effort rule is not recognisable, its retirement list is circular, and a repeat in a story the rule never reached (planned before its `**Added**` date, or not `high`) would retire it  
  → Story 4, criterion 2
- **[Warning]** 📋 **Jordan** / 🔍 **Tomas**: a retired rule cannot be named once deleted, and "a promoted signal whose rule no longer exists" also catches signals promoted to a discussion record  
  → Story 4, criterion 2, walk (iv)
- **[Warning]** 🔍 **Tomas**: a narrowing's `**Reworded**` line does not fit `artifacts.md:255`, which ties it to a rule that did not hold  
  → Story 4, criterion 3
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: Story 2's removal greps check one line per block, and `## Review` also matches `## Reviewers`  
  → Story 2, criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: the pointer line's place relative to the Spec template's fence is unstated  
  → Story 2, criterion 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: "the contract is the two files together" at the top of `artifacts.md` leads `do` and the auditor into `planning-formats.md`, undoing AD2  
  → Story 2, criteria 2 and 4
- **[Warning]** 📋 **Jordan**: `review/SKILL.md:10` and `library/SKILL.md:10` cite `artifacts.md` for forms that stay there, so replacing the name would cut them off  
  → Story 2, criterion 3
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: the maintenance record's on-demand entry (`:105`) and "the contract (read by every skill)" (`:106`) are not in scope  
  → Story 2, criterion 3; 64-02 Story 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: 64-02's floor greps miss `cpm-next-training-guide.html:844` (`in full`), `:1210` (rewording only), `:1240`, and `cpm-next/README.md:22`: the epic's own `fix-not-carried-through` lesson  
  → 64-02 Story 1, criteria 2 and 3
- **[Warning]** 💻 **Bella**: the maintenance record needs a coupling entry for `planning-formats.md`, and the new `plan` overlay step  
  → 64-02 Story 1, criterion 2
- **[Warning]** 💻 **Bella**: S1 and S4 share `do/SKILL.md`, S2 and S4 share `artifacts.md`'s table, S2 and S3 share `plan/SKILL.md`, all unblocked  
  → 64-01 Stories 1 to 4
- **[Warning]** 🔍 **Tomas**: recurring signals bear on 64-01 with no `**Lessons**` line: `61-02 → Story 3 → check-cannot-fail`, `61-02 → Story 3 → instance-not-rule`, `63-01 → Story 3 → case-unhandled`, `quick 18 → procedure-gap`, `62-03 → Story 1 → instance-not-rule`, `61-02 → Story 1 → fix-not-carried-through`  
  → 64-01 header
- **[Warning]** 📋 **Jordan**: 64-03 can pass on a candidate where only (c) fits  
  → 64-03 Story 1
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: the walk (c) path `tests/` is outside the declared directories in a default Laravel project  
  → Story 1, walk (c)
- **[Warning]** 📋 **Jordan**: `do/SKILL.md:218`'s "No answer … writes to `docs/library/`" must cover the new answers  
  → Story 4, criterion 3
- **[Warning]** 🔍 **Tomas**: Story 2 carries NFR1's `status` check but does not name NFR1  
  → Story 2
- **[Warning]** 💻 **Bella**: Story 3's `**Effort**: low` misfits a judgement change  
  → Story 3
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: Story 1 has no `**Effort**: high`, though its failure is hard to see  
  → Story 1
- **[Suggestion]** 📋 **Jordan**: FR4's options text could live in a file `do` reads only when a signal repeats  
  → Story 4
- **[Suggestion]** 🔍 **Tomas**: Story 3's grep catches only the literal `in full`, and the floor omits the area's review records  
  → Story 3
- **[Suggestion]** 🔍 **Tomas**: Story 4 criterion 5 already passes at 1dc6551  
  → Story 4, criterion 5
- **[Suggestion]** 🔍 **Tomas**: "start snapshot" is easily confused with `test-runs.md`'s story snapshot  
  → Story 1
- **[Suggestion]** 🔍 **Tomas**: NFR3's grep misses `was|earlier|before|until` and has no control  
  → 64-02 Story 1, criterion 6
- **[Suggestion]** 📋 **Jordan**: the spec's Source says "in repositories with overlays first"; no story reflects "first"  
  → spec Source

## Remediation

- Fixed: FR4's answers do not fit one question and leave no decline → the user chose the top two options, `No — decline` and `Leave it for now` (2026-12-09); spec FR4 amended, Story 4 rewritten
- Fixed: FR1's snapshot method → the user chose the builder's count of its own edits, outside `tests/` and `database/`, with no snapshot (2026-12-09); spec FR1 and AD1 amended, Story 1 rewritten
- Fixed: NFR2's budgets → the user chose `do/repeats.md` for the repeat route, caps of +150 and +120, each story checking its share (2026-12-09); spec NFR2 amended, Stories 1 and 4 carry their counts
- Fixed: snapshot taken in every project, AD1 against FR1, walk (c)'s path → gone with the snapshot; the count leaves out `tests/` and `database/`; walk (c) names `tests/Feature/` and `database/migrations/`
- Fixed: the budgets checked only at the release → Stories 1 and 4 check their own `wc -w`
- Fixed: Story 1's self-chosen grep, no "records nothing" criterion, batch and worktree prompts, `**Effort**` → a fixed `more than 200` grep with its 0 at 1dc6551, a no-record criterion, both prompts, `**Effort**: high`
- Fixed: Story 4's walk (i), (a)'s fit test, effort-rule matching and never-reached repeats, retired-rule naming, `**Reworded**` for a narrowing, `:218`'s library clause, the self-chosen grep → criteria 1 to 4 rewritten; `No — decline` grep fixed; blocked by Stories 1 and 2
- Fixed: Story 2's removal greps → anchored greps and 0-counts for each block's body (criterion 1)
- Fixed: the pointer line's place → the `## Challenge` heading stays in the template, the pointer sentence sits outside the fence (criterion 2)
- Fixed: the opening line undoing AD2 → `artifacts.md` names the second file's readers, `plan`, `review` and `library` (criterion 2)
- Fixed: `review/SKILL.md:10` and `library/SKILL.md:10` → name both files (criterion 3)
- Fixed: the maintenance record's `:105-106` → in Story 2's criterion 3; the coupling entries in 64-02 Story 1 criterion 2
- Fixed: Story 2 and NFR1 → Story 2 satisfies NFR1
- Fixed: 64-02's floors → `in full|reword|retir|declined|the contract` added, `cpm-next/README.md:22`, `cpm-next-training-guide.html:844` and `:1210` named
- Fixed: shared files → Story 3 blocked by Story 2; Story 4's blocking set when it is rewritten
- Fixed: Story 3's `**Effort**: low` → removed
- Fixed: Story 3's grep and floor → wider grep, the area's review records added
- Fixed: 64-03 → waits for a candidate with more than one fitting option and reports which fitted
- Fixed: the recurring signals for 64-01 → its `**Lessons**` line names the six signal references against Stories 1, 2 and 4
- Not acted on: Story 4 criterion 5 passing at 1dc6551 → it guards the Step form; kept as a floor
- Not acted on: NFR3's wider grep → `was|earlier|before|until` match ordinary rule text in these files, so they would bury the check in noise
- Not acted on: "in repositories with overlays first" → the user's words gave the overlay case priority, which FR4 meets by making it the primary form; not a rollout limit
