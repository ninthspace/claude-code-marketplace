# Review: Fewer audit rounds, reds and hand-offs in `do` — epics

**Date**: 2026-11-28  
**Source**: docs/epics/61-01-epic-the-evidence-first.md, docs/epics/61-02-epic-the-rules.md, docs/epics/61-03-epic-release-0-24.md, docs/epics/61-04-epic-user-checks.md  
**Reviewers**: Ren, Bella, Tomas  
**Findings**: 31 (5 critical, 22 warnings, 4 suggestions)

## Summary

The plan holds together, but its first epic was not buildable as written: its gate contradicted FR2, its sources were still being written to, and one story held a week of data work. 61-02 graded against columns 61-01 never produced, named one place where the rules it removes appear at four, and left its word ceilings to the release story. The fixes split and pin 61-01, chain 61-02's stories with per-story budgets, and point 61-04 at an epic not yet started. Two findings wait on the user: the word ceilings, and reads outside the repository in an unattended run.

## Findings

- **[Critical]** 🔄 **Ren** / 💻 **Bella**: the gate's "FR2 leaves unaudited no fix to a file that is not exempt" contradicts FR2, which closes a follow-up audit's Warning fixes, code included, with no further audit; read literally it fails, read narrowly it misses the risk, and `do` could amend it open by citing FR2  
  → 61-01 Story 1, criterion 6: the gate must count findings after every fix FR2 leaves unaudited, and say it is never amended
- **[Critical]** 🔄 **Ren** / 💻 **Bella**: "the two repositories' `docs/epics/` at a recorded HEAD" cannot be met (cpm-pi has no commit; pro-wave has uncommitted epics), and both transcripts are still being written, so the coverage sets move  
  → 61-01 Story 1, criterion 1
- **[Critical]** 💻 **Bella**: FR10's target epic (cpm-pi 01-03) is being built now under 0.23.0  
  → 61-04 Story 1
- **[Critical]** 💻 **Bella**: no 61-02 story is bound to the NFR1 ceilings, so the release story inherits misses it cannot fix  
  → 61-02 Stories 1 to 4; 61-03 Story 1
- **[Critical]** 💻 **Bella** / 🔍 **Tomas**: the per-file ceilings sum to 879 words, short of NFR1's 900, and the stories as scoped cut about 500  
  → 61-02; spec NFR1
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: Story 1 is one story for 193 audits, 70 red passes and about 1 GB of transcripts, with no `**Effort**`  
  → 61-01 Story 1
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the cited lesson "Reproduce the baseline before trusting a sweep census" is in no criterion; one spec count (115 marked) is already wrong  
  → 61-01 Story 1
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the table records neither who built each story nor each story's total reds, which 61-02 Stories 2 and 3 grade against  
  → 61-01 Story 1, criterion 2
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the phase minutes overlap and the window ends mid-run  
  → 61-01 Story 1, criterion 4
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: the agreement sample cannot fail, its classifier lacks prior-round context, and its agent is unnamed  
  → 61-01 Story 1, criterion 5
- **[Warning]** 💻 **Bella**: pro-wave has no audits "under 0.23.0"; every story there started under 0.22.0  
  → 61-01 Story 1, criteria 2 and 6
- **[Warning]** 🔍 **Tomas**: the never-edited sources have no control, and the class rules' "written first" cannot be checked  
  → 61-01 Story 1, criterion 1
- **[Warning]** 🔍 **Tomas**: "normal-use Critical" and "data-loss or security" are not in the class rules  
  → 61-01 Story 1, criterion 6
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the marks list grades one direction only, and "other stored data" is undefined  
  → 61-01 Story 2
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: reads outside the repository may raise permission prompts and stall an unattended run  
  → 61-01
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: FR2's **Changed** naming and the round record of unaudited fixes have no criterion, and a resumed story cannot tell which audit is due since no record holds a fix's files  
  → 61-02 Story 1, criterion 1
