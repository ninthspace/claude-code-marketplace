# User checks

**Source spec**: docs/specifications/67-spec-session-board.md  
**Date**: 2026-12-25  
**Status**: Complete  
**Blocked by**: Epic 67-03-epic-release

The test command is `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root.

## The board in daily use
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR1, FR3, FR5, FR6, FR7  
**Amended**: steps made exact, the reload added, and a story-card check for FR5 (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — `[user]` criteria only: the story changes no file but its epic doc; the spec's recorded passing full run (tree b5fe2ebcdc4da2c23f39a535a2cf0b5cb4ca8d3b, 423 passed, 0 failed) stands, only epic docs having changed since  
**Audit**: pass (2026-12-26)  

**Acceptance Criteria**:

- Push 0.2.0 to main (the pre-push hook updates the plugin), run `/session-dashboard status` until it names 0.2.0, and reload `http://127.0.0.1:4777`, full screen on its own desktop with at least three sessions open: every session claude-monitor's menu lists is on the board once, those it shows as waiting in Needs you, busy in Working, and idle in Your turn or Quiet (Working while its subagents run) `[user]`
  - Evidence (user, 2026-12-26): with 0.2.0 pushed and running and the page reloaded, every session in claude-monitor's menu was on the board once and in the right column — red: n/a — user
- Give a session in Your turn a prompt whose answer is not a question, then let it finish: its card moves to Working and back to Your turn within 2 s each time, below the cards that say how long ago they finished, and the other cards keep their order `[user]`
  - Evidence (user, 2026-12-26): after a prompt in an idle session its card moved to Working and back to Your turn, each within 2 s, below the cards that say how long ago they finished, and the other cards kept their order — red: n/a — user
- In a session that asks before running commands, ask for one it has no permission for, such as `touch /tmp/board-check`: its card appears in Needs you, says what it waits for, and its time matches how long it has waited `[user]`
  - Evidence (user, 2026-12-26): while a session waited for permission to run `touch /tmp/board-check`, its card was in Needs you, said what it waited for, and its time matched the wait — red: n/a — user
- With a session open in a repository whose cpm-next stories wait on you, those stories' cards are below the session cards in Needs you with the right references, and the sessions there are still easy to pick out `[user]`
  - Evidence (user, 2026-12-26): with sessions open in local-models and pro-wave, the cards for 01-07 stories 1 and 2 and 05-05 story 2 were below the session cards in Needs you with those references, and the sessions were still easy to pick out — red: n/a — user
- Narrow the window beside a terminal: the columns stack with Needs you on top, and without clicking you can name which sessions need you and what each wants `[user]`
  - Evidence (user, 2026-12-26): with the window narrowed beside a terminal the columns stacked with Needs you on top, and the sessions that needed the user, and what each wanted, could be named without clicking — red: n/a — user

### Walk the board
**Task**: 1.1  
**Description**: The user's steps above  
**Status**: Complete

---
