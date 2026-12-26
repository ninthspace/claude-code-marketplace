# Release 0.27.0

**Source spec**: docs/specifications/64-spec-fewer-standing-instructions.md  
**Date**: 2026-12-09  
**Status**: Complete  
**Blocked by**: Epic 64-01-epic-the-four-changes  
**Lessons**: docs/epics/63-02-epic-release-0-26.md → Story 1 → fix-not-carried-through (Story 1)

## Release notes, guides and versions
**Story**: 1  
**Status**: Complete  
**Started**: cpm-next 0.26.0 (2026-12-09)  
**Blocked by**: —  
**Satisfies**: FR5, NFR1, NFR2, NFR3  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test (cpm-next, cpm-next-models, cpm-next-progress, whats-next) + validate: 179 passed, 0 failed in 1s — tree 6dfab13b76c5e8e410a07a3df10f2665a19cfdfc — closes spec; deferred: cpm-next/skills/do/SKILL.md; deferred: cpm-next/skills/do/worktree.md; deferred: cpm-next/shared/artifacts.md; deferred: cpm-next/shared/planning-formats.md; deferred: cpm-next/skills/review/SKILL.md; deferred: cpm-next/skills/library/SKILL.md; deferred: cpm-next/skills/library/consolidate.md; deferred: cpm-next/skills/plan/SKILL.md; deferred: cpm-next/skills/do/repeats.md; deferred: cpm-next/.claude-plugin/plugin.json; deferred: .claude-plugin/marketplace.json; deferred: cpm-next-onboarding.html; deferred: cpm-next-presentation.html; deferred: cpm-next-training-guide.html — cpm-next/.claude-plugin/plugin.json → deferred full run; .claude-plugin/marketplace.json → deferred full run; cpm-next-onboarding.html → deferred full run; cpm-next-presentation.html → deferred full run; cpm-next-training-guide.html → deferred full run  
**Audit**: pass (2026-12-09), 2 findings fixed  
**Signal**: fix-not-carried-through — the release docs gave case 1 as rewording or retiring for every rule, leaving out `repeats.md`'s effort-rule options, and the Size entry kept `repeats.md`'s word count from before its audit fix (cpm-next-training-guide.html:1210, cpm-next/README.md:179; audit 1) — recurs: docs/epics/60-03-epic-release-0-23.md → Story 1 → fix-not-carried-through (a release's docs left on an earlier state of the text they describe) — promoted 2026-12-26  
**Amended**: wider floor greps over the READMEs, the maintenance record and the guides; the maintenance record's coupling entries for `planning-formats.md` and the `plan` overlay step (2026-12-09) — cited: docs/reviews/21-review-fewer-standing-instructions-epics.md

**Acceptance Criteria**:

- `cpm-next/README.md` has a 0.27.0 log entry per change (the simplifier condition, `planning-formats.md`, `plan`'s reading, the candidate's options) and **Upgrading to 0.27.0**, which says a story in progress continues under the new rules and that existing overlay rules are unchanged. `[manual]`
  - Evidence: `cpm-next/README.md:175-178` one 0.27.0 entry each for the simplifier condition, `planning-formats.md`, `plan`'s reading and the candidate's options, `:179` Size; `:258` **Upgrading to 0.27.0** says a story in progress continues under the new rules and existing overlay rules are unchanged — red: n/a — static
- Every passage outside earlier log entries in `cpm-next/README.md`, the root `README.md` and `docs/maintenance/README.md` that describes the simplifier, where the artefact formats are defined, what `plan` reads, or how a repeating signal is proposed, agrees with the 0.27.0 text. `docs/maintenance/README.md` records `planning-formats.md` among the on-demand files with the skills that name it, and **Overlay steps** records that a `plan` overlay rule may name `skills/plan/SKILL.md → 3. Write what's missing`. Floor: every hit of `grep -n -i 'simplifier\|artifacts.md\|candidate\|in full\|reword\|retir\|declined\|the contract'` over the three files, outside log entries and **Upgrading** sections before 0.27.0, is read; `cpm-next/README.md:22` is among them. `[manual]`
  - Evidence: floor grep over the three files read hit by hit outside earlier log and **Upgrading** sections: `cpm-next/README.md:22` (with the effort-rule options), `:25`, `:27` (repeat routing) rewritten for rewording or retirement and the candidate's ordered options; root `README.md:18` (both format files), `:92` (`plan` reads what bears on the work), `:94` (repeat options; the simplifier condition), `:97` (written, narrowed or retired on your answer); `docs/maintenance/README.md:103` (**Overlay steps**: a `plan` rule may name `skills/plan/SKILL.md → 3. Write what's missing`), `:104` (rewording or retirement), `:105` (`planning-formats.md` among the on-demand files with `plan`, `review` and `library`, and `do/repeats.md` with its trigger), `:106-108` name the right file; the other hits (js-simplifier, run-lengths, overlay forms, mods' epic format, "in full and comma-separated") do not describe these points — red: n/a — static
- `cpm-next-onboarding.html`, `cpm-next-presentation.html` and `cpm-next-training-guide.html` agree with the 0.27.0 text on those four points, and each guide's version line reads 0.27.0. Floor: every hit of `grep -n -i 'simplifier\|artifacts.md\|candidate\|in full\|reword\|retir\|declined\|the contract'` in the three guides is read; `cpm-next-training-guide.html:844` and `:1210` are among them. `[manual]`
  - Evidence: guides updated and every floor-grep hit read: onboarding `:215` version 0.27.0, `:447` takes stock of what bears on the work, `:514` and `:573` repeat options, `:710` both format files; presentation `:225` version 0.27.0, `:354` take stock, `:686` and `:693` candidate options; training guide `:344` version 0.27.0 and both format files, `:459`, `:655`, `:669`, `:674` (marks, `**Reworded**`), `:844` (`plan` reads what bears on the work), `:1073` (simplifier condition), `:1210` (rewording or retirement; for an effort rule, retirement or a new rule), `:1213` (ordered options, question, `do/repeats.md`), `:1216`, `:1240`, `:1435`, `:1446`, `:1500`, `:1618` (sources); `:384` (`plan` intro); the other hits (status, `all` scope, reds, `Learn`, signal form, field tables) do not describe these points — red: n/a — static
- `cpm-next/.claude-plugin/plugin.json` and the cpm-next entry of `.claude-plugin/marketplace.json` give 0.27.0, and `python3 -m json.tool` parses both. `[manual]`
  - Evidence: `cpm-next/.claude-plugin/plugin.json:4` and `.claude-plugin/marketplace.json:46` give `0.27.0`; `python3 -m json.tool` parses both — red: n/a — static
- By `wc -w`: `cpm-next/shared/artifacts.md` is at least 600 words below 4,802; `cpm-next/skills/do/SKILL.md` is at most 7,740; and `artifacts.md` plus `planning-formats.md` are at most 4,862. `[manual]`
  - Evidence: `wc -w`: `artifacts.md` 4,141 (661 below 4,802); `do/SKILL.md` 7,347; `artifacts.md` + `planning-formats.md` 4,141 + 721 = 4,862 — red: n/a — static
- After `git add -N cpm-next/shared/planning-formats.md`, `git diff -U0 1dc6551 -- cpm-next/skills cpm-next/agents cpm-next/shared | grep '^+' | grep -wiE 'no longer|instead|rather than|used to|previously|now|formerly|replaces|0\.26|0\.27'`, each hit accounted for as not recording history. `[manual]`
  - Evidence: after `git add -N` on `planning-formats.md` and `repeats.md`, the grep gives two hits, both the word "now" in the answer label `Leave it for now` (`cpm-next/skills/do/repeats.md` **The question** and the marks sentence), which names a button, not history — red: n/a — static
- `claude plugin test` passes for cpm-next, cpm-next-models, cpm-next-progress and whats-next with their test files unchanged since 1dc6551, and `claude plugin validate cpm-next` and `claude plugin validate .` pass. `[manual]`
  - Evidence: spec 64's deferred full run (tree 6dfab13b76c5): `claude plugin test` cpm-next 15, cpm-next-models 20, cpm-next-progress 109, whats-next 35 passed, 0 failed; `claude plugin validate cpm-next` and `claude plugin validate .` passed; `git diff --stat 1dc6551` over the hooks' `*.test.ts` and fixtures is empty — red: n/a — manual

### The release
**Task**: 1.1  
**Description**: READMEs, guides, maintenance record, versions, word counts, history grep, tests  
**Status**: Complete

---
