# Review: Less text per run — epics

**Date**: 2026-12-26  
**Source**: docs/epics/68-01-epic-signals-and-overlay-provenance.md, docs/epics/68-02-epic-run-rules-on-demand.md, docs/epics/68-03-epic-release.md  
**Reviewers**: Jordan, Bella, Casey  
**Findings**: 33 (4 critical, 26 warnings, 3 suggestions)

## Summary

The split holds and the measured sizes are right. Two criteria would have broken the plugin's own tests and every repository's first `learn`, and the move script's story could not have been tested by someone who had not seen it. Those are fixed in the epics. The size ceilings, `do`'s use of the script, and a set of spec wordings reached back into the spec, which is amended by the user's decisions.

- `Applied: docs/overlays/review.md → "Criteria against each other and the facts"`

## Findings
- **[Critical]** 💻 **Bella** / 🧪 **Casey**: A `*.test.ts` under `cpm-next/` is collected by `claude plugin test` and fails on `node:test`, so the plugin's own tests would fail (probed twice)
  → 68-01 Story 4, all epic headers
- **[Critical]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: A missing overlays directory is an error and an error stops `learn`, so no repository could write its first overlay
  → 68-01 Stories 4 and 5
- **[Critical]** 💻 **Bella** / 🧪 **Casey** / 📋 **Jordan**: The size ceilings leave no room for the pointers and the `sources.md` rules: drafted, `do/SKILL.md` comes to 43,281 against 42,900 and `artifacts.md` to 22,401 against 22,400, and the overrun would show only in the last epic
  → 68-01 Stories 2 and 3, 68-02 Story 3, NFR1
- **[Critical]** 🧪 **Casey** / 💻 **Bella**: The script's boundary is too thin for a test-writer who sees no code: output, exit codes, layout, and how a bad move or an interruption is produced
  → 68-01 Story 4
- **[Warning]** 💻 **Bella**: A rule reworded by `do` has its inline lines moved by the model, the retyping the script exists to prevent
  → 68-01 Story 3, FR3
- **[Warning]** 💻 **Bella**: "Only the matching entry" is wrong for real data: 64 of pro-wave's 125 references stand in more than one rule
  → 68-01 Story 3, FR2
- **[Warning]** 💻 **Bella**: A retirement that deletes the entry first can leave a live rule with no references
  → 68-01 Story 3, FR2
- **[Warning]** 💻 **Bella**: `library learn` is asked for writing routes it does not have
  → 68-01 Story 3
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: One point of interruption is tested, and a leftover working directory has no answer
  → 68-01 Story 4
- **[Warning]** 💻 **Bella**: The script compares provenance only, so lost rule text would pass
  → 68-01 Story 4
- **[Warning]** 💻 **Bella** / 🧪 **Casey** / 📋 **Jordan**: Undefined inputs and places: the date line's place, blank lines left, fences, CR and NUL bytes, modes, symlinks, no final newline, backslashes, `**Added**` among "all its dates"
  → 68-01 Story 4
- **[Warning]** 🧪 **Casey**: The before and after lists differ by the new date line, and the count of 38 may grow
  → 68-01 Story 4
- **[Warning]** 📋 **Jordan** / 🧪 **Casey**: Two rules of one title stay inline, so `status` would suggest `learn` for ever
  → 68-01 Stories 4 and 5
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: The error path of `learn`, and `status`'s test for an inline line, are not given
  → 68-01 Story 5
- **[Warning]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: The script's path cannot be shown from the installed plugin, which is 0.28.0, and running it in another repository would edit that one
  → 68-01 Story 5
- **[Warning]** 🧪 **Casey**: cross-agent has two signals to collect
  → 68-01 Story 5
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: "Holds none of them" contradicts the rules and the sentence kept in place
  → 68-01 Story 2, 68-02 Story 1
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: Controls that remove one pointer leave other routes to the file, and B3's control accepts two outcomes
  → 68-01 Stories 2, 3 and 5, 68-02 Stories 1 to 3
- **[Warning]** 🧪 **Casey**: A walk passes on equal outcomes, but A1 to A3 differ by design, and a walker's own account is taken as evidence
  → 68-01 Story 1
- **[Warning]** 🧪 **Casey**: Behaviours with no walk: an inline match, a missing half completed, a direct match that opens nothing, a failing script
  → 68-01 Stories 3 and 5
- **[Warning]** 🧪 **Casey**: Changed units are "recorded" nowhere, and Stories 3 and 5 have no unit check
  → 68-01, 68-03 Story 1
- **[Warning]** 📋 **Jordan**: Every resumed `full run due` story is sent to `full-runs.md`, though one that does not close its spec does not need it
  → 68-02 Story 2, FR4
- **[Warning]** 💻 **Bella**: Moved text loses its referents: the batch sentence its run, `watch.md` its record forms
  → 68-02 Stories 1 and 2
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: Every `do` run also reads `auditor.md` (13,258), so the file list and its proof disagree
  → 68-03 Story 1, NFR1
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: The walks run in full three times
  → 68-01 Story 1, 68-03 Story 1
- **[Warning]** 📋 **Jordan**: The published `do` saving leaves out `signals.md`, which most runs read
  → 68-03 Story 2
- **[Warning]** 📋 **Jordan**: The upgrade note is judged but not given
  → 68-03 Story 2
- **[Warning]** 📋 **Jordan**: A user check can pass without reading a moved overlay
  → 68-04 Story 2
