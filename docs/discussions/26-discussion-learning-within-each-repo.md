# Discussion: cpm-next learns within each repository

**Date**: 2026-12-04  
**Participants**: the user; Claude  
**Status**: Concluded

## Context

cpm-next learns at two levels today (`cpm-next/README.md` **How cpm-next learns**).

- **In a repository.** `do` writes a `**Signal**` when an audit finding holds, a story is blocked, or a criterion is amended (`cpm-next/skills/do/SKILL.md` **Signals**). A recurring `project` signal becomes a promotion candidate. A yes writes an entry in `docs/library/lessons-learned.md`, which `plan` and `review` then read into the criteria of later epics (`plan` **Lessons**, `review`'s lesson check).
- **Across repositories.** A `process` signal goes under **Found** only. `/cpm-next:library sweep` reads the `process` signals and promoted lessons of the repositories in `~/.claude/cpm-next/repos.txt`, leaves out what `shared/fixed.md` says a release fixed, and produces a discussion record (in the plugin's repository) or an issue draft (elsewhere). A fix reaches a repository only as a new cpm-next release.

The user raised two problems:

- Learning happens only when someone runs a sweep, and each finding then has to be worked through as a cpm-next change: a spec, epics, a build and a release.
- Work inside a repository never learns. A lesson changes the criteria `plan` writes, but not how `do`, the auditor, the test-writer or `review` behave in that repository, and a `process` signal changes nothing there at all.

Repositories and their work differ too much for one plugin-wide rule set to absorb every lesson.

## Decisions

1. **Remove learning at the cpm-next level.** No sweep, no repository list, no fixed list, no issue draft and no cross-repository grouping. The plugin changes only when its maintainer decides to change it, through the ordinary `plan` → `do` flow.
2. **Learn within the repository, by customising the cpm-next skills for that repository.** When a signal repeats, the lesson becomes a rule in a per-skill overlay held in that repository. The plugin's skills, installed from the plugin cache, are not copied or forked, so plugin updates still reach the repository.
3. **Overlay layout: one file per skill or agent**, for example `.cpm-next/do.md` or `.cpm-next/auditor.md`. Each file holds rules keyed to a step of that skill, and the skill reads its own overlay at the step it applies to. Chosen over copying skills into `.claude/skills/` (copies stop receiving updates and drift) and over keeping `lessons-learned.md` as the store (the current design, which only `plan` and `review` act on).
4. **A repeat is proposed, and only the user's yes writes it.** `do` proposes the rule under **Needs you**, naming the overlay file, the step and the rule text. A yes writes it; a no marks the signals declined, as promotion works today. Nothing is written without an answer.
5. **Remove and convert.** Delete the sweep machinery and the `project`/`process` split, convert existing `lessons-learned.md` entries into overlay rules, and retire the legacy retro handling.

## What goes

- `cpm-next/skills/library/sweep.md`, `cpm-next/shared/fixed.md`, the `sweep` rows of `library`'s scope table, and the handling of `~/.claude/cpm-next/repos.txt`.
- `do` **Finishing**'s sweep suggestion, and the `library` **Finishing** line suggesting `sweep add`.
- The `project`/`process` field and the ` — cpm-next {version}` suffix on signals (contract **Signals**), which exist so that a sweep can route and date failures.
- The legacy retro reading in `do`, `plan`, `review`, `status` and `library learn` (contract **Retro (legacy)**, `library` **Legacy retros**).
- `docs/maintenance/README.md` entries for the sweep's repository list, what the sweep reads of a lesson, and the fixed list and issue draft.
- `cpm-next/README.md` **How cpm-next learns**, rewritten for the new design.

## What comes

- **The overlay contract** in `shared/artifacts.md`: where the files live, one per skill or agent, how a rule names its step, its `**Source**` (the signal references it came from), its date, and how a rule is retired.
- **Reading the overlay.** Every skill and agent that has an overlay reads it: `plan`, `do`, `review`, `status`, `party`, `library`, the auditor, the test-writer and the scout. A rule applies at the step it names, and a rule that conflicts with the plugin's own text wins inside that repository.
- **Proposing a rule.** `do`'s **Signals** routing: a signal that repeats an earlier one (by class, confirmed by reading) with no overlay rule covering it becomes a candidate under **Needs you**, raised once, with the overlay file, the step and the rule text proposed.
- **A repeat after a rule.** A signal that repeats against an existing overlay rule shows that the rule did not hold. It is reported, and the rule is offered for rewording.
- **Conversion.** A one-off step, probably `library learn` reworked, moves each `lessons-learned.md` entry into the overlay of the layer it names, and marks the source.

## Open questions for `plan`

- **Location.** `.cpm-next/` at the repository root, `.claude/cpm-next/`, or under `docs/` beside the other cpm-next artefacts? Each is in git; each has trade-offs in how visible it is and how tools find it.
- **What counts as a repeat.** Today a match inside the same epic is not a recurrence. Should a second occurrence within one epic now count, given that the goal is faster learning?
- **Where a lesson about criteria goes.** A lesson about what a criterion must check (most of the current `lessons-learned.md`) could become a `plan` overlay rule, a `review` check, or both. Does `**Lessons**` on the epic header stay, citing overlay rules instead of library lessons?
- **Growth.** How is an overlay kept short, and does `library consolidate`, or a new step, fold and prune its rules?
- **This repository.** Here cpm-next is the code under work. Does a repeating signal still become an overlay rule for this repository, or is it a change to the plugin, which the user plans directly?
- **The library afterwards.** `docs/library/` keeps imported reference documents. Does `lessons-learned.md` disappear entirely once it is converted?
- **Existing signals.** Do signals written with the `project`/`process` field and the version suffix need anything, or are they read as they stand?
