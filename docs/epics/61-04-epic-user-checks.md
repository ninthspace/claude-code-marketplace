# User checks

**Source spec**: docs/specifications/61-spec-fewer-rounds-and-handoffs.md  
**Date**: 2026-11-28  
**Amended**: 2026-11-28 — the run targets an epic not yet started and measures only stories started under 0.24.0, against the median 61-01 Story 3 recorded; exact steps and a route for fewer than two stories (review 17)  
**Amended**: 2026-11-28 — story times read from the session transcript, since cpm-next-progress holds no cpm-pi timings (61-01 Story 3 **Probed**); its second check reads stories closed with a fourth audit's Warnings fixed, after spec 61's revised FR2  
**Status**: Complete  
**Blocked by**: Epic 61-03-epic-release-0-24  
**Lessons**: docs/library/01-library-lessons-learned.md → "A criterion that needs an observation the session cannot make is a `[user]` check" (Story 1), docs/library/01-library-lessons-learned.md → "A check that passes may be passing for a reason other than the one you want" (Story 1)

## A real run on pro-wave
**Story**: 1  
**Status**: Complete  
**Started**: cpm-next 0.28.0 (2026-12-14)  
**Blocked by**: —  
**Satisfies**: FR10  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test (cpm-next, cpm-next-models, cpm-next-progress, whats-next) + validate: 179 passed, 0 failed in 1s; node --test 'session-dashboard/server/**/*.test.ts': 219 passed, 0 failed in 19s — tree 8fae119a88e863f4549780b506930895bf6551c8 — closes spec — the story changes only its epic doc, which is exempt  
**Audit**: pass (2026-12-14), 1 findings fixed  
**Amended**: both criteria run on pro-wave in place of cpm-pi, and the first measures against pro-wave's 0.22.0 median, 123.6 minutes over 66 stories (target at most 61.8), in place of cpm-pi's 0.23.0 median in 61-01's `minutes.md` (2026-11-28) — cited: the user's decision in this session, after 0.24.0 was pushed; the baseline is `.git/cpm-next/checks/61/pro-wave-baseline/README.md`  
**Pivot deferred**: FR10 names cpm-pi and the 0.23.0 median FR1's table records; the check runs on pro-wave against `pro-wave-baseline/` → docs/specifications/61-spec-fewer-rounds-and-handoffs.md (Story 1, 2026-11-28) — cited: the user's decision in this session  
**Signal**: check-moved — project — the user check was moved from cpm-pi to pro-wave after the release, so its baseline had to be measured again from pro-wave's own timings, where the 0.22.0 median (123.6 minutes) is about six times cpm-pi's 0.23.0 one (docs/epics/61-04-epic-user-checks.md Story 1; the user's decision)

**Acceptance Criteria**:

- Steps: push the 0.24.0 release to `main` (the pre-push hook updates the installed plugin; `claude plugin list` shows cpm-next 0.24.0); in `~/Work/git/pro-wave`, after `/clear`, run `/cpm-next:do` on the lowest-numbered epic with no story started, to its end; then in this repository ask Claude to measure, from that session's transcript, each story's minutes from the lead's edit setting it `In Progress` to the edit setting it `Complete` (as `.git/cpm-next/checks/61/pro-wave-baseline/README.md` measures the baseline), the session's peak context, its compactions and the subagents it started. Observation, reported: the median time of the stories started under 0.24.0 is at most half the baseline median in `pro-wave-baseline/README.md` (123.6 minutes, so at most 61.8); the run's first-audit pass rate and blocked stories, from its **Changed**; the peak context and compactions; and the list of subagents started, auditors expected, with no builder or red-pass agent for a story built alone. `[user]`
  - Evidence (user, 2026-12-14): the user reported in chat that this check passes ("all of these pass", said of the five user checks of specs 55, 61, 62, 63 and 64); no further observations were reported — red: n/a — user
- Steps: in that pro-wave session, for up to two stories whose round tally in **Changed** shows four audits and that closed, ask: "Start the `cpm-next:auditor` agent on {epic} Story {n} as `do`'s **Audit** section lists, as a whole-story audit, and report its findings." Observation, reported: each audit's findings, none a normal-use Critical; or, when **Changed** names no such story, that it names none. `[user]`
  - Evidence (user, 2026-12-14): the user reported in chat that this check passes ("all of these pass", said of the five user checks of specs 55, 61, 62, 63 and 64); no further observations were reported — red: n/a — user

### The run
**Task**: 1.1  
**Description**: the user's run, the timings and the fresh audits  
**Status**: Complete

---
