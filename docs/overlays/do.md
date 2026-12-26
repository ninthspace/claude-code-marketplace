# Overlay: do

## Show every check failing
**Step**: skills/do/SKILL.md → The loop 4
**Class**: check-cannot-fail
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/library/lessons-learned.md → "Amendment — 2026-08-13 (via retro)", docs/library/01-library-lessons-learned.md → "A check that passes may be passing for a reason other than the one you want", docs/library/01-library-lessons-learned.md → "A control is only a control once you have watched it fail, and read why", docs/library/01-library-lessons-learned.md → "Two more ways a control fails, and they are opposites (2026-09-21)", docs/cpm/retros/53-retro-freshness-selection-search.md → "Containment width needs its own test, every time", docs/cpm/retros/53-retro-freshness-selection-search.md → "Drive the modal, do not dispatch the action.", docs/cpm/retros/54-retro-dpm-board.md → "Assert from an outside witness. The recording stand-in", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "Both write sweeps are token sweeps, and a", docs/retros/01-retro-neighbour-version-skew.md → "Pattern worth reusing — The cross-story story earned", docs/retros/02-retro-database-stamp.md → "Testing gap — A must-NOT control found a", docs/epics/55-01-epic-rows-and-meta.md → Story 3 → check-cannot-fail, docs/epics/57-01-epic-audit-rounds.md → Story 1 → check-cannot-fail, docs/epics/58-01-epic-correctness.md → Story 2 → check-cannot-fail, docs/epics/58-01-epic-correctness.md → Story 3 → check-cannot-fail, docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → check-cannot-fail, docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 3 → check-cannot-fail, docs/epics/58-05-epic-consolidate-skills.md → Story 1 → check-cannot-fail, docs/epics/58-05-epic-consolidate-skills.md → Story 2 → check-cannot-fail, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 3 → check-cannot-fail, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 3 → check-cannot-fail, docs/epics/61-02-epic-the-rules.md → Story 3 → check-cannot-fail, docs/epics/67-02-epic-the-board.md → Story 3 → check-cannot-fail, docs/quick/19-quick-story-cards-raise-a-terminal.md → check-cannot-fail

Besides the cited reds, show each sweep, grep, negative and audit check failing on a planted case; give each new error handler and each path to a forbidden behaviour its own failing case; and have one test enter wired behaviour (keypress, hook, call site, file) by the real route.

## Fixtures where wrong differs from right
**Step**: skills/do/SKILL.md → The loop 3
**Class**: fixture-cannot-discriminate
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/49-retro-derived-state-and-contract.md → "A comparator that never sorts passes an ordering", docs/cpm/retros/50-retro-browser-and-previews.md → "The ten-project criterion was not padding. NFR3's single-project", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "Name a fixture's sessions so the wrong rule", docs/cpm/retros/52-retro-failure-surface.md → "The healthy row is the discriminator, not the", docs/cpm/retros/53-retro-freshness-selection-search.md → "Register two copies of one fixture to test", docs/cpm/retros/53-retro-freshness-selection-search.md → "Put the failing project first. The containment case", docs/retros/01-retro-neighbour-version-skew.md → "Testing gap — A mutation that reversed nothing"

Build fixtures so each plausible wrong implementation gives a different result: several of whatever is selected or grouped, input not already in the expected order, a failing case ahead of healthy ones.

## Expected values come from the source
**Step**: skills/do/SKILL.md → The loop 3
**Class**: transcribed-expectation
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "Derive it from the source, and check the derivation is the production rule", docs/cpm/retros/46-retro-import-and-discoverability.md → "Three enumerations of the binary set, and only", docs/cpm/retros/47-retro-read-only-server-mode.md → "A sweep pinned to a list of one", docs/cpm/retros/49-retro-derived-state-and-contract.md → "Derive test expectations from the fixture. Two assertions", docs/cpm/retros/50-retro-browser-and-previews.md → "Derive the other side of a comparison by", docs/cpm/retros/52-retro-failure-surface.md → "Generate the other side's message from the other", docs/cpm/retros/52-retro-failure-surface.md → "Read the requirement's own words from the document."

A test derives expected values, lists, counts and messages from their source, with the production rule's filters, instead of transcribing them.

