# Story cards raise a terminal

**Number**: 19  
**Date**: 2026-12-26  
**Status**: Complete  
**Source**: the user, using session-dashboard 0.2.0: the story cards in Needs you "still need links to the terminal", as the session cards have. Spec 67 FR5 gives them none.

## Story

**Story**: 1  
**Status**: Complete  
**Satisfies**: the user's request  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 3 (2 full, 1 targeted) — full — node --test 'session-dashboard/server/**/*.test.ts': 426 passed, 0 failed in 19s — tree c34cf488002c82cb60e864f3b25cd9f11a12f4f8 — small change — node --test: every test  
**Audit**: pass (2026-12-26), 2 findings fixed  
**Signal**: check-cannot-fail — the keyboard-focus test read the selector given to a stub that found nothing, so it passed with the page's focus call removed (audit 1, criterion 5) — recurs: docs/epics/67-02-epic-the-board.md → Story 3 → check-cannot-fail (a test that stays green when what it guards is broken) — promoted 2026-12-26  
**Signal**: evidence-overstated — the browser record gave no URL, steps or page text (audit 1, criterion 6) — recurs: docs/epics/67-03-epic-release.md → Story 1 → evidence-overstated (evidence that claims more than it shows) — promoted 2026-12-26  

**Acceptance Criteria**:

- Every story card, blocked ones and those for a decision included, has the session card's terminal button beside its repository's name, and clicking it raises the tab of a session in a checkout that holds the story: of several, the one active last. Its tooltip names that session `[unit]`
  - Evidence: `every story card has the terminal button beside its repository, …`, session-dashboard/server/page-stories.test.ts:140 — red: `1 !== 4` (no card has a button of its own) with mutation of page/index.html:380: `data-raise` renamed
  - Evidence: `every story card has the terminal button beside its repository, …`, session-dashboard/server/page-stories.test.ts:140 — red: raised `/focus/1` in place of `/focus/4` and `/focus/2` with mutation of page/index.html:342: sorted by pid alone
- A session active later in a checkout that does not hold the story is not the one raised `[unit]`
  - Evidence: `every story card has the terminal button beside its repository, …`, session-dashboard/server/page-stories.test.ts:140 [control] — red: raised `/focus/5` for every card with mutation of page/index.html:340: every row counted as holding the story
- A raise that fails shows its message on the story card clicked and on no other card, until one works or that session ends `[unit]`
  - Evidence: `a failed raise shows its message on the story card clicked alone, …`, session-dashboard/server/page-stories.test.ts:162 — red: the clicked card's message missing with mutation of page/index.html:585: the story's key left out
  - Evidence: `a failed raise shows its message on the story card clicked alone, …`, session-dashboard/server/page-stories.test.ts:162 — red: the message still there after its session ended with mutation of page/index.html:544: never deleted
- The session cards' buttons still raise their own sessions, and a failure still shows on that card alone `[unit]`
  - Evidence: `every card's terminal button raises its own pid, …`, session-dashboard/server/page-turn.test.ts:176 — red: raised `/focus/3` in place of `/focus/2` with mutation of page/index.html:582: the pid plus one
  - Evidence: `every card's terminal button raises its own pid, …`, session-dashboard/server/page-turn.test.ts:176 [control] — red: the message on card 1, where `undefined` was expected, with mutation of page/index.html:245: any failure shown
- After a redraw, keyboard focus on a story card's button is still on that button, not on the button of the session it raises `[unit]`
  - Evidence: `keyboard focus on a story card's button stays on that button over a redraw`, session-dashboard/server/page-stories.test.ts:182 — red: `a control has keyboard focus after the redraw` with mutation of page/index.html:530: the `.focus()` call left out
  - Evidence: `keyboard focus on a story card's button stays on that button over a redraw`, session-dashboard/server/page-stories.test.ts:182 — red: `a control has keyboard focus after the redraw` with mutation of page/index.html:522: `'raise'` left out
- On the page in Chrome, the button is at the top right of a story card, aligned as on a session card, wide and narrow `[browser]`
  - Evidence: Chrome at `http://127.0.0.1:4791/`, a preview that serves the checkout's page, passes on the live dashboard's `/events` and answers every raise with 409. Opened it at 1213 px and 520 px, and in a 436 px frame: each of the three story cards had its button 8 px from the card's top and right, each session card 7 px (borders of 1.5 and 1 px). Focused and clicked the first story card's button: the card read `local-models / Needs you · 01-07 S1 / lm try and pi against oMLX on the M1 Max / Could not raise this session: claude-monitor is not running`, its tooltip `Raise the terminal tab of “Mac M5 Studio setup”`; it was the page's only message, and the button still had keyboard focus — red: n/a — browser-observed
- `session-dashboard/README.md` says what the button on a story card does, and the plugin and its marketplace entry are 0.2.1 `[manual]`
  - Evidence: `session-dashboard/README.md:3` and `:40` (**Stories that wait on you**); `plugin.json` and the marketplace entry both read 0.2.1; `claude plugin validate session-dashboard` passes — red: n/a — manual

**Task**: 1.1  
**Description**: The button, its session and its failure message in `page/index.html`, with tests  
**Status**: Complete

**Task**: 1.2  
**Description**: README and version  
**Status**: Complete
