# Review: Lessons from building spec 65 — epics

**Date**: 2026-12-14  
**Source**: docs/epics/66-01-epic-the-nine-changes.md, docs/epics/66-02-epic-release-0-28.md  
**Reviewers**: Jordan, Bella, Tomas  
**Findings**: 30 (2 critical, 20 warnings, 8 suggestions)

## Summary

Three reviewers working independently found two Critical problems in Story 4 of 66-01. The walks cited blob `7c15068729eb` as the pre-revision test, but that blob is the revised test. The real pre-revision test is in no commit; it was recovered from loose object `14901be01a1e` and saved to `docs/fixtures/66/imports.test.pre-revision.ts`. Second, FR2's "the test is fixed and the red retaken" conflicted with the builder's limits on independent tests and with the red pass's manifest.

The Warnings fell into these groups:

- FR2's run and trigger could be read two ways.
- Several controls would pass with the change absent.
- The word limit for one story depended on a story that runs after it.
- FR5's step-1 duty sat in step 2.
- FR9 missed a **Finishing** bullet.
- FR7's wording let the leak it targets through.
- The release's floor grep missed the guides' passages.

Three groups of findings reached into the spec, and the user decided each (2026-12-14). The spec was amended, and both epics were rewritten to match. No overlays exist in this repository, so no `Applied:` lines.

## Findings

- **[Critical]** 🔍 **Tomas** / 📋 **Jordan** / 💻 **Bella**: blob `7c15068729eb` is the revised test, not the pre-revision one  
  → Story 1 criterion 2, Story 4 criterion 3: walks (a) and (b) read the same file and expect opposite verdicts; the control has no case
- **[Critical]** 💻 **Bella**: "the test is fixed and the red retaken" breaks the independent-tests builder's limits and the red pass's manifest  
  → Story 4 criterion 1: the case is an independent test; the existing bullet for a test that cannot fail is the route
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: "its file's or targeted set's tests" reads two ways; single-process runners leak across files  
  → Story 4 criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: "process-wide state" covers nearly every Laravel or JS test  
  → Story 4 criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: nothing records that the second run happened  
  → Story 4 criteria 1 and 3
- **[Warning]** 💻 **Bella**: a held `before the build` red skips FR2's two runs  
  → Story 4 criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: the worktree pointer criterion is already met at 19c91ca (`worktree.md:23`) and has no control  
  → Story 4 criterion 2
- **[Warning]** 🔍 **Tomas**: "carry … by pointing to it" can be met by a bare step number, the 64-01 S1 failure  
  → Story 3 criterion 5, Story 4 criterion 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: Story 3's word limit depends on Story 4, which runs later; the `do/SKILL.md` text is about 362 words against 360  
  → Story 3 criterion 9
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: FR5's step-1 duty sits in step 2; no route for a break found mid-build; the `**Amended**` line has no citation  
  → Story 3 criteria 4 and 6
- **[Warning]** 🔍 **Tomas**: "reference" already means the pinned test-run reference in `do`  
  → Story 3 criteria 4 and 5
- **[Warning]** 💻 **Bella**: walk (b) mislabels 65-02's line as a break; it was the user's choice  
  → Story 3 criterion 6
- **[Warning]** 💻 **Bella**: FR7's "depends on what it keeps" is met by the leaking cache  
  → Story 2 criterion 3
- **[Warning]** 🔍 **Tomas**: FR9 names one **Finishing** bullet, but two amend from the user's decision  
  → Story 4 criterion 4
- **[Warning]** 📋 **Jordan**: FR8's and FR9's walks cover only the cited case  
  → Story 2 criterion 6, Story 4 criterion 5
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: FR4 has no route when no real data holds a rejected kind  
  → Story 3 criterion 1
- **[Warning]** 📋 **Jordan**: a 0.27.0 story that is resumed gets no probe for the wider `**Probed**` list, though the auditor will flag the missing entry  
  → Story 3 criterion 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: the release's floor grep misses the guides' passages and names no members; `fix` over-collects  
  → 66-02 Story 1 criteria 2 and 3
- **[Warning]** 🔍 **Tomas**: the 64-02 lesson is only nominally reflected; Size and docs are not tied to the text after the story's own audit fixes  
  → 66-02 Story 1 criteria 1 to 3
