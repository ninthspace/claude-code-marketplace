# Spec: cpm-next learns within each repository

**Date**: 2026-12-04  
**Source**: docs/discussions/26-discussion-learning-within-each-repo.md

## Problem Summary

cpm-next learns at two levels (`cpm-next/README.md` **How cpm-next learns**). Within a repository, a recurring `project` signal becomes an entry in `docs/library/lessons-learned.md`, which only `plan` and `review` act on, by writing it into criteria. Across repositories, `process` signals wait for someone to run `/cpm-next:library sweep`, and a finding reaches a repository only after it has gone through a cpm-next spec, epics, a build and a release.

The user named two problems: learning happens only when a sweep is run and then worked through in cpm-next, and work inside a repository never learns. A lesson does not change how `do`, its builders, the auditor, the test-writer or `review` behave in the repository where it was learned, and a `process` signal changes nothing there. Repositories and their work differ too much for one plugin-wide rule set to take every lesson.

This spec removes learning at the cpm-next level and makes each repository customise the cpm-next skills for itself. A repeated signal becomes, on the user's yes, a rule in a per-skill overlay file in that repository. The skill reads the rule, follows it at the step it names, and reports that it did.

## Functional Requirements

### Must Have

- **FR1**: The contract (`cpm-next/shared/artifacts.md`) owns the overlay, and states each of these once:
  - **Files and form.** One file per layer at `docs/overlays/{name}.md`, `{name}` one of `plan`, `do`, `review`, `auditor`, `test-writer`, with a `# Overlay: {name}` header and one `## {rule title}` entry per rule. Each entry has `**Step**` (a heading of that skill or agent), `**Class**`, `**Added**: {YYYY-MM-DD} — cpm-next {version}` and `**Source**` field lines, then the rule text, plus a `**Reworded**: {YYYY-MM-DD} — {signal reference}` line for each rewording.
  - **Retirement.** A rule is retired by deleting its entry.
  - **Precedence.** `CLAUDE.md` wins over an overlay, and an overlay wins over the plugin's text and `docs/library/`. Between two rules the later `**Added**` or `**Reworded**` date wins, and on the same date the rule later in the file.
  - **Readers.** A table gives who reads which overlays: `plan` reads `plan`; `review` reads `plan` and `review`; `do` reads `do`, and `plan` when it edits a criterion; the auditor reads `auditor` and `do`; the test-writer reads `test-writer`; and `do`'s recurrence check reads all five.
  - **Report lines.** The `Applied:` line (FR3) and the start-up line (FR10), whose forms the readers refer to here.
  - **Where things live.** An overlay row in this table, and a note that no mod parses overlays.

  — AC: the contract holds each of these. Outside it, the terms `**Reworded**`, `**Added**` and `# Overlay:` appear only in passages that refer to the contract by name (floor: the contract holds each term) `[manual]`

