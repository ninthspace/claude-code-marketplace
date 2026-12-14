# User checks

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — covers the `docs/cpm/` sources, requires at least one accepted rule, and says what stays after a drop (review 19)  
**Status**: Withdrawn — the user withdrew the check (2026-12-14)  
**Blocked by**: Epic 62-05-epic-walks-and-release  
**Lessons**: docs/library/01-library-lessons-learned.md → "A check that passes may be passing for a reason other than the one you want" (Story 1)

## learn in this repository
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR11

**Acceptance Criteria**:

- Once 0.25.0 is pushed and installed (`claude plugin list` shows cpm-next 0.25.0), run `/cpm-next:library learn` in this repository and answer its questions, accepting at least one overlay's recommendations. Then check four things:
  - `docs/overlays/` holds at least one rule, in the contract's form;
  - `docs/library/01-library-lessons-learned.md`, `docs/cpm/library/lessons-learned.md`, `docs/retros/` and `docs/cpm/retros/` hold only the items you left for later (converted and dropped items are gone);
  - `docs/library/02` to `04` are still there;
  - `/cpm-next:status` reports the remaining count, or none.

  `[user]`

### Run learn
**Task**: 1.1  
**Description**: the user runs learn after release and reports the result  
**Status**: Pending

---
