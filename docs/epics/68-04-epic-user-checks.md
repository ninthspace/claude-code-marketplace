# User checks for 0.29.0

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Pending  
**Blocked by**: Epic 68-03-epic-release

Carried out once 0.29.0 is pushed and installed (`claude plugin list` shows cpm-next 0.29.0).

## This repository's provenance moves
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR9  
**Amended**: the count shows the lines arrived (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- In a new session in this repository, run `/cpm-next:library learn`. It reports the rules it moved from the five overlays, asks nothing about the move, and `docs/overlays/sources.md` exists while `grep -c '^\*\*Source' docs/overlays/plan.md docs/overlays/do.md docs/overlays/review.md docs/overlays/auditor.md docs/overlays/test-writer.md` prints 0 for each file, and `grep -c '^\*\*Source' docs/overlays/sources.md` prints the number of rules it says it moved or merged `[user]`

### Run the move
**Task**: 1.1  
**Description**: The user runs it and reports what it printed  
**Status**: Pending  

---

## A real run works on 0.29.0
**Story**: 2  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR9  
**Amended**: run where the overlays have moved (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- In a repository whose overlays have been moved (`docs/overlays/sources.md` exists), run `/cpm-next:do` on a story or a small change. It closes with an `**Audit**: pass` line, and nothing in its report says that a rule or file could not be found `[user]`

### Run a story
**Task**: 2.1  
**Description**: The user runs it and reports the result  
**Status**: Pending  