## Assert the specific thing
**Step**: skills/do/SKILL.md → The loop 3
**Class**: control-fails-for-any-reason
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A must-NOT stated as an equality is a change detector, and a set comparison needs a floor", docs/library/01-library-lessons-learned.md → "A withheld body arrives as undefined, and the comparison passes on the defect", docs/cpm/retros/45-retro-sync-marker-and-verdict.md → "An assertion message that names the presumed cause", docs/cpm/retros/46-retro-import-and-discoverability.md → "Retro 44's control caught its mutation and said", docs/cpm/retros/48-retro-board-foundation.md → "The child control has to assert the exception", docs/cpm/retros/48-retro-board-foundation.md → "`pytest.raises`'s DID NOT RAISE is a true verdict", docs/retros/10-retro-the-check-that-could-not-fail.md → "Testing gap — The retro lesson this story"

A control asserts which failure it expects, a comparison first asserts both values are present, a rejection covers its category rather than exact counts, and the message says what should have happened.

## Check structure, both directions
**Step**: skills/do/SKILL.md → The loop 3
**Class**: prose-match-not-structure
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A sweep that reads this repository's own text will read its prose and its planted controls", docs/cpm/retros/49-retro-derived-state-and-contract.md → "A text search cannot distinguish a passage that", docs/cpm/retros/50-retro-browser-and-previews.md → "A palette absence check that both lists satisfied.", docs/cpm/retros/54-retro-dpm-board.md → "Reconcile two enumerations in both directions, and put", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "For any the docs name X criterion, ask", docs/cpm/retros/56-retro-report-disposition.md → "Pair every naming check with its complement. Containment", docs/cpm/retros/56-retro-report-disposition.md → "Write the replacement as a replacement. `clean:86` and"

Check documents and source by the structure that carries the rule, not a file-wide text match, so comments, fixtures and nearby prose cannot satisfy or trip it; a set check also fails on extra members and leftover old wording.

## Prove the checking tool itself
**Step**: skills/do/SKILL.md → The loop 3
**Class**: census-unproven
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/35-retro-dpm-review-and-pivot.md → "A truncated check reported a pass it never", docs/cpm/retros/43-retro-deferred-creation.md → "A shared helper under a set of sweeps", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "A shared helper under a set of sweeps", docs/cpm/retros/56-retro-report-disposition.md → "A shared test helper that four suites delegate", docs/epics/61-01-epic-the-evidence-first.md → Story 1 → census-unproven
**Reworded**: 2026-12-26 — docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 1 → census-unproven, docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 3 → census-unproven

Give a shared check helper its own test, with a planted case of each kind of defect it must catch and of each way its input can hide one (a wildcard, a second route, an item left out by name), plus one it must report as unexplained rather than give a reason. Run a deriving script on a known case first, and never call a check clean from cut-off output.

## Test hazards
**Step**: skills/do/SKILL.md → The loop 2
**Class**: test-hazard
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A helper whose docblock explains a hazard names every check that has the hazard", docs/cpm/retros/50-retro-browser-and-previews.md → "The pilot harness was cropping one cell short,", docs/cpm/retros/50-retro-browser-and-previews.md → "Inject what the app does not own. `reader`,", docs/cpm/retros/50-retro-browser-and-previews.md → "Story 1's second defect was misdiagnosed, and the", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "A launch returns before the thing it launched", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "Isolate through the environment, not through a seam", docs/cpm/retros/52-retro-failure-surface.md → "Produce the precondition; do not sleep for it."

Tests redirect HOME, config and temp so they never touch the user's own state, poll for a precondition instead of sleeping, and are fixed at the shared helper; confirm a symptom seen only through a helper without it before changing product code.

## Evidence claims only what is shown
**Step**: skills/do/SKILL.md → The loop 3
**Class**: evidence-overstated
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A walk-through's evidence claims only the agreement its runs show", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "A coverage row can claim an attribution no", docs/retros/01-retro-neighbour-version-skew.md → "Pattern worth reusing — This record is the", docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 1 → evidence-overstated, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 2 → evidence-overstated, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 3 → evidence-overstated, docs/epics/60-01-epic-the-watch.md → Story 3 → evidence-overstated, docs/epics/60-02-epic-split-runs.md → Story 2 → evidence-overstated, docs/epics/61-01-epic-the-evidence-first.md → Story 1 → evidence-overstated, docs/epics/61-01-epic-the-evidence-first.md → Story 3 → evidence-overstated, docs/epics/61-02-epic-the-rules.md → Story 1 → evidence-overstated, docs/epics/61-02-epic-the-rules.md → Story 4 → evidence-overstated, docs/epics/62-05-epic-walks-and-release.md → Story 1 → evidence-unrecorded, docs/epics/65-02-epic-server-and-page.md → Story 3 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 1 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 2 → evidence-overstated, docs/epics/65-03-epic-install-and-release.md → Story 3 → evidence-overstated, docs/epics/67-01-epic-snapshot-fields.md → Story 2 → evidence-overstated, docs/epics/67-02-epic-the-board.md → Story 2 → evidence-overstated, docs/epics/67-02-epic-the-board.md → Story 3 → evidence-overstated, docs/epics/67-03-epic-release.md → Story 1 → evidence-overstated, docs/quick/19-quick-story-cards-raise-a-terminal.md → evidence-overstated
**Reworded**: 2026-12-26 — docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 1 → evidence-overstated, docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 2 → evidence-overstated, docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 5 → evidence-overstated, docs/epics/68-02-epic-run-rules-on-demand.md → Story 2 → evidence-overstated, docs/epics/68-03-epic-release.md → Story 1 → evidence-overstated, docs/epics/68-03-epic-release.md → Story 2 → evidence-overstated

