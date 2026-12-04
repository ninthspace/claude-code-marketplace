# The readers apply their overlays

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — blocked by 62-04 for the start-up line's item list; builder prompt routes named as they stand in `do`, with builders reporting `Applied:`; `review`'s personas given review rules; the `docs/library/` read excludes lessons-learned files; the repository with no overlays; `plan`'s precedence sentence refers to the contract (review 19)  
**Status**: Pending  
**Blocked by**: Epic 62-01-epic-overlay-contract, Epic 62-04-epic-library-learn-and-status  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 2), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 3), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 2)

Each reader refers to the contract's **Overlays** section for the form, precedence, the report lines and the readers table, and restates none of them. Epic 62-05 Story 4 checks this with the single-owner search.

## plan and review
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR10

**Acceptance Criteria**:

- `plan` and `review` each say, at their first step, to read their overlays as the contract's readers table gives: before the first step, again after an overlay is written in the run, and applying each rule at the step it names. A missing overlay, or a missing `docs/overlays/`, is passed over without a word `[manual]`
- `review` gives each persona subagent the `review` rules whose `**Step**` is under **2. Review independently**, since the personas read only their prompt `[manual]`
- `plan`'s **Lessons** and `review`'s lesson check read overlay rules, and cite them in the contract's `**Lessons**` form. Each file's `docs/library/` read leaves out files whose name ends in `lessons-learned.md`. A search of both files for `retro`, `lessons-learned` and `recurring signals` is read hit by hit, and no hit names them as a source. Floor: the `lessons-learned.md` exclusion is a hit `[manual]`
- `plan`'s sentence on conflicting lessons refers to the contract's precedence and restates none of it `[manual]`
- `plan` and `review` each give the contract's start-up line, by reference to the contract `[manual]`
- `plan`'s **Finishing** (under **Written**) and `review`'s record Summary give the contract's `Applied:` line for each rule applied, by reference to the contract `[manual]`

## do and its builders
**Story**: 2  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR10  
**Effort**: high

**Acceptance Criteria**:

- `do`'s **Before the first story** context bullet reads the overlays the contract's table gives `do`, in place of library lessons, recurring signals and unretired retro observations, and leaves out files whose name ends in `lessons-learned.md` from its `docs/library/` read. The overlay is read again after any overlay write in the run. A missing overlay is passed over without a word `[manual]`
- Every route by which `do` starts a builder puts the `do` rules that apply to build steps (the contract's definition) into the builder's prompt, and asks the builder to report the `Applied:` lines for those rules. The routes, named as they stand:
  - the list in **The loop** that begins "The lead owns everything shared:" (`skills/do/SKILL.md`), for one-checkout batch subagents;
  - `worktree.md`'s "Each subagent's prompt adds", for worktree subagents, whose report list gains the `Applied:` lines;
  - the sentence in **The loop** saying a `**Model**: haiku` story is built by a `haiku` subagent, which covers a lone haiku builder too.

  `[manual]`

- `do` gives the contract's start-up line, by reference to the contract `[manual]`
- `do`'s **Changed** gives the contract's `Applied:` line for each rule that `do` or a builder applied, and carries the auditor's and test-writer's `Applied:` lines once per story, not once per round `[manual]`

## The auditor and the test-writer
**Story**: 3  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR13

**Acceptance Criteria**:

- `auditor.md` and `test-writer.md` each read their overlays as the contract's table gives, before their first step, and pass over a missing one without a word `[manual]`
- `auditor.md` check 4 (Conventions) treats a departure from a `do` overlay rule that applies to a build step (the contract's definition) as a finding. A `do` rule on any other step is not checked `[manual]`
- Each agent's report gives the contract's `Applied:` line for each rule it applied. In the auditor's report these lines follow the findings, and its `Verdict:` line stays first `[manual]`

### plan and review
**Task**: 1.1  
**Description**: reading, persona prompts, Lessons, library exclusion, precedence reference, start-up line, Applied lines  
**Status**: Pending

### do and builders
**Task**: 2.1  
**Description**: do's context, the three builder routes and their reports, the start-up line, Applied lines  
**Status**: Pending

### Agents
**Task**: 3.1  
**Description**: auditor and test-writer reading, check 4, reports  
**Status**: Pending

---
