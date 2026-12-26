# User checks

**Source spec**: docs/specifications/67-spec-session-board.md  
**Date**: 2026-12-25  
**Status**: Pending  
**Blocked by**: Epic 67-03-epic-release

The test command is `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root.

## The board in daily use
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR1, FR3, FR5, FR6, FR7  
**Amended**: steps made exact, the reload added, and a story-card check for FR5 (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  

**Acceptance Criteria**:

- Push 0.2.0 to main (the pre-push hook updates the plugin), run `/session-dashboard status` until it names 0.2.0, and reload `http://127.0.0.1:4777`, full screen on its own desktop with at least three sessions open: every session claude-monitor's menu lists is on the board once, those it shows as waiting in Needs you, busy in Working, and idle in Your turn or Quiet (Working while its subagents run) `[user]`
- Give a session in Your turn a prompt whose answer is not a question, then let it finish: its card moves to Working and back to Your turn within 2 s each time, below the cards that say how long ago they finished, and the other cards keep their order `[user]`
- In a session that asks before running commands, ask for one it has no permission for, such as `touch /tmp/board-check`: its card appears in Needs you, says what it waits for, and its time matches how long it has waited `[user]`
- With a session open in a repository whose cpm-next stories wait on you, those stories' cards are below the session cards in Needs you with the right references, and the sessions there are still easy to pick out `[user]`
- Narrow the window beside a terminal: the columns stack with Needs you on top, and without clicking you can name which sessions need you and what each wants `[user]`

### Walk the board
**Task**: 1.1  
**Description**: The user's steps above  
**Status**: Pending

---