Write Evidence from output kept on disk and claim no more than the assertion can distinguish. Take the criterion clause by clause and name the kept output that shows each; for a clause a script skips or cannot judge, say so and what showed it instead. Count every run, failed ones and those over an earlier wording included, and report differences between them. Say when something cannot be proved, and re-read the line, and any reading it claims, after any later change.

## Carry a change everywhere
**Step**: skills/do/SKILL.md → The loop 4
**Class**: fix-not-carried-through
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours", docs/cpm/retros/45-retro-sync-marker-and-verdict.md → "Documentation consumes behaviour the same way a fixture", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "Three prose surfaces were checked at 49-04's gate", docs/cpm/retros/56-retro-report-disposition.md → "An enumeration criterion scoped to the prose surfaces", docs/cpm/retros/56-retro-report-disposition.md → "`tools/vocabulary.js` enumerates the taxonomy domains in its tool", docs/epics/51-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/53-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/55-02-epic-split-view-page.md → Story 5 → fix-not-carried-through, docs/epics/55-03-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 3 → fix-not-carried-through, docs/epics/56-03-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/57-01-epic-audit-rounds.md → Story 1 → fix-not-carried-through, docs/epics/57-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/58-01-epic-correctness.md → Story 2 → fix-not-carried-through, docs/epics/58-01-epic-correctness.md → Story 3 → fix-not-carried-through, docs/epics/58-02-epic-release-0-20.md → Story 1 → fix-not-carried-through, docs/epics/58-03-epic-consolidate-do.md → Story 2 → fix-not-carried-through, docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → fix-not-carried-through, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 3 → fix-not-carried-through, docs/epics/59-04-epic-release-0-22.md → Story 1 → fix-not-carried-through, docs/epics/61-02-epic-the-rules.md → Story 1 → fix-not-carried-through, docs/epics/61-03-epic-release-0-24.md → Story 1 → fix-not-carried-through, docs/epics/64-02-epic-release-0-27.md → Story 1 → fix-not-carried-through, docs/quick/18-quick-snapshot-survives-a-commit.md → fix-not-carried-through
**Reworded**: 2026-12-26 — docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 1 → fix-not-carried-through, docs/epics/68-03-epic-release.md → Story 1 → fix-not-carried-through

Before the audit and after each fix, search the repository for every statement of the changed fact (skills, contract, READMEs, guides, tool descriptions, tests and test cases), including files the story did not touch. When text moves to another file, read every mention of the old file for what it means there: the file still exists, so no search for a broken reference finds a mention that now points to the wrong place.

## Check an audit fix as new work
**Step**: skills/do/SKILL.md → The loop 5
**Class**: fix-introduced-defect
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A fix lands at one place; the same fault stays at its neighbours", docs/library/01-library-lessons-learned.md → "An audit fix is checked against the requirement it serves, not only the finding it answers", docs/epics/51-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/53-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/55-02-epic-split-view-page.md → Story 5 → fix-not-carried-through, docs/epics/55-03-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 3 → fix-not-carried-through, docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 3 → fix-introduced-defect, docs/epics/56-03-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/57-01-epic-audit-rounds.md → Story 1 → fix-not-carried-through, docs/epics/57-02-epic-release.md → Story 1 → fix-not-carried-through, docs/epics/58-01-epic-correctness.md → Story 2 → fix-not-carried-through, docs/epics/58-01-epic-correctness.md → Story 2 → fix-introduced-defect, docs/epics/58-01-epic-correctness.md → Story 3 → fix-not-carried-through, docs/epics/58-02-epic-release-0-20.md → Story 1 → fix-not-carried-through, docs/epics/58-03-epic-consolidate-do.md → Story 2 → fix-not-carried-through, docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → fix-not-carried-through, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 3 → fix-not-carried-through, docs/epics/59-04-epic-release-0-22.md → Story 1 → fix-not-carried-through, docs/epics/61-02-epic-the-rules.md → Story 1 → fix-not-carried-through, docs/epics/61-03-epic-release-0-24.md → Story 1 → fix-not-carried-through, docs/epics/64-02-epic-release-0-27.md → Story 1 → fix-not-carried-through, docs/epics/67-01-epic-snapshot-fields.md → Story 2 → fix-introduced-defect, docs/quick/18-quick-snapshot-survives-a-commit.md → fix-not-carried-through

