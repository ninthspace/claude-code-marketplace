# The readers apply their overlays

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — blocked by 62-04 for the start-up line's item list; builder prompt routes named as they stand in `do`, with builders reporting `Applied:`; `review`'s personas given review rules; the `docs/library/` read excludes lessons-learned files; the repository with no overlays; `plan`'s precedence sentence refers to the contract (review 19)  
**Status**: Complete  
**Blocked by**: Epic 62-01-epic-overlay-contract, Epic 62-04-epic-library-learn-and-status  
**Lessons**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 1), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 2), docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms" (Story 3), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 2)

Each reader refers to the contract's **Overlays** section for the form, precedence, the report lines and the readers table, and restates none of them. Epic 62-05 Story 4 checks this with the single-owner search.

## plan and review
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR10  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.62s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.66s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.58s; claude plugin test whats-next: 35 passed, 0 failed in 0.66s — tree 838f3192b4aea2605cadb4f16f2882cfd7ade104 — closes epic; untested: cpm-next/skills/plan/SKILL.md; untested: cpm-next/skills/review/SKILL.md — cpm-next/skills/plan/SKILL.md → deferred full run; cpm-next/skills/review/SKILL.md → deferred full run  
**Audit**: pass (2026-12-04), 2 findings fixed  

**Signal**: evidence-misplaced — project — an `Evidence` line for criterion 1 was inserted inside criterion 2's text, leaving criterion 1 unevidenced and criterion 2 garbled (docs/epics/62-02-epic-readers-apply-overlays.md Story 1; do step 3, the edit that wrote the line)  
**Signal**: rule-reads-two-ways — project — review's persona prompt gave "the context above" plus the step-2 `review` rules while the lesson check said its prompt carried every overlay read at step 1, so two leads would build different prompts (cpm-next/skills/review/SKILL.md:38 against :48; audit 1) — cpm-next 0.24.0 — recurs: docs/epics/61-02-epic-the-rules.md → Story 3 → rule-reads-two-ways (a skill sentence whose scope two readers would take differently, found by an audit) — raised 2026-12-04 — promoted 2026-12-04

**Acceptance Criteria**:

- `plan` and `review` each say, at their first step, to read their overlays as the contract's readers table gives: before the first step, again after an overlay is written in the run, and applying each rule at the step it names. A missing overlay, or a missing `docs/overlays/`, is passed over without a word `[manual]`
  - Evidence: read cpm-next/skills/plan/SKILL.md:29 and cpm-next/skills/review/SKILL.md:28 — overlays as the contract's readers table gives, before anything else, again after an overlay is written in the run, each rule applied at its step, a missing overlay or `docs/overlays/` passed over without a word — red: n/a — static
- `review` gives each persona subagent the `review` rules whose `**Step**` is under **2. Review independently**, since the personas read only their prompt `[manual]`
  - Evidence: read cpm-next/skills/review/SKILL.md:38 — each persona subagent is given the `review` overlay rules whose `**Step**` is under **2. Review independently**, and the lesson-check persona also every rule of the overlays the readers table gives `review`, which :48 says its prompt carries — red: n/a — static
- `plan`'s **Lessons** and `review`'s lesson check read overlay rules, and cite them in the contract's `**Lessons**` form. Each file's `docs/library/` read leaves out files whose name ends in `lessons-learned.md`. A search of both files for `retro`, `lessons-learned` and `recurring signals` is read hit by hit, and no hit names them as a source. Floor: the `lessons-learned.md` exclusion is a hit `[manual]`
  - Evidence: read cpm-next/skills/plan/SKILL.md:71-72 and cpm-next/skills/review/SKILL.md:48 — rules of the overlays read at the first step, cited in the contract's `**Lessons**` form; cpm-next/skills/plan/SKILL.md:30 and cpm-next/skills/review/SKILL.md:30 leave out `lessons-learned.md` files. `grep -n -i 'retro\|lessons-learned\|recurring signals'` over both files (2026-12-04): cpm-next/skills/plan/SKILL.md:30 (the exclusion of `lessons-learned.md` files and of `docs/retros/`) and cpm-next/skills/review/SKILL.md:30 (the exclusion) — neither names them as a source; floor met — red: n/a — static
- `plan`'s sentence on conflicting lessons refers to the contract's precedence and restates none of it `[manual]`
  - Evidence: read cpm-next/skills/plan/SKILL.md:73 — "follow the one the contract's precedence picks (**Overlays**)", no order restated — red: n/a — static
- `plan` and `review` each give the contract's start-up line, by reference to the contract `[manual]`
  - Evidence: read cpm-next/skills/plan/SKILL.md:25 and cpm-next/skills/review/SKILL.md:26 — "write the contract's start-up line (**Overlays**)" — red: n/a — static
- `plan`'s **Finishing** (under **Written**) and `review`'s record Summary give the contract's `Applied:` line for each rule applied, by reference to the contract `[manual]`
  - Evidence: read cpm-next/skills/plan/SKILL.md:87 (**Written**) and cpm-next/skills/review/SKILL.md:59 (record Summary) — the contract's `Applied:` line (**Overlays**) for each rule applied — red: n/a — static

