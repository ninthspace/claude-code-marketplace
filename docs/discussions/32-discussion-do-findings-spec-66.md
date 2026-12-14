# Discussion: Findings from building spec 66

**Date**: 2026-12-14  
**Status**: Concluded

## cpm-next/skills/do/SKILL.md → The loop 4
**Signals**: docs/epics/66-01-epic-the-nine-changes.md → Story 4 → fix-not-carried-through, docs/epics/66-03-epic-your-turn-on-the-dashboard.md → Story 1 → fix-not-carried-through, docs/epics/49-04-epic-waiting-on-user.md → Story 1 → fix-not-carried-through

In the self-check before the audit: for each fact the story changes or removes (a rule, a field, a file, a feature), the builder searches the repository for its other holders and carries the change to each: condensed copies of the same rule (`do/worktree.md`, the batch prompt), files only the removed code read (fixtures, test data), and sentences in the same bullet or section that still state the old fact. A change made at one place while a neighbour keeps the old fact is the failure this answers.
