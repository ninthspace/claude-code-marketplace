# Signals and overlay provenance

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Complete  
**Blocked by**: —  
**Lessons**: docs/overlays/plan.md → "A control that can actually fail" (Story 1), docs/overlays/plan.md → "The reader must actually load the rule" (Story 2), docs/overlays/plan.md → "A removal keeps the old code's duties" (Story 2), docs/overlays/plan.md → "Name every route into a procedure" (Story 3), docs/overlays/plan.md → "Every clause and every combination" (Story 4), docs/overlays/plan.md → "Prove it from what really happens" (Story 4), docs/overlays/plan.md → "Ask the runtime before writing about it" (Story 4), docs/overlays/plan.md → "Prove it from what really happens" (Story 1), docs/overlays/plan.md → "Check every fact a criterion states" (Story 5), docs/overlays/plan.md → "The reader must actually load the rule" (Story 3), docs/overlays/plan.md → "Measure before setting a limit" (Story 2), docs/overlays/do.md → "Failures leave nothing behind" (build), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## The checks exist and can fail
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: NFR2, FR10  
**Effort**: high  
**Amended**: base outcomes checked and intended differences listed, files opened taken from transcripts, fixture copies and models named (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none  
**Signal**: census-unproven — the collector read "opened" from names in commands, so a glob hid an opened file and a written reply counted as reading; the reference check passed over a label no file holds; one case was left out of a check by name ({git common dir}/cpm-next/checks/68/, skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Prove the checking tool itself" (the checking tools had no planted case for these) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: evidence-overstated — the evidence cited a reference list from an earlier version of the check, and called every impossible fixture corrected with one left (skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (the line claimed more than the file on disk) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: fix-not-carried-through — the script that `learn` runs first was in the expected outcome of two cases and not of a third (checks/68/walks/cases/E3.md, skills/do/SKILL.md The loop 4) — recurs: docs/overlays/do.md → "Carry a change everywhere" (a changed fact not carried to each case that states it) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: criteria-contradiction — a case must give the paths a real run is given and name no file it is expected to open, which two cases cannot both do (docs/epics/68-01-epic-signals-and-overlay-provenance.md, skills/review/SKILL.md 2. Review independently) — recurs: docs/overlays/review.md → "Criteria against each other and the facts" (two clauses that cannot both hold, missed by the review) — raised 2026-12-26 — promoted 2026-12-26  
**Inline change**: a walk's prompt may name a file it is expected to open where the real run's caller gives its path: `test-runs.md` in C2, `full-runs.md` in B4-audit (2026-12-26)  
**Audit**: pass (2026-12-26), 8 findings fixed  

**Acceptance Criteria**:

- The unit check, run on an unchanged copy of the base text against itself, lists nothing; on four copies it lists the planted loss: a sentence dropped, one condition dropped from a sentence whose cross-reference also changed (old and new text shown), a unit moved to the wrong file, and one of two identical units dropped. Indentation alone is no difference. Its units include sentences, bullets, fenced lines and table rows, shown by one planted loss of each kind `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/unit_check.py` over the base copy against itself lists 0 of 1524 units; `unit_controls.py` plants one loss in each fresh copy and all are listed, with the old text and the nearest new one (`unit_controls.out`): a sentence dropped, a condition dropped beside a changed cross-reference, a unit in the wrong file, one of two twins, a bullet, a fenced line, a table row and one word; a changed indentation lists nothing — red: n/a — manual
- The reference check lists every bold label the plugin's skills, agents and shared files use as a reference with the file it resolves to, and every mention of a plugin file with no label. On copies of the base text it reports a bare label whose section was moved to another file, a label named in a file that no longer holds it, and a pointer to an on-demand file with its read-again clause cut; the base text's own failures, if any, are recorded before any edit `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/ref_check.py` lists 215 references with the file each resolves to, 24 more with what each names, settled by hand reading in `ref_accepted.tsv`, 16 bold words that name no section with what each is (`ref_emph.tsv`), and 95 mentions of a file (`base-refs.txt`); any other bold label no file holds is a failure. `ref_controls.py` reports each planted fault on its own copy (`ref_controls.out`): the bare **A pass** left behind, **Split runs** still named in `test-runs.md`, the read-again clause cut from the `watch.md` pointers, a `full-runs.md` pointer planted for an ordinary story's auditor, the heading **Split runs** reworded, and two labels said to be in a file that lacks them. The base text's own five failures are in `base-ref-failures.txt`, written before any edit — red: n/a — manual
- Each case in the spec's table is written to a file that states the documents and paths a run is given, and names no file it is expected to open (but in C2 and B4-audit, whose real callers give the path), no expected outcome and no case name. Walks run on fixture copies, with test runs and audits simulated by stated results, on the model the skill runs on (`library` on Sonnet, `status` on Haiku, the rest on Opus). The files a walk opened are read from its transcript's tool calls, not from its own account `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/cases/` holds 38 case files with fixtures and prompt; `make.py write` reads each prompt as built over the new text and finds a case's name in none and a file it must open in the two the criterion names; models in each file (`library` Sonnet, `status` Haiku, the rest Opus); every walk runs on a fresh copy (`runs.tsv`). `collect.py` tells the files opened by distinctive pieces of their lines in what the transcript's tool calls returned, never by a name in a command (`out/`); `collect_controls.py` plants nine transcripts whose reading is known, a glob, an over-long command, lines cut short, a written reply and a file the walk wrote itself among them, and it judges each right (`collect_controls.out`) — red: n/a — manual
- Each case that the base text can run has its base outcome recorded once, by a fresh subagent; checked against the rule's text before it is recorded. Beside each case stands every difference FR1 to FR3 make on purpose (where a source line is written in A1 to A3), and a case the base text cannot run (one over a moved rule, a `sources.md` or the script) gives the outcome the spec requires `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/base-outcomes.md`: the 31 cases the base text can run, one outcome each by a fresh subagent, with the rule each was checked against; the last paragraph names the seven whose first walk was set aside and why. The seven other cases give the outcome the spec requires, and every case file its intended differences — red: n/a — manual

### The two scripts and their controls
**Task**: 1.1  
**Description**: Write the unit check and the reference check, and run each control on a copy  
**Status**: Complete  

### The cases and the base outcomes
**Task**: 1.2  
**Description**: Write the cases of the spec's table and record each base outcome  
**Status**: Complete  

---

## Signal and overlay-writing forms have their own file
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR7, FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: the kept rules named as exceptions, the control removes every route, ceilings for this story (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/signals.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/repeats.md → deferred full run; cpm-next/skills/library/SKILL.md → deferred full run  
**Audit**: pass (2026-12-26), 1 findings fixed  
**Signal**: evidence-overstated — the evidence called a walk passed that missed a file its row names, and said another story runs it again though no criterion there did (skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (the line claimed more than its run shows) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: criteria-contradiction — the story asks a walk to pass whose row names a file only a later story brings (docs/epics/68-01-epic-signals-and-overlay-provenance.md, skills/review/SKILL.md 2. Review independently) — recurs: docs/overlays/review.md → "Criteria against each other and the facts" (a criterion that cannot hold beside the story order, missed by the review) — raised 2026-12-26 — promoted 2026-12-26  
**Inline change**: E3 is walked on the inline fixture here and again in Story 3, since `sources.md`, which its row in the spec's **Testing Strategy** names, comes with that story (2026-12-26)  

**Acceptance Criteria**:

- `cpm-next/shared/signals.md` holds the contract's **Signals** and **Discussion record from `do`**, and the entry form and the **Class**, **Added**, **Source**, **Reworded** and retirement rules of **Overlays**; `artifacts.md` holds none of them but the three rules of **Signals** the next criterion names, which stand there and not in `signals.md`. The unit check lists nothing but recorded units: changed cross-references, and the opening and rows the third criterion changes `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/unit_check.py` over the base text and this one, with the four moved ranges in `moves.tsv`, lists 0 of 1512 units after the 24 recorded in `units.md`, each with its old and new text and the reason `reasons.tsv` gives; the three rules the next criterion names stand in `artifacts.md` **Fields on the epic header** and not in `signals.md` — red: n/a — manual
- `artifacts.md` keeps, once each: what an overlay is, how a `**Step**` is read with the build steps, **Precedence**, **Readers** and **Report lines**; and in **Fields on the epic header** the signal reference form, how an old-form signal is read, and that a signal which never recurs is not context. The auditor, the test-writer, `plan`, `review` and `status` need no other text about overlays or signals, shown by listing each use in their files with the line of `artifacts.md` that answers it `[manual]`
  - Evidence: `cpm-next/shared/artifacts.md` lines 186 to 210, each rule there once (the unit check counts repeats); `{git common dir}/cpm-next/checks/68/uses.md` lists every line of the five files that names an overlay or a signal with what answers it: `artifacts.md`, but for `status`'s marks and what `learn` collects, which `status` states or `library` does — red: n/a — manual
- The contract's opening says it is three files and who reads each, and **Where things live** has a row for `signals.md`; every "the contract's {form}" in the plugin resolves to one of the three `[manual]`
  - Evidence: `cpm-next/shared/artifacts.md:3` and the row at line 21; `ref_check.py cpm-next` resolves every bold label said to be the contract's to one of the three files, its five failures being the base text's own (`base-ref-failures.txt`) — red: n/a — manual
- `library/SKILL.md`'s opening says which file defines what. `do` has one full pointer to `signals.md`, before it writes a signal, `repeats.md` names it before an overlay rule or a discussion record is written, and `library` **Learn** before **1. Collect**; the full pointers say to read it again if it is not in context `[manual]`
  - Evidence: `cpm-next/skills/library/SKILL.md:10` and `:44`, `do/SKILL.md:163`, `do/repeats.md:29`; the reference check's `ptr` line gives two full pointers, `do`'s and `library`'s, each with its read-again clause — red: n/a — manual
- Walks E1 to E4 pass, E3 on the inline fixture, `sources.md` being Story 3's; control: E1 over a copy with every mention of the file that the reference check lists removed, `do`'s pointer and the contract's row and opening among them, does not open it `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `s2`: the four give the base outcomes, E1, E2 and E3 open `signals.md` first and E4 does not; E1 over a copy `unname.py` took every mention out of (it fails if one is left) does not open it. E1 to E3 were walked again after `signals.md` changed; E4 and the control opened no changed file. E3 opened no `sources.md`, which its row also names and Story 3 brings; Story 3's walks hold it to that — red: n/a — manual
- By `wc -c`, `artifacts.md` is at most 23,200 bytes (22,453 after the move) and `do/SKILL.md` at most 45,500 (45,230 before) `[manual]`
  - Evidence: `wc -c`: `artifacts.md` 23,190, `do/SKILL.md` 45,319 — red: n/a — manual
- No line the story adds to the plugin records history, read through line by line `[manual]`
  - Evidence: the added lines `record.py` prints and `git diff` shows, read through line by line: each says what a file holds, who reads it or when; none says what was moved or changed — red: n/a — manual

### Move the text
**Task**: 2.1  
**Description**: Create `signals.md`; edit `artifacts.md`  
**Status**: Complete  

### Point to it
**Task**: 2.2  
**Description**: `do/SKILL.md` **Signals**, `repeats.md`, `library/SKILL.md`, and each reference the reference check lists  
**Status**: Complete  

---

## Provenance is written and read beside the overlays
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 2, Story 4  
**Satisfies**: FR1, FR2, FR3, FR10, NFR1  
**Effort**: high  
**Amended**: writing routes given per writer, every matching entry read, retirement order, walks A7 to A9, unit check, ceilings, `do` runs the script before a rewording by the user's decision, so blocked by Story 4 (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Amended**: A4's control takes the file away, not its mentions, since a walker finds the file in the project's own listing (2026-12-26) — cited: probe: A4 four times over a copy with every mention of `sources.md` removed → each opened the file and matched its rules  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/shared/artifacts.md → deferred full run; cpm-next/shared/signals.md → deferred full run; cpm-next/skills/do/SKILL.md → deferred full run; cpm-next/skills/do/repeats.md → deferred full run; cpm-next/skills/library/SKILL.md → deferred full run  
**Audit**: pass (2026-12-26), 2 findings fixed  
**Signal**: criteria-contradiction — A4's control asked for an outcome the walked project cannot give, and E3's file had no walk criterion here (docs/epics/68-01-epic-signals-and-overlay-provenance.md, skills/review/SKILL.md 2. Review independently) — recurs: docs/overlays/review.md → "Criteria against each other and the facts" (a criterion the facts contradict, missed by the review) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: case-unhandled — the marks were tied to two files being written, which an answer that changes plugin text, a decline and a retirement never do (cpm-next/skills/do/repeats.md, skills/do/SKILL.md The loop 2) — recurs: docs/overlays/do.md → "Walk the states and routes" (routes into the changed sentence were not walked) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: census-unproven — the tool that writes the record of changes gave one unit another's reason, and the count was trusted (skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Prove the checking tool itself" (no control had a change the tool must refuse to explain) — raised 2026-12-26 — promoted 2026-12-26  
**Amended**: E3 added to the walks, with the `sources.md` its row names; Story 2 walks it without (2026-12-26) — cited: docs/specifications/68-spec-less-text-per-run.md:128  

**Acceptance Criteria**:

- `signals.md` gives the overlay entry (heading, `**Step**`, `**Class**`, `**Added**`, the dated `**Reworded**` line only on a reworded rule, text) and the `sources.md` entry, as FR1 has them; the contract's **Where things live** and **Overlays** name `sources.md`, its writers and its only readers `[manual]`
  - Evidence: `cpm-next/shared/signals.md` lines 24 to 55: the entry, the `sources.md` entry, and when the rule has a dated line; `artifacts.md:18` (the row), `:191` (its only writers and readers) and `:206` (the readers table) — red: n/a — manual
- `repeats.md` says what is written to each file, and in what order, for a new rule, a rewording, a narrowing and a retirement, and `library` **Learn** for a new rule and for a rule already held whose entry is missing; both for a title already used and for one whose entry has no rule. A rule and its entry are written entry first; a retirement deletes the rule first, since an entry with no rule already counts as no rule while a rule with no entry has lost its references `[manual]`
  - Evidence: `do/repeats.md:31` to `:36`: a new rule, a title used, an entry with no rule, a rule whose entry is missing, a retirement (rule first), a rewording or narrowing (entry first), and `:40`, the marks, a chosen option's only once all it writes or deletes is done; `library/SKILL.md:59` to `:62` for **Learn** — red: n/a — manual
- `do` **Signals** and `repeats.md` say when `sources.md` is opened, that it is searched for the signal's path and only the entries whose reference matches are read, that of several the rule describing the same failure is taken and then the contract's precedence, how a reference with no story and one with a list of stories match, and that an entry with no rule counts as no rule `[manual]`
  - Evidence: `do/SKILL.md:170`, from "For such a match alone": when the file is opened, the search and the entries read, a reference with no story or a list of them, several rules, an entry with no rule; `do/repeats.md:21`, the retired rule's signal, points to it — red: n/a — manual
- An inline `**Source**` or `**Reworded**` line is read as written by **Precedence** and the recurrence check, wherever it stands in its entry: the contract's **Precedence** says so for the date and `do` **Signals** for the references. Before `do` rewords a rule with inline lines, `repeats.md` has it run `move-sources.sh`, and reword nothing when that exits 1; a retired rule takes its inline lines with it. A2 is walked for both `[manual]`
  - Evidence: `artifacts.md:195` (**Precedence**, by the date), `do/SKILL.md:170` (the references, wherever they stand), `do/repeats.md:36` (the script first, nothing reworded on exit 1) and `:34` (a retirement takes the inline lines); walks A2-moved and A2-inline in `walks/new-outcomes.md`, the second running the script before it reworded — red: n/a — manual
- Walks A1 to A5, A7 to A9 and E3 pass, A4 with a constructed reference of each form pro-wave's overlays use and with one reference held by two rules; control: A4 over the same text and project with no `docs/overlays/sources.md` treats each of the four signals as unmarked `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `s3`: the eleven walks give their case's required outcome, each opening every file its row names and none it excludes, as do E2 (a discussion record) and A1-decline, which the marks also cover; the reference forms and the two rules sharing one are in `walks/cases/A4.md`. Control `A4-nofile`: all four signals go from case 1 to case 4 — red: n/a — manual
- The unit check over `repeats.md`, `do/SKILL.md`, `library/SKILL.md` and `artifacts.md` lists only recorded units `[manual]`
  - Evidence: `unit_check.py` lists 0 units after the 59 recorded in `units.md`, 36 of them under this story (one was Story 2's, changed again); `record.py` finds none without a reason, and refuses a planted sentence that only resembles a recorded one — red: n/a — manual
- By `wc -c`, `artifacts.md` is at most 23,700 bytes and `do/SKILL.md` at most 46,000 `[manual]`
  - Evidence: `wc -c`: `artifacts.md` 23,663, `do/SKILL.md` 45,876 — red: n/a — manual

### The forms
**Task**: 3.1  
**Description**: `signals.md`, `artifacts.md`  
**Status**: Complete  

### The writers and the reader
**Task**: 3.2  
**Description**: `repeats.md`, `do/SKILL.md` **Signals**, `library/SKILL.md`  
**Status**: Complete  

---

## A script moves inline provenance and loses none
**Story**: 4  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR3  
**Effort**: high  
**Independent tests**: cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs a1fcca2b2620, cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/overlays.mjs 650e377ccd99, cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/stand-in.mjs ebbd2c91bdfb, cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs 149af85caa82, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs 879a9ea1c0b8, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs fbb725db0c4f (2026-12-26)  
**Amended**: the boundary, output, exit codes and layout named; seams for a bad move and an interruption; rule text compared too; odd inputs listed; tests as `.test.mjs`; blocked by nothing (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Probed**: macOS `awk` 20200816 keeps UTF-8, invalid UTF-8, CR and 200,000-character lines byte for byte → it does, but it adds a missing final newline and drops the rest of a line after a NUL byte (`awk '{print}'` compared with `cmp` and `xxd`); a title with a backslash reaches awk unchanged through `-v` → `-v` turns `\t` into a tab, `ENVIRON` keeps it (both printed); `mv` refuses to replace an unwritable file → with standard input not a terminal it replaces it and exits 0 (`chmod 444`, then `mv`); an `mv` placed first on `PATH` is the one a script calls → it is (`PATH={dir}:$PATH sh -c 'mv a b'`); `cp -p` and then `cat > ` keep a file's mode → 640 kept (`ls -l`); `tr -d '\000\r'` and `cmp` show a NUL or CR → they do (2026-12-26)  
**Test run**: 3 (0 full, 3 targeted) — targeted — node --test 'cpm-next/skills/library/*.test.mjs': 59 passed, 0 failed in 6s — tree 15007c30f4778e7efb32f7dccca894e23b553c51 — cpm-next/skills/library/move-sources.sh → cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources.test.mjs; cpm-next/skills/library/move-sources.awk → cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources.test.mjs; cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/harness.mjs → cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources.test.mjs; cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/overlays.mjs → cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs, cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs; cpm-next/skills/library/fixtures/68-01-epic-signals-and-overlay-provenance-4/stand-in.mjs → cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs; cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs → cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs; cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs → cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs; cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs → cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs; cpm-next/skills/library/move-sources.test.mjs → cpm-next/skills/library/move-sources.test.mjs  
**Audit**: pass (2026-12-26)  

**Acceptance Criteria**:

- **Boundary.** `sh {path}/move-sources.sh {directory}` calls `move-sources.awk` beside it for the move and compares the result itself. It exits 0 when it finishes, rules left inline included, and 1 with `move-sources: {reason}` on standard error otherwise. Standard output holds, in overlay order, `left inline: {overlay} → {title}: two rules share this title, rename one` for each such rule and `no rule: {overlay} → {title}` for each entry with no rule, then the last line `{n} moved, {n} merged, {n} untouched, {n} left inline`, whose counts add up to the rules in the overlays (merged: it already had an entry) `[unit]`
  - Evidence: five overlays in every state end with the right overlays, entries, order and output, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:22 — red: Expected values to be strictly equal: + '1 moved, 7 merged, 1 untouched, 2 left inline' - '7 moved, 1 merged, 1 untouched, 2 left inline' with mutation of cpm-next/skills/library/move-sources.awk:162: `moved` and `merged` printed in each other's place
- **What moves.** From `plan.md`, `do.md`, `review.md`, `auditor.md` and `test-writer.md`, every line starting `**Source**:`, and every line starting `**Reworded**:` with text after its date, moves byte for byte under `## {overlay name} → {rule title}` in `{directory}/sources.md`, whether it stands above or below the rule's text and whatever form its references take. The fixture has the contract's form, one with no story, `(Story 7)`, `(Stories 9, 12, 13)`, a quoted heading, and a rule with a `**Reworded**` line and no `**Source**` `[unit]`
  - Evidence: every form of reference moves byte for byte, from above or below the text, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:32 — red: do.md: + '**Reworded**: 2026-04-05 (Stories 9, 12, 13)' - '**Reworded**: 2026-04-05' with mutation of cpm-next/skills/library/move-sources.awk:27: a rewording moves only when it holds the word `Story`
- **`sources.md`.** It opens with `# Overlay sources`; entries stand in the order plan, do, review, auditor, test-writer and then the rules' order, one blank line between them; in an entry the `**Source**` line comes first, then `**Reworded**` lines in the order found, lines already there before added ones `[unit]`
  - Evidence: in an entry the source line comes first, then rewordings as found, whatever their order inline, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:107 — red: Expected values to be strictly deep-equal: the `**Source**` line stands after the `**Reworded**` lines with mutation of cpm-next/skills/library/move-sources.awk:82: the inline rewordings added before the source line
- **What stays.** Every other line of a moved overlay keeps its bytes and place, blank lines left behind included, but for the date line `**Reworded**: {YYYY-MM-DD}`, which replaces an existing one or follows `**Added**`, and which a rule with no `**Reworded**` line does not get; a missing final newline may be added. A `## ` or field-like line inside a fenced block is rule text. File modes are kept. Control: a copy that drops a blank line fails `[unit]`
  - Evidence: the date line replaces an existing one where it stands, and otherwise follows Added, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:186 — red: plan.md: the added `**Reworded**: 2026-05-25` stands after `**Class**`, not after `**Added**` with mutation of cpm-next/skills/library/move-sources.awk:106: the date line written one line later
  - Evidence: every other line keeps its bytes and place, blank lines included, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:134 [control] — red: Expected values to be strictly equal: the blank line under `## Many blank lines` is missing with mutation of cpm-next/skills/library/move-sources.awk:105 and cpm-next/skills/library/move-sources.sh:115: blank lines of a moved rule skipped, and the script's own comparison of text passed over
- **Rules kept apart.** Rules in different overlays with the same title, class, dates and text each keep their own entry; control: a copy that keys on the title alone fails `[unit]`
  - Evidence: rules alike in all but their overlay each keep their own entry, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:316 — red: plan.md: + '**Source**: docs/epics/50-01-epic-a.md → Story 1 → identity-key' (left inline) with mutation of cpm-next/skills/library/move-sources.awk:39: every rule keyed under `do`
  - Evidence: rules alike in all but their overlay each keep their own entry, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:316 [control] — red: plan.md: + '**Source**: docs/epics/50-01-epic-a.md → Story 1 → identity-key' (left inline) with mutation of cpm-next/skills/library/move-sources.awk:39: rules keyed on the title alone
- **Merging.** A rule with an entry and inline lines ends with every distinct line once (lines that differ in any byte are distinct), two rewordings of one date both kept, and its date line at the latest of its `**Reworded**` dates in the entry, inline and on the date line; control: a copy that takes the last date fails, on a fixture whose latest is not last. Two rules of one title in an overlay stay inline, whether or not an entry has that title `[unit]`
  - Evidence: merging keeps every distinct line once, those of the entry first, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:373 — red: Expected values to be strictly deep-equal: + '**Source**: docs/epics/52-01-epic-a.md → Story 1 → spec-drift' a second time with mutation of cpm-next/skills/library/move-sources.awk:71: a line already in the entry added again
  - Evidence: a merged rule's date line is the latest of its dates: inline, cpm-next/skills/library/move-sources-moves-68-01-epic-signals-and-overlay-provenance-4.test.mjs:417 [control] — red: plan.md: + '**Reworded**: 2025-12-31' - '**Reworded**: 2026-01-02' with mutation of cpm-next/skills/library/move-sources.awk:31: the last date taken, not the latest
- **A second run** changes no file, shown by content and modification time; control: with one inline line planted between the runs, it changes the two files concerned `[unit]`
  - Evidence: a second run changes no file, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:20 — red: Expected values to be strictly deep-equal: + mtime: '1798293856688546962' - mtime: '981173106000000000' with mutation of cpm-next/skills/library/move-sources.awk:151 and cpm-next/skills/library/move-sources.sh:120: `sources.md` written though nothing moves, and an unchanged file replaced
  - Evidence: control: one inline line planted between the runs changes that overlay and sources.md, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:31 [control] — red: Expected values to be strictly deep-equal: + [] - [ 'do.md', 'sources.md' ] with mutation of cpm-next/skills/library/move-sources.awk:124: a rule that already has an entry counted as untouched
- **Its own check.** Before it replaces any file it compares each rule's provenance lines, and each overlay's other lines less the date lines, before and after, and on a difference or a failed command it exits 1 with every file in the directory as it was. Tested by copying the script beside a stand-in `move-sources.awk` whose output lacks one provenance line, and one whose output lacks one line of rule text `[unit]`
  - Evidence: a move whose output lacks a source line is refused, with every file as it was, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:61 — red: exit 0: 0 !== 1 with mutation of cpm-next/skills/library/move-sources.sh:114: the comparison of provenance lines passed over
  - Evidence: a move whose output lacks a line of rule text is refused, with every file as it was, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:65 — red: exit 0: 0 !== 1 with mutation of cpm-next/skills/library/move-sources.sh:115: the comparison of the other lines passed over
- **Interruption.** `sources.md` is put in place with `mv` before any overlay, each overlay with its own `mv`. With an `mv` first on `PATH` that fails on its second call, on its third, and so on to its last, every provenance line is still in the directory's files, and the next ordinary run ends with the files an uninterrupted run gives. Working files are in `{directory}/.move-sources.tmp/`, which a run removes when it ends and when it finds one at its start; control: a copy that replaces overlays first fails `[unit]`
  - Evidence: a run stopped at its second mv or any later one loses no line, and the next run completes it, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:101 — red: mv 2: every provenance line is still there: - '**Source**: docs/epics/11-01-epic-alpha.md → Story 3 → check-cannot-fail, …' with mutation of cpm-next/skills/library/move-sources.sh:118: `sources.md` replaced after `plan.md`
  - Evidence: a run stopped at its second mv or any later one loses no line, and the next run completes it, cpm-next/skills/library/move-sources-safety-68-01-epic-signals-and-overlay-provenance-4.test.mjs:101 [control] — red: mv 2: every provenance line is still there: - '**Source**: docs/epics/11-01-epic-alpha.md → Story 3 → check-cannot-fail, …' with mutation of cpm-next/skills/library/move-sources.sh:118: every overlay replaced before `sources.md`
- **Odd inputs.** No overlays, some of the five, no inline lines, a path with spaces and a title with a backslash finish with exit 0, and a sixth file keeps its bytes and modification time (control: a copy that rewrites it fails). A missing argument, a missing directory, an unreadable or unwritable overlay, a symlinked overlay, an overlay holding a CR or NUL byte, and a `sources.md` with no header or two entries of one name each exit 1, naming the cause, with nothing changed `[unit]`
  - Evidence: an overlay with one CR in its text is refused, with nothing changed, cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs:92 — red: exit 0: 0 !== 1 with lines undone in cpm-next/skills/library/move-sources.sh:87
  - Evidence: a sixth file keeps its bytes and modification time, and gives sources.md nothing, cpm-next/skills/library/move-sources-inputs-68-01-epic-signals-and-overlay-provenance-4.test.mjs:56 [control] — red: Expected values to be strictly deep-equal: + mtime: '1798293861342479300' - mtime: '981173106000000000' with mutation of cpm-next/skills/library/move-sources.sh:123: every `.md` file in the directory written again
- Run on copies of this repository's overlays and of pro-wave's (`/Users/chris/Work/git/pro-wave/docs/overlays/`, read only), it leaves the sorted list of (overlay, title, provenance line) the same, a line holding only a date left out, by a comparison made without the script's own code; the count of `**Source**` lines is that of the copy before the run, at least 38 here `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/real_copies.py`, a comparison in Python that shares no code with the script, over fresh copies: this repository's overlays 38 `**Source**` lines before and after, 38 triples the same, none left inline; pro-wave's 35 and 35, 83 triples the same; the overlays of three more repositories here the same (14, 5 and 3 rules), and a second run on each moves nothing (`real_copies.out`). With one character cut from a line of each `sources.md` after the run (`--control`), it reports a difference on all five (`real_copies_control.out`) — red: n/a — manual

The controls that change a copy of the script, other than the stand-in `move-sources.awk` and `mv`, are the red pass's mutations: the independent tests supply the fixtures that make them fail. The tests are written as `cpm-next/skills/library/{name}.test.mjs`.

### The script
**Task**: 4.1  
**Description**: POSIX `sh`, `awk` and the file utilities (`mkdir`, `mv`, `cp`, `cmp`, `rm`), run with macOS's `awk`; every command's status checked  
**Status**: Complete  

### The checks on real copies
**Task**: 4.2  
**Description**: Compare the list before and after on both copies  
**Status**: Complete  

---

## `library learn` runs the move and `status` asks for it
**Story**: 5  
**Status**: Complete  
**Blocked by**: Story 3  
**Satisfies**: FR3, FR2  
**Amended**: a repository's first `learn` skips the script, the error path stops before Collect, `status`'s test given, walks A10 and A11 (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 0 (0 full, 0 targeted) — none — cpm-next/skills/library/SKILL.md → deferred full run; cpm-next/skills/status/SKILL.md → deferred full run  
**Audit**: pass (2026-12-26), 3 findings fixed  
**Signal**: case-unhandled — the Done when row and two report lines took the script to have run in every `learn`, though a repository's first one skips it (cpm-next/skills/library/SKILL.md, skills/do/SKILL.md The loop 2) — recurs: docs/overlays/do.md → "Walk the states and routes" (the skipping route was not walked through every sentence it bears on) — raised 2026-12-26 — promoted 2026-12-26  
**Signal**: evidence-overstated — a control run that showed no difference, and the change made to its copy after it, were left out of the record (skills/do/SKILL.md The loop 3) — recurs: docs/overlays/do.md → "Evidence claims only what is shown" (a difference between runs not reported) — raised 2026-12-26 — promoted 2026-12-26  

**Acceptance Criteria**:

- `library` **Learn** runs the script before **1. Collect**, for every overlay, with no question, in a whole run, a run narrowed to a path or keyword, and a run with nothing to collect, and skips it when `docs/overlays/` does not exist, which is a repository's first `learn`. It reports what the script printed, a rule to rename included, and on exit 1 it stops before **1. Collect**, writing and deleting nothing, and says why. The **Done when** row and "With nothing to collect, say so and stop" agree with it `[manual]`
  - Evidence: `library/SKILL.md:42` to `:45`: before **1. Collect** in every run, asking nothing, skipped with no `docs/overlays/`, the script's report given, stopped on exit 1; `:47`, nothing to collect; the **Done when** row and the report line, `:19` and `:74`; walks A10, A11 and A12 show the three routes — red: n/a — manual
- The path it gives resolves from this skill's directory, shown by running the script from a copy of the plugin folder outside this repository, in a scratch repository holding a copy of some overlays `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/path-from-copy.out`: run from a copy of the plugin under a folder with a space in its name, over copies of this repository's `do.md` and `review.md`, exit 0, no inline line left — red: n/a — manual
- `status/SKILL.md` gives the test in its own text: in the five overlays, anywhere in a rule, a line starting `**Source**:`, or `**Reworded**:` with text after its date. It names each overlay with one and suggests `/cpm-next:library learn`, or, for a rule whose title another rule of that overlay shares, renaming one first. It neither counts `sources.md` as an overlay nor flags its entries `[manual]`
  - Evidence: `status/SKILL.md:30`: the five names, the test, the overlay named, the shared title; `:47`, the command; `:10`, `sources.md` left closed — red: n/a — manual
- Walk A6 passes over moved, inline and mixed overlays, and gives the same rule count with rule-like `**Step**` lines planted in `sources.md`; control: over a copy whose text counts every file in `docs/overlays/`, the count changes `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `s5`: two rules in each of three overlays, moved, inline and mixed, the same with the planted lines; control `s5-allfiles`: `sources.md` counted as a fourth, with 3 rules — red: n/a — manual
- Walks A10 and A11 pass, as does `library learn` over a scratch repository holding only a copy of cross-agent's `docs/overlays/`, with nothing to collect: it moves the lines and stops; control: over the base text it stops without moving them `[manual]`
  - Evidence: `{git common dir}/cpm-next/checks/68/walks/new-outcomes.md`, text `s5`: A10, A11, and A12, which moved cross-agent's 14 rules' lines and stopped; control: A12 over the base text stopped with nothing moved — red: n/a — manual
- The unit check over `library/SKILL.md` and `status/SKILL.md` lists only recorded units `[manual]`
  - Evidence: `unit_check.py` lists 0 units after the 72 recorded in `units.md`, 14 of them under this story — red: n/a — manual

### `library`
**Task**: 5.1  
**Description**: `library/SKILL.md` **Scope and finish line** and **Learn**  
**Status**: Complete  

### `status`
**Task**: 5.2  
**Description**: `status/SKILL.md` **Read** and **Next**  
**Status**: Complete  
