# Release session-dashboard 0.2.0

**Source spec**: docs/specifications/67-spec-session-board.md  
**Date**: 2026-12-25  
**Status**: Complete  
**Blocked by**: Epic 67-02-epic-the-board

The test command is `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root.

## 0.2.0 describes the board
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR1  
**Effort**: low  
**Amended**: the root README's stale paragraph named and caught by the grep (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Signal**: evidence-overstated — the README said that an empty column narrows or is left out, which Needs you never does, under an `Evidence` line saying the section was checked against the page (session-dashboard/README.md **Wide and narrow**; audit 1) — recurs: docs/epics/67-02-epic-the-board.md → Story 3 → evidence-overstated (evidence that claims more than was checked) — promoted 2026-12-26  
**Test run**: 3 (1 full, 2 targeted) — full — node --test 'session-dashboard/server/**/*.test.ts': 423 passed, 0 failed in 19s — tree b5fe2ebcdc4da2c23f39a535a2cf0b5cb4ca8d3b — closes spec; deferred: session-dashboard/.claude-plugin/plugin.json; deferred: .claude-plugin/marketplace.json; flaky: a refresh of ten sessions in five repositories, with transcripts and epic docs cached, has a median under 200 ms over five runs — node --test: every test  
**Audit**: pass (2026-12-26), 1 findings fixed  

**Acceptance Criteria**:

- `session-dashboard/.claude-plugin/plugin.json` and the session-dashboard entry of `.claude-plugin/marketplace.json` give 0.2.0, and `python3 -m json.tool` parses both; `claude plugin validate session-dashboard` passes `[manual]`
  - Evidence: `"version": "0.2.0"` at session-dashboard/.claude-plugin/plugin.json:3 and .claude-plugin/marketplace.json:139 (the session-dashboard entry); `python3 -m json.tool` parses both; `claude plugin validate session-dashboard` prints "Validation passed", with one directory warning, that the plugin has no icon — red: n/a — manual
- `session-dashboard/README.md` **What the page shows** describes the four columns, each card's time and text, story cards, the narrow form and the stale banner, and says that a time is the time in the state and that questions and subagents show only with claude-monitor's hooks installed. The root `README.md`'s session-dashboard section describes the board too, without the repository cards, the quiet line or the stagekeeper stage (removed in 0.1.3). `grep -rn 'grouped by repository\|Each repository is a card\|stagekeeper is optional' session-dashboard/README.md session-dashboard/.claude-plugin session-dashboard/skills README.md .claude-plugin/marketplace.json` finds nothing (floor: at b361d7a it finds both READMEs, `plugin.json` and `marketplace.json`) `[manual]`
  - Evidence: read session-dashboard/README.md:21-48: the four columns with each card's text, the time as "how long the session has been in its state", the hooks sentence, **Stories that wait on you**, **Wide and narrow** and **When the board is stale**, each checked against page/index.html, `columnHtml` and `boardHtml` for the empty Needs you; README.md:473-477 describes the columns and names no repository card, quiet line or stage; the criterion's `grep -rn` prints nothing — red: n/a — manual
- `docs/maintenance/README.md`'s session-dashboard record names `~/.claude/sessions/{pid}.json` with the fields read (`sessionId`, `status`, `statusUpdatedAt`), the transcript lines `reply` reads, what the board loses if each changes, and the tests that assert them `[manual]`
  - Evidence: read docs/maintenance/README.md:122 (`~/.claude/sessions/{pid}.json`: `sessionId`, `status`, `statusUpdatedAt`; cards lose the time in their state and their order) and :125 (the lines `reply` reads; cards lose their text or show an earlier turn's), each naming its tests and samples, which `grep` finds reading those samples — red: n/a — manual
- The full test command passes, the memory test run on its own if it fails beside others `[manual]`
  - Evidence: `node --test 'session-dashboard/server/**/*.test.ts'`: 423 passed, 0 failed in 19s, the memory test among them; a run before it, while another program held about 15 cores, failed only `a refresh of ten sessions in five repositories, … has a median under 200 ms over five runs` (session-dashboard/server/watch.test.ts:305) at 417.5 ms, which measured alone on a quieter machine gives 61 to 66 ms, as it does at b361d7a (61 to 66) — red: n/a — manual

### Versions and descriptions
**Task**: 1.1  
**Description**: Both manifests and every description of the page  
**Status**: Complete

### Docs
**Task**: 1.2  
**Description**: README and the maintenance record  
**Status**: Complete

---
