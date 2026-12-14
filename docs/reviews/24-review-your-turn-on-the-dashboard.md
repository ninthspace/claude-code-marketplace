# Review: Your turn on the dashboard

**Date**: 2026-12-14  
**Source**: docs/epics/66-03-epic-your-turn-on-the-dashboard.md  
**Reviewers**: Jordan, Bella, Priya  
**Findings**: 22 (2 critical, 13 warnings, 7 suggestions)

## Summary

The reviewers found two Critical problems in FR11:

- The chip's time would freeze, because idle sessions send no snapshots and `tick()` refreshes only the `.ago` cells.
- No criterion made the chip stand out, so a plain grey chip would pass.

The Warnings covered:

- which idle rows count (live subagents, never-prompted sessions, quiet rows);
- header strings left unstated;
- a header with no function to test;
- the vm harness the test needs;
- a control written as the main red;
- a browser check with no setup;
- the spec calling busy rows grey.

The user decided the look and the rule (2026-12-14). While the review ran, the user also asked for the stagekeeper stage pill to be removed. That became FR12 and Story 1.

The spec was amended and the epic rewritten. No overlays exist in this repository, so there are no `Applied:` lines.

## Findings

- **[Critical]** 📋 **Jordan** / 💻 **Bella** / 🎨 **Priya**: the chip's time freezes on idle rows and repeats the `.ago` cell in another format  
  → Story 1 (now 2) criterion 1
- **[Critical]** 🎨 **Priya**: nothing requires the chip to stand out; the default grey chip passes  
  → criteria 1 and 4
- **[Warning]** 🎨 **Priya**: the idle dot stays grey in the column the user scans  
  → FR11
- **[Warning]** 🎨 **Priya** / 📋 **Jordan** / 💻 **Bella**: the spec says busy rows are grey; they are green  
  → spec Problem Summary, FR11
- **[Warning]** 🎨 **Priya**: no unused colour token; orange already means two things  
  → FR11
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🎨 **Priya**: an idle row with live subagents, or with an unknown state, would show `your turn`  
  → criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🎨 **Priya**: the counts don't say whether quiet rows are included, and a never-prompted row stays your turn forever  
  → criterion 2
- **[Warning]** 📋 **Jordan** / 🎨 **Priya** / 💻 **Bella**: the header strings, their order and the zero case are unstated  
  → criterion 2
- **[Warning]** 📋 **Jordan** / 🎨 **Priya**: there is no page-header function to test  
  → criterion 1
- **[Warning]** 💻 **Bella**: the vm harness needs the Rendering-to-State-kept slice, stubs and a fresh context  
  → criterion 1
- **[Warning]** 💻 **Bella**: a nested span in the summary would break the `!loaded` regex (`index.html:288`)  
  → criterion 2
- **[Warning]** 💻 **Bella**: the control is the main red's mutation, not a control with its own red  
  → criterion 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🎨 **Priya**: the browser check has no setup (second session, `--from` and back, no question, within 30 minutes, dark mode)  
  → criterion 4
- **[Warning]** 🎨 **Priya**: `your turn` and `waiting` read alike; the chip has no title  
  → criterion 1
- **[Warning]** 💻 **Bella**: 65-02 S5 and S3 signals and the 65-01 S1 signal bear on the epic, but there is no **Lessons** line  
  → epic header
- **[Suggestion]** 📋 **Jordan**: criterion 3's "tests pass unchanged" protects nothing; check the lines by text  
  → criterion 3
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella**: the zero-count control sits on a different group  
  → criterion 2
- **[Suggestion]** 🎨 **Priya**: put the chip in the `waiting` chip's slot  
  → criterion 1
- **[Suggestion]** 🎨 **Priya**: give the card a has-turn cue  
  → FR11
- **[Suggestion]** 🎨 **Priya**: the card header may be cramped at 400px  
  → criterion 4
- **[Suggestion]** 🎨 **Priya**: the idle row's "doing" line reads as current; the mockup has no idle styling  
  → FR11
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella**: 66-02 also edits `marketplace.json`; the README has no place for the explanation  
  → criterion 5

## Remediation

- Fixed: frozen time → the chip has no time (the user's decision). The spec's FR11 was amended.
- Fixed: chip not distinct, grey dot, no free colour, busy-colour error → a violet `--turn` token in all three theme blocks, used by the chip and the dot (`aria-label` `your turn`), checked in Story 2 criterion 4. The spec's busy colour is corrected (the user's decision).
- Fixed: which rows count → your turn means idle, no subagents, and a `lastActive`. Counts leave out quiet rows, and the quiet line carries its own count (the user's decision). Story 2 criteria 1 to 3 use seven rows.
- Fixed: header strings → exact strings, including the zero case and `!loaded`, in Story 2 criterion 3.
- Fixed: header function, harness, fresh context → Story 2 criterion 1.
- Fixed: control as the main red → Story 2 criterion 2 is a separate control with its own reds.
- Fixed: browser setup → Story 2 criterion 6.
- Fixed: title, slot, 400px header → Story 2 criteria 1 and 6.
- Fixed: Lessons → the epic header names the five signals, each reflected in Story 2.
- Fixed: criterion 3 by text → Story 2 criterion 5 uses `grep -F` against 19c91ca.
- Fixed: the merge on `marketplace.json` and the README's missing place → the epic's opening note, and Story 2 criterion 7.
- Not acted on: has-turn card cue, muting the doing line, updating the mockup → suggestions. Sorting is kept unchanged by FR11, and the mockup is no longer the page's reference.
- Added during the review (the user's request, not a finding): the stage pill's removal, spec 66 FR12 and Story 1. Story 2 is blocked by it because both edit `page/index.html`. Spec 65 FR11 is marked withdrawn.
