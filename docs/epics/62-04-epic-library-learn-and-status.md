# library learn converts, the sweep goes, status reports

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — an amendment inside a lessons-learned file; folding inside the conversion's own answer; source actions for already-held and dropped items; a group spanning two overlays; a rerun after a failed delete; archive retros out of scope; the stale learn row, description and project/process text; the release-wide search moved to 62-05; status's file mapping for steps (review 19)  
**Status**: Pending  
**Blocked by**: Epic 62-01-epic-overlay-contract  
**Lessons**: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A sweep that reads this repository's own text will read its prose and its planted controls" (Story 2)

## learn converts to overlays
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR11  
**Effort**: high

**Acceptance Criteria**:

- `library` **Learn** collects four kinds of item:
  - every `##` entry of a file whose name ends in `lessons-learned.md`, an `## Amendment` block in such a file included;
  - every `## Amendment` block in any other library document;
  - every unretired observation in `docs/retros/`;
  - every recurring signal with no `promoted` or `declined` mark, `raised` included.

  It reads `docs/cpm/` counterparts as their `docs/` ones, and does not read `docs/archive/retros/`. With nothing to collect, it says so and stops `[manual]`

- It groups items by class and rule. For each group it proposes one of three outcomes:
  - rules, one or more, each naming its overlay, its `**Step**` and `**Source**` in the contract's forms, its `**Class**` by the contract's slug rule, and its text;
  - "already held", naming the overlay rule that holds it;
  - drop, with a reason. Drop is proposed for an item the plugin's own text or an existing rule already covers, and for one about code since removed.

  `[manual]`

- It shows the proposals as a numbered table, and asks one AskUserQuestion call per target overlay: accept the recommendations, change them by number in the free-text answer, or leave them for now. A group with rules in several overlays is asked once, under the first overlay in the contract's list, and its row shows every rule `[manual]`
- For each accepted group, it checks again that no overlay rule holds each rule, writes every rule not already held, and only then acts on the sources. Converted, already-held and dropped groups are treated alike:
  - a lesson entry, or an `## Amendment` in a lessons-learned file, is deleted;
  - an observation is deleted;
  - an amendment in another library document is folded into the body where it belongs and its block removed (as `consolidate.md` does), without a separate approval, since accepting the group approved it; for a dropped one, the block is removed;
  - a signal is marked promoted, or declined when dropped.

  An unchosen item is unchanged. A failed write leaves every source of its group untouched. A rerun after a failed delete finds the rules already held, and then acts on the sources `[manual]`

- A `lessons-learned.md` file left with no `##` entries is deleted, as is a retro whose observations are all converted, dropped or retired, and `docs/retros/` once it is empty. No other library document is deleted `[manual]`
- **Learn** defines, as input it reads, the retro observation, the `**Retired` marker and the lesson entry form that the contract no longer holds, and the **Legacy retros** section is folded into it. The old Learn text is gone: its writes to `lessons-learned.md` and to amendment blocks, its `project`/`process` split, its "A library constraint" and "A plugin candidate" outcomes, the scope table's `learn` row (its action and finish line now state conversion to overlays), the line saying the contract defines the lesson entry, and the description's "promote recurring lessons … into it" `[manual]`

## The sweep removed, and status
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR9, FR12, FR17

**Acceptance Criteria**:

- `cpm-next/skills/library/sweep.md` and `cpm-next/shared/fixed.md` are deleted. `library`'s scope table, description and **Finishing** name no sweep, repository list or `sweep add` `[manual]`
- `status` **Read** reports signals marked raised with no promoted or declined mark, and the count of items `library learn` collects, by reference to **Learn**. **Next** recommends `/cpm-next:library learn` while any remain. `status` names no sweep and reads no repository list `[manual]`
- `status` **Read** covers three things about overlays:
  - it names each overlay with its rule count, and says when there are none;
  - it flags a rule whose `**Step**` names a file, heading or numbered item that is missing from the installed plugin, reading the file the `**Step**` names under the plugin root (two levels above `status`'s directory);
  - the skill's read list names that plugin file read beside `docs/` and git.

  `[manual]`

- A search of `cpm-next/skills/library/` and `cpm-next/skills/status/` for `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process` and `project |` is read hit by hit, and no hit describes a removed mechanism. Floor: the same search for `**Learn**` finds `status`'s reference to it and `library`'s section heading `[manual]`

### Learn
**Task**: 1.1  
**Description**: collection, grouping, proposal table, per-overlay questions, writes then source actions, file removal, input forms, removing the old Learn text  
**Status**: Pending

### Removal and status
**Task**: 2.1  
**Description**: delete sweep.md and fixed.md, clean library's scope and Finishing, rewrite status Read and Next  
**Status**: Pending

---