Check each audit fix against the requirement and sibling criteria, rerun every earlier finding's case, and rebuild any record and Evidence line that read a changed file.

## One owner for each fact or rule
**Step**: skills/do/SKILL.md → The loop 2
**Class**: definition-in-two-places
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A rule is stated once; every other place refers to it and carries none of its terms", docs/cpm/retros/49-retro-derived-state-and-contract.md → "Point at the rule, do not restate it.", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "Degrade to an existing key's behaviour. `c` needs", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "One filter, one place. The `@dpm_launched` check lives", docs/cpm/retros/53-retro-freshness-selection-search.md → "Derive the rule from the table that already", docs/cpm/retros/53-retro-freshness-selection-search.md → "Name the string the derivation turns on. `DO`", docs/cpm/retros/54-retro-dpm-board.md → "Generate the other side's expectation from the other", docs/cpm/retros/54-retro-dpm-board.md → "Derive the rule from the table that already", docs/cpm/retros/54-retro-dpm-board.md → "Point at a rule; never transcribe it. AD5's", docs/cpm/retros/56-retro-report-disposition.md → "Cite the domain and read its terms —", docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 1 → definition-in-two-places, docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 4 → definition-in-two-places, docs/epics/58-01-epic-correctness.md → Story 3 → definition-in-two-places, docs/epics/58-03-epic-consolidate-do.md → Story 1 → definition-in-two-places, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 2 → definition-in-two-places, docs/epics/59-02-epic-runtime-claims-probed-before-the-build.md → Story 1 → definition-in-two-places, docs/epics/59-03-epic-the-sweep-reads-lessons.md → Story 2 → definition-in-two-places

State a rule, value or builder in one place and have every other use read or name it, without restating its terms or numbers.

## Walk the states and routes
**Step**: skills/do/SKILL.md → The loop 4
**Class**: case-unhandled
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "A rule is checked over every case its requirement covers, not the one in front of you", docs/library/01-library-lessons-learned.md → "A procedure names every route that calls it and every input each caller gives", docs/epics/55-02-epic-split-view-page.md → Story 1 → instance-not-rule, docs/epics/56-02-epic-test-writer-do-and-audit.md → Story 2 → procedure-gap, docs/epics/57-01-epic-audit-rounds.md → Story 1 → procedure-gap, docs/epics/58-01-epic-correctness.md → Story 2 → procedure-gap, docs/epics/58-01-epic-correctness.md → Story 4 → procedure-gap, docs/epics/58-04-epic-consolidate-shared-and-agents.md → Story 1 → procedure-gap, docs/epics/58-05-epic-consolidate-skills.md → Story 2 → procedure-gap, docs/epics/58-06-epic-final-check-and-release-0-21.md → Story 1 → procedure-gap, docs/epics/59-01-epic-a-red-for-each-clause.md → Story 2 → procedure-gap, docs/epics/60-01-epic-the-watch.md → Story 2 → procedure-gap, docs/epics/60-02-epic-split-runs.md → Story 1 → procedure-gap, docs/epics/61-02-epic-the-rules.md → Story 3 → instance-not-rule, docs/epics/61-02-epic-the-rules.md → Story 3 → procedure-gap, docs/epics/62-03-epic-do-learns-from-repeats.md → Story 1 → instance-not-rule, docs/epics/62-04-epic-library-learn-and-status.md → Story 1 → procedure-gap, docs/epics/64-01-epic-the-four-changes.md → Story 4 → case-unhandled, docs/epics/65-01-epic-session-snapshot.md → Story 2 → case-unhandled, docs/epics/65-02-epic-server-and-page.md → Story 3 → case-unhandled, docs/epics/65-02-epic-server-and-page.md → Story 4 → case-unhandled, docs/epics/65-02-epic-server-and-page.md → Story 5 → case-unhandled, docs/epics/65-03-epic-install-and-release.md → Story 1 → case-unhandled, docs/epics/65-03-epic-install-and-release.md → Story 3 → case-unhandled, docs/epics/67-01-epic-snapshot-fields.md → Story 1 → case-unhandled, docs/epics/67-01-epic-snapshot-fields.md → Story 2 → case-unhandled, docs/epics/67-02-epic-the-board.md → Story 2 → case-unhandled, docs/quick/17-quick-fewer-extra-full-runs.md → procedure-gap, docs/quick/18-quick-snapshot-survives-a-commit.md → procedure-gap
**Reworded**: 2026-12-26 — docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 3 → case-unhandled, docs/epics/68-01-epic-signals-and-overlay-provenance.md → Story 5 → case-unhandled

