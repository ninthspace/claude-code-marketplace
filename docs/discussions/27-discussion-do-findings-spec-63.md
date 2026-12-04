# Discussion: Findings from building epic 63-01

**Date**: 2026-12-04  
**Status**: Concluded

## cpm-next/skills/do/SKILL.md → The loop 4
**Signals**: docs/epics/61-02-epic-the-rules.md → Story 3 → rule-reads-two-ways, docs/epics/62-02-epic-readers-apply-overlays.md → Story 1 → rule-reads-two-ways, docs/epics/62-05-epic-walks-and-release.md → Story 1 → rule-reads-two-ways, docs/epics/63-01-epic-the-run-rules.md → Story 2 → rule-reads-two-ways, docs/epics/63-01-epic-the-run-rules.md → Story 4 → rule-reads-two-ways, docs/epics/61-01-epic-the-evidence-first.md → Story 1 → case-unhandled, docs/epics/63-01-epic-the-run-rules.md → Story 2 → case-unhandled, docs/epics/63-01-epic-the-run-rules.md → Story 3 → case-unhandled

Before the audit, a story that changes a skill, agent or shared rule file reads each changed sentence against every other passage of that file that names the same input (a field, a run, a story kind), and settles any pair that would lead two readers to different actions.

A story that changes run or routing rules lists, before the audit, each path a story can reach through them (a pass, a failure, a failure on a count with no failing test, a resumed story, a batch, a small change) and the rule that handles each; a path with no rule is fixed before the audit.

## cpm-next/skills/do/SKILL.md → The loop 3
**Signals**: docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → evidence-overstated, docs/epics/63-01-epic-the-run-rules.md → Story 1 → evidence-overstated

A record that classes or grades items (a walk table, a census) works each class out from the rule text it names, and never copies it from a recorded line; where the two differ, the record says so.
