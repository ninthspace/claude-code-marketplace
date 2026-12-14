# Discussion: Findings from building spec 65

**Date**: 2026-12-14  
**Status**: Concluded

## cpm-next/agents/auditor.md → What to check
**Signals**: docs/epics/65-01-epic-session-snapshot.md → Story 1 → check-cannot-fail, docs/epics/58-03-epic-consolidate-do.md → Story 1 → check-cannot-fail

A test whose result depends on state an earlier test in the same process left behind (a module already in the import cache, a global, an environment variable, a file another test wrote) is a Warning: run alone, or first, it can give the opposite result, so its pass in the suite does not prove the criterion it cites.

## cpm-next/skills/do/SKILL.md → The loop 4
**Signals**: docs/epics/65-01-epic-session-snapshot.md → Story 1 → check-cannot-fail, docs/epics/58-03-epic-consolidate-do.md → Story 1 → check-cannot-fail

A red for a test that reads process-wide state (what importing a module does, a global or a cached value) is taken with the test running alone in a fresh process, since a run beside other tests can leave that state set and keep the test green under the mutation.

## cpm-next/skills/plan/SKILL.md → 3. Write what's missing
**Signals**: docs/epics/65-01-epic-session-snapshot.md → Story 3 → spec-drift, docs/epics/65-03-epic-install-and-release.md → Story 3 → spec-drift, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 2 → spec-drift

In **Spec**: a requirement that restates a rule another component owns (a counting rule, a file format, a window or threshold) quotes it or cites its `file:line`, never paraphrases it, since a paraphrase drops the cases its tests are then built without. An architecture decision that says which component writes a file also names what writes it first, before that component has ever run.

## cpm-next/skills/do/SKILL.md → The loop 1
**Signals**: docs/epics/65-01-epic-session-snapshot.md → Story 3 → runtime-claim-unprobed, docs/epics/65-02-epic-server-and-page.md → Story 1 → runtime-claim-unprobed, docs/epics/60-01-epic-the-watch.md → Story 1 → runtime-claim-unprobed

A probe of what a reader accepts also runs over real data that holds the other kinds the reader must reject (lines from other origins, quoted copies of the accepted shape), since a probe that reads only the expected kind cannot show the reader telling them apart. A claim about how the operating system or the network answers (a refused connection, a permission error, a path on `PATH`) is probed on the machine, with its observed answer, before a test asserts it.

## cpm-next/skills/do/SKILL.md → The loop 2
**Signals**: docs/epics/65-02-epic-server-and-page.md → Story 3 → beyond-spec, docs/epics/61-02-epic-the-rules.md → Story 1 → beyond-spec

A story built from an approved mockup or another reference takes only the parts its criteria cover. Parts a later story owns are left out until that story runs, or, when leaving them out would break what the story builds, the story takes an `**Amended**` line naming them before the build, so the audit and the later story's red pass see what was built where.

## cpm-next/skills/do/SKILL.md → The loop 5
**Signals**: docs/epics/65-02-epic-server-and-page.md → Story 4 → fix-introduced-defect, docs/epics/65-03-epic-install-and-release.md → Story 3 → fix-introduced-defect, docs/epics/49-03-epic-commit-guard.md → Story 1 → fix-introduced-defect

Before the next audit, the lead reads each fix on its failure paths, not only on the path its finding names: a call the fix adds is checked for what happens when it hangs, fails or is still running when it is called again, and a check that refuses is placed before any write or other side effect the refused action would make.

## cpm-next/skills/plan/SKILL.md → 3. Write what's missing
**Signals**: docs/epics/65-01-epic-session-snapshot.md → Story 2 → memory-grows-with-data, docs/epics/65-03-epic-install-and-release.md → Story 3 → memory-grows-with-data

In **Epics**: a story that reads or keeps data that grows without a bound the story sets (a log nothing rotates, a cache keyed by something that comes and goes, transcripts, a table a date range selects from) has a criterion that its peak memory depends on what it shows or keeps, not on how much data exists, proved by a test that seeds a large input and asserts a heap or peak-memory ceiling, with its control (the unbounded read fails it).

## cpm-next/skills/plan/SKILL.md → 3. Write what's missing
**Signals**: docs/epics/65-02-epic-server-and-page.md → Story 3 → criterion-reads-two-ways, docs/epics/65-03-epic-install-and-release.md → Story 3 → criterion-reads-two-ways, docs/epics/61-01-epic-the-evidence-first.md → Story 1 → criterion-reads-two-ways

In **Epics**: a criterion names what its requirement is for ("resources the page loads", not "every `href`"), and each criterion is read against the other criteria of its story, so that no two of them can only be met by contradicting each other.

## cpm-next/skills/do/SKILL.md → When a criterion looks wrong
**Signals**: docs/epics/65-03-epic-install-and-release.md → Story 3 → criterion-reads-two-ways

A criterion amended from the user's decision states what the decision asked for in the decision's own terms (what the user will read or see), not the mechanism the lead expects to build it with, so the build and the audit check the decision and not a narrower reading of it.
