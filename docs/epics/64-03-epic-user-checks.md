# User checks

**Source spec**: docs/specifications/64-spec-fewer-standing-instructions.md  
**Date**: 2026-12-09  
**Status**: Pending  
**Blocked by**: Epic 64-02-epic-release-0-27

## A real candidate lists the options
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR6  
**Amended**: the check waits for a candidate with more than one fitting option (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- With 0.27.0 installed, when `/cpm-next:do` first raises a candidate with more than one fitting option at **Needs you** in hbox, hlh-online-joining-tool, hlh-performance or hotdesk, report the proposal's text, which options fitted, and the answer you gave: it lists the fitting options in the order more effort, removing or narrowing a rule, new rule, recommends the first that fits, gives a reason for each option passed over, and offers each fitting option as its own answer. `[user]`

---
