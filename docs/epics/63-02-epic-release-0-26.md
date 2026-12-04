# Release 0.26.0

**Source spec**: docs/specifications/63-spec-full-run-at-spec-end.md  
**Date**: 2026-12-04  
**Status**: Complete  
**Blocked by**: Epic 63-01-epic-the-run-rules

## Release notes, guides, specs and versions
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR7, FR8, NFR1  
**Started**: cpm-next 0.25.0 (2026-12-04)  
**Test run**: 1 (1 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0.15s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0.19s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1.22s; claude plugin test whats-next: 35 passed, 0 failed in 0.17s — tree fc67c53b01e88806b39f82ae020258e4903ad71b — closes epic; untested: cpm-next/.claude-plugin/plugin.json, .claude-plugin/marketplace.json, cpm-next-onboarding.html, cpm-next-presentation.html, cpm-next-training-guide.html — cpm-next/.claude-plugin/plugin.json, .claude-plugin/marketplace.json, cpm-next-onboarding.html, cpm-next-presentation.html, cpm-next-training-guide.html → deferred full run
**Audit**: pass (2026-12-04), 1 finding fixed  
**Signal**: fix-not-carried-through — the root README's `do` paragraph kept 0.25.0's full-run trigger after its **Test runs** paragraph was rewritten, and the Evidence grep could not match its wording (README.md:94; audit 1) — recurs: docs/epics/62-05-epic-walks-and-release.md → Story 3 → fix-not-carried-through (a release's docs left describing the old rule at one place after the rest was updated) — raised 2026-12-04 — promoted 2026-12-04  

**Acceptance Criteria**:

- `cpm-next/README.md` has a 0.26.0 log entry per change (one full run per spec, the deferred files, the reference run, sorting failures by the reference, the spec's run and its fix cycles, 0.25.0 lines) and **Upgrading to 0.26.0**, which says how an epic in progress continues: `Complete` stories keep their lines, a `full run due` or `fix due` story that does not close its spec closes on a targeted run, `closes epic` reads as written, and a repository's first spec under 0.26.0 takes one reference run. `[manual]`
  - Evidence: cpm-next/README.md:168-173 (one entry each: one full run per spec, deferred files, the reference run, sorting by the reference, the spec's run and fix cycles, 0.25.0 lines; :174 size) and :249-251 **Upgrading to 0.26.0** (Complete stories keep their lines, a non-closing `full run due`/`fix due` story closes on a targeted run, `closes epic` reads as written, a first spec takes one reference run) — red: n/a — manual
- Every passage outside earlier versions' log entries, in `cpm-next/README.md`, the root `README.md` and `docs/maintenance/README.md`, that describes the baseline, the deferred full run's triggers, runner runs after a targeted failure or the run-length store, is read against the 0.26.0 text and agrees with it. Floor: root `README.md:99` and `docs/maintenance/README.md:97` (the run-length store's form, and the `reference/` folder beside it). `[manual]`
  - Evidence: cpm-next/README.md:9 (every spec closed on a passing full run); README.md:94 (the `do` paragraph's run parenthesis) and :99 rewritten to the 0.26.0 rules; docs/maintenance/README.md:97 gives the entry fields and the `reference/` folder; `grep -n -i 'baseline\|full run\|closes epic\|run-length\|runner run'` over the three files outside log entries and old upgrade notes, with `grep -n 'full suite\|standing for\|every file it changed'`, finds no other rule passage but :105, which agrees with auditor check 5 — red: n/a — manual
- `cpm-next-onboarding.html`, `cpm-next-presentation.html` and `cpm-next-training-guide.html` are read against the 0.26.0 text: each passage on those rules agrees with it, and each guide's version line reads 0.26.0. Floor: every hit of `grep -n -i 'baseline\|full run\|closes epic'` in the three guides is read. `[manual]`
  - Evidence: every hit of `grep -n -i 'baseline\|full run\|closes epic'` read: rewritten onboarding :491, :495, :526, :622; presentation :301, :506, :509, :571, :672; training guide :935, :1045, :1063, :1065, :1075, :1101, :1119, :1120, :1160, :1171, :1237; the rest (deferred full run's `**Audit**` forms, closing on its pass) already agree; `baseline` now has no hit; version lines onboarding :215, presentation :225, training guide :344 read 0.26.0 — red: n/a — manual
- `docs/specifications/52-spec-full-run-after-the-audit.md` gains a header `**Amended**` line citing spec 63 and naming what it replaces (the deferred run's triggers, the baseline). `[manual]`
  - Evidence: docs/specifications/52-spec-full-run-after-the-audit.md:4 cites spec 63 and names the replaced triggers, the baseline and FR3's pre-audit full runs — red: n/a — manual
- `cpm-next/.claude-plugin/plugin.json` and the cpm-next entry of `.claude-plugin/marketplace.json` give 0.26.0, and `python3 -m json.tool` parses both. `[manual]`
  - Evidence: plugin.json:4 and .claude-plugin/marketplace.json:46 (cpm-next entry, :43) give 0.26.0; `python3 -m json.tool` parses both — red: n/a — manual
- `claude plugin test` passes for cpm-next, cpm-next-models, cpm-next-progress and whats-next with the two `hooks/testrun.test.ts` files unchanged, and `claude plugin validate cpm-next` and `claude plugin validate .` pass. `[manual]`
  - Evidence: `claude plugin test` 15+20+109+35 passed, 0 failed (tree fc67c53b); `git diff --quiet HEAD` on both `hooks/testrun.test.ts` files; `claude plugin validate cpm-next` and `claude plugin validate .` print ✔ Validation passed — red: n/a — manual

### The release
**Task**: 1.1  
**Description**: READMEs, guides, maintenance record, spec 52's amendment, versions, tests  
**Status**: Complete

---
