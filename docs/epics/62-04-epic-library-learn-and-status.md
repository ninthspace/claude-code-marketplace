# library learn converts, the sweep goes, status reports

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — an amendment inside a lessons-learned file; folding inside the conversion's own answer; source actions for already-held and dropped items; a group spanning two overlays; a rerun after a failed delete; archive retros out of scope; the stale learn row, description and project/process text; the release-wide search moved to 62-05; status's file mapping for steps (review 19)  
**Status**: Complete  
**Blocked by**: Epic 62-01-epic-overlay-contract  
**Lessons**: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A sweep that reads this repository's own text will read its prose and its planted controls" (Story 2)

## learn converts to overlays
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR11  
**Effort**: high  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Amended**: criterion 4 — a dropped amendment in a library document is folded, not deleted, unless dropped as about code since removed (2026-12-04) — cited: AD5 ("An amendment is the exception: it changes what its document says, so it is folded into the body, not deleted")  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.71s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.72s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.78s; claude plugin test whats-next: 35 passed, 0 failed in 1.27s — tree fc8ec8e65ebdbef6104f03f44dd83f472dbce71d — untested: cpm-next/skills/library/SKILL.md — cpm-next/skills/library/SKILL.md → deferred full run  
**Audit**: pass (2026-12-04), 2 findings fixed  
**Inline change**: criterion 2's drop reasons add a library document's cover and an item stating no rule, and an item an overlay rule states is held, never dropped (2026-12-04) — cited: 62-05 Story 1 learn walk gaps 1, 3, 7 and N3 (.git/cpm-next/checks/62/learn.md), cpm-next/skills/library/SKILL.md:44-48  

**Signal**: procedure-gap — project — Learn's retired-observation form named only `**Retired {YYYY-MM-DD}**`, while 26 of the 30 markers in this repository's retros carry a timestamp, so retired observations would be collected again (cpm-next/skills/library/SKILL.md Learn, the retro observation input) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (an input the caller already holds, in a form the procedure did not read) — promoted 2026-12-26  
**Signal**: spec-drift — project — criterion 4 removed a dropped amendment's block, against AD5's rule that an amendment is folded, never deleted (docs/epics/62-04-epic-library-learn-and-status.md Story 1, AD5) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A criterion's factual claim is checked against the code and its sibling criteria before the epic runs" (a criterion that disagreed with the spec requirement it had to hold with, found only by an audit) — promoted 2026-12-26

**Acceptance Criteria**:

- `library` **Learn** collects four kinds of item:
  - every `##` entry of a file whose name ends in `lessons-learned.md`, an `## Amendment` block in such a file included;
  - every `## Amendment` block in any other library document;
  - every unretired observation in `docs/retros/`;
  - every recurring signal with no `promoted` or `declined` mark, `raised` included.

  It reads `docs/cpm/` counterparts as their `docs/` ones, and does not read `docs/archive/retros/`. With nothing to collect, it says so and stops `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:37-40 (the four kinds, an `## Amendment` in a lessons-learned file counted as an entry, retired observations left out, retired meaning any `**Retired` marker whatever date or time follows it, since 26 of the 30 markers in `docs/retros/` and `docs/cpm/retros/` carry a timestamp, `raised` signals included) and :33 (`docs/cpm/` read as `docs/`, `docs/archive/retros/` not read), :42 (nothing to collect → say so and stop) — red: n/a — static

