# Review: Session board — epics

**Date**: 2026-12-25  
**Source**: docs/epics/67-01-epic-snapshot-fields.md, docs/epics/67-02-epic-the-board.md, docs/epics/67-03-epic-release.md, docs/epics/67-04-epic-user-checks.md  
**Reviewers**: Jordan, Bella, Casey  
**Findings**: 28 (3 critical, 22 warnings, 3 suggestions)

## Summary

The split and the design hold. Three criteria of 67-01 could not be built as written, and several page checks named a harness or live sessions that could not reach what they test. All are fixed in the epics; three findings reached into the spec and are settled by the user's decisions. No overlay rule exists in this repository.

## Findings
- **[Critical]** 🧪 **Casey**: The criterion wants a reply before the newest command, but a typed command opens a turn, so that reply must not show, and its control cannot fail
  → 67-01 Story 2, stop rule
- **[Critical]** 💻 **Bella** / 🧪 **Casey**: The control cannot fail: the pid leaves the list, so pruning empties the faulty store too
  → 67-01 Story 1, held `since`
- **[Critical]** 💻 **Bella** / 🧪 **Casey**: "The store holds only the listed ones" cannot be seen through `snapshot()`, the boundary its independent tests use
  → 67-01 Story 1, pruning
- **[Warning]** 💻 **Bella**: Lines of `/model`, `!ls` and a compaction summary are `user` lines that are neither tool results nor `isMeta`, so typing one blanks the last reply (seen in this Mac's transcripts)
  → 67-01 Story 2, FR4
- **[Warning]** 📋 **Jordan**: Without claude-monitor's hooks no question is marked, so `Nothing needs you` can be false, and Your turn never shows a reply's closing question
  → 67-02 Stories 1 and 3
- **[Warning]** 📋 **Jordan**: The tab's number counts story cards that sit for days, so it stops meaning "go and look"
  → 67-02 Story 3, FR9
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: `state` in the held key has no criterion
  → 67-01 Story 1
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: Both edit the row in `snapshot.ts` but could run in parallel
  → 67-01 Stories 1 and 2
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: Marks, and headings or fences touching prose, read two ways
  → 67-01 Story 2
- **[Warning]** 💻 **Bella** / 🧪 **Casey** / 📋 **Jordan**: The harness named stops before `draw`, `restore`, `save` and the click handlers, and `tick` calls `draw`
  → 67-02 Stories 1 and 3
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: The control passes when `lastActive` equals `since`
  → 67-02 Story 1, tick
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: Times under a minute would read `finished now ago`
  → 67-02 Story 1
- **[Warning]** 🧪 **Casey** / 💻 **Bella**: Escaping leaves out fields, attributes and the story cards
  → 67-02 Stories 1 and 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: The terminal button and the title fallback have no criterion
  → 67-02 Story 1
- **[Warning]** 💻 **Bella**: It breaks `page-cpm.test.ts`, which only Story 2 allowed for
  → 67-02 Story 1
- **[Warning]** 💻 **Bella**: A card for each decision conflicts with `organise`, which notes some on their story
  → 67-02 Story 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: `Show {n} more` cannot be undone
  → 67-02 Story 2
- **[Warning]** 📋 **Jordan**: The page stops at 1440 px, so a full-screen window is mostly margin
  → 67-02 Story 3
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: Live sessions cannot supply every card kind or empty column, and one criterion holds two kinds of proof
  → 67-02 Story 3
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: Freezing only the tick leaves other redraws moving cards while disconnected
  → 67-02 Story 3
- **[Warning]** 💻 **Bella**: Crossing 900 px on an open page has no criterion
  → 67-02 Story 3
- **[Warning]** 💻 **Bella** / 🧪 **Casey** / 📋 **Jordan**: The root README's stale paragraph passes the grep
  → 67-03 Story 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: Steps fail on a correct build ("joins the bottom", "no other card changes place") and leave out the reload
  → 67-04 Story 1
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: FR5 is claimed with no step on a story card
  → 67-04 Story 1
- **[Warning]** 🧪 **Casey**: No sample of an `isMeta` line or an API error
  → 67-01 Story 2
- **[Suggestion]** 💻 **Bella** / 🧪 **Casey**: `claude-sessions.json` holds no `waiting` file
  → 67-01 Story 1
- **[Suggestion]** 💻 **Bella**: A session file caught half-written loses its time for one snapshot
  → 67-01 Story 1
- **[Suggestion]** 🧪 **Casey** / 📋 **Jordan**: `statusUpdatedAt` moved in a session that stayed `busy`
  → 67 spec, Assumptions

## Remediation
- Fixed: The criterion wants a reply before the newest command, but a typed command opens a turn, so that reply must not show, and its control cannot fail → two criteria replace it, a reply in an earlier chunk and a text before a command
- Fixed: The control cannot fail: the pid leaves the list, so pruning empties the faulty store too → the pid stays listed and changes `sessionId`
- Fixed: "The store holds only the listed ones" cannot be seen through `snapshot()`, the boundary its independent tests use → judged by the `since` of a pid that was away for one snapshot
- Fixed: Lines of `/model`, `!ls` and a compaction summary are `user` lines that are neither tool results nor `isMeta`, so typing one blanks the last reply (seen in this Mac's transcripts) → the user (2026-12-25): they open no turn; spec 67 FR4 amended, criterion added to 67-01 Story 2
- Not acted on: Without claude-monitor's hooks no question is marked, so `Nothing needs you` can be false, and Your turn never shows a reply's closing question → the user (2026-12-25) had the hooks installed instead, so questions are marked; the spec is unchanged but for its assumption
- Fixed: The tab's number counts story cards that sit for days, so it stops meaning "go and look" → the user (2026-12-25): sessions and stories counted apart; spec 67 FR9 and 67-02 Story 3 amended
- Fixed: `state` in the held key has no criterion → added, with its control
- Fixed: Both edit the row in `snapshot.ts` but could run in parallel → Story 2 is blocked by Story 1
- Fixed: Marks, and headings or fences touching prose, read two ways → both defined
- Fixed: The harness named stops before `draw`, `restore`, `save` and the click handlers, and `tick` calls `draw` → Task 1.3 builds one that runs the whole script; keyboard focus is a browser check
- Fixed: The control passes when `lastActive` equals `since` → last active 5 minutes ago
- Fixed: Times under a minute would read `finished now ago` → worded
- Fixed: Escaping leaves out fields, attributes and the story cards → every string field, and a criterion on Story 2
- Fixed: The terminal button and the title fallback have no criterion → added
- Fixed: It breaks `page-cpm.test.ts`, which only Story 2 allowed for → the criterion moved to Story 1
- Fixed: A card for each decision conflicts with `organise`, which notes some on their story → worded as `organise` places them
- Fixed: `Show {n} more` cannot be undone → it becomes `Show fewer`
- Fixed: The page stops at 1440 px, so a full-screen window is mostly margin → checked to 2560 px, across the whole width
- Fixed: Live sessions cannot supply every card kind or empty column, and one criterion holds two kinds of proof → layout checked on fixture homes, one short check on the real install, the cleanup moved to the task
- Fixed: Freezing only the tick leaves other redraws moving cards while disconnected → the clock is held at the time of the loss
- Fixed: Crossing 900 px on an open page has no criterion → added
- Fixed: The root README's stale paragraph passes the grep → named, and in the pattern
- Fixed: Steps fail on a correct build ("joins the bottom", "no other card changes place") and leave out the reload → reworded; the push hook already updates the plugin here, so no update step
- Fixed: FR5 is claimed with no step on a story card → step added
- Fixed: No sample of an `isMeta` line or an API error → `session-dashboard/server/fixtures/turn-lines.jsonl` holds a real `isMeta` line and the local-command, `!` and compaction lines; no API error was found on this Mac, so its test sets `isApiErrorMessage` on a sampled text line
- Not acted on: `claude-sessions.json` holds no `waiting` file → none existed when it was taken; the test edits `status`
- Not acted on: A session file caught half-written loses its time for one snapshot → not seen, and the next change restores it
- Not acted on: `statusUpdatedAt` moved in a session that stayed `busy` → that session had just had a question answered, a change from `waiting` to `busy`; another held its value for 55 minutes
