# Release 0.23.0

**Source spec**: docs/specifications/60-spec-watched-and-split-test-runs.md  
**Date**: 2026-11-26  
**Status**: Complete  
**Blocked by**: Epic 60-01-epic-the-watch, Epic 60-02-epic-split-runs  
**Lessons**: docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (Story 1)

## Release notes, guides, maintenance record and versions
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR14  
**Started**: cpm-next 0.22.0 (2026-11-26)  
**Signal**: fix-not-carried-through — project — the guides kept their 0.22.0 version lines, and the training guide's **Stop rules** and the presentation's slide 13 lacked the watched-run exception (cpm-next-training-guide.html:343, :1164; cpm-next-presentation.html:225, :635; cpm-next-onboarding.html:215; audit round 1) — recurs: docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours" (passages restating the changed rule lagged it) — promoted 2026-12-04  
**Audit**: pass (2026-11-26), 1 findings fixed  
**Test run**: 2 (2 full, 0 targeted) — full — claude plugin test cpm-next: 15 passed, 0 failed in 0s; claude plugin test cpm-next-models: 20 passed, 0 failed in 0s; claude plugin test cpm-next-progress: 109 passed, 0 failed in 1s; claude plugin test whats-next: 35 passed, 0 failed in 1s — tree 01080efde2cdaef481458e2f8dd73d6410b573e8 — closes epic; wide reach: cpm-next/.claude-plugin/plugin.json (the plugin manifest); wide reach: .claude-plugin/marketplace.json (the marketplace manifest); untested: cpm-next-onboarding.html, cpm-next-presentation.html, cpm-next-training-guide.html — cpm-next/.claude-plugin/plugin.json → deferred full run; .claude-plugin/marketplace.json → deferred full run; cpm-next-onboarding.html, cpm-next-presentation.html, cpm-next-training-guide.html → deferred full run; cpm-next/README.md, docs/maintenance/README.md → exempt

**Acceptance Criteria**:

- `cpm-next/README.md` has a 0.23.0 log entry naming the watch, the run-length store, the run record and the split, and every place in the README that describes how `do` runs tests is read against the 0.23.0 text and agrees with it. Floor: the README's description of test runs and of the files under the common directory are each checked. `[manual]`
  - Evidence: `cpm-next/README.md:142`-`:146`, five 0.23.0 entries (watched runs, run records, run lengths, split runs, worktree subagents in the foreground), and `:209` **Upgrading to 0.23.0**; the README's other test-run passages (`:9`, `:90`-`:98`, `:111`, `:116`-`:120`, `:129`-`:132`) are dated log entries of their own versions and stay true of what each version added; floor: the folders under the common directory are named at `:143`, `:144` and `:209` (`runs/` and `run-lengths` beside `scratch/` and `rounds/`), `:154` and `:186` describing `scratch/` and `rounds/` as before — red: n/a — static
- `cpm-next-onboarding.html`, `cpm-next-presentation.html` and `cpm-next-training-guide.html` are read against the 0.23.0 text, and each passage on test runs agrees with it. `[manual]`
  - Evidence: `cpm-next-presentation.html:510` adds the watched run's reports and the split; `cpm-next-onboarding.html:491` adds the resumed run and the reports; `cpm-next-training-guide.html:634` gives the `**Test run**` line's ` in {length}`, `:1038` the watched run, the run record, the hang, the run-length store and the split, `:1138` a split run's parts as one run, `:1139` the watched run and ending a turn on its report, `:1146` a worktree subagent's foreground runs, and `:1164` the watched-run exception in **Stop rules**; presentation `:635` the same exception on slide 13; each guide's version line (onboarding `:215`, presentation `:225`, training `:343`) reads 0.23.0; the guides' other test-run passages (presentation `:506`, `:572`; onboarding `:363`, `:497`-`:498`; training `:1050`, `:1095`, `:1106`, `:1130`, `:1135`) say nothing 0.23.0 changed — red: n/a — static
- `docs/maintenance/README.md` records: the harness behaviour the watch rests on (a Monitor's stdout lines as events that resume the lead, its 30-minute cap, a background command's completion notice, the 10-minute foreground limit); `run-lengths` and `runs/` beside `scratch/` and `rounds/` under the common directory; and that killing a hung run does not reach a process inside a container started by `lbox` or `docker compose exec` unless the command runs in its own process group there. No skill file points at it. `[manual]`
  - Evidence: `docs/maintenance/README.md:98` the harness behaviour (Monitor lines resuming the lead, the 30-minute cap, `nohup … &` with no completion notice where `run_in_background` gives one, the 10-minute foreground limit, `ps -o lstart=`, `/bin/sleep`, zsh word splitting), `:97` `run-lengths` and `runs/` beside `scratch/` and `rounds/`, `:99` a hung run inside an `lbox` or `docker compose exec` container; `grep -rn maintenance cpm-next/skills cpm-next/agents cpm-next/shared` finds nothing — red: n/a — static
- `cpm-next/.claude-plugin/plugin.json` and the cpm-next entry of `.claude-plugin/marketplace.json` give 0.23.0. `[manual]`
  - Evidence: `cpm-next/.claude-plugin/plugin.json:4` and `.claude-plugin/marketplace.json:46` read `"version": "0.23.0"` — red: n/a — static
- `claude plugin test` passes for the four plugins, and both `claude plugin validate` runs pass. `[manual]`
  - Evidence: `claude plugin test`: cpm-next 15, cpm-next-models 20, cpm-next-progress 109, whats-next 35 passed, 0 failed (the step-4 full run, which stands for the deferred run); `claude plugin validate cpm-next` and `claude plugin validate .` passed — red: n/a — manual

### The release
**Task**: 1.1  
**Description**: README, guides, maintenance record, versions  
**Status**: Complete

---