- It groups items by class and rule. For each group it proposes one of three outcomes:
  - rules, one or more, each naming its overlay, its `**Step**` and `**Source**` in the contract's forms, its `**Class**` by the contract's slug rule, and its text;
  - "already held", naming the overlay rule that holds it;
  - drop, with a reason. Drop is proposed for an item the plugin's own text, an existing rule or a library document already covers, for one that states no rule, and for one about code since removed; an item an existing overlay rule states is already held, never dropped.

  `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:44-48 — groups by class and rule; rules with overlay, `**Step**`, `**Class**` (item's or slug rule), `**Source**` in the contract's forms and text; already held naming the rule, whatever its `**Class**`; drop with its reason, for plugin text, a rule or a library document already covering it, an item stating no rule, or code since removed, and never for an item an overlay rule states — red: n/a — static

- It shows the proposals as a numbered table, and asks one AskUserQuestion call per target overlay: accept the recommendations, change them by number in the free-text answer, or leave them for now. A group with rules in several overlays is asked once, under the first overlay in the contract's list, and its row shows every rule `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:50 — numbered table; one AskUserQuestion per target overlay in the contract's order (plus one for drop groups), accept first, change by number in free text, leave for now last; a multi-overlay group asked once under the first, its row showing every rule — red: n/a — static
- For each accepted group, it checks again that no overlay rule holds each rule, writes every rule not already held, and only then acts on the sources. Converted, already-held and dropped groups are treated alike:
  - a lesson entry, or an `## Amendment` in a lessons-learned file, is deleted;
  - an observation is deleted;
  - an amendment in another library document is folded into the body where it belongs and its block removed (as `consolidate.md` does), without a separate approval, since accepting the group approved it; a dropped one is folded the same way, unless it is dropped as about code since removed, when its block alone is removed;
  - a signal is marked promoted, or declined when dropped.

  An unchosen item is unchanged. A failed write leaves every source of its group untouched. A rerun after a failed delete finds the rules already held, and then acts on the sources `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:52-61 — re-check then write each rule not held (file created with its header when missing); sources acted on only after, alike for converted, already-held and dropped: entry and in-file amendment deleted :56, observation deleted :57, other amendment folded as `consolidate.md` does with no separate approval (contradiction still asked), a dropped one folded too unless dropped as about removed code, when its block alone is removed :58, signal promoted or declined :59; failed write leaves sources, rerun after failed delete acts only on sources :60; unchosen left :61 — red: n/a — static

- A `lessons-learned.md` file left with no `##` entries is deleted, as is a retro whose observations are all converted, dropped or retired, and `docs/retros/` once it is empty. No other library document is deleted `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:63 — empty `lessons-learned.md`, a retro with every observation deleted or retired, and an empty `docs/retros/` deleted; no other library document — red: n/a — static
- **Learn** defines, as input it reads, the retro observation, the `**Retired` marker and the lesson entry form that the contract no longer holds, and the **Legacy retros** section is folded into it. The old Learn text is gone: its writes to `lessons-learned.md` and to amendment blocks, its `project`/`process` split, its "A library constraint" and "A plugin candidate" outcomes, the scope table's `learn` row (its action and finish line now state conversion to overlays), the line saying the contract defines the lesson entry, and the description's "promote recurring lessons … into it" `[manual]`
  - Evidence: read cpm-next/skills/library/SKILL.md:37 (lesson entry form), :39 (observation, the `**Retired` marker in any date or time form, `**Recurrence**`); no `## Legacy retros` section; `grep -n` of the file for `lessons-learned.md`, `A library constraint`, `A plugin candidate`, `project`/`process` split and "promote recurring lessons" finds no old Learn text (the `process` hit on the `sweep` row was removed by Story 2); scope row :19 states conversion to overlays; :10 no longer says the contract defines the lesson entry; description :3 says "convert … into overlay rules" — red: n/a — static

