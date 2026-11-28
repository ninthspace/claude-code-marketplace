# Review: The rules

**Date**: 2026-11-28  
**Source**: docs/epics/61-02-epic-the-rules.md  
**Reviewers**: Ren, Bella, Tomas  
**Findings**: 20 (5 critical, 13 warnings, 2 suggestions)

## Summary

The epic was reviewed after `plan` revised spec 61's FR2: a follow-up audit for every fix to code, with the epic doc and the quick record counting as code, and at most four audits. All three reviewers found that this rule's boundary could not be drawn. Every fix round edits the epic doc (Signal, Evidence and Test run lines), and the rule then needed fix files in round records, new resume rules, a second count for whole-story audits and a store for findings fixed with no audit. The user judged that this brought back what spec 61 set out to remove. FR2 was shrunk to the smallest rule the replay supports: audits until a pass, at most four, the fourth blocking only on a Critical, with the stops and caps removed. That made most findings on Story 1 moot. The rest were fixed in the epic.

## Findings

- **[Critical]** 💻 **Bella** / 🔄 **Ren**: "a fix that changed the epic doc" has no boundary. Every round edits the epic doc, so walk cases (b) and (m) read two ways.  
  → Story 1, criterion 1: builders would draw the line differently, and the gate measured only the broad reading.
- **[Critical]** 💻 **Bella**: `do/SKILL.md` at most 7,250 after Story 1 cannot be reached once the revised rule's additions are written.  
  → Story 1, criterion 5: NFR1 forbids raising a ceiling, so the story would end blocked.
- **[Critical]** 🔍 **Tomas**: case (m) is outside the walk's case list, and (e2) is unclear.  
  → Story 1, criterion 4: the clause that set the revised rule apart was never walked.
- **[Critical]** 🔍 **Tomas**: a whole-story audit's own count of four collides with record numbering and with "a fourth record is the last".  
  → Story 1: resume could not tell the two series apart.
- **[Critical]** 🔍 **Tomas**: 0.23.0 round records hold no fix files, yet resume depended on them.  
  → Story 1: case (i) could not be decided.
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: findings fixed with no audit, and a no-criterion fix's red, are deleted with the record directory, so **Changed** has no source for them.  
  → Story 1, criterion 1.
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: there is no outcome for a dispute or a **When a criterion looks wrong** at the fourth audit, or for the **Finishing** follow-up returning `fix needed`.  
  → Story 1.
- **[Warning]** 💻 **Bella** / 🔄 **Ren** / 🔍 **Tomas**: prose only skills read (`shared/*.md`, skill support files) is exempt under `test-runs.md:46`. No case covers it.  
  → Story 1, criterion 1.
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: the walk's control is walked by the same subagent, guards only one sentence and lacks FR2's case (e) control.  
  → Story 1, criterion 4.
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: the walk subagent lacks `independent-tests.md`, `worktree.md`, the contract and case (h)'s history.  
  → Story 1, criterion 4.
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: the builder writes, then grades, the added cases' expected outcomes.  
  → Story 1, criterion 4.
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: line references will drift as each story edits `do/SKILL.md`.  
  → Epic header, Stories 2 to 4.
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: with nothing committed between stories, no base separates one story's added lines from the next.  
  → Epic header.
- **[Warning]** 🔍 **Tomas**: the control red reads as unconditional.  
  → Story 2, criterion 1: one builder could give every criterion a control red.
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: the before/after parser check cannot fail, since no parser or fixture changes.  
  → Story 2, criterion 4.
- **[Warning]** 🔍 **Tomas**: the lone-story walk passes on the 0.23.0 text too.  
  → Story 3, criterion 2.
- **[Warning]** 💻 **Bella** / 🔍 **Tomas**: who takes a `haiku` story's red pass is unsettled once the hand-off goes, and there is no stated-once grep.  
  → Story 3, criterion 1.
- **[Warning]** 🔍 **Tomas** / 💻 **Bella**: the grep pattern is unstated, and the marking subagent lacks the specs' **Data Sources** sections and a rule for naming differences.  
  → Story 4, criteria 1 and 2.
- **[Suggestion]** 🔄 **Ren**: Stories 3 and 4 have no `**Effort**`.  
  → Stories 3 and 4.
- **[Suggestion]** 🔄 **Ren**: 61-03 Story 1 cites `docs/maintenance/README.md:97` for the round records, which sit at `:96`.  
  → 61-03 Story 1.

## Remediation

- Needs you: the epic-doc boundary, and the machinery it pulled in → settled by the user (2026-11-28): FR2 shrinks to audits until a pass, at most four, the fourth blocking only on a Critical, keeping today's records, resume and whole-story rules. Spec 61 FR2, AD1, FR1's AC and FR10's AC were amended in the same `plan` run, and the challenge bullets on the old FR2 were marked superseded.
- Fixed: the budget → Story 1's `do/SKILL.md` ceiling is 7,628 (no growth); Story 3 keeps 7,200.
- Fixed: the case list and walk inputs → Story 1, criterion 4 walks FR2's new cases (a) to (g) and gives the walker the six texts and case (e)'s finding sequence.
- Fixed: the walk's controls → two copies, each walked by its own fresh subagent citing the deciding line: one without the fourth-audit sentence, one keeping the five-round cap.
- Fixed: whole-story count, 0.23.0 records, unaudited-findings store, dispute and **Finishing** at the fourth audit, skill-read prose, the builder grading its own cases → moot under the shrunk FR2, which adds no record contents, exempt test or new routes. Story 1, criterion 1 states the shrunk rule, including the signal for a Critical that concerns no criterion.
- Fixed: line drift and per-story base → the epic header pins line references to `026e82a`. The lead records the shared files' blob hashes at each story's start, and the audit prompt gives them.
- Fixed: Story 2's control red → conditional on the criterion naming a control.
- Fixed: Story 2's parser check → replaced by a check that the contract's `Evidence` forms are untouched.
- Fixed: Story 3's walk → gains a control.
- Fixed: Story 3's `haiku` red pass and grep → the lead takes a `haiku` story's red pass, and a grep is named.
- Fixed: Story 4's grep → the pattern is named.
- Fixed: Story 4's subagent → gets each spec's **Data Sources** section and not the list's classes, and names each difference.
- Not acted on: `**Effort**` on Stories 3 and 4 → a Suggestion; their walks are graded by fresh subagents.
- Not acted on: 61-03's line reference → a Suggestion outside this review's scope.