- **[Warning]** 🔍 **Tomas**: 66-01 has no **Lessons** line though 64-01 S1 `fix-not-carried-through` and 61-02 S5 `instance-not-rule` bear on it  
  → Epic header
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: several text criteria have no control, or only "0 at 19c91ca"  
  → Story 2 criteria 1, 3 and 5; Story 3 criteria 1 and 7; Story 4 criterion 4
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella** / 🔍 **Tomas**: the FR6 walks rebuild fixes that are in no commit; say so  
  → Story 3 criterion 8
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella**: bold lead-ins on the new bullets, so overlay steps can name them  
  → Story 1 criterion 1, Story 2 criteria 3 and 5
- **[Suggestion]** 💻 **Bella** / 🔍 **Tomas**: the FR3 walk reads uncommitted text and a cross-repository `file:line`  
  → Story 2 criterion 2
- **[Suggestion]** 💻 **Bella** / 🔍 **Tomas**: walk the third rejected kind, and a control showing that 0.27.0 missed the LAN claim  
  → Story 3 criterion 3
- **[Suggestion]** 🔍 **Tomas**: per-story history greps cannot isolate a story's lines; "no sentence removed" names no method  
  → every story
- **[Suggestion]** 📋 **Jordan**: walk the lead's step-4 self-check, which reads check 5 over `Evidence` lines  
  → Story 1
- **[Suggestion]** 📋 **Jordan**: FR6 and FR8 sit beside library 01 entries; have the findings list name the failure paths read  
  → Story 2 criterion 5, Story 3 criterion 7
- **[Suggestion]** 💻 **Bella**: the `**Amended**` line written by FR5 raises a signal; name the class, or exempt the line  
  → Story 3 criterion 4

## Remediation

- Fixed: wrong blob → the walks use `docs/fixtures/66/imports.test.pre-revision.ts:43`, and `7c15068729eb` stays as the revised case. The spec was amended (user's decision).
- Fixed: FR2 route, run, trigger, held reds, both runs named → the spec's FR2 was amended (user's decision). Story 4 criteria 1, 2 and 4 now state the abandon route, the targeted run as the runner runs it, the reset-exempt trigger, the retaken held red, and failure text naming both runs. Walks (a) to (e) cover these.
- Fixed: worktree pointer and "carry by pointing" → Story 3 criterion 5 and Story 4 criterion 3 make the prompt carry the rule's text, with 0 → 1 controls (`design reference` and `process-wide` in `worktree.md`). The 64-01 S1 lesson is on the **Lessons** line.
- Fixed: word limits → NFR2 amended (`do/SKILL.md` +400, of which at most 230 come from Story 3). Story 3 is checked at its own close against 7,577 and 770; Story 4 against 7,747 and 800.
- Fixed: FR5 timing, route, citation, "design reference", walk (b) → the spec's FR5 and AD2 were amended (user's decision). Story 3 criteria 4 to 6 were rewritten.
- Fixed: FR7 live set → the spec was amended (user's decision). Story 2 criteria 4 and 5 were reworded, and walk (a) now fails until the cache is pruned.
- Fixed: FR9 two bullets, walks → the spec was amended (user's decision). Story 4 criteria 5 and 6 were updated, with walks (c) and (d) added and the 61-02 S5 lesson on the **Lessons** line.
- Fixed: FR8 walks → Story 2 criterion 7 now has walks (b) 61-01 S1 and (c) a story whose criteria do not conflict.
- Fixed: FR4 no-sample route → the spec was amended (user's decision), and Story 3 criteria 1 and 3 updated.
- Fixed: resumed 0.27.0 story and the wider `**Probed**` list → 66-02 criterion 1's **Upgrading to 0.28.0** says what such a story takes.
- Fixed: release floor and lesson → 66-02 criteria 2 and 3 have a wider grep and named members (`presentation:536`, `training-guide:1127`, `:852-863`). Criteria 1 to 3 are tied to the text after every audit fix.
- Fixed: missing controls → every text criterion of 66-01 now has a 0 → 1 control.
- Fixed: suggestions taken because they cost nothing: bold lead-ins, the signal-read FR6 walks, the claude-monitor file at a named commit, the third rejected kind and the LAN control, a per-story history check over the story's own sections with a floor on removed lines, and the step-4 self-check walk (Story 1 walk (d)).
- Not acted on: library 01 overlap for FR6 and FR8, and naming failure paths in the findings list → suggestions; the new text adds what the library entries lack, and the auditor's later-audit reading is unchanged.
- Not acted on: the signal raised by FR5's `**Amended**` line → a suggestion; `do` **Signals** already decides a signal's class when the line is written.
