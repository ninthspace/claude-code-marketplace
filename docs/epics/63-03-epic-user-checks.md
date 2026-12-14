# User checks

**Source spec**: docs/specifications/63-spec-full-run-at-spec-end.md  
**Date**: 2026-12-04  
**Status**: Complete  
**Blocked by**: Epic 63-02-epic-release-0-26

## A real spec built with one full run
**Story**: 1  
**Status**: Complete  
**Started**: cpm-next 0.28.0 (2026-12-14)  
**Blocked by**: —  
**Satisfies**: FR9  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test (cpm-next, cpm-next-models, cpm-next-progress, whats-next) + validate: 179 passed, 0 failed in 1s; node --test 'session-dashboard/server/**/*.test.ts': 219 passed, 0 failed in 19s — tree 8fae119a88e863f4549780b506930895bf6551c8 — closes spec — the story changes only its epic doc, which is exempt  
**Audit**: pass (2026-12-14), 1 findings fixed  

**Acceptance Criteria**:

- With 0.26.0 installed, run `/cpm-next:do all {spec}` in a fresh session in a project whose suite takes over a minute, on a spec with no story started, and report its **Changed** section and the spec's epic docs: the run made at most two full runs (the spec's closing run, and the reference run where the spec had none), every other story's `**Test run**` line is targeted or `none`, and any regression the spec's run found was fixed in the closing story with a `missed-regression` signal on the story that caused it. `[user]`
  - Evidence (user, 2026-12-14): the user reported in chat that this check passes ("all of these pass", said of the five user checks of specs 55, 61, 62, 63 and 64); no further observations were reported — red: n/a — user

---
