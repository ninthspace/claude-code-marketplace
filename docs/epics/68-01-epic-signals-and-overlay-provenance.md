# Signals and overlay provenance

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Pending  
**Blocked by**: —  
**Lessons**: docs/overlays/plan.md → "A control that can actually fail" (Story 1), docs/overlays/plan.md → "The reader must actually load the rule" (Story 2), docs/overlays/plan.md → "A removal keeps the old code's duties" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 3), docs/overlays/plan.md → "Every clause and every combination" (Story 4), docs/overlays/plan.md → "Prove it from what really happens" (Story 4), docs/overlays/plan.md → "Ask the runtime before writing about it" (Story 4), docs/overlays/plan.md → "Prove it from what really happens" (Story 1), docs/overlays/plan.md → "Check every fact a criterion states" (Story 5), docs/overlays/plan.md → "The reader must actually load the rule" (Story 3), docs/overlays/plan.md → "Measure before setting a limit" (Story 2), docs/overlays/do.md → "Failures leave nothing behind" (build), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## The checks exist and can fail
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: NFR2, FR10  
**Effort**: high  
**Amended**: base outcomes checked and intended differences listed, files opened taken from transcripts, fixture copies and models named (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- The unit check, run on an unchanged copy of the base text against itself, lists nothing; on four copies it lists the planted loss: a sentence dropped, one condition dropped from a sentence whose cross-reference also changed (old and new text shown), a unit moved to the wrong file, and one of two identical units dropped. Indentation alone is no difference. Its units include sentences, bullets, fenced lines and table rows, shown by one planted loss of each kind `[manual]`
- The reference check lists every bold label the plugin's skills, agents and shared files use as a reference with the file it resolves to, and every mention of a plugin file with no label. On copies of the base text it reports a bare label whose section was moved to another file, a label named in a file that no longer holds it, and a pointer to an on-demand file with its read-again clause cut; the base text's own failures, if any, are recorded before any edit `[manual]`
- Each case in the spec's table is written to a file that states the documents and paths a run is given, and names no file it is expected to open, no expected outcome and no case name. Walks run on fixture copies, with test runs and audits simulated by stated results, on the model the skill runs on (`library` on Sonnet, `status` on Haiku, the rest on Opus). The files a walk opened are read from its transcript's tool calls, not from its own account `[manual]`
- Each case that the base text can run has its base outcome recorded once, by a fresh subagent; checked against the rule's text before it is recorded. Beside each case stands every difference FR1 to FR3 make on purpose (where a source line is written in A1 to A3), and a case the base text cannot run (one over a moved rule, a `sources.md` or the script) gives the outcome the spec requires `[manual]`

### The two scripts and their controls
**Task**: 1.1  
**Description**: Write the unit check and the reference check, and run each control on a copy  
**Status**: Pending  

### The cases and the base outcomes
**Task**: 1.2  
**Description**: Write the cases of the spec's table and record each base outcome  
**Status**: Pending  

---

## Signal and overlay-writing forms have their own file
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR7, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: the kept rules named as exceptions, the control removes every route, ceilings for this story (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `cpm-next/shared/signals.md` holds the contract's **Signals** and **Discussion record from `do`**, and the entry form and the **Class**, **Added**, **Source**, **Reworded** and retirement rules of **Overlays**; `artifacts.md` holds none of them but the three rules of **Signals** the next criterion names, which stand there and not in `signals.md`. The unit check lists nothing but recorded units: changed cross-references, and the opening and rows the third criterion changes `[manual]`
- `artifacts.md` keeps, once each: what an overlay is, how a `**Step**` is read with the build steps, **Precedence**, **Readers** and **Report lines**; and in **Fields on the epic header** the signal reference form, how an old-form signal is read, and that a signal which never recurs is not context. The auditor, the test-writer, `plan`, `review` and `status` need no other text about overlays or signals, shown by listing each use in their files with the line of `artifacts.md` that answers it `[manual]`
- The contract's opening says it is three files and who reads each, and **Where things live** has a row for `signals.md`; every "the contract's {form}" in the plugin resolves to one of the three `[manual]`
- `library/SKILL.md`'s opening says which file defines what. `do` has one full pointer to `signals.md`, before it writes a signal, `repeats.md` names it before an overlay rule or a discussion record is written, and `library` **Learn** before **1. Collect**; the full pointers say to read it again if it is not in context `[manual]`
- Walks E1 to E4 pass; control: E1 over a copy with every mention of the file that the reference check lists removed, `do`'s pointer and the contract's row and opening among them, does not open it `[manual]`
- By `wc -c`, `artifacts.md` is at most 23,200 bytes (22,453 after the move) and `do/SKILL.md` at most 45,500 (45,230 before) `[manual]`
- No line the story adds to the plugin records history, read through line by line `[manual]`

### Move the text
**Task**: 2.1  
**Description**: Create `signals.md`; edit `artifacts.md`  
**Status**: Pending  

### Point to it
**Task**: 2.2  
**Description**: `do/SKILL.md` **Signals**, `repeats.md`, `library/SKILL.md`, and each reference the reference check lists  
**Status**: Pending  

---

## Provenance is written and read beside the overlays
**Story**: 3  
**Status**: Pending  
**Blocked by**: Story 2, Story 4  
**Satisfies**: FR1, FR2, FR3, FR10, NFR1  
**Effort**: high  
**Amended**: writing routes given per writer, every matching entry read, retirement order, walks A7 to A9, unit check, ceilings, `do` runs the script before a rewording by the user's decision, so blocked by Story 4 (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `signals.md` gives the overlay entry (heading, `**Step**`, `**Class**`, `**Added**`, the dated `**Reworded**` line only on a reworded rule, text) and the `sources.md` entry, as FR1 has them; the contract's **Where things live** and **Overlays** name `sources.md`, its writers and its only readers `[manual]`
- `repeats.md` says what is written to each file, and in what order, for a new rule, a rewording, a narrowing and a retirement, and `library` **Learn** for a new rule and for a rule already held whose entry is missing; both for a title already used and for one whose entry has no rule. A rule and its entry are written entry first; a retirement deletes the rule first, since an entry with no rule already counts as no rule while a rule with no entry has lost its references `[manual]`
- `do` **Signals** and `repeats.md` say when `sources.md` is opened, that it is searched for the signal's path and only the entries whose reference matches are read, that of several the rule describing the same failure is taken and then the contract's precedence, how a reference with no story and one with a list of stories match, and that an entry with no rule counts as no rule `[manual]`
- An inline `**Source**` or `**Reworded**` line is read as written by **Precedence** and the recurrence check, wherever it stands in its entry: the contract's **Precedence** says so for the date and `do` **Signals** for the references. Before `do` rewords a rule with inline lines, `repeats.md` has it run `move-sources.sh`, and reword nothing when that exits 1; a retired rule takes its inline lines with it. A2 is walked for both `[manual]`
- Walks A1 to A5 and A7 to A9 pass, A4 with a constructed reference of each form pro-wave's overlays use and with one reference held by two rules; control: A4 over a copy with every mention of `sources.md` that the reference check lists removed treats the signal as unmarked `[manual]`
- The unit check over `repeats.md`, `do/SKILL.md`, `library/SKILL.md` and `artifacts.md` lists only recorded units `[manual]`
- By `wc -c`, `artifacts.md` is at most 23,700 bytes and `do/SKILL.md` at most 46,000 `[manual]`

### The forms
**Task**: 3.1  
**Description**: `signals.md`, `artifacts.md`  
**Status**: Pending  

### The writers and the reader
**Task**: 3.2  
**Description**: `repeats.md`, `do/SKILL.md` **Signals**, `library/SKILL.md`  
**Status**: Pending  

---

## A script moves inline provenance and loses none
**Story**: 4  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR3  
**Effort**: high  
**Independent tests**: due  
**Amended**: the boundary, output, exit codes and layout named; seams for a bad move and an interruption; rule text compared too; odd inputs listed; tests as `.test.mjs`; blocked by nothing (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- **Boundary.** `sh {path}/move-sources.sh {directory}` calls `move-sources.awk` beside it for the move and compares the result itself. It exits 0 when it finishes, rules left inline included, and 1 with `move-sources: {reason}` on standard error otherwise. Standard output holds, in overlay order, `left inline: {overlay} → {title}: two rules share this title, rename one` for each such rule and `no rule: {overlay} → {title}` for each entry with no rule, then the last line `{n} moved, {n} merged, {n} untouched, {n} left inline`, whose counts add up to the rules in the overlays (merged: it already had an entry) `[unit]`
- **What moves.** From `plan.md`, `do.md`, `review.md`, `auditor.md` and `test-writer.md`, every line starting `**Source**:`, and every line starting `**Reworded**:` with text after its date, moves byte for byte under `## {overlay name} → {rule title}` in `{directory}/sources.md`, whether it stands above or below the rule's text and whatever form its references take. The fixture has the contract's form, one with no story, `(Story 7)`, `(Stories 9, 12, 13)`, a quoted heading, and a rule with a `**Reworded**` line and no `**Source**` `[unit]`
- **`sources.md`.** It opens with `# Overlay sources`; entries stand in the order plan, do, review, auditor, test-writer and then the rules' order, one blank line between them; in an entry the `**Source**` line comes first, then `**Reworded**` lines in the order found, lines already there before added ones `[unit]`
- **What stays.** Every other line of a moved overlay keeps its bytes and place, blank lines left behind included, but for the date line `**Reworded**: {YYYY-MM-DD}`, which replaces an existing one or follows `**Added**`, and which a rule with no `**Reworded**` line does not get; a missing final newline may be added. A `## ` or field-like line inside a fenced block is rule text. File modes are kept. Control: a copy that drops a blank line fails `[unit]`
- **Rules kept apart.** Rules in different overlays with the same title, class, dates and text each keep their own entry; control: a copy that keys on the title alone fails `[unit]`
- **Merging.** A rule with an entry and inline lines ends with every distinct line once (lines that differ in any byte are distinct), two rewordings of one date both kept, and its date line at the latest of its `**Reworded**` dates in the entry, inline and on the date line; control: a copy that takes the last date fails, on a fixture whose latest is not last. Two rules of one title in an overlay stay inline, whether or not an entry has that title `[unit]`
- **A second run** changes no file, shown by content and modification time; control: with one inline line planted between the runs, it changes the two files concerned `[unit]`
- **Its own check.** Before it replaces any file it compares each rule's provenance lines, and each overlay's other lines less the date lines, before and after, and on a difference or a failed command it exits 1 with every file in the directory as it was. Tested by copying the script beside a stand-in `move-sources.awk` whose output lacks one provenance line, and one whose output lacks one line of rule text `[unit]`
- **Interruption.** `sources.md` is put in place with `mv` before any overlay, each overlay with its own `mv`. With an `mv` first on `PATH` that fails on its second call, on its third, and so on to its last, every provenance line is still in the directory's files, and the next ordinary run ends with the files an uninterrupted run gives. Working files are in `{directory}/.move-sources.tmp/`, which a run removes when it ends and when it finds one at its start; control: a copy that replaces overlays first fails `[unit]`
- **Odd inputs.** No overlays, some of the five, no inline lines, a path with spaces and a title with a backslash finish with exit 0, and a sixth file keeps its bytes and modification time (control: a copy that rewrites it fails). A missing argument, a missing directory, an unreadable or unwritable overlay, a symlinked overlay, an overlay holding a CR or NUL byte, and a `sources.md` with no header or two entries of one name each exit 1, naming the cause, with nothing changed `[unit]`
- Run on copies of this repository's overlays and of pro-wave's (`/Users/chris/Work/git/pro-wave/docs/overlays/`, read only), it leaves the sorted list of (overlay, title, provenance line) the same, a line holding only a date left out, by a comparison made without the script's own code; the count of `**Source**` lines is that of the copy before the run, at least 38 here `[manual]`

The controls that change a copy of the script, other than the stand-in `move-sources.awk` and `mv`, are the red pass's mutations: the independent tests supply the fixtures that make them fail. The tests are written as `cpm-next/skills/library/{name}.test.mjs`.

### The script
**Task**: 4.1  
**Description**: POSIX `sh`, `awk` and the file utilities (`mkdir`, `mv`, `cp`, `cmp`, `rm`), run with macOS's `awk`; every command's status checked  
**Status**: Pending  

### The checks on real copies
**Task**: 4.2  
**Description**: Compare the list before and after on both copies  
**Status**: Pending  

---

## `library learn` runs the move and `status` asks for it
**Story**: 5  
**Status**: Pending  
**Blocked by**: Story 3  
**Satisfies**: FR3, FR2  
**Amended**: a repository's first `learn` skips the script, the error path stops before Collect, `status`'s test given, walks A10 and A11 (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `library` **Learn** runs the script before **1. Collect**, for every overlay, with no question, in a whole run, a run narrowed to a path or keyword, and a run with nothing to collect, and skips it when `docs/overlays/` does not exist, which is a repository's first `learn`. It reports what the script printed, a rule to rename included, and on exit 1 it stops before **1. Collect**, writing and deleting nothing, and says why. The **Done when** row and "With nothing to collect, say so and stop" agree with it `[manual]`
- The path it gives resolves from this skill's directory, shown by running the script from a copy of the plugin folder outside this repository, in a scratch repository holding a copy of some overlays `[manual]`
- `status/SKILL.md` gives the test in its own text: in the five overlays, anywhere in a rule, a line starting `**Source**:`, or `**Reworded**:` with text after its date. It names each overlay with one and suggests `/cpm-next:library learn`, or, for a rule whose title another rule of that overlay shares, renaming one first. It neither counts `sources.md` as an overlay nor flags its entries `[manual]`
- Walk A6 passes over moved, inline and mixed overlays, and gives the same rule count with rule-like `**Step**` lines planted in `sources.md`; control: over a copy whose text counts every file in `docs/overlays/`, the count changes `[manual]`
- Walks A10 and A11 pass, as does `library learn` over a scratch repository holding only a copy of cross-agent's `docs/overlays/`, with nothing to collect: it moves the lines and stops; control: over the base text it stops without moving them `[manual]`
- The unit check over `library/SKILL.md` and `status/SKILL.md` lists only recorded units `[manual]`

### `library`
**Task**: 5.1  
**Description**: `library/SKILL.md` **Scope and finish line** and **Learn**  
**Status**: Pending  

### `status`
**Task**: 5.2  
**Description**: `status/SKILL.md` **Read** and **Next**  
**Status**: Pending  
