# Overlay: auditor

## Audit evidence against raw output
**Step**: agents/auditor.md → What to check 1
**Class**: evidence-overstated
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show", docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 1 → evidence-overstated, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 2 → evidence-overstated, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 3 → evidence-overstated, docs/epics/60-01-epic-the-watch.md → Story 3 → evidence-overstated, docs/epics/60-02-epic-split-runs.md → Story 2 → evidence-overstated, docs/epics/61-01-epic-the-evidence-first.md → Story 1 → evidence-overstated, docs/epics/61-01-epic-the-evidence-first.md → Story 3 → evidence-overstated, docs/epics/61-02-epic-the-rules.md → Story 1 → evidence-overstated, docs/epics/61-02-epic-the-rules.md → Story 4 → evidence-overstated, docs/epics/62-05-epic-walks-and-release.md → Story 1 → evidence-unrecorded, docs/epics/65-02-epic-server-and-page.md → Story 3 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 1 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 2 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 3 → evidence-overstated, docs/epics/67-01-epic-snapshot-fields.md → Story 2 → evidence-overstated, docs/epics/67-02-epic-the-board.md → Story 2 → evidence-overstated, docs/epics/67-02-epic-the-board.md → Story 3 → evidence-overstated, docs/epics/67-03-epic-release.md → Story 1 → evidence-overstated, docs/quick/19-quick-story-cards-raise-a-terminal.md → evidence-overstated

Check each Evidence claim against the run output it cites, not a summary of it.

## Audit the failure path
**Step**: agents/auditor.md → What to check 2
**Class**: failure-path
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/44-retro-restore-on-create.md → "The task delivered a writer the epic did", docs/cpm/retros/46-retro-import-and-discoverability.md → "The extraction was the easy half; the failure"

For code that creates something before a step that can fail, check that a failure does not block the next attempt or hide the original error.
