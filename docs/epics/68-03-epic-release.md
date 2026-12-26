# Release cpm-next 0.29.0

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Complete  
**Blocked by**: Epic 68-02-epic-run-rules-on-demand  
**Lessons**: docs/overlays/plan.md → "Measure before setting a limit" (Story 1), docs/overlays/plan.md → "Say what a search cannot see" (Story 2), docs/overlays/plan.md → "A person reads text meant to be read" (Story 2), docs/overlays/do.md → "Evidence claims only what is shown" (build), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## The final text holds together
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: walks run again only where their files changed, `auditor.md` counted apart (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/watch.md → deferred full run  
**Signal**: evidence-overstated — two lines claimed a whole criterion from a script that cannot judge one clause of the first and skipped tests and fixtures for the second (skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (the line claimed more than its output shows) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: fix-not-carried-through — the rules for a full run's result moved to `full-runs.md`, and one line still sent a reader to `test-runs.md` for them (cpm-next/skills/do/watch.md The end, skills/do/SKILL.md The loop 4) — recurs: docs/overlays/do.md → "Carry a change everywhere" (a moved rule not followed to each place that names its file) — raised 2026-12-26 — promoted 2026-12-26  
**Audit**: pass (2026-12-26), 3 findings fixed  

**Acceptance Criteria**:

- The unit check over every plugin file the spec's epics edited, against the base text, lists only recorded units, since a unit mapped to its owner in one story can be lost in a later one `[manual]`
  - Evidence: the unit check lists none of the base's units after 155 recorded entries (`unit_check.out`, `units.md`), and `record.py` finds none of the 155 without a reason; control: a rule planted in a copy is named (`record_controls.out`), all in `{git common dir}/cpm-next/checks/68/` — red: n/a — manual
- The reference check over the final text lists no label that fails to resolve, no mention of a file whose moved text it means, and no full pointer without its read-again clause; its controls are run again on copies of the final text `[manual]`
  - Evidence: 0 fail: 227 references resolved by the script (`ref_check.out`) and 23 more by hand (`ref_accepted.tsv`). The script cannot judge what a sentence means by a file it names, so all 137 file mentions were read by hand, each in `mentions.tsv` with what it means (one, `watch.md:30`, named `test-runs.md` for a full run and is reworded). Its 11 controls, on copies of the final text, are each reported (`ref_controls_final.out`), all in `{git common dir}/cpm-next/checks/68/`. `worktree.md`'s pointer gained its read-again clause at `do/SKILL.md` **Worktree mode** — red: n/a — manual
- Every walk one of whose opened files changed after it last passed is run again over the final text and passes, as do B1, B4 and D2 whatever changed; the base outcomes are not taken again `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, texts `final`, `final+plan` and `shipped`, each run's record in `walks/out/`: 68 runs. All 40 cases were walked over the final text; the 16 that opened `watch.md` were walked again once a clause of it was reworded. Every outcome is the base's but for the intended differences. A9 and B7 opened a file their rows exclude in run 1 and not in run 2, the one rerun the rule allows. E4 opened `sources.md` in each of its three runs, which the spec's row does not exclude; it opened no `signals.md` — red: n/a — manual
- By `wc -c`: `test-runs.md`, `artifacts.md` and `do/SKILL.md` are within NFR1; an audit of an ordinary story (`auditor.md`, `artifacts.md`, `test-runs.md`, the `auditor` and `do` overlays) reads at most 55,000 bytes and an ordinary `do` run (`do/SKILL.md`, `artifacts.md`, `test-runs.md`, `watch.md`, the `do` overlay) at most 93,000, the overlays taken from a copy of this repository's that the script has moved. Walks B1 and B7 open no other plugin file but `agents/auditor.md`, which every `do` run reads and no story changes the size of by more than its pointers, and which is counted apart in both figures `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/sizes.out`: `test-runs.md` 10,900, `artifacts.md` 22,643, `do/SKILL.md` 43,598; an audit reads 40,303 bytes, 53,647 with `auditor.md`; an ordinary `do` run 91,693. B1 (both runs) and B7's run 2 opened only these files and `auditor.md` (13,258 bytes before, 13,344 after); B7's run 1 also printed single lines of four other files by a search, which its rerun did not — red: n/a — manual
- No line added to `cpm-next/skills`, `cpm-next/agents` or `cpm-next/shared` records history: the added lines are searched for `no longer`, `instead`, `used to`, `previously`, `formerly`, `moved`, `now`, `0.28`, `0.29` and `spec 68`, each hit accounted for, and then read through, since a search misses other wordings; control: a planted history sentence is found `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/history.out`, over every file under the three directories, tests and fixtures included: 1,538 added lines, 40 sentences with a hit. 3 are the base's own; 2 state a present rule (`repeats.md:36`, `library/SKILL.md:59`); 35 are names, titles, comments or output words of the script and its tests. Control: a planted sentence is found. The added lines, read through, state rules or where one stands — red: n/a — manual

### Run every check on the final text
**Task**: 1.1  
**Description**: The two scripts, the walks and the counts  
**Status**: Complete  

---

## 0.29.0 is described and versioned
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR8, NFR4  
**Effort**: high  
**Amended**: the upgrade note's content given, the version check made checkable, tests and validation split (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 3 (1 full, 2 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 1s; claude plugin test cpm-next-models: 20 passed, 0 failed in 1s; claude plugin test cpm-next-progress: 115 passed, 0 failed in 1s; claude plugin test whats-next: 35 passed, 0 failed in 1s; node --test 'cpm-next/skills/library/*.test.mjs': 59 passed, 0 failed in 6s — tree 89d1c2d91c06dacf8fe4b34018a88d5eaa9b85c2 — closes spec; deferred: .claude-plugin/marketplace.json; deferred: cpm-next-onboarding.html; deferred: cpm-next-presentation.html; deferred: cpm-next-training-guide.html; deferred: cpm-next/.claude-plugin/plugin.json; deferred: cpm-next/agents/auditor.md; deferred: cpm-next/shared/artifacts.md; deferred: cpm-next/shared/full-runs.md; deferred: cpm-next/shared/signals.md; deferred: cpm-next/shared/test-runs.md; deferred: cpm-next/skills/do/repeats.md; deferred: cpm-next/skills/do/resume.md; deferred: cpm-next/skills/do/SKILL.md; deferred: cpm-next/skills/do/small-change.md; deferred: cpm-next/skills/do/watch.md; deferred: cpm-next/skills/do/worktree.md; deferred: cpm-next/skills/library/SKILL.md; deferred: cpm-next/skills/status/SKILL.md — cpm-next/.claude-plugin/plugin.json → deferred full run; .claude-plugin/marketplace.json → deferred full run; cpm-next-onboarding.html → deferred full run; cpm-next-presentation.html → deferred full run; cpm-next-training-guide.html → deferred full run  
**Signal**: evidence-overstated — the evidence said each statement of the maintenance record had been read against the shipped text, and two of them were false (docs/maintenance/README.md Overlay files and Overlay steps, skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (the line claimed more than was done) — raised 2026-12-26 — promoted 2026-12-26  
**Audit**: pass (2026-12-26), 2 findings fixed  

**Acceptance Criteria**:

- `cpm-next/.claude-plugin/plugin.json` and the cpm-next entry of `.claude-plugin/marketplace.json` both give 0.29.0, and no other file gives 0.28.0 as the current version `[manual]`
  - Evidence: both give 0.29.0 and `python3 -m json.tool` parses both. A search of the repository for `0.28.0` (`{git common dir}/cpm-next/checks/68/release/version-mentions.out`, 88 lines) finds log entries and an upgrade heading in `cpm-next/README.md`, `**Added**` lines of overlay rules, `**Started**` lines, and specs, reviews and epics that tell of 0.28.0 or of the build's installed version; none gives it as the current version — red: n/a — manual
- `cpm-next/README.md` has a 0.29.0 entry with the size of each changed file, of an audit's reading and of an ordinary `do` run's, before and after, as Story 1 measured them, the `do` run's with and without `signals.md`, which a run that writes a signal reads; **How cpm-next learns** names `sources.md`; and **Upgrading to 0.29.0** says: run `/cpm-next:library learn` once in each repository that has `docs/overlays/`; it moves the `**Source**` and dated `**Reworded**` lines to `docs/overlays/sources.md` without asking, changes nothing if a line would be lost, and names any rule to rename first; commit both; until then the old form keeps working; a teammate on an older version may be asked again about a repeat already settled, and should update `[manual]`
  - Evidence: `cpm-next/README.md`: four **Additions** entries marked 0.29.0, the last **Size**, with every changed skill, agent and shared file before and after and the two new script files (their tests and fixtures left out), an audit's reading 73,265 and 40,303, and a `do` run's 121,828 and 91,693, or 96,257 with `signals.md`, the texts and runs equal to `sizes.out` of Story 1 and each file to `wc -c` now; **How cpm-next learns** names `sources.md` in **Overlays** and in **Converting what a repository already learned**; **Upgrading to 0.29.0** says each thing listed. Two rules with one title: tried on an overlay holding such a pair, the script moves the other rules, leaves the pair and names it, which the note says — red: n/a — manual
- `docs/maintenance/README.md` is right in **Overlay files**, **Overlay steps**, **On-demand files**, **Run records and run lengths**, **The test-run rules** and every other entry that names a moved place `[manual]`
  - Evidence: the five entries named are rewritten where a place moved. Each statement this story wrote in them was read against the text it describes, the last time after the first audit had found two false: when `do` runs the script (`repeats.md` **Acting on the answer**), and how much of three `do` headings moved (base and new sections compared); a third, what `do` opens `sources.md` for, was corrected with them. Every other mention of `artifacts.md`, `test-runs.md`, `watch.md`, `repeats.md` or a section of `do` in the file (**The harness behaviour the watch rests on**, **The plugin's own repository**, **Waiting stories in the mods**, **The review record's Source and date**, the session-dashboard readers) names a place that has not moved — red: n/a — manual
- The root `README.md` and the three guides (`cpm-next-onboarding.html`, `cpm-next-presentation.html`, `cpm-next-training-guide.html`) describe overlays, test runs and the version as 0.29.0 has them; each mention of an overlay's fields, `test-runs.md`, `Source` or a version is listed and judged, and each file is read where it describes how cpm-next learns, since a search misses a paraphrase `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/release/doc-mentions.tsv` lists the 147 lines of the four files that mention an overlay's fields, a shared or on-demand file, a source, a full run or a version, each with its verdict: 28 changed here, 119 stand. The passages on how cpm-next learns were read whole: root `README.md` 95 and 98, onboarding 570 to 576, presentation 679 to 695, training guide 649 to 694 and 1214 to 1226. The reading found the readers table (training guide 691) still giving the recurrence check five overlays and no `sources.md`; it is corrected — red: n/a — manual
- A person upgrading can tell from the README alone what to run and what will change, judged by reading the entry and the note as they stand `[manual]`
  - Evidence: read as they stand: the note opens with the command and where to run it, then says what moves, that nothing is asked, what stays the same, what happens when a line would be lost or two rules share a title and what to do then, what to commit, and what holds until the command is run or a teammate updates. Judged enough to act on without another document — red: n/a — manual
- The tests of cpm-next, cpm-next-models, cpm-next-progress and whats-next pass, 185 or more in all, as do the script's `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/release/tests-before-audit.out`: cpm-next 15, cpm-next-models 20, cpm-next-progress 115 and whats-next 35 passed, 185 in all, and the script's 59, 0 failed; the spec's deferred full run after the audit gives the same counts (`full-run.out` beside it) — red: n/a — manual
- `claude plugin validate cpm-next` and `claude plugin validate .` give no warning that 62f52a1 does not `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/release/validate-cpm-next.out` and `validate-m.out`, against `validate-cpm-next-base.out` and `validate-m-base.out` from a copy of 62f52a1: the outputs are the same line for line but for the folder's path. The one warning, a missing icon, is in both. Control: with only one manifest bumped, `validate .` warns (`validate-marketplace-control.out`) — red: n/a — manual

### The documents
**Task**: 2.1  
**Description**: The README, the maintenance record, the root README and the guides  
**Status**: Complete  

### The version
**Task**: 2.2  
**Description**: The two manifests, last  
**Status**: Complete  