## The sweep removed, and status
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR9, FR12, FR17  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.64s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.66s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.65s; claude plugin test whats-next: 35 passed, 0 failed in 0.57s — tree 23338f41a9bc5b29392fb5e671a6f2e8639960a6 — closes epic; untested: cpm-next/skills/library/SKILL.md; untested: cpm-next/skills/status/SKILL.md; deleted: cpm-next/skills/library/sweep.md; deleted: cpm-next/shared/fixed.md — cpm-next/skills/library/SKILL.md → deferred full run; cpm-next/skills/status/SKILL.md → deferred full run; cpm-next/skills/library/sweep.md → deferred full run; cpm-next/shared/fixed.md → deferred full run  
**Audit**: pass (2026-12-04)  
**Inline change**: the status criterion's "numbered item" reads "item", since a `**Step**` may name a bullet's bold lead-in (2026-12-04) — cited: 62-05 Story 1 learn walk gap 16 (.git/cpm-next/checks/62/learn.md), cpm-next/skills/status/SKILL.md:30  
**Inline change**: the floor's "`library`'s section heading" is read as `library`'s references to its **Learn** section, since the heading itself is `## Learn` and a search for `**Learn**` cannot hit it (2026-12-04)

**Signal**: spec-drift — project — Story 2's floor said a search for `**Learn**` finds `library`'s section heading, which is `## Learn` and holds no `**Learn**` (docs/epics/62-04-epic-library-learn-and-status.md Story 2, floor of criterion 4) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A criterion's factual claim is checked against the code and its sibling criteria before the epic runs" (a factual claim in a criterion that the files did not bear out) — promoted 2026-12-26

**Acceptance Criteria**:

- `cpm-next/skills/library/sweep.md` and `cpm-next/shared/fixed.md` are deleted. `library`'s scope table, description and **Finishing** name no sweep, repository list or `sweep add` `[manual]`
  - Evidence: `ls` shows neither cpm-next/skills/library/sweep.md nor cpm-next/shared/fixed.md; read cpm-next/skills/library/SKILL.md:3 (description, no sweep clause), :16-22 (scope table, no `sweep` rows), :65-67 (Finishing, no repository list or `sweep add`) — red: n/a — static
- `status` **Read** reports signals marked raised with no promoted or declined mark, and the count of items `library learn` collects, by reference to **Learn**. **Next** recommends `/cpm-next:library learn` while any remain. `status` names no sweep and reads no repository list `[manual]`
  - Evidence: read cpm-next/skills/status/SKILL.md:25 (signals marked raised with no promoted or declined mark), :29 (the count of what `library` **Learn** collects, by reference), :47 (**Next** recommends `/cpm-next:library learn` while any remain); grep of the file for `sweep` and `repos.txt` finds nothing — red: n/a — static
- `status` **Read** covers three things about overlays:
  - it names each overlay with its rule count, and says when there are none;
  - it flags a rule whose `**Step**` names a file, heading or item that is missing from the installed plugin, reading the file the `**Step**` names under the plugin root (two levels above `status`'s directory);
  - the skill's read list names that plugin file read beside `docs/` and git.

  `[manual]`
  - Evidence: read cpm-next/skills/status/SKILL.md:30 (each overlay with its rule count, or none; a `**Step**` naming a file, heading or item the plugin's file does not hold is flagged, the file read at that path under the plugin root) and :10 (read list: `docs/`, git and the installed plugin's skill and agent files at the plugin root, two levels above the skill's directory) — red: n/a — static

- A search of `cpm-next/skills/library/` and `cpm-next/skills/status/` for `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process` and `project |` is read hit by hit, and no hit describes a removed mechanism. Floor: the same search for `**Learn**` finds `status`'s reference to it and `library`'s section heading `[manual]`
  - Evidence: `grep -rnF` over cpm-next/skills/library/ and cpm-next/skills/status/ for each of `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process`, `project |` (2026-12-04): no hit. Floor: `**Learn**` hits cpm-next/skills/status/SKILL.md:29 and :47 and cpm-next/skills/library/SKILL.md:10 and :19, which refer to the `## Learn` section (:31); the floor shows the search read both folders — red: n/a — static

### Learn
**Task**: 1.1  
**Description**: collection, grouping, proposal table, per-overlay questions, writes then source actions, file removal, input forms, removing the old Learn text  
**Status**: Complete

### Removal and status
**Task**: 2.1  
**Description**: delete sweep.md and fixed.md, clean library's scope and Finishing, rewrite status Read and Next  
**Status**: Complete

---
