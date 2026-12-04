# do learns from repeats

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — the order in which routing cases are checked, what counts as a waiting candidate, a rejected overlay match, the promoted match in the plugin's repository, FR8's no-overlay and no answers, a plugin.json that is not cpm-next's, `test-runs.md`'s signal, and a floor that exists after the change (review 19)  
**Status**: Pending  
**Blocked by**: Epic 62-01-epic-overlay-contract, Epic 62-02-epic-readers-apply-overlays  
**Lessons**: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 1)

## Signals, candidates and answers
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR4, FR5, FR6, FR7, FR8, FR9  
**Effort**: high

**Acceptance Criteria**:

- `do`'s **Signals** writes the contract's form, with no `project`/`process` field and no version, and reuses a slug as the contract's slug rule says. `shared/test-runs.md`'s `missed-regression` signal loses its `(project)` field `[manual]`
- The recurrence check reads all five overlays, as the contract's table gives. It looks first for an overlay rule with the signal's `**Class**`. Then it looks for a signal with that slug in any other story or quick record, the same epic included (`docs/epics/`, `docs/archive/epics/`, `docs/quick/`), confirming each by reading. A rejected overlay match gives the signal a different slug, which is matched once more, as a rejected signal match does. The check reads no library lesson and no retro observation `[manual]`
- A promoted match whose overlay rule no longer exists counts as unmarked, except in the plugin's own repository. There, a promoted match is one that has a discussion record and goes under **Found** naming that record. A `**Lessons**` or `recurs:` target that no longer exists is spent `[manual]`
- Routing gives the cases in the order they are checked, and the first that holds decides the signal:
  1. A repeat against an overlay rule is an FR7 rewording under **Needs you**. An earlier declined rewording does not stop a new one, since the rule has failed again.
  2. A match on a waiting candidate joins it. A waiting candidate is any signal marked `raised` with no `promoted` or `declined` mark, from this run or an earlier one. Batch siblings join this way.
  3. A match on a declined signal is declined.
  4. Any other repeat is an FR6 candidate under **Needs you**, raised once, naming the overlay file or files, the step and the rule text.

  Control: each case names the fact that decides it, and the case ordered after it is the one that takes the signal when that fact is absent `[manual]`

- **Finishing** states both answers for each kind:
  - an FR6 candidate: a yes writes each rule in the contract's form, creating the file when it is missing, and marks every signal of the candidate promoted; a no marks them declined;
  - an FR7 rewording: a yes rewrites the rule in place with a `**Reworded**` line and marks the signal promoted; a no marks it declined.

  No route writes to `docs/library/` `[manual]`

- `do` states once the test for the plugin's own repository: the git top level holds `cpm-next/.claude-plugin/plugin.json`, it parses, and its `name` is `cpm-next`. Any other outcome means the repository is not the plugin's. There, an FR6 candidate names the cpm-next file and step and the change proposed, and nothing is written to an overlay. A yes is written to the run's discussion record in the contract's form and marks the signals promoted; a no marks them declined. An FR7 rewording stays local `[manual]`
- `do` no longer routes `process` signals to **Found**, writes `lessons-learned.md` entries or suggests `/cpm-next:library sweep`. A search of `cpm-next/skills/do/` and `cpm-next/shared/test-runs.md` for `process`, `project`, `lessons-learned`, `sweep`, `repos.txt` and `cpm-next {version}` is read hit by hit, and no hit describes a removed mechanism. Floor: a search of the same files for `**Signal**` finds `do`'s **Signals** section `[manual]`

### Signals and routing
**Task**: 1.1  
**Description**: signal form, slug reuse, recurrence order, routing cases in order, test-runs signal  
**Status**: Pending

### Finishing
**Task**: 1.2  
**Description**: the answers, the plugin's own repository, removing the sweep suggestion and library writes  
**Status**: Pending

---
