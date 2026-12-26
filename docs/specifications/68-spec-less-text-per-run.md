# Spec: Less text per run

**Date**: 2026-12-26  
**Source**: conversation (2026-12-26): the user's request to optimise the cpm-next skills for context cost, the plan they started, and their choice of the revised stages after measurement; docs/discussions/25-discussion-plugin-optimisation-survey.md  
**Amended**: two ceilings raised, `do` runs the move script before a rewording, and FR2, FR3, FR4 and the Testing Strategy brought in line with the epics (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md

## Problem Summary

Every `do` run and every audit reads instructions it does not use. Sizes are in bytes at 62f52a1, by `wc -c`; four bytes are about one token.

- **Overlays carry their provenance.** `docs/overlays/do.md` here is 25,114 bytes, of which its `**Source**` lines are 18,897. In the pro-wave repository `do.md` is 34,959 bytes with 11,225 of `**Source**` and `**Reworded**` lines, and `auditor.md` 11,466 with 5,781. The auditor reads both overlays on every audit. Only the recurrence check uses those lines, and only when a match is a promoted signal (`cpm-next/skills/do/SKILL.md` **Signals**).
- **Full-run rules load for targeted runs.** `cpm-next/shared/test-runs.md` is 19,498 bytes. Its **Split runs** (2,859) and **The deferred full run** (4,798) apply only to a full or runner run, which `do` takes for a story that closes its spec, a small change, or a spec's reference. The auditor reads them on every audit, and needs them only for a small change.
- **The auditor reads records only `do` keeps.** `test-runs.md` **Run lengths** (1,582) and the contract's bullet on `run-lengths`, `reference/` and `runs/`.
- **The contract holds forms few readers write.** `cpm-next/shared/artifacts.md` is 26,273 bytes; **Signals** (2,130), **Discussion record from `do`** (540) and the entry form and writing rules of **Overlays** (1,150) serve only `do` and `library learn`.
- **`do/SKILL.md` holds two routes most runs never take**: resuming a story (1,961) and writing a small change's record (1,312).

An audit here reads the auditor, the contract, `test-runs.md` and two overlays: 86,523 bytes. An ordinary `do` run on an epic reads `do/SKILL.md`, the contract, `test-runs.md`, `watch.md` and the `do` overlay: 121,828. Most of the saving is the auditor's, which runs at least once a story. The aim is the same behaviour from less text.

## Functional Requirements

### Must Have

- **FR1 — An overlay holds rules, and its provenance sits beside it.** A rule entry in an overlay is its heading, `**Step**`, `**Class**`, `**Added**`, `**Reworded**: {YYYY-MM-DD}` (one line, the latest date, only on a reworded rule, since **Precedence** reads it) and its text. `docs/overlays/sources.md`, headed `# Overlay sources`, holds one entry per rule: `## {overlay name} → {rule title}`, its `**Source**` line, and each `**Reworded**: {YYYY-MM-DD} — {signal reference}, …` line, two of one date included. A rule's title is unique in its overlay and is kept when the rule is reworded, since `**Lessons**`, `recurs:` and `Applied:` lines quote it. — AC: `shared/signals.md` (FR7) gives both forms, and the contract's **Where things live** and **Overlays** name the file and who opens it `[manual]`
- **FR2 — Every writer and reader of provenance uses the new place.**
  - **Writers.** `do` (`repeats.md`, **Acting on the answer**) and `library learn` write the `sources.md` entry first, creating the file when it is missing, then the overlay, and mark or delete signals and items only after both. A rerun completes a missing half. A rewording sets the rule's date line and appends to its entry. A retirement deletes the rule first and then its entry. A new rule replaces an entry of the same title whose rule is gone, and takes another title when a rule already has it.
  - **Readers.** `do`'s recurrence check opens `sources.md` only for a match that is a promoted signal, once no overlay rule matched directly by `**Class**`. It searches for the signal's path and reads only the entries whose reference matches; of several, the rule describing the same failure is taken, then the contract's precedence. `repeats.md` does the same for its retired-rule test. An entry whose rule is in no overlay counts as no rule. No other reader opens the file, and `status` counts no rules in it.
  - **References.** A reference matches a signal when its path and slug do and, where it gives a story or a list of them (`(Stories 9, 12)`), the signal's story is among them. pro-wave's overlays hold references with no story and with lists.
  - AC: walks A1 to A9; control: a copy whose `sources.md` holds rule-like `**Step**` lines gives the same `status` count, and one with `status`'s exclusion removed does not `[manual]`
- **FR3 — Older overlays keep working, and `library learn` moves them by script.**
  - **Reading.** An inline `**Source**` line, or a `**Reworded**` line that names signals, is read as written, wherever it stands in the entry: its date by **Precedence**, its references by the recurrence check, which looks in both places. Before `do` rewords such a rule it runs the script below, and rewords nothing when the script fails; one it retires takes its inline lines with it.
  - **Moving.** `cpm-next/skills/library/move-sources.sh {overlays directory}`, in POSIX `sh` and `awk`, moves the inline lines of all five overlays byte for byte. `learn` runs it before **1. Collect** in every run, a narrowed one and one with nothing to collect included, asks nothing, and reports what it printed; when it fails, `learn` stops there. A repository with no `docs/overlays/` skips it. `do` runs it only as **Reading** says.
  - **States.** A rule with both an entry and inline lines has them merged, no line repeated, and its date line set to the latest of all its dates. Two rules of one title in an overlay are left inline and named. A rule with no inline lines is untouched, so a second run changes no file. An entry with no rule is left and named.
  - **Safety.** It builds the new files aside, compares every rule's provenance lines as sets, and each overlay's other lines, before and after, and on any difference changes nothing and exits with an error. It puts `sources.md` in place before any overlay, so an interrupted run loses nothing and the next completes it.
  - **Telling the user.** `status` names each overlay with an inline line, by a test its own text states, and suggests `/cpm-next:library learn`.
  - AC: tests over each state, each guarantee with its control, run by `node --test`; a run over copies of this repository's and pro-wave's overlays keeps every reference; walks A10 and A11 `[unit]` `[manual]`
- **FR4 — Full-run rules load once a full run is known to be due.** A new `cpm-next/shared/full-runs.md` holds **Split runs** and **The deferred full run**, moved from `test-runs.md`.
  - `do` reads it when **When the run is full** gives a story a full run, before that story's audit; before the fan-out of a batch holding such a story; at a small change's start; when pinning a reference means taking a run; and on resuming a `full run due` or `fix due` story that closes its spec.
  - Two sentences stay with readers that have no full run: "Every story of the batch waits for it, so none closes before it" goes to `test-runs.md` **When the run is full**, and the worktree sibling's fix, last in **A batch**, to `worktree.md`.
  - `do` gives the auditor the file's path for a small change, whose suite check 8 may run, and for nothing else.
  - AC: each trigger has its pointer; walks B1 to B7; control: an auditor pointer planted for an ordinary story is found by the reference check `[manual]`
- **FR5 — Run records live with the run procedure.** `test-runs.md` **Run lengths** and the contract's `run-lengths` bullet move to `cpm-next/skills/do/watch.md`, which `do` reads before every run. `test-runs.md` keeps one sentence with the reference's path and what **pre-existing** means, since the auditor's `existing` check and a worktree subagent's targeted run use it. — AC: `do`'s pinning step names `watch.md`; walks C1 and C2 `[manual]`
- **FR6 — Two routes of `do` load on demand.** `cpm-next/skills/do/resume.md` holds the **Resume honestly** bullet and its sub-bullets, read when a story or quick record in scope is `In Progress` from an earlier session and is neither blocked nor waiting on the user, or is resumed after the user settles its blocker. The sub-bullet on a story marked blocked stays in `do/SKILL.md`. `cpm-next/skills/do/small-change.md` holds the small-change block of **Scope and finish line**, read when the argument describes a small change or its record is resumed. — AC: each route has its pointer; walks D1 to D5 `[manual]`
- **FR7 — Signal and overlay-writing forms leave the contract's main file.** A new `cpm-next/shared/signals.md` holds the contract's **Signals** and **Discussion record from `do`**, and the entry forms and writing rules of **Overlays**.
  - The contract is then three files, and its opening says so, so that "the contract's {form}" still resolves; `signals.md` has its row in **Where things live**.
  - `artifacts.md` keeps what an overlay is, how a `**Step**` is read, **Precedence**, **Readers** and **Report lines**. It also keeps, in **Fields on the epic header**, the signal reference form and the two reading rules that bind every reader: how an old-form signal is read, and that one which never recurs is not context.
  - `do` reads `signals.md` before it writes a signal, an overlay rule or a discussion record, `repeats.md` saying so for the last two; `library learn` reads it before **1. Collect**.
  - AC: each writer's pointer; walks E1 to E4 `[manual]`
- **FR10 — Every pointer holds after a compaction, and every reference resolves.** Each pointer to a new file says to read it again if it is not in context, and each file has one full pointer, its other points of use naming it only. Every bold label used as a reference resolves to the file it names or, when it names none, to its own file. A mention of a file whose moved text it means names the new file, "the prompt `test-runs.md` sets out" in `do` **Audit** and the auditor's **A later audit** among them; the auditor's names no file. — AC: the reference check and its controls `[manual]`
- **FR8 — Release 0.29.0.** `plugin.json` and the marketplace entry give 0.29.0; the plugin README has a 0.29.0 entry with the size of each changed file, of an audit's reading and of an ordinary `do` run's, before and after, and an **Upgrading to 0.29.0** note (run `/cpm-next:library learn` once in each repository with overlays); `docs/maintenance/README.md` (**On-demand files**, **Overlay files**, **Run records and run lengths**, **The test-run rules**), the root README and the three guides are right about every place this spec moves. — AC: each says so; the plugin tests and both validations pass `[manual]`

### Should Have

- **FR9 — It holds in use.** After 0.29.0 is installed, `library learn` moves this repository's overlay provenance, and a later `do` run completes a story with an audit. — AC: the user reports both `[user]`

### Won't Have (this iteration)

- A change to what any skill or agent does beyond FR1 to FR3, or to a parsed form, auditor check number or step number.
- Moving `do`'s **Signals** or **Finishing** out of `do/SKILL.md`: 130 of the 158 epics with 0.22.0 or later stories, across twelve repositories here, recorded a signal (counted 2026-12-26), so most runs would load them anyway.
- Rewording rules to shorten them (spec 58 did that), or pruning overlay rules.
- Editing other repositories' overlays; each moves on its own `library learn`.

## Non-Functional Requirements

- **NFR1**: By `wc -c`: `test-runs.md` at most 10,900 (19,498); `artifacts.md` at most 22,800 (26,273); `do/SKILL.md` at most 43,600 (45,230). What an audit of an ordinary story reads is at most 55,000 (86,523), and what an ordinary `do` run reads at most 93,000 (121,828, `signals.md` and `agents/auditor.md` aside, which a run that writes a signal and every run also read), both with this repository's overlays as FR3's script leaves a copy of them. A ceiling that cannot be met without losing a rule is `Not met`, never a reason to cut one.
- **NFR2**: Text that moves is word for word, but for the file or label a cross-reference names. Every unit (a sentence, a bullet, a fenced line, a table row) of each plugin file this spec edits, as at 62f52a1, is in its expected file, as many times as before, or is listed with its old and new text and its reason.
- **NFR3**: No added sentence records history (`CLAUDE.md`, "A SKILL.md is not a change log").
- **NFR4**: The tests of cpm-next, cpm-next-models, cpm-next-progress and whats-next pass, 185 or more in all, and `claude plugin validate cpm-next` and `claude plugin validate .` give no new warning.

## Architecture Decisions

### AD1: Provenance in one file beside the overlays
One `sources.md` for the five overlays, keyed by overlay and title. The recurrence check searches all five for one signal, so one file is one read. Its first writer is whichever comes first under 0.29.0: `do` acting on the user's answer, or `library learn`, by its script or by a new rule. The move is a script because `library` runs on Sonnet and pro-wave alone holds some 18,000 bytes of references, which retyping could lose. Rejected: a file per overlay (five reads); dropping provenance (a promoted signal could no longer find its rule); telling readers to skip the lines (a file is read whole).

### AD2: On-demand files keep their headings' names
**Before the first story**, **Scope and finish line** and **Signals** stay in `do/SKILL.md` with pointers, since overlay rules in other repositories name `do`'s headings as their `**Step**`. No overlay on this Mac names a heading of `test-runs.md`. Moved sections keep their bold labels, so a reference changes only its file name.

### AD3: This repository's overlays move last
The `do` that builds this spec is the installed 0.28.0, whose recurrence check reads only inline `**Source**` lines. Moving them earlier would make every promoted signal look unmarked, so they move by `library learn` after 0.29.0 is installed, which also tries the route for real.

### AD4: The small-change block moves
Spec 58 kept it in place for "little saving" (its AD3). The user chose to move it (2026-12-26): it costs one pointer, and every run on an epic is spared it.

## Scope

### In Scope
`cpm-next/shared/` (`artifacts.md`, `test-runs.md`, the new `full-runs.md` and `signals.md`); `cpm-next/skills/do/` (`SKILL.md`, `watch.md`, `worktree.md`, `repeats.md`, `independent-tests.md`, `browser.md`, the new `resume.md` and `small-change.md`); `cpm-next/skills/library/SKILL.md`, its new `move-sources.sh` and test, `cpm-next/skills/status/SKILL.md`, `cpm-next/agents/auditor.md`, and any other skill or agent file whose reference names a moved place; the documents and versions in FR8.

### Out of Scope
The mods' code, `cpm-next/hooks/`, what the auditor's checks ask, `party`, `scout`.

## Testing Strategy

`claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, with `claude plugin validate cpm-next` and `claude plugin validate .`. The kit loads only a plugin's own modules and `claude-code`, so it cannot start a script (probed 2026-12-26: `cannot import`). FR3's `[unit]` criteria run by `node --test 'cpm-next/skills/library/*.test.mjs'`: the kit collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26). The other changes are instructions, proved `[manual]` in three ways, with their scripts and cases in `{git common dir}/cpm-next/checks/68/`:

- **The unit check** (NFR2). A script splits each edited file at 62f52a1 into units and looks for each in the file expected to hold it, counting repeats, and prints old beside new for each it does not find. Controls, each on a copy: a sentence dropped; one condition dropped from a sentence whose cross-reference also changed; a unit put in the wrong file; one of two identical units dropped.
- **The reference check** (FR10). A script lists every bold label used as a reference with the file it resolves to, and every mention of a plugin file with no label, for reading by hand. Controls, each on a copy: a bare **A pass** left in `test-runs.md`; **Split runs** still named in `test-runs.md`; a pointer without its read-again clause.
- **Walks.** Each case below is given to a fresh subagent with `do/SKILL.md` (or the skill named), the contract and the paths a real run is given. It follows pointers itself, over the 62f52a1 text and the new text, and returns the fields written, the runs, the audits, the statuses and the **Needs you** items; the files it opened, in order, are read from its transcript. A walk passes when both texts give the same outcome, but for the differences FR1 to FR3 make on purpose, listed beside its case before it runs, and the new one opens each file its row names before the decision that needs it, and none its row excludes. A new-text run that misses a required file fails with no retry; any other mismatch is run once more and counts if it repeats. Control: for each new file, one of its walks over a copy with every mention of it removed does not open it.

| Case | Opens | Does not open |
|---|---|---|
| A1 a candidate accepted: a new rule | `repeats.md`, `signals.md`, `sources.md` | |
| A2 a rewording, of a moved rule and of an inline one | the same | |
| A3 a retirement, then a new rule of the same title | the same | |
| A4 a repeat whose match is a promoted signal, by a plain reference, one with no story and one with `(Stories …)` | `sources.md` | |
| A5 the same, its rule gone from the overlay | `sources.md` | |
| A6 a `status` report over moved, inline and mixed overlays | | `sources.md` |
| A7 a repeat whose match is a promoted signal named by an inline line, in an overlay not yet moved | | |
| A8 a rerun after a rule's entry was written and the rule was not, and the reverse | `signals.md`, `sources.md` | |
| A9 a signal that matches a rule directly by `**Class**` | | `sources.md` |
| A10 a repository's first `library learn`, with no `docs/overlays/` | `signals.md` | |
| A11 a `library learn` whose script exits 1 | | |
| B1 an ordinary story, its reference already pinned | | `full-runs.md` |
| B2 a story that closes its spec, and one for which a recorded full run stands | `full-runs.md` before the audit | |
| B3 a batch of two, one closing the spec, the other finishing first | `full-runs.md` before fan-out | |
| B4 a small change, with its audit | `full-runs.md`, by `do` and the auditor | |
| B5 a failing deferred run and its scoped round | `full-runs.md`, by `do` | by the auditor |
| B6 a worktree batch whose stories share a file, one fixed after its sibling's audit | `worktree.md` | |
| B7 an audit of an ordinary story | | `full-runs.md`, `watch.md`, `signals.md` |
| C1 a spec's first story, with a reference to take and with one to reuse | `watch.md`; `full-runs.md` only when one is taken | |
| C2 a worktree subagent whose targeted run fails in a pre-existing test | `test-runs.md` | |
| D1 a story `In Progress` with some evidence, and with all of it | `resume.md` | |
| D2 a `full run due` and a `fix due` story, closing the spec and not | `resume.md`, `full-runs.md` when it closes the spec | `full-runs.md` when it does not |
| D3 a blocked story, before and after its blocker is settled | `resume.md` only after | |
| D4 a small change, new and resumed | `small-change.md`; `resume.md` when resumed | |
| D5 a new story on an epic | | `resume.md`, `small-change.md` |
| E1 a story's first signal, matching nothing | `signals.md` | |
| E2 a repeat in the plugin's own repository, accepted into a discussion record | `signals.md`, `repeats.md` | |
| E3 `library learn` on two retro observations and a signal | `signals.md`, `sources.md` | |
| E4 a `plan` run that writes a `**Lessons**` line with a signal reference | | `signals.md` |

No check sees what follows a real compaction; the read-again clause is checked by the reference check only.

## Assumptions

- One release for all stages, each epic its own commit (the plan the user started, unedited). Commits and pushes stay with the user.
- A teammate on an older cpm-next who shares a moved overlay sees a promoted signal as unmarked, and may be asked about it again. An older `status` may count `sources.md` as an overlay.
- `library learn` moves provenance without asking (confirmed by the user 2026-12-26), as does `do` before a rewording the user accepted (the same day), since the script keeps every line or changes nothing.
- Users learn of the move from the upgrade note and `status`. The start-up line stays a count of items to convert.
- The references a rule gained in odd forms are kept as they stand, never normalised.
- Four bytes to a token is an estimate; the ceilings are bytes.

## Challenge
**Personas**: architect, qa (2026-12-26)

- architect / qa: a batch sibling closes before `full-runs.md` is read, and the audit prompt needs its rules first → Folded in: FR4 (read when the full run is known, and before fan-out; the waiting sentence stays), B2, B3
- architect / qa: moving **Run lengths** takes the reference's path and "pre-existing" from the auditor and a worktree subagent → Folded in: FR5, C2
- qa: references with no file beside them, and mentions with no label, break unseen → Folded in: FR10, Testing Strategy (the reference check)
- qa: most of pro-wave's references are not in the contract's form → Folded in: FR2 **References**, FR3 (byte for byte), A4
- architect: most `do` runs would read all of `sources.md`, since most signals are promoted → Folded in: FR2 **Readers** (a search, and one entry read)
- architect / qa: FR1 and FR7 disagree on where the overlay form lives → Folded in: FR1, FR7 (`signals.md`; a contract of three files)
- architect: two rules that bind readers of signals would leave with the writers' text → Folded in: FR7
- architect / qa: no pointer survives a compaction, and signal forms are needed again at **Finishing** → Folded in: FR7, FR10
- architect / qa: mixed, orphaned, duplicated and interrupted states have no answer → Folded in: FR2, FR3 **States** and **Safety**
- architect / qa: Sonnet would retype the references, and git may not hold uncommitted ones → Folded in: FR3 **Moving**, AD1, Assumptions
- architect: writing a rule and its entry "in one step" has no safe order → Folded in: FR2 **Writers**
- architect: the auditor can run a small change's suite and needs the moved rules → Folded in: FR4 (its path given for a small change), B4
- architect: `status` could no longer tell an inline line → Folded in: FR3 **Telling the user**
- architect: `resume.md` would load for stories that are not resumed → Folded in: FR6, D3
- qa: "a narrowed run moves them as well" reads two ways → Folded in: FR3 **Moving**
- qa: the sentence check passes a dropped condition, a misplaced unit, a lost twin and fenced text → Folded in: NFR2, Testing Strategy
- qa: the walks are not listed, and a retry hides a pointer missed half the time → Folded in: Testing Strategy (the table, no retry on a missed file)
- qa: the must-nots name no control → Folded in: FR2, FR4, and the stories' criteria
- qa: the overlay ceiling can't be shown before release and grows with each rule → Folded in: NFR1 (measured on a copy, within an audit's total)
- qa: the aim has no measure → Folded in: NFR1, FR8
- architect / qa: a spec's first run may load the full-run rules anyway → Folded in: Problem Summary, C1
- architect / qa: "the five source files" are not named → Folded in: NFR2 (each edited file)
- qa: the start-up line never mentions inline overlays → Rejected: every reader would pay for the line on every run to announce a move that happens once; `status` and the upgrade note say it — confirmed by the user (2026-12-26)
