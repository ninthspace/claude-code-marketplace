# User checks

**Source spec**: docs/specifications/65-spec-session-dashboard.md  
**Date**: 2026-12-14  
**Status**: In Progress  
**Blocked by**: Epic 65-03-epic-install-and-release

## The dashboard in daily use
**Story**: 1  
**Status**: In Progress  
**Started**: cpm-next 0.27.0 (2026-12-14)  
**Probed**: claude-monitor raises a session's terminal tab on `claude-monitor://focus/{pid}` → unprobed: a person; stagekeeper switches to a hidden stage when its window is brought forward → unprobed: a person; the pre-push hook updates the installed plugin after a push to main → unprobed: a person (2026-12-14)  
**Blocked by**: —  
**Satisfies**: FR1, FR3, FR4, FR5, FR6, FR9, FR10  
**Amended**: one observation per criterion; per-row epic; stagekeeper conditional; release steps named (2026-12-14) — cited: docs/reviews/22-review-session-dashboard-epics.md

**Acceptance Criteria**:

- With sessions open in at least three repositories, open `http://127.0.0.1:4777`: every session claude-monitor's menu lists appears once, under its repository `[user]`
  - Evidence (user, 2026-12-14): the user reported that every session claude-monitor's menu lists appears once, under its repository — red: n/a — user
- A session running `/cpm-next:do` shows its command, its epic file stem and its current tool, and its repository's In Progress stories are listed under the group `[user]`
  - Evidence (user, 2026-12-14): the user reported that a `/cpm-next:do` session shows its command, epic file stem and current tool, with its repository's In Progress stories under the group — red: n/a — user
- A session that turns to waiting moves to the top of the page within 2 s, without reloading `[user]`
  - Evidence (user, 2026-12-14): the user reported that a session turning to waiting moved to the top within 2 s without reloading — red: n/a — user
- Clicking a row whose terminal tab is behind another window raises that session's tab `[user]`
  - Evidence (user, 2026-12-14): the user reported that the terminal icon raised a tab that was behind another window — red: n/a — user
- With stagekeeper installed, clicking a row whose window is in a hidden stage switches to that stage and raises the tab (skip and say so when stagekeeper is not installed) `[user]`
  - Evidence (user, 2026-12-14): stagekeeper is installed (`status`: `stagekeeper: present`); the user reported that clicking a row in a hidden stage switched to that stage and raised the tab — red: n/a — user
- After bumping `session-dashboard`'s version in `plugin.json` and `marketplace.json` and pushing to main (the pre-push hook updates installed plugins), `/session-dashboard status` reports the server running from the new version's install path without running `install` again `[user]`

---
