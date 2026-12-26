# The four changes

**Source spec**: docs/specifications/64-spec-fewer-standing-instructions.md  
**Date**: 2026-12-09  
**Status**: Complete  
**Blocked by**: —  
**Lessons**: docs/epics/61-02-epic-the-rules.md → Story 3 → check-cannot-fail (Story 1), docs/epics/61-02-epic-the-rules.md → Story 3 → check-cannot-fail (Story 4), docs/epics/61-02-epic-the-rules.md → Story 3 → instance-not-rule (Story 1), docs/epics/62-03-epic-do-learns-from-repeats.md → Story 1 → instance-not-rule (Story 4), docs/epics/61-02-epic-the-rules.md → Story 1 → fix-not-carried-through (Story 2), docs/epics/61-02-epic-the-rules.md → Story 1 → fix-not-carried-through (Story 4)

## The simplifier runs on high effort or a large diff
**Story**: 1  
**Status**: Complete  
**Started**: cpm-next 0.26.0 (2026-12-09)  
**Blocked by**: —  
**Satisfies**: FR1, NFR2  
**Effort**: high  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/worktree.md → deferred full run  
**Audit**: pass (2026-12-09), 1 findings fixed  
**Signal**: fix-not-carried-through — the simplifier condition was written into step 2 while the batch prompt rule named step 2's simplifier without making the subagent's prompt carry the condition (cpm-next/skills/do/SKILL.md:101, audit 1) — recurs: docs/epics/58-01-epic-correctness.md → Story 1 → fix-not-carried-through (a `do` rule changed at its home and not at the subagent rule that passes it on) — raised 2026-12-09 — promoted 2026-12-09  
**Amended**: rewritten for spec 64's amended FR1: the builder counts its own edits, with no snapshot; fixed grep strings; the batch and worktree prompts; no record of a skipped run; its share of NFR2 (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- `cpm-next/skills/do/SKILL.md` runs the `laravel-simplifier` agent, in a Laravel project and if available, only when the story has `**Effort**: high` or the lines its builder added plus removed, in PHP and Blade files outside `tests/` and `database/`, are more than 200; whoever builds the story (the lead, a batch subagent or a worktree subagent) counts its own edits and decides before step 4, and runs it when it cannot tell (a story resumed from an earlier session); a small change counts the same way; an audit fix never runs it. `grep -c 'more than 200' cpm-next/skills/do/SKILL.md` gives 1 (0 at 1dc6551), and `grep -n 'laravel-simplifier'` over `cpm-next/skills`, each hit read, finds no other statement of when it runs. `[manual]`
  - Evidence: `cpm-next/skills/do/SKILL.md:64` step 2 states the condition (`**Effort**: high`, or the builder's added plus removed lines in PHP and Blade outside `tests/` and `database/` more than 200, or the builder cannot tell, a resumed story; a small change counts alike; an audit fix never runs it), decided before verifying (step 3, before step 4); `grep -c 'more than 200'` gives 1 (0 at 1dc6551); `grep -rn 'laravel-simplifier' cpm-next/skills` gives the one hit at `SKILL.md:64`; the other `simplifier` hits (`SKILL.md:72`, `:101`, `worktree.md:21`, `independent-tests.md:12`) refer to step 2 and state no condition — red: n/a — static
- The batch subagent's prompt (`do/SKILL.md` parallel rules) and `cpm-next/skills/do/worktree.md`'s subagent prompt carry the condition; step 4's red-pass bullet names the simplifier pass only where one ran; no step writes a note, field or **Found** line for a skipped simplifier; `do/independent-tests.md`'s builder's limit on the simplifier is unchanged (`git diff 1dc6551 -- cpm-next/skills/do/independent-tests.md` shows no change to it). `[manual]`
  - Evidence: batch prompt rule `SKILL.md:101` ("Every subagent's prompt carries step 2's simplifier condition, counted on its own edits"); `worktree.md:21` ("Count your own edits and run the simplifier as `SKILL.md` step 2 says, before the red pass and the commit"); step 4 red-pass bullet `SKILL.md:72` reads "after any simplifier pass"; no step writes a record of a skipped simplifier (grep `simplifier` over `cpm-next/skills`); `git diff 1dc6551 --stat -- cpm-next/skills/do/independent-tests.md` empty — red: n/a — static
- A walk over the new text gives: (a) `**Effort**: high`, 40 counted lines: runs; (b) no `**Effort**`, a new 250-line PHP class: runs; (c) no `**Effort**`, 150 counted lines plus 300 lines in `tests/Feature/` and a 400-line migration in `database/migrations/`: does not run; (d) `**Effort**: low`, 60 counted lines: does not run; (e) `**Effort**: low`, 250 counted lines: runs; (f) 120 added and 81 removed: runs, and exactly 200: does not run; (g) a batch story whose sibling changed 300 lines: counts only its own edits; (h) a story resumed from an earlier session with no count: runs. Control: the 0.26.0 text (`git show 1dc6551:cpm-next/skills/do/SKILL.md`) gives "runs" for (c) and (d). `[manual]`
  - Evidence: walk over `SKILL.md:64` and `:101`: (a) runs (`**Effort**: high`); (b) runs (250 > 200); (c) does not run (150 counted; `tests/` and `database/` excluded); (d) does not run; (e) runs (250 > 200); (f) 201 runs, 200 does not ("more than 200"); (g) counts its own edits ("its builder's", "counted on its own edits"); (h) runs ("or the builder cannot tell (a resumed story)"); control: `git show 1dc6551:cpm-next/skills/do/SKILL.md` step 2 has no condition, so (c) and (d) run — red: n/a — manual
- `wc -w cpm-next/skills/do/SKILL.md` grows by at most 60 words over 1dc6551's 7,490. `[manual]`
  - Evidence: `wc -w cpm-next/skills/do/SKILL.md` 7,549 (+59 over 7,490) — red: n/a — static

### The condition and its prompts
**Task**: 1.1  
**Description**: `do/SKILL.md` step 2, step 4, the batch prompt; `worktree.md`'s prompt; the walk  
**Status**: Complete

---

## The planning formats move to their own file
**Story**: 2  
**Status**: Complete  
**Started**: cpm-next 0.26.0 (2026-12-09)  
**Blocked by**: —  
**Satisfies**: FR2, NFR1  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/planning-formats.md → deferred full run; cpm-next/skills/review/SKILL.md → deferred full run; cpm-next/skills/library/SKILL.md → deferred full run; cpm-next/skills/library/consolidate.md → deferred full run; cpm-next/skills/plan/SKILL.md → deferred full run  
**Audit**: pass (2026-12-09)  
**Amended**: criteria 1 to 3 made exact: anchored greps and 0-counts for each block's body, the `## Challenge` heading kept in the template with the pointer outside the fence, an opening line in `artifacts.md` naming the second file's readers, references that keep naming `artifacts.md` beside the new file, the maintenance record's on-demand entry (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- A new `cpm-next/shared/planning-formats.md` holds the blocks of `git show 1dc6551:cpm-next/shared/artifacts.md` at lines 39-58 (Brief), 97-100 and 103 (the `## Challenge` bullets and their rules, in a fence of their own), 292-320 (Review) and 322-363 (Library document), each verbatim apart from that fence and any cross-reference qualifier added for the move, each listed in the `Evidence` line. `grep -c` over `cpm-next/shared/artifacts.md` gives 0, and over `planning-formats.md` 1 or more, for `^## Brief$`, `^## Review$`, `^## Library document$`, `` ^`## Challenge` is written by a challenge pass ``, `^# Product Brief:`, `^\*\*Personas\*\*:`, `→ Folded in:`, `^\*\*Reviewers\*\*:`, `^| what gets planned` and `^## Amendment —`. `[manual]`
  - Evidence: `cpm-next/shared/planning-formats.md` holds 1dc6551 `artifacts.md` lines 39-58 (Brief, new 5-24), 97-100 (in their own fence under a `## Challenge` line, new 30-33), 103 (new 36), 292-320 (Review, new 38-66) and 322-363 (Library document, new 68-109), each verbatim by substring comparison with `git show 1dc6551:cpm-next/shared/artifacts.md | sed -n`; one qualifier added: `(**Overlays**)` → `(**Overlays** in `artifacts.md`)` (new line 100); each of the ten anchored patterns gives 0 over `artifacts.md` and 1 over `planning-formats.md` — red: n/a — static
- The Spec template in `artifacts.md` keeps its `## Challenge` heading line inside the fence, after `## Assumptions`, and one sentence outside the fence points to `planning-formats.md` for that section's form. `artifacts.md` opens by naming `planning-formats.md` as the rest of the contract, holding the formats only `plan`, `review` and `library` write, read by those three; `planning-formats.md` opens by saying it is part of the contract, read by `plan`, `review` and `library`, and claims no mod parses it. **Where things live** has a row for it. Floor: `artifacts.md` still holds `## Data Sources`, `**Reds a criterion takes.**`, `## Signals`, `## Overlays`, `` ## Discussion record from `do` ``, `` - `**Audit**: pass `` and `## Amending an existing artefact` (`grep -cF` 1 or more each). `[manual]`
  - Evidence: `artifacts.md` Spec template keeps `## Challenge` inside the fence after `## Assumptions` (line 76), with "`planning-formats.md` gives the `## Challenge` section's form." outside it (line 79); line 3 names `planning-formats.md` as the rest of the contract holding the formats only `plan`, `review` and `library` write and read; `planning-formats.md:3` says it is part of the contract, read by those three, and that no mod parses it; **Where things live** row `Planning formats`; floor `grep -cF` over `artifacts.md`: `## Data Sources` 2, `**Reds a criterion takes.**` 1, `## Signals` 1, `## Overlays` 1, `## Discussion record from `do`` 1, `- `**Audit**: pass `` 1, `## Amending an existing artefact` 1 — red: n/a — static
- References name the file that holds what they cite: `review/SKILL.md:10` and `library/SKILL.md:10` name both files (the review record and library forms in `planning-formats.md`; the amendment rules, signal forms and overlay in `artifacts.md`); `library/consolidate.md:3`, the root `README.md` and `docs/maintenance/README.md:105-108` name `planning-formats.md` for the moved formats, `:105` recording it as an on-demand file and `:106` no longer saying every skill reads the whole contract; `plan/SKILL.md:12` adds the new file to what `plan` reads first. `cpm-next/README.md`'s log entries and **Upgrading** sections before 0.27.0 are unchanged. `grep -n 'artifacts.md'` over `cpm-next/skills`, `cpm-next/agents`, `README.md` and `docs/maintenance/README.md`, each hit read, finds none naming only `artifacts.md` for a moved format. Control: a copy of `review/SKILL.md:10` naming only `shared/artifacts.md` for the review record is a hit that check flags. `[manual]`
  - Evidence: `review/SKILL.md:10` and `library/SKILL.md:10` name `planning-formats.md` for the review record / library forms and `artifacts.md` for the rest; `library/consolidate.md:3`, `README.md:18`, `docs/maintenance/README.md:105` (on-demand entry, read as the contract is), `:106` ("so `artifacts.md` holds only"), `:107-108` name `planning-formats.md`; `plan/SKILL.md:12` reads both files; `git diff 1dc6551 -- cpm-next/README.md` empty; every `grep -n 'artifacts.md'` hit over `cpm-next/skills`, `cpm-next/agents`, `README.md` and `docs/maintenance/README.md` read (do :10, :149; party :12; status :12; plan :12; library :10; review :10; auditor :26; test-writer :18; README :18, :223, :250; maintenance :97, :102, :103, :106): none names only `artifacts.md` for a moved format; control: `git show 1dc6551:cpm-next/skills/review/SKILL.md` line 10 names only `shared/artifacts.md` for "the review record" and is flagged — red: n/a — static
- `do/SKILL.md`, `agents/auditor.md`, `agents/test-writer.md`, `status/SKILL.md` and `party/SKILL.md` do not name `planning-formats.md` (`grep -c` gives 0 for each), and `library/SKILL.md` **Learn** defines an amendment by its `## Amendment — {YYYY-MM-DD}` heading in its own text. `[manual]`
  - Evidence: `grep -c planning-formats.md` gives 0 over `do/SKILL.md`, `agents/auditor.md`, `agents/test-writer.md`, `status/SKILL.md`, `party/SKILL.md`; `library/SKILL.md:38` reads "an `## Amendment — {YYYY-MM-DD}` block" — red: n/a — static
- `status/SKILL.md:46`'s reading of a review record's **Source** and title is read against the moved review record and agrees with it. `[manual]`
  - Evidence: `status/SKILL.md:46` reads **Source** naming the epic's path, a title with no `— Story N` and the date against the latest `**Amended**` line; the moved record (`planning-formats.md:38-66`) gives `**Source**: {epic path}{, epic path …}` in full, the title `# Review: {Epic title, or Epic title — Story N, or Spec title — epics}` and `**Date**`; **Amending an existing artefact** stays in `artifacts.md` — they agree — red: n/a — manual

### The move and the references
**Task**: 2.1  
**Description**: create planning-formats.md, remove the blocks from artifacts.md, the pointer, the opening lines, the table row, every reference, Learn's heading  
**Status**: Complete

---

## `plan` reads what bears on the work
**Story**: 3  
**Status**: Complete  
**Started**: cpm-next 0.26.0 (2026-12-09)  
**Blocked by**: Story 2  
**Satisfies**: FR3  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/skills/plan/SKILL.md → deferred full run  
**Audit**: pass (2026-12-09)  
**Amended**: blocked by Story 2 (both edit `plan/SKILL.md`); `**Effort**: low` removed, since what `plan` reads is a judgement change; the reviews of the area and a wider grep added (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- `cpm-next/skills/plan/SKILL.md` **1. Take stock** replaces "`docs/` in full" with the goal and its floor: the document the run starts from (with no argument, the discussion headers and the spec and epic lists that choose it), the specs, epics, ADRs and review records of the area the work changes, `docs/library/` (lessons-learned files and `docs/retros/` left out), every open `**Pivot deferred**` line, and a search of the rest of `docs/` for the terms the work uses, each hit read where it bears on the work; `grep -n -i 'in full\|all of `docs\|every file in\|whole' cpm-next/skills/plan/SKILL.md`, each hit read, finds no passage asking for all of `docs/`. Floor: the bullet still names `PRD.md`, `README.md`, `CLAUDE.md` and issue text the user pastes. `[manual]`
  - Evidence: `cpm-next/skills/plan/SKILL.md:30` **1. Take stock** reads "What bears on the work, so the plan builds on what the project has already decided, deferred and recorded about it", with the floor: the starting document (no argument: discussion headers and spec and epic lists, as `$ARGUMENTS` at :32 says); the specs, epics, ADRs and review records of the area; `docs/library/` without `*lessons-learned.md`; every open `**Pivot deferred**` line; a search of the rest of `docs/` for the work's terms, each hit read where it bears; `docs/retros/` left out; the grep `in full\|all of `docs\|every file in\|whole` over `plan/SKILL.md` gives no hit; floor: the bullet names `PRD.md`, `README.md`, `CLAUDE.md` and issue text the user pastes — red: n/a — static

### Take stock
**Task**: 3.1  
**Description**: rewrite the bullet  
**Status**: Complete

---

## A repeat weighs effort and removal before a new rule
**Story**: 4  
**Status**: Complete  
**Started**: cpm-next 0.26.0 (2026-12-09)  
**Blocked by**: Story 1, Story 2  
**Satisfies**: FR4, NFR2  
**Effort**: high  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/skills/do/repeats.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/shared/artifacts.md → deferred full run  
**Audit**: pass (2026-12-09), 1 findings fixed  
**Signal**: case-unhandled — the question's second answer was defined as the next option that fits, which a case-1 proposal (two options, either recommended) does not have, so its other option could be left out (cpm-next/skills/do/repeats.md **The question**; audit 1) — recurs: docs/epics/61-01-epic-the-evidence-first.md → Story 1 → case-unhandled (a rule written for one path that leaves another reachable path with no handling) — promoted 2026-12-26  
**Amended**: rewritten for spec 64's amended FR4: the route in `do/repeats.md`; the top two options, `No — decline` and `Leave it for now`; when (a) and (b) fit; how an effort rule is matched; retired-rule naming; the contract's `**Reworded**` line; fixed grep strings; blocked by Stories 1 and 2, which edit the same files; its share of NFR2 (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- A new `cpm-next/skills/do/repeats.md`, read when a signal repeats and at **Finishing** when a candidate or rewording waits, states that a case-4 candidate lists, in order, every option that fits, recommends the first that fits, and gives a reason for each that does not: (a) more effort, fitting when the signals' stories share a trait `plan` can see (an area, a kind of file, a kind of criterion) and more effort could plausibly have prevented the failure, and not when the signals arose only in `docs/quick/` records, as a `plan` overlay rule with `**Step**: skills/plan/SKILL.md → 3. Write what's missing`, the signals' `**Class**`, giving such stories `**Effort**: high` and naming the failure it answers, or in the plugin's own repository a change to `plan`'s **Story fields** effort rule; (b) retiring or narrowing a named rule that caused or allowed the failure, or in the plugin's own repository removing or narrowing plugin text; (c) a new rule. `cpm-next/skills/do/SKILL.md` **Signals** and **Finishing** point to it and keep the matching and the cases' order without restating the options (`grep -c 'No — decline'` gives 1 over `repeats.md`, 0 over `do/SKILL.md`). `[manual]`
  - Evidence: new `cpm-next/skills/do/repeats.md` (read when a signal repeats and at **Finishing**; :3) states under **A candidate (case 4)** the order (a) more effort, (b) retiring or narrowing a named rule that caused or allowed the failure, (c) a new rule, every fitting option listed, the first recommended, a reason for each that does not fit; (a)'s fit (a trait `plan` can see and effort could plausibly have prevented it; not `docs/quick/`-only), its `plan` overlay form with `**Step**: skills/plan/SKILL.md → 3. Write what's missing`, the signals' `**Class**`, `**Effort**: high`, the failure named, and **Story fields** in the plugin's own repository; `do/SKILL.md:173` points to it, `:175-178` keep the matching and the cases' order, `:218` **Finishing** points to it; `grep -c 'No — decline'` 1 over `repeats.md`, 0 over `do/SKILL.md` — red: n/a — static
- `repeats.md` states that case 1 proposes rewording or retiring the rule, recommending one; that an effort rule is matched by its `**Class**` and text, a repeat in a story it never reached (planned before its `**Added**` date, or without `**Effort**: high`) going to case 4, and one in a story it reached proposing its retirement beside (c); and that a promoted signal whose rule is in no overlay, and that no discussion record lists, is named as a retired rule's, with its reference. `[manual]`
  - Evidence: `repeats.md` **Against a rule (case 1)**: rewording and retiring proposed, one recommended; **An effort rule**: matched by `**Class**` and text, a story planned before its `**Added**` date or without `**Effort**: high` goes to case 4 (with `do/SKILL.md:175` excluding it from case 1), one it reached is case 1 proposing retiring it and (c); **A candidate**: a promoted signal whose rule is in no overlay and that no discussion record lists is named as a retired rule's, with its reference — red: n/a — static
- The question holds the recommended option, the next option that fits, `No — decline` and `Leave it for now`, a third fitting option named in the question; (a) or (c) writes the overlay rule, a retirement deletes the entry, a narrowing rewrites it with a `**Reworded**` line naming the candidate's signal; a chosen option marks the signals ` — promoted {YYYY-MM-DD}`, `No — decline` marks them declined; an answer changing an overlay rule acts on the overlay in every repository, and in the plugin's own repository one changing plugin text goes to the run's discussion record; no answer writes to `docs/library/`. `cpm-next/shared/artifacts.md`'s `promoted` mark, its `**Reworded**` definition and the overlay's **Where things live** row cover a retirement and a narrowing. `[manual]`
  - Evidence: `repeats.md` **The question**: the recommended option, the other of a case-1 proposal's two options or the next that fits in a case-4 proposal, `No — decline`, `Leave it for now`, a third named in the question; **Acting on the answer**: (a)/(c) write the rule, a retirement deletes the entry, a narrowing rewrites it with a `**Reworded**` line naming the candidate's signals, a chosen option marks promoted, a decline declined, overlay answers act on the overlay in every repository, plugin-text answers go to the discussion record, none writes to `docs/library/`; `artifacts.md` `promoted` mark ("an overlay rule written, reworded or retired, or a change in a discussion record"), `**Reworded**` ("at each rewording or narrowing, naming the signals that led to it", template `{signal reference}, …`) and the Overlay row ("on the user's answer to a candidate or a rewording") — red: n/a — static
- A walk over the new text gives: (i) a repeating `check-cannot-fail` signal in two stories of one area, with no overlay rule that caused or allowed it: (a) and (c) offered, (a) recommended, (b) given its reason; (ii) the same signals in two `docs/quick/` records: (a) given its reason, (c) recommended; (iii) a repeat against an overlay rule: rewording and retiring offered, and a yes to retiring leaves no entry with the rule's heading and the signals marked promoted; (iv) a repeat after (iii)'s retirement: the proposal names the retired rule's promoted signals before offering (c); (v) a repeat in a story planned before an effort rule's `**Added**` date: routed to case 4; (vi) `No — decline`: the signals marked declined. Controls: the 0.26.0 text (`git show 1dc6551:cpm-next/skills/do/SKILL.md`) offers only a new rule in (i) and only rewording in (iii). `[manual]`
  - Evidence: walk over `repeats.md` and `do/SKILL.md` **Signals**: (i) (a) fits (shared area), (b) "does not fit when no rule caused or allowed the failure", (c) fits, (a) recommended; (ii) (a) given "the signals arose only in `docs/quick/` records", (c) recommended; (iii) case 1 proposes rewording and retiring, and the question offers both (the recommended one and "the other of a case-1 proposal's two options"); retiring deletes the entry and marks the signals promoted; (iv) the retired rule's promoted signal matches no rule, counts as unmarked (`do/SKILL.md` **Signals**), goes to case 4 and is named as a retired rule's before (c); (v) never reached → case 4; (vi) a decline marks declined; controls: `git show 1dc6551:cpm-next/skills/do/SKILL.md:177` case 4 names only rules to add, `:174` case 1 only a rewording — red: n/a — manual
- A `plan` overlay rule in (a)'s form is not flagged by `cpm-next/skills/status/SKILL.md` **Overlays**' check, `## 3. Write what's missing` being a heading of `plan/SKILL.md`. `[manual]`
  - Evidence: `cpm-next/skills/plan/SKILL.md:42` is `## 3. Write what's missing`; `status/SKILL.md:30` flags only a `**Step**` whose file, heading or item is missing — red: n/a — static
- By `wc -w`, `cpm-next/skills/do/SKILL.md` stays within 150 words over 1dc6551's 7,490, and `artifacts.md` plus `planning-formats.md` within 120 words over 1dc6551's `artifacts.md` (4,802). `[manual]`
  - Evidence: `wc -w`: `do/SKILL.md` 7,347 (−143 from 7,490); `artifacts.md` 4,141 + `planning-formats.md` 721 = 4,862 (+60 over 4,802) — red: n/a — static

### The repeat route
**Task**: 4.1  
**Description**: `do/repeats.md`; `do/SKILL.md` **Signals** and **Finishing** pointers; the contract's mark, `**Reworded**` definition and row; the walk  
**Status**: Complete

---
