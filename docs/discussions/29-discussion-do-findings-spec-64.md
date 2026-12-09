# Discussion: Findings from building epic 64-01

**Date**: 2026-12-09  
**Status**: Concluded

## cpm-next/skills/do/SKILL.md → The loop 4
**Signals**: docs/epics/64-01-epic-the-four-changes.md → Story 1 → fix-not-carried-through, docs/epics/58-01-epic-correctness.md → Story 1 → fix-not-carried-through

When a story changes a rule that a subagent's prompt passes on (the parallel rules' prompt bullets, `worktree.md`'s prompt list), the lead's check before the audit reads each such prompt rule and confirms it states what the prompt carries, not only what the subagent does, since a subagent has none of the conversation and acts only on what its prompt states.
