# do learns from repeats

**Source spec**: docs/specifications/62-spec-learning-within-each-repo.md  
**Date**: 2026-12-04  
**Amended**: 2026-12-04 — the order in which routing cases are checked, what counts as a waiting candidate, a rejected overlay match, the promoted match in the plugin's repository, FR8's no-overlay and no answers, a plugin.json that is not cpm-next's, `test-runs.md`'s signal, and a floor that exists after the change (review 19)  
**Status**: Complete  
**Blocked by**: Epic 62-01-epic-overlay-contract, Epic 62-02-epic-readers-apply-overlays  
**Lessons**: docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives" (Story 1), docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 1)

## Signals, candidates and answers
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR4, FR5, FR6, FR7, FR8, FR9  
**Effort**: high  
**Started**: cpm-next 0.24.0 (2026-12-04)  
**Test run**: 3 (3 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.57s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.57s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.64s; claude plugin test whats-next: 35 passed, 0 failed in 0.64s — tree 75a46cf4d69c5438669ea695932a1f14b1eac49d — closes epic; untested: cpm-next/skills/do/SKILL.md — cpm-next/skills/do/SKILL.md → deferred full run  
**Audit**: pass (2026-12-04), 2 findings fixed  
**Inline change**: criterion 2 — a rejected match is set aside, and the slug changes only when every match is rejected (2026-12-04) — cited: 62-05 Story 1 routes walk G3 (.git/cpm-next/checks/62/routes.md), cpm-next/skills/do/SKILL.md:169  
**Inline change**: criterion 3 — in the plugin's own repository only a promoted match that a discussion record lists goes under **Found**; any other follows the general rule (2026-12-04) — cited: FR8 ("FR7 rewording works here as anywhere") and cpm-next/skills/do/SKILL.md:175  

**Signal**: instance-not-rule — project — the plugin's-own-repository rule treated every promoted match as one written to a discussion record, missing signals promoted by a rewording yes and those promoted before overlays, whose rules are overlay rules (cpm-next/skills/do/SKILL.md:169 against :175; audit 1) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A rule is checked over every case its requirement covers, not the one in front of you" (a rule written for the case in view, found by an audit to miss cases its requirement covers) — promoted 2026-12-26  
**Signal**: spec-drift — project — criterion 3 said every promoted match in the plugin's own repository has a discussion record, which FR8's local rewording and converted lessons contradict (docs/epics/62-03-epic-do-learns-from-repeats.md Story 1 criterion 3; audit 2) — cpm-next 0.24.0 — recurs: docs/library/01-library-lessons-learned.md → "A criterion's factual claim is checked against the code and its sibling criteria before the epic runs" (a criterion's claim the spec requirement did not bear out, found by an audit) — promoted 2026-12-26

**Acceptance Criteria**:

- `do`'s **Signals** writes the contract's form, with no `project`/`process` field and no version, and reuses a slug as the contract's slug rule says. `shared/test-runs.md`'s `missed-regression` signal loses its `(project)` field `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:162 (the contract's form and slug rule; slug read from overlay `**Class**` lines, then signals, then seeds; no field or version) and cpm-next/shared/test-runs.md:102 (`writes a `missed-regression` signal on the story`, no `(project)`) — red: n/a — static
- The recurrence check reads all five overlays, as the contract's table gives. It looks first for an overlay rule with the signal's `**Class**`. Then it looks for a signal with that slug in any other story or quick record, the same epic included (`docs/epics/`, `docs/archive/epics/`, `docs/quick/`), confirming each by reading. A rejected match is set aside, and only when every match is rejected does the signal take a different slug, which is matched once more, as a rejected signal match does. The check reads no library lesson and no retro observation `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:164-169 — reads the overlays the readers table gives it and no other source of lessons; order: overlay rule with the `**Class**`, then a signal with the slug in any other story or quick record, same epic included, in the three folders, each confirmed by reading; a rejected match, overlay rule's or signal's, is set aside, and only when every match is rejected does the signal take a new slug matched once more — red: n/a — static
- A promoted match whose overlay rule no longer exists counts as unmarked, except in the plugin's own repository. There, a promoted match that a discussion record lists goes under **Found** naming that record, and any other promoted match follows the general rule. A `**Lessons**` or `recurs:` target that no longer exists is spent `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:169 — a promoted match is a match on the overlay rule whose `**Source**` or `**Reworded**` names it, counting as unmarked when none exists; in the plugin's own repository a promoted match that a discussion record's `**Signals**` line lists is named under **Found** with that record, and any other (a rewording yes, a lesson converted by `learn`) follows the general rule; a missing `**Lessons**` or `recurs:` target is spent — red: n/a — static
- Routing gives the cases in the order they are checked, and the first that holds decides the signal:
  1. A repeat against an overlay rule is an FR7 rewording under **Needs you**. An earlier declined rewording does not stop a new one, since the rule has failed again.
  2. A match on a waiting candidate joins it. A waiting candidate is any signal marked `raised` with no `promoted` or `declined` mark, from this run or an earlier one. Batch siblings join this way.
  3. A match on a declined signal is declined.
  4. Any other repeat is an FR6 candidate under **Needs you**, raised once, naming the overlay file or files, the step and the rule text.

  Control: each case names the fact that decides it, and the case ordered after it is the one that takes the signal when that fact is absent `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:173-178 — four cases in order, first that holds decides, "when a case's fact is absent, the next case decides": 1 against a rule (an earlier declined rewording does not stop a new one), 2 a waiting candidate (`raised` with no `promoted`/`declined`, this run or earlier; batch siblings join), 3 declined, 4 a candidate raised once naming overlay file(s), `**Step**` and text — red: n/a — static

- **Finishing** states both answers for each kind:
  - an FR6 candidate: a yes writes each rule in the contract's form, creating the file when it is missing, and marks every signal of the candidate promoted; a no marks them declined;
  - an FR7 rewording: a yes rewrites the rule in place with a `**Reworded**` line and marks the signal promoted; a no marks it declined.

  No route writes to `docs/library/` `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:218 (candidate: yes writes each rule in the contract's form, file created when missing, every signal promoted; no declines them) and :219 (rewording: yes rewrites in place with a `**Reworded**` line and promotes the signal; no declines it; no answer writes to `docs/library/`); :208 lists candidates and rewordings under **Needs you** — red: n/a — static

- `do` states once the test for the plugin's own repository: the git top level holds `cpm-next/.claude-plugin/plugin.json`, it parses, and its `name` is `cpm-next`. Any other outcome means the repository is not the plugin's. There, an FR6 candidate names the cpm-next file and step and the change proposed, and nothing is written to an overlay. A yes is written to the run's discussion record in the contract's form and marks the signals promoted; a no marks them declined. An FR7 rewording stays local `[manual]`
  - Evidence: read cpm-next/skills/do/SKILL.md:171 (the test, stated once: the file exists, parses, `name` is `cpm-next`; any other outcome is not the plugin's), :178 (a candidate there names the cpm-next file, step and change; nothing written to an overlay), :218 (a yes goes to the run's discussion record in the contract's form and promotes; a no declines), :175 (rewording holds in the plugin's repository too) — red: n/a — static
- `do` no longer routes `process` signals to **Found**, writes `lessons-learned.md` entries or suggests `/cpm-next:library sweep`. A search of `cpm-next/skills/do/` and `cpm-next/shared/test-runs.md` for `process`, `project`, `lessons-learned`, `sweep`, `repos.txt` and `cpm-next {version}` is read hit by hit, and no hit describes a removed mechanism. Floor: a search of the same files for `**Signal**` finds `do`'s **Signals** section `[manual]`
  - Evidence: `grep -rnF` over cpm-next/skills/do/ and cpm-next/shared/test-runs.md (2026-12-04): `process` → watch.md:13, :31, :32, :44, :45 and cpm-next/skills/do/SKILL.md:133 (a test or run process); `project` → the project's suite, test command and conventions (independent-tests.md:8, :12, browser.md:11, cpm-next/skills/do/SKILL.md:29, :51, :65, test-runs.md:50-66); `lessons-learned` → cpm-next/skills/do/SKILL.md:49 (the exclusion); `sweep` → test-runs.md:12 (route-list sweeps); `repos.txt` and `cpm-next {version}` → none. No hit describes a removed mechanism. Floor: `**Signal**` hits cpm-next/skills/do/SKILL.md:162 in **Signals** — red: n/a — static

### Signals and routing
**Task**: 1.1  
**Description**: signal form, slug reuse, recurrence order, routing cases in order, test-runs signal  
**Status**: Complete

### Finishing
**Task**: 1.2  
**Description**: the answers, the plugin's own repository, removing the sweep suggestion and library writes  
**Status**: Complete

---