- **FR2**: Each reader in FR1's table reads its overlays when they exist, before its first step, and again after any overlay is written during its run. It applies each rule at the step the rule names. A missing file is not reported. `do` puts the `do` rules whose `**Step**` is a build step (**The loop** steps 1 to 5, or `worktree.md`) into the prompt of every builder subagent it starts: a batch subagent, a worktree subagent, a `haiku` builder. — AC: `plan`, `do`, `review`, `auditor.md` and `test-writer.md` each hold the instruction and refer to the contract's table; `do`'s **A batch** list and `worktree.md`'s "Each subagent's prompt adds" name the overlay rules `[manual]`
- **FR3**: Each reader's closing report lists every overlay rule it applied, as `Applied: {overlay path} → "{heading}"`, under the report's existing headings (`do` and `plan` under **Changed** or **Written**, `review` in the record's Summary, the auditor and test-writer in their reports, which `do` carries under **Changed**). It adds ` — overrides {skill} {step}` where the rule departs from the plugin's text. — AC: each of the five files states the line in that form `[manual]`
- **FR4**: The signal form drops the `project | process` field and the ` — cpm-next {version}` suffix: `**Signal**: {class-slug} — {what failed, one line} ({file and step, rule or check involved}){ — recurs: …}{ — raised …}{ — promoted …}{ — declined …}`. A signal written in the old form is read as it stands, with the extra field and version ignored. A class slug is reused from an overlay's `**Class**` lines, then from existing signals, then from the seeds, and only then made new. — AC: the contract's form, example lines and slug rule, and `do`'s **Signals**, show no `project`, `process` or version segment and name overlay `**Class**` lines as the first reuse source. The contract's reading rule names the old form `[manual]`
- **FR5**: `do` checks whether a new signal repeats, in this order. First, an overlay rule with that `**Class**`, in any of the five overlays, confirmed by reading. Second, a signal with that slug in any other story or quick record, the same epic included (`docs/epics/`, `docs/archive/epics/`, `docs/quick/`), confirmed by reading. It checks no library lesson or retro observation. A promoted match whose overlay rule no longer exists counts as unmarked. A `**Lessons**` or `recurs:` reference whose target no longer exists is read as spent, never as a finding. — AC: `do`'s **Signals** gives the order, the scope, and both missing-target rules, and no skill or agent file names a library lesson or retro observation as a recurrence target or context source `[manual]`
- **FR6**: A signal that repeats another signal, where no overlay rule covers it and no match is marked declined, becomes a candidate under **Needs you**, raised once. The candidate names the overlay file, the step and the rule text proposed; one candidate may propose rules in more than one overlay. A yes writes each rule, creating the file when it is missing, and marks every signal of the candidate ` — promoted {YYYY-MM-DD}`. A no marks them ` — declined {YYYY-MM-DD}`. A signal matching a waiting candidate joins it, which is also how batch siblings sharing a class raise one candidate. A signal matching a declined one is declined. A signal matching a promoted one is routed by FR7 against the rule it produced. — AC: `do`'s **Signals** and **Finishing** state the route, both answers and the three matching cases, and no route writes to `docs/library/` `[manual]`
- **FR7**: A signal that repeats against an existing overlay rule shows that the rule did not hold. It goes under **Needs you** with the rule and the signal, and `do` proposes a rewording. A yes rewrites the rule in place with a `**Reworded**` line naming the signal and marks the signal promoted. A no leaves the rule and marks the signal declined. — AC: `do`'s **Signals** and **Finishing** state both answers `[manual]`
- **FR8**: In the plugin's own repository (the git top level holds `cpm-next/.claude-plugin/plugin.json` whose `name` is `cpm-next`), an FR6 candidate is a candidate plugin change. It names the cpm-next file and step and the change proposed, and nothing is written to an overlay. All the yeses of one run go into one concluded discussion record, `docs/discussions/{nn}-discussion-{slug}.md`, for `/cpm-next:plan`, and their signals are marked promoted; a no marks them declined. FR7 rewording works here as anywhere. — AC: `do` states the test once, with the route and the one-record rule `[manual]`
- **FR9**: Learning at the cpm-next level is removed: `cpm-next/skills/library/sweep.md`, `cpm-next/shared/fixed.md`, the `sweep` rows of `library`'s scope table, every use of `~/.claude/cpm-next/repos.txt`, the sweep suggestions in `do` **Finishing**, `library` **Finishing** and `status` **Next**, `do`'s writing of `lessons-learned.md` entries, the `process`/`project` routing in `do`, the `library sweep` writer of a discussion, and the contract rows for the fixed list and legacy retros. — AC: the two files are gone. A search of `cpm-next/` (excluding `cpm-next/README.md` **What changed** and its upgrade notes) for each of `library sweep`, `sweep add`, `sweep.md`, `fixed.md`, `fixed list`, `repos.txt`, `process`, `project |` and `cpm-next {version}` is read hit by hit, and none of the hits describes a removed mechanism. Floors: `process` finds the test-runs text on process trees or a probe's runtime (any hit that is not a signal field), and `cpm-next {version}` finds the `**Started**` field `[manual]`
- **FR10**: `plan`'s **Lessons**, `review`'s lesson check and `do`'s context read overlay rules through FR1's table, and no longer read `docs/library/` lessons-learned entries or `docs/retros/`. The epic header's `**Lessons**` field cites an overlay rule as `{overlay path} → "{heading, verbatim}"`, and its older forms are read as they stand (FR5's missing-target rule). While a repository holds items FR11 would collect, `plan`, `do` and `review` say so in one line with the count and `/cpm-next:library learn` when they start, and carry on. — AC: `plan`, `review`, `do` and the contract's **Fields on the epic header** state the overlay source and form and the start-up line, and none names `docs/retros/` or `lessons-learned` as a context source `[manual]`
- **FR11**: `/cpm-next:library learn` converts a repository's existing learning into overlay rules.
  - **What it collects.** Every `##` entry of a file whose name ends in `lessons-learned.md`, every `## Amendment` block in a library document, every unretired observation in `docs/retros/`, and every recurring signal with no `promoted` or `declined` mark (those marked `raised` included), reading `docs/cpm/` counterparts as their `docs/` ones.
  - **What it proposes.** Items of one class and rule form one group. Each group gets a proposed outcome: rules (one or more, each naming its overlay, `**Step**` and text, its `**Class**` taken from the item or chosen by FR4's slug rule), already held by an overlay rule, or drop. Drop is proposed for an item the plugin's own text or an existing rule already covers, and for one about code since removed, each with its reason.
  - **How the user answers.** The proposals are shown as a numbered table. For each target overlay, the user answers one AskUserQuestion call: accept the recommendations, change them (by number, in the free-text answer), or leave them for now.
  - **What it writes.** For each accepted group, it checks again that no overlay rule already holds the rule, then writes every rule before touching a source. A converted lesson entry and a converted or dropped observation are then deleted from their source. A converted amendment is folded into its document's body, as `consolidate` folds one. A converted signal is marked promoted, and a dropped one declined. An unchosen item stays as it is.
  - **Files it removes.** A `lessons-learned.md` file left with no `##` entries is deleted, as is a retro whose observations are all converted, dropped or retired, and `docs/retros/` once it is empty. No other library document is deleted.
  - **When there is nothing.** With nothing to collect, it says so and stops.

  The retro observation and `**Retired` forms, and the lesson entry form, are defined in `library` **Learn**, as input it reads. — AC: `library`'s **Learn** states each part above, and the contract no longer defines the retro or lesson entry forms `[manual]`

- **FR12**: `status` reports signals marked raised with no promoted or declined mark, and the count of items FR11 collects, recommending `/cpm-next:library learn` while any remain. It reports no sweep and reads no repository list. — AC: `status`'s **Read** and **Next** state both and name no sweep `[manual]`
- **FR13**: The auditor reads `docs/overlays/do.md` as well as its own overlay. A departure from a `do` rule whose `**Step**` is a build step (FR2) is a Conventions finding (check 4). — AC: `auditor.md` check 4 names the `do` overlay and the build-step limit `[manual]`
- **FR14**: The README's **How cpm-next learns** is rewritten for this design. A **What changed** entry and a 0.25.0 upgrade note tell an existing user three things: to run `/cpm-next:library learn` in each repository, expecting one long session per repository and large overlays at first; that `~/.claude/cpm-next/repos.txt` is no longer read and can be deleted; and that until `learn` runs, skills no longer read the repository's lessons. The version moves to 0.25.0 in `cpm-next/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`, and neither description names a cross-repository sweep. — AC: the README's sections and both manifests state this. A search of them for `sweep`, `fixed.md` and `repos.txt` finds hits only in the README's **What changed** and upgrade notes (floor: the 0.25.0 upgrade note names `repos.txt`) `[manual]`
- **FR15**: `docs/maintenance/README.md` changes:
  - it drops the entries on the sweep's repository list, what the sweep reads of a lesson, and the fixed list and issue draft;
  - it removes `sweep.md` from the on-demand files entry;
  - it moves the plugin's-own-repository test to `do`;
  - it rewrites the `**Signal**` contract string without the `process` field and the version;
  - it adds `docs/overlays/` to the folders the mods do not read, and adds an overlay entry (the path, the `## {rule title}` entries, and the field lines).

  — AC: the file shows each of these changes `[manual]`

- **FR16**: Walk-throughs over the final source text, before release, on real records. First, `library learn` is followed by hand on a disposable worktree copy of this repository. Second, `do`'s routing is followed for each of these cases:
  - an FR6 candidate in a repository that is not the plugin's;
  - the same in this repository (FR8);
  - a repeat against a converted rule (FR7);
  - a signal matching a promoted signal whose rule was deleted (FR5);
  - an auditor reading a `do` rule (FR13);
  - a rule that departs from a stop rule, reported with its override note (FR1, FR3).

  Each case records its control shown failing: the same inputs with the deciding fact removed take the other route. — AC: the walk records, kept in the run's checks directory, give each case's input, route and control `[manual]`

### Should Have

- **FR17**: `status` names each overlay with its rule count, says when there are none, and flags a rule whose `**Step**` matches no heading in the installed skill or agent. — AC: `status`'s **Read** states the three `[manual]`
- **FR18**: The training guide, onboarding page and presentation describe overlays in place of the sweep, the fixed list and retros. — AC: a search of the three files for `sweep`, `fixed.md`, `repos.txt`, `retro` and `process signal` finds no description of them as current behaviour (floor: each file names `docs/overlays/`) `[manual]`

### Won't Have (this iteration)

- Sharing overlay rules between repositories, or any route by which an overlay rule becomes a plugin change outside the plugin's own repository.
- A step that folds or prunes an overlay automatically. A rule is reworded through FR7 or deleted by hand.
- Overlays for `status`, `party`, `library` and `scout`. No signal route proposes a rule for any of them.
- Converting the other repositories on the old list (nativephp, opendaw-trak, pro-wave). The user runs `learn` in each.

## Non-Functional Requirements

- **NFR1**: Withdrawn (2026-12-04): the user set no word ceiling for this change.
- **NFR2**: No skill, agent or shared file gains a sentence about how the rules came to be (`CLAUDE.md`, **A SKILL.md is not a change log**). The check searches the diff's added lines in `cpm-next/skills/`, `cpm-next/shared/` and `cpm-next/agents/` for `removed`, `no longer`, `used to`, `previously`, `instead of`, `sweep`, `fixed list` and `retro`, and reads each hit. Its control is a planted history sentence in a scratch copy, which the search must find.
- **NFR3**: `claude plugin test cpm-next`, `claude plugin test cpm-next-progress`, `claude plugin test whats-next`, `claude plugin validate cpm-next` and `claude plugin validate .` pass. This guards against regressions only: no test reads the changed text, and none is cited as evidence for an FR.

## Architecture Decisions

### AD1: Per-layer overlays in `docs/overlays/`, read by the skill itself
There is one file per skill or agent that a signal can point at, and its readers (FR1's table) read it at the start of their work. `do` copies the build rules into its builders' prompts, since a builder subagent reads only its prompt. Three alternatives were rejected:

- copying skills into `.claude/skills/`, because the copies stop receiving plugin updates and drift;
- keeping `lessons-learned.md` as the store, because only `plan` and `review` act on it;
- a hook that injects the overlay, because no hook fires on a skill's load with the skill's name.

`docs/overlays/` sits beside the other cpm-next artefacts, in git and visible in review.

### AD2: An overlay rule wins inside its repository
Each rule was approved by the user for that repository, so it wins over any of the plugin's text, and the skill names the override when it reports the rule (FR3). The user chose no floor (2026-12-04): the `Applied:` line's override note is what keeps a rule that departs from a stop rule, an audit check or a parsed format visible.

### AD3: One signal form, with no `project`/`process` field
The field and the version segment existed to route a failure to the sweep and to date it against the fixed list. With both gone, every repeat is routed the same way: to an overlay, or to a plugin change in the plugin's own repository (AD4). The version moves to the overlay rule's `**Added**` line, where it tells a reader which release a rule was written against. The marks ` — recurs`, ` — raised`, ` — promoted` and ` — declined` keep their meanings, `promoted` now meaning written to an overlay or to a discussion record.

### AD4: The plugin's own repository routes new candidates to `plan`
The test is the one `sweep.md` uses today: the git top level holds `cpm-next/.claude-plugin/plugin.json` whose `name` is `cpm-next`. It moves to `do`. Only new candidates take this route. Rewording a rule this repository already holds stays local.

### AD5: Converting deletes at source, and folds amendments
The user chose deletion over marking (2026-12-04). Git keeps the history, and the library ends up holding only imported reference documents. An amendment is the exception: it changes what its document says, so it is folded into the body, not deleted. Writes come before deletes, so a failed write loses nothing, and the already-held check means a rerun after a failed delete writes nothing twice.

## Scope

### In Scope

- `cpm-next/shared/artifacts.md`, `cpm-next/skills/{plan,do,review,status,library}/SKILL.md`, `cpm-next/skills/do/worktree.md`, `cpm-next/skills/library/sweep.md` (deleted), `cpm-next/shared/fixed.md` (deleted), `cpm-next/agents/{auditor,test-writer}.md`.
- `cpm-next/README.md`, `cpm-next/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `docs/maintenance/README.md`, `cpm-next-training-guide.html`, `cpm-next-onboarding.html`, `cpm-next-presentation.html`.

### Out of Scope

- Running `learn` for real in any repository as part of the build. The walk uses a disposable copy, and the real run is a user check after release.
- `cpm-next-progress`, `whats-next` and `cpm-next-models`, none of which parses signals, retros or the sweep.

## Testing Strategy

The test command is `claude plugin test {plugin}` for cpm-next, cpm-next-progress and whats-next, with `claude plugin validate cpm-next` and `claude plugin validate .` (NFR3, a regression guard only). No test parses the changed text, so the changes are instructions proved `[manual]` in three ways:

- by reading the text against each criterion;
- by searches of a named tree, read hit by hit, each carrying a floor that shows it searched the right files;
- by the FR16 walks, which follow the final source text by hand over real records, each case with its control shown failing.

The walk of `learn` runs on a disposable `git worktree` copy of this repository, never on the working tree, because the step deletes files. The real-use check is a `[user]` criterion in the final epic: `learn` run in this repository after release.

## Assumptions

- `promoted` keeps its name for a signal written to an overlay or, in the plugin's own repository, to a discussion record. Renaming it would mark every existing signal as old.
- In the plugin's own repository, `learn` still converts existing lessons into this repository's overlays. Only a new FR6 candidate is routed to a plugin change (FR8), since the existing lessons are rules for building here.
- A signal matches in the same epic once it is in a different story. One story writes at most one signal per class, and batch siblings join one candidate (FR6).
- Overlays exist for five layers, not every skill: the discussion listed `status`, `party`, `library` and `scout` as readers, but no signal route can propose a rule for them.
- `docs/library/` documents that are not `lessons-learned.md` (here 02, 03 and 04) stay as reference documents. Only their `## Amendment` blocks are converted.
- Overlays live at `docs/overlays/` in every repository, `docs/cpm/` layouts included.
- Between upgrading and running `learn`, a repository's lessons are not read. The start-up line (FR10) and the upgrade note (FR14) make that visible. Reading old lessons until conversion was rejected, because it would keep the old reading rules alive in every skill.
- 0.25.0, since `do`'s routing, the signal form and `library learn` all change.

## Challenge
**Personas**: architect, test, pm (2026-12-04)

- architect: overlay rules never reach `do`'s builder subagents, which read only their prompt → Folded in: FR2 (build rules in every builder prompt), AD1
- architect / pm: "the overlay wins" has no floor, so a rule `do` drafts could switch off a stop rule, an audit check or a parsed format → Folded in: FR1 (what an overlay may change), AD2, FR16 case — superseded (2026-12-04): the user chose no floor; the override note (FR3) keeps a departure visible
- architect: deleting a converted `## Amendment` block reverts its document to superseded text → Folded in: FR11 (fold, as `consolidate` does), AD5
- architect: a rule approved mid-run is not applied for the rest of that run → Folded in: FR2 (re-read after any overlay write)
- architect: which overlays each reader reads is undecided → Folded in: FR1 (readers table)
- architect: auditing `do`'s process rules invites findings the story cannot fix → Folded in: FR13 (build steps only)
- architect: overlay rules go stale as headings move, with no version to date them → Folded in: FR1 (`cpm-next {version}` on `**Added**`), FR17 (stale `**Step**` flagged)
- architect / test: the plugin's repository could never reword a converted rule, and several yeses lacked one record → Folded in: FR8 (rewording stays local, one record per run), AD4
- architect / test: `**Lessons**` and `recurs:` references dangle after conversion → Folded in: FR5 (a missing target is spent)
- architect: lessons go unread between upgrade and `learn` → Folded in: FR10 (start-up line), FR14 (upgrade note); keeping old reading until conversion → Rejected: it keeps every old reading rule alive in each skill — confirmed by the user (2026-12-04)
- architect / test: one source item could need several rules, and a class for a lesson that has none → Folded in: FR11 (one or more rules, class by FR4's slug rule)
- architect: FR13 missed four maintenance entries → Folded in: FR15
- architect: precedence against `CLAUDE.md` and the library, and same-date ties → Folded in: FR1 (precedence)
- architect / test: slug reuse still points at library `**Class**` lines → Folded in: FR4
- architect: `status`, `party` and `library` overlays have no route that fills them → Folded in: five overlays, Won't Have, Assumptions
- architect / pm: same-epic matches flood **Needs you** → Rejected: the user chose that any other story counts (2026-12-04); batch siblings join one candidate (FR6) — confirmed by the user (2026-12-04)
- pm: the user never sees a rule applied → Folded in: FR3 (`Applied:` lines, overrides named)
- pm / test: one AskUserQuestion cannot hold about 150 items in this repository → Folded in: FR11 (groups, numbered table, one question per overlay)
- pm: rules pile up as noise → Folded in: FR11 (drop proposed for what is already covered), FR17 (rule counts); a per-overlay cap → Rejected: pruning stays by hand this iteration (Won't Have) — confirmed by the user (2026-12-04)
- pm: FR14 (the auditor checks `do` rules) should be a Must → Folded in: FR13 is a Must
- pm: the scout was dropped without saying it departs from the discussion → Folded in: Assumptions
- pm: AD5's deletion is not traceable to the user → Does not hold: the user chose "Delete after convert" in this run's questions (2026-12-04), now cited in AD5
- pm: the HTML guides need not hold the release → Folded in: FR18 is a Should
- pm: the upgrade note should warn of a long first `learn` → Folded in: FR14
- pm / test: the FR9 search terms are noisy or miss spellings → Folded in: FR9 (named terms, exclusions, floors)
- test: raised candidates left for now reach a dead end → Folded in: FR11 collects raised signals
- test: the NFR1 baseline (43,832) was wrong, so the check could not fail → Folded in: NFR1 (30,258 by the named command) — superseded (2026-12-04): the user set no word ceiling and NFR1 is withdrawn; per-file ceilings → Rejected: the change mostly removes text — confirmed by the user (2026-12-04)
- test: the routing is proved only by reading → Folded in: FR16 walks with controls
- test: "as now" in the old FR5 contradicted rewording → Folded in: FR6 (a promoted match routes by FR7)
- test: a promoted match whose rule was deleted falls through → Folded in: FR5
- test: "a library file left with no entries" could delete 02 to 04 → Folded in: FR11 (only `lessons-learned.md` files and fully resolved retros)
- test: a partial failure duplicates rules → Folded in: FR11 (already-held check before each write), AD5
- test: the `docs/cpm/` layout is lost with `sweep.md` → Folded in: FR11, Assumptions
- test: the retro, `**Retired` and lesson entry forms lose their owner → Folded in: FR11 (defined in `library` **Learn**)
- test: NFR2 has no word list or control → Folded in: NFR2
- test: NFR3 could be cited as evidence → Folded in: NFR3
- test: FR1 names no key terms, FR12 no search terms, and empty repositories are not covered → Folded in: FR1, FR14, FR18, FR11, FR17
- test: `status` never sends a repository holding only old signals to `learn` → Folded in: FR12 counts every item FR11 collects