- **[Warning]** 💻 **Bella**: removing **The cap** removes sentences other rules read (a pass when every finding fails the check; when a run is unattended; a `fix due` story's scoped round)  
  → 61-02 Story 1
- **[Warning]** 💻 **Bella**: "last audit passes" wording in the contract, `test-runs.md` and step 5 becomes false  
  → 61-02 Story 1
- **[Warning]** 🔍 **Tomas**: "keeps **A second failure** as it is" contradicts `test-runs.md:105`'s reference to step 5's last audit  
  → 61-02 Story 1, criterion 4
- **[Warning]** 🔄 **Ren** / 🔍 **Tomas**: the FR2 walk misses routes (a small change, a worktree follow-up, a resumed `fix due` story, a run-settled Warning, a disputed or criterion-routed Critical, `missed earlier`, a `[user]` criterion at **Finishing**), and its author walks its own text  
  → 61-02 Story 1, criterion 3
- **[Warning]** 🔍 **Tomas**: no criterion carries the "rule stated once" grep  
  → 61-02 Stories 1 to 4
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the alternative-bracket gate on past data sits after the contract is rewritten  
  → 61-02 Story 2, criterion 4
- **[Warning]** 💻 **Bella**: no rule for a story resumed with some alternative-bracketed reds recorded  
  → 61-02 Story 2
- **[Warning]** 🔍 **Tomas**: the mod-parse criterion cannot fail as worded  
  → 61-02 Story 2, criterion 5
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the red-pass hand-off is also at `do/SKILL.md:71`, `:75` and `:94`; the builder walk has no control; `fixed.md:12` goes stale  
  → 61-02 Story 3
- **[Warning]** 🔄 **Ren** / 💻 **Bella**: FR7 puts checks 1 and 5 before the red pass that writes what they read  
  → 61-02 Story 3; spec FR7
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the `skipped — {reason}` form is not carried to `auditor.md:46` or `docs/maintenance/README.md:110`, and Story 4 grades against a list its own builder classed  
  → 61-02 Story 4
- **[Warning]** 💻 **Bella**: the four 61-02 stories share files and nothing orders them  
  → 61-02
- **[Warning]** 🔄 **Ren** / 💻 **Bella** / 🔍 **Tomas**: the release reads only four topics, leaving the effort rule, the step 4 check and the fresh session stale in the guides; it would also rewrite earlier log entries; plain `git diff` misses untracked files  
  → 61-03 Story 1
- **[Suggestion]** 🔄 **Ren**: `.git/` paths break in a worktree; use the common directory  
  → 61-01
- **[Suggestion]** 💻 **Bella** / 🔍 **Tomas**: 61-04's `[user]` steps were inexact and had no route for fewer than two stories  
  → 61-04 Story 1

## Remediation

- Fixed: the gate contradicts FR2 → 61-01 Story 2's gate counts findings after every fix FR2 leaves unaudited (exempt-only fixes and fixes after a follow-up's Warnings), with a planted-row control, and on failure is `Not met`, never amended, under **Needs you** as "threshold failed"; spec FR1's AC reworded to match
- Fixed: sources cannot be pinned → 61-01 Story 1 records a byte cut-off per transcript and a `git hash-object` per epic file, reads only up to the cut-off, and compares hashes at close
- Fixed: FR10's target is being built → spec FR10 and 61-04 target the lowest-numbered cpm-pi epic with no story started, measuring only stories started under 0.24.0 against the median 61-01 Story 3 records
- Fixed: no story is bound to the ceilings → each 61-02 story has word budgets for the files it edits
- Fixed: the ceilings and the 900-word total are short of what the stories cut → the user's decision (2026-11-28): spec NFR1 now holds every rule file to no growth (`plan/SKILL.md` and `independent-tests.md` +30 at most), `do/SKILL.md` to 7,200, and the total to at least 400 fewer; 61-02's budgets follow
- Fixed: Story 1 too large → 61-01 split into Stories 1 (extraction), 2 (classing and the gate), 3 (minutes and baseline median), 4 (marks), the first two `**Effort**: high`
- Fixed: baseline lesson in no criterion → 61-01 Story 1 reproduces the Problem Summary's counts before any later output is trusted; spec's 115 corrected to 115 high-effort and 91 marked
- Fixed: missing columns → 61-01 Story 1 records who built each story and each story's recorded and FR4 reds
- Fixed: overlapping phases → 61-01 Story 3 partitions lead-active minutes by activity and lead-idle minutes by awaited subagent, each counted once, with a control; window ends at the cut-off
- Fixed: agreement sample → 61-01 Story 2 names a general-purpose subagent, gives it prior-round context, names each disagreement and requires 15 of 20
- Fixed: "under 0.23.0" → "under spec 57's round rule"
- Fixed: sources control and class-rules timing → hashes compared at close; class rules hashed into `sources.md` when written
- Fixed: severity terms → the class rules take reach, data loss and security from `auditor.md` **Report**
- Fixed: marks list one-directional, stored data undefined → 61-01 Story 4 adds 10 unmarked stories per repository with a hook or stored-data story among them; "the shape of stored data" defined in spec FR6 and the list
- Fixed: reads outside the repository may prompt → the user's decision (2026-11-28): Epic 61-01 runs attended, its prompts answered live, then `do all 61` for the rest
- Fixed: **Changed**, round record, resume → spec FR2 and 61-02 Story 1: the round record lists each fix's files and the unaudited findings; **Changed** names them
- Fixed: sentences under **The cap** → 61-02 Story 1 criterion 2 keeps them
- Fixed: "last audit passes" wording → 61-02 Story 1 criterion 2 names `do/SKILL.md:86`, `artifacts.md:201`, `test-runs.md:91` and `:106`
- Fixed: **A second failure** "as it is" → "with their rule, reworded only where they name step 5's rounds"
- Fixed: FR2 walk routes and author → 61-02 Story 1 adds the eight routes, walked by a general-purpose subagent with only the new text, run file `walk-fr2.md`, with a control on a copy missing the follow-up sentence
- Fixed: rule stated once → each 61-02 story greps its rule's key phrase
- Fixed: bracket gate on past data → moved to 61-01 Story 2
- Fixed: mid-way resume → 61-02 Story 2: the first alternative's recorded red stands as the criterion's red
- Fixed: mod-parse criterion → 61-02 Story 2 runs each mod's parser on a copy of cpm-pi 01-01 before and after
- Fixed: hand-off neighbours, builder control, `fixed.md:12` → 61-02 Story 3 floors `:71`, `:75`, `:94`, `:96`-`:101`, a hit-by-hit `hand` grep, the new sentence as the deciding line, and `fixed.md:12` read
- Fixed: FR7 order → spec FR7 and 61-02 Story 3: checks 2, 3, 4, 6, 7 before the run; checks 1 and 5 after the red pass, before the audit
- Fixed: `skipped` form and self-grading → 61-02 Story 4 names `auditor.md:46` and `docs/maintenance/README.md:110`; a fresh subagent marks the list; spec Scope adds the maintenance record
- Fixed: unordered stories → 61-02 Stories chained 1 → 2 → 3 → 4, earlier stories' changes named out of scope in each audit prompt
- Fixed: release topics, log entries, untracked files → 61-03 reads every rule spec 61 changes, excludes earlier log entries, floors the cited lines, uses `git ls-files -o` and `git show 026e82a:{path} | wc -w`; spec amendments cite spec 61
- Fixed: worktree paths → `{git common dir}/cpm-next/checks/61/`
- Fixed: 61-04 steps → exact steps for the run, `story_times`, the transcript measure and the fresh audits, with a route when **Changed** names no such story
- Not acted on: Story 1, criterion 4's savings figures cannot fail → reported, not graded, as the criterion now says
- Not acted on: FR7's walk cannot fail → kept as a report, as the spec intends
- Not acted on: 61-02 Story 4 pairs FR6 and FR8 → both are small `plan` edits in the same files; splitting adds a cycle
- Not acted on: pushing 0.24.0 reloads live sessions → `do` leaves pushes to the user; listed for the user under **Needs you** with the run's sequencing