- **[Warning]** 🧪 **Casey**: NFR3 is claimed by stories with no criterion for it
  → 68-01 Story 2, 68-02 Stories 1 to 3
- **[Warning]** 🧪 **Casey**: The `**Lessons**` line of 68-01 leaves out bearing rules
  → 68-01
- **[Suggestion]** 📋 **Jordan**: `resume.md` saves little for the risk
  → 68-02 Story 3
- **[Suggestion]** 📋 **Jordan**: The script's story need not wait for Story 3
  → 68-01 Story 4
- **[Suggestion]** 📋 **Jordan** / 💻 **Bella** / 🧪 **Casey**: "Changed after every other file" and a joint test-and-validation criterion cannot be checked as written; the counts of the user check prove removal only
  → 68-03 Story 2, 68-04 Story 1

## Remediation
- Fixed: A `*.test.ts` under `cpm-next/` is collected by `claude plugin test` and fails on `node:test`, so the plugin's own tests would fail (probed twice) → tests are `.test.mjs`; spec 68 amended (the user, 2026-12-26)
- Fixed: A missing overlays directory is an error and an error stops `learn`, so no repository could write its first overlay → `learn` skips the script when the directory is absent; walk A10
- Fixed: The size ceilings leave no room for the pointers and the `sources.md` rules: drafted, `do/SKILL.md` comes to 43,281 against 42,900 and `artifacts.md` to 22,401 against 22,400, and the overrun would show only in the last epic → the user (2026-12-26): raised to 43,600 and 22,800; spec 68 NFR1 amended, each story has its own ceilings
- Fixed: The script's boundary is too thin for a test-writer who sees no code: output, exit codes, layout, and how a bad move or an interruption is produced → a boundary criterion; a stand-in `move-sources.awk` and an `mv` on `PATH` are the seams
- Fixed: A rule reworded by `do` has its inline lines moved by the model, the retyping the script exists to prevent → the user (2026-12-26): `do` runs the script first; spec 68 FR3 and 68-01 Story 3 amended
- Fixed: "Only the matching entry" is wrong for real data: 64 of pro-wave's 125 references stand in more than one rule → every matching entry is read, then precedence; spec 68 amended (the user, 2026-12-26)
- Fixed: A retirement that deletes the entry first can leave a live rule with no references → the rule goes first; spec 68 amended (the user, 2026-12-26)
- Fixed: `library learn` is asked for writing routes it does not have → routes listed per writer
- Fixed: One point of interruption is tested, and a leftover working directory has no answer → `mv` fails at each call in turn; the directory is named and cleaned up
- Fixed: The script compares provenance only, so lost rule text would pass → the other lines are compared too
- Fixed: Undefined inputs and places: the date line's place, blank lines left, fences, CR and NUL bytes, modes, symlinks, no final newline, backslashes, `**Added**` among "all its dates" → each has its criterion
- Fixed: The before and after lists differ by the new date line, and the count of 38 may grow → date-only lines left out; 38 is a floor
- Fixed: Two rules of one title stay inline, so `status` would suggest `learn` for ever → both say to rename one
- Fixed: The error path of `learn`, and `status`'s test for an inline line, are not given → stops before Collect; the test is stated
- Fixed: The script's path cannot be shown from the installed plugin, which is 0.28.0, and running it in another repository would edit that one → a copy of the plugin and a scratch repository
- Fixed: cross-agent has two signals to collect → the fixture holds only its overlays
- Fixed: "Holds none of them" contradicts the rules and the sentence kept in place → both named as exceptions
- Fixed: Controls that remove one pointer leave other routes to the file, and B3's control accepts two outcomes → every mention is removed; one outcome
- Fixed: A walk passes on equal outcomes, but A1 to A3 differ by design, and a walker's own account is taken as evidence → intended differences listed per case; opened files read from transcripts; spec 68 amended (the user, 2026-12-26)
- Fixed: Behaviours with no walk: an inline match, a missing half completed, a direct match that opens nothing, a failing script → cases A7 to A11; spec 68 amended (the user, 2026-12-26)
- Fixed: Changed units are "recorded" nowhere, and Stories 3 and 5 have no unit check → `units.md`; the check added
- Fixed: Every resumed `full run due` story is sent to `full-runs.md`, though one that does not close its spec does not need it → only one that closes its spec; spec 68 amended (the user, 2026-12-26)
- Fixed: Moved text loses its referents: the batch sentence its run, `watch.md` its record forms → a lead-in, and a criterion that each resolves
- Fixed: Every `do` run also reads `auditor.md` (13,258), so the file list and its proof disagree → counted apart; spec 68 amended (the user, 2026-12-26)
- Fixed: The walks run in full three times → base outcomes once; at the end only walks whose files changed, with three always
- Fixed: The published `do` saving leaves out `signals.md`, which most runs read → both figures given
- Fixed: The upgrade note is judged but not given → its content is in the criterion
- Fixed: A user check can pass without reading a moved overlay → run where the overlays have moved
- Fixed: NFR3 is claimed by stories with no criterion for it → added
- Fixed: The `**Lessons**` line of 68-01 leaves out bearing rules → four entries added
- Not acted on: `resume.md` saves little for the risk → the user chose the stages with it (2026-12-26); the story is the last of its epic and can be dropped alone
- Fixed: The script's story need not wait for Story 3 → it is blocked by nothing, and Story 3, which now uses the script, by it
- Fixed: "Changed after every other file" and a joint test-and-validation criterion cannot be checked as written; the counts of the user check prove removal only → reworded and split