## do and its builders
**Story**: 2  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR10  
**Effort**: high  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.62s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.66s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.58s; claude plugin test whats-next: 35 passed, 0 failed in 0.66s — tree 838f3192b4aea2605cadb4f16f2882cfd7ade104 — closes epic; untested: cpm-next/skills/do/SKILL.md; untested: cpm-next/skills/do/worktree.md — cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/worktree.md → deferred full run  
**Audit**: pass (2026-12-04)  

**Acceptance Criteria**:

- `do`'s **Before the first story** context bullet reads the overlays the contract's table gives `do`, in place of library lessons, recurring signals and unretired retro observations, and leaves out files whose name ends in `lessons-learned.md` from its `docs/library/` read. The overlay is read again after any overlay write in the run. A missing overlay is passed over without a word `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:49 — overlays the contract's table gives `do`, with no library lessons, recurring signals or retro observations; `lessons-learned.md` files left out of the `docs/library/` read; re-read after any overlay write; a missing one passed over without a word — red: n/a — static
- Every route by which `do` starts a builder puts the `do` rules that apply to build steps (the contract's definition) into the builder's prompt, and asks the builder to report the `Applied:` lines for those rules. The routes, named as they stand:
  - the list in **The loop** that begins "The lead owns everything shared:" (`skills/do/SKILL.md`), for one-checkout batch subagents;
  - `worktree.md`'s "Each subagent's prompt adds", for worktree subagents, whose report list gains the `Applied:` lines;
  - the sentence in **The loop** saying a `**Model**: haiku` story is built by a `haiku` subagent, which covers a lone haiku builder too.

  `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:101 (one-checkout batch: build-step `do` rules in the prompt, `Applied:` lines asked for), cpm-next/skills/do/worktree.md:20 and :23 (worktree prompt adds the rules; report gives the `Applied:` lines), cpm-next/skills/do/SKILL.md:93 (a `haiku` subagent, alone or in a batch, its prompt carrying the rules and asking for `Applied:` lines) — red: n/a — static

- `do` gives the contract's start-up line, by reference to the contract `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:42 — "Give the contract's start-up line (**Overlays**) as the run starts, a small change's included" — red: n/a — static
- `do`'s **Changed** gives the contract's `Applied:` line for each rule that `do` or a builder applied, and carries the auditor's and test-writer's `Applied:` lines once per story, not once per round `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:203 — **Changed** gives the `Applied:` line for each rule `do` or a builder applied, and each story's auditor and test-writer `Applied:` lines once per story however many rounds reported them — red: n/a — static

## The auditor and the test-writer
**Story**: 3  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR2, FR3, FR13  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.62s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.66s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.58s; claude plugin test whats-next: 35 passed, 0 failed in 0.66s — tree 838f3192b4aea2605cadb4f16f2882cfd7ade104 — closes epic; untested: cpm-next/agents/auditor.md; untested: cpm-next/agents/test-writer.md — cpm-next/agents/auditor.md → deferred full run; cpm-next/agents/test-writer.md → deferred full run  
**Audit**: pass (2026-12-04)  

**Acceptance Criteria**:

- `auditor.md` and `test-writer.md` each read their overlays as the contract's table gives, before their first step, and pass over a missing one without a word `[manual]`
  - Evidence: read cpm-next/agents/auditor.md:34-36 and cpm-next/agents/test-writer.md:27-29 — `## Your overlays`: the overlays the readers table gives each, read before the first check / before anything else, a missing one passed over without a word — red: n/a — static
- `auditor.md` check 4 (Conventions) treats a departure from a `do` overlay rule that applies to a build step (the contract's definition) as a finding. A `do` rule on any other step is not checked `[manual]`
  - Evidence: read cpm-next/agents/auditor.md:45 — a departure from a `do` overlay rule on a build step (the contract's definition) is a finding; a `do` rule on any other step is not checked — red: n/a — static
- Each agent's report gives the contract's `Applied:` line for each rule it applied. In the auditor's report these lines follow the findings, and its `Verdict:` line stays first `[manual]`
  - Evidence: read cpm-next/agents/auditor.md:62 (findings, then `Applied:` lines; the verdict line always first) and :79 (a pass still gives its `Applied:` lines); cpm-next/agents/test-writer.md:54 (report ends with the `Applied:` lines) — red: n/a — static

### plan and review
**Task**: 1.1  
**Description**: reading, persona prompts, Lessons, library exclusion, precedence reference, start-up line, Applied lines  
**Status**: Complete

### do and builders
**Task**: 2.1  
**Description**: do's context, the three builder routes and their reports, the start-up line, Applied lines  
**Status**: Complete

### Agents
**Task**: 3.1  
**Description**: auditor and test-writer reading, check 4, reports  
**Status**: Complete

---