Before the audit, list the states and routes beyond the fixture's (first run, other process absent, resume, retry, older runtime, mixed sets, every case the requirement names) and handle and test those a caller can produce. For each sentence or branch the story adds or changes, list every route that reaches it, those that skip an earlier step included, and check that it holds on each.

## Report absence, never default
**Step**: skills/do/SKILL.md → The loop 2
**Class**: silent-default
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/49-retro-derived-state-and-contract.md → "Return `None`, not a zero. `progress([])` refuses to", docs/cpm/retros/49-retro-derived-state-and-contract.md → "The board was silently reading one page. Every", docs/cpm/retros/50-retro-browser-and-previews.md → "Refuse rather than default. `style_for()` raises on an", docs/cpm/retros/51-retro-launch-and-live-sessions.md → "Refuse rather than default, again. A highlighted row", docs/cpm/retros/53-retro-freshness-selection-search.md → "Carry the absence rather than inventing the value.", docs/cpm/retros/54-retro-dpm-board.md → "Refuse rather than default, and carry an absence"

On an unknown, missing or truncated input, raise or report it; never substitute a value that looks like a working result, and follow or report further pages of a paged read.

## Call a surface before consuming it
**Step**: skills/do/SKILL.md → The loop 2
**Class**: surface-not-walked
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/library/lessons-learned.md → "Reach for it before assuming the surface has it", docs/library/01-library-lessons-learned.md → "Reach for it before assuming the surface has it", docs/cpm/retros/36-retro-skills-spine.md → "A conversion is a consumer test the tools", docs/cpm/retros/36-retro-skills-spine.md → "A legal edge with no query is a", docs/cpm/retros/37-retro-skills-authoring.md → "A consumer walk before writing found every gap", docs/cpm/retros/39-retro-skills-lifecycle.md → "Schema gaps keep arriving from consumers rather than"

Before writing a consumer of a tool, API, hook or schema, make each read and write it needs and look at the result; these often ignore what they were not designed for without erroring.

## Test what the library really produced
**Step**: skills/do/SKILL.md → The loop 3
**Class**: runtime-claim-unprobed
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/library/01-library-lessons-learned.md → "Ask the runtime the question rather than modelling its answer", docs/epics/60-01-epic-the-watch.md → Story 3 → runtime-claim-unprobed, docs/epics/61-01-epic-the-evidence-first.md → Story 3 → runtime-claim-unprobed, docs/epics/67-01-epic-snapshot-fields.md → Story 2 → runtime-claim-unprobed

A test reads what the framework or library produced, never a model of its behaviour written into the test.

## Failures leave nothing behind
**Step**: skills/do/SKILL.md → The loop 2
**Class**: failure-path
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "A task that creates a file owns what", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "The extraction was the easy half; the failure"

Code that creates a file or record before a step that can fail removes it on failure or handles it next run, and the cleanup must not raise over the original error.

## Write hidden constraints by the line
**Step**: skills/do/SKILL.md → The loop 2
**Class**: decision-relitigated
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "49-05's two tasks were already satisfied by code", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "A rule that is safe to state on", docs/cpm/retros/55-retro-dpm-database-lifecycle.md → "Say in the code when a named path"

Where a line is held in place by something the code does not show, say so in a comment beside it.

## A guard no test reaches
**Step**: skills/do/SKILL.md → The loop 4
**Class**: unreachable-guard
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/retros/02-retro-database-stamp.md → "Pattern worth reusing · Testing gap — A"

If no red reaches a guard or catch, find whether any input can: test it if so, remove it if not.

## Fetch before building
**Step**: skills/do/SKILL.md → Before the first story
**Class**: stale-inputs
**Added**: 2026-12-26 — cpm-next 0.28.0
**Source**: docs/retros/09-retro-reads-that-succeed-on-the-wrong-thing.md → "Scope surprise — The working database was found", docs/retros/09-retro-reads-that-succeed-on-the-wrong-thing.md → "Scope surprise — A whole quick-path run —", docs/retros/10-retro-the-check-that-could-not-fail.md → "Codebase discovery — The detection this record adds"

Before the first story, run git fetch and tell the user if the branch is behind.
