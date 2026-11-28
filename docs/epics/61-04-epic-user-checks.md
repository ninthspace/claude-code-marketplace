# User checks

**Source spec**: docs/specifications/61-spec-fewer-rounds-and-handoffs.md  
**Date**: 2026-11-28  
**Amended**: 2026-11-28 — the run targets an epic not yet started and measures only stories started under 0.24.0, against the median 61-01 Story 3 recorded; exact steps and a route for fewer than two stories (review 17)  
**Amended**: 2026-11-28 — story times read from the session transcript, since cpm-next-progress holds no cpm-pi timings (61-01 Story 3 **Probed**); its second check reads stories closed with a fourth audit's Warnings fixed, after spec 61's revised FR2  
**Status**: Pending  
**Blocked by**: Epic 61-03-epic-release-0-24  
**Lessons**: docs/library/01-library-lessons-learned.md → "A criterion that needs an observation the session cannot make is a `[user]` check" (Story 1), docs/library/01-library-lessons-learned.md → "A check that passes may be passing for a reason other than the one you want" (Story 1)

## A real run on cpm-pi
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR10

**Acceptance Criteria**:

- Steps: push the 0.24.0 release to `main` (the pre-push hook updates the installed plugin; `claude plugin list` shows cpm-next 0.24.0); in `~/Work/git/cpm-pi`, after `/clear`, run `/cpm-next:do` on the lowest-numbered epic with no story started, to its end; then in this repository ask Claude to measure, from that session's transcript, each story's minutes from the lead's edit setting it `In Progress` to the edit setting it `Complete` (as 61-01's `minutes.md` measures the 0.23.0 median), the session's peak context, its compactions and the subagents it started. Observation, reported: the median time of the stories started under 0.24.0 is at most half the 0.23.0 median in 61-01's `minutes.md`; the run's first-audit pass rate and blocked stories, from its **Changed**; the peak context and compactions; and the list of subagents started, auditors expected, with no builder or red-pass agent for a story built alone. `[user]`
- Steps: in that cpm-pi session, for up to two stories whose round tally in **Changed** shows four audits and that closed, ask: "Start the `cpm-next:auditor` agent on {epic} Story {n} as `do`'s **Audit** section lists, as a whole-story audit, and report its findings." Observation, reported: each audit's findings, none a normal-use Critical; or, when **Changed** names no such story, that it names none. `[user]`

### The run
**Task**: 1.1  
**Description**: the user's run, the timings and the fresh audits  
**Status**: Pending

---
