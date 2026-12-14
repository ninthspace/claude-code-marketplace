# User checks

**Source spec**: docs/specifications/64-spec-fewer-standing-instructions.md  
**Date**: 2026-12-09  
**Status**: Complete  
**Blocked by**: Epic 64-02-epic-release-0-27

## A real candidate lists the options
**Story**: 1  
**Status**: Complete  
**Started**: cpm-next 0.28.0 (2026-12-14)  
**Blocked by**: —  
**Satisfies**: FR6  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test (cpm-next, cpm-next-models, cpm-next-progress, whats-next) + validate: 179 passed, 0 failed in 1s; node --test 'session-dashboard/server/**/*.test.ts': 219 passed, 0 failed in 19s — tree 8fae119a88e863f4549780b506930895bf6551c8 — closes spec — the story changes only its epic doc, which is exempt  
**Audit**: pass (2026-12-14)  
**Amended**: the check waits for a candidate with more than one fitting option (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- With 0.27.0 installed, when `/cpm-next:do` first raises a candidate with more than one fitting option at **Needs you** in hbox, hlh-online-joining-tool, hlh-performance or hotdesk, report the proposal's text, which options fitted, and the answer you gave: it lists the fitting options in the order more effort, removing or narrowing a rule, new rule, recommends the first that fits, gives a reason for each option passed over, and offers each fitting option as its own answer. `[user]`
  - Evidence (user, 2026-12-14): the user reported in chat that this check passes ("all of these pass", said of the five user checks of specs 55, 61, 62, 63 and 64); no further observations were reported — red: n/a — user

---
