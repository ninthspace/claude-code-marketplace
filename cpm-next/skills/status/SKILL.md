---
name: status
description: Read-only project status from the CPM artefacts and git — what the project is, what's been built, what's in flight or blocked, what's waiting on the user, and the next command to run. Use whenever the user returns to a project, asks where things stand, what's next, what's blocked, or what state an epic or spec is in. Triggers on "/cpm-next:status".
model: haiku
effort: low
---

# Status

Tell the user, in one screen, where the project stands and what to run next. Read `docs/`, git and the installed plugin's skill and agent files (at the plugin root, two levels above this skill's directory), and write nothing. Do not open `docs/overlays/sources.md`, by name or with a pattern over its folder: it is no overlay, nothing in the report comes from it, and it can be longer than the overlays together.

`shared/artifacts.md`, two levels above this skill's directory, defines the status vocabulary, the unblocked-story rule and the evidence format.

## Scope

A path to an epic or spec in `$ARGUMENTS` narrows the report to that artefact and what hangs off it. A question sets what the report leads with. With nothing, report on the whole project.

## Read

- **Epics**: each epic's status and its stories' statuses, by the first token. `Superseded` and `Withdrawn` epics are closed, not work remaining.
- **Waiting on the user**:
  - `**Pivot deferred**` lines, each with its target document and `/cpm-next:plan {path}`;
  - blocked stories, whose `**Status**` carries ` — blocked: {reason}` or that have an indented `- Not met:` line under a criterion, with the reason;
  - discussions still `In progress`;
  - `**Signal**:` field lines at the start of a line (in `docs/epics/`, `docs/archive/epics/` and `docs/quick/`, not a template quoted in text) marked ` — raised` with no ` — promoted` or ` — declined` mark;
  - stories waiting on a user check. A story waits on a user check when all four hold: everything named in its own `**Blocked by**` and in its epic's `**Blocked by**` is `Complete`; its `**Status**` has no ` — blocked:` note and no criterion has an indented `- Not met:` line; at least one criterion has no `Evidence` line; and every criterion without `Evidence` is tagged `[user]` or has an indented `- Waiting on user:` line. It keeps its `Pending` or `In Progress` status: report it here, not as work in flight, with the steps of each criterion that has no `Evidence` line (the text of its `- Waiting on user:` line where it has one), and recommend carrying them out and then running `/cpm-next:do {epic}` to record the result.
- **Reviews**: each record in `docs/reviews/`: its **Source** paths, its title (a `— Story N` title is a one-story review) and its **Date**, to tell which epics have been reviewed.
- **Gaps**: specs with no epics.
- **Learning to convert**: the count of the items `library` **Learn** collects (the plugin's `skills/library/SKILL.md`); report it with `/cpm-next:library learn` while any remain.
- **Overlays**: each of `plan.md`, `do.md`, `review.md`, `auditor.md` and `test-writer.md` in `docs/overlays/` (the contract's **Overlays**), each opened by its name, with its rule count, or that there are none. Flag a rule whose `**Step**` names a file, heading or item that the plugin's file at that path under the plugin root does not hold. Name each overlay with a rule that holds, anywhere outside a fenced block, a line starting `**Source**:`, or one starting `**Reworded**:` with text after its date: `/cpm-next:library learn` moves these lines to `sources.md`. When such a rule shares its title with another rule of its overlay, name the pair too, since one of them must be renamed before `learn` can move their lines.
- **Suspect records**: a status outside the vocabulary, a `Complete` story with a criterion that has no `Evidence` line (a legacy story-level `**Evidence**` field counts), a `Complete` epic with a story that isn't, and a story with no `**Signal**:` field line that has an indented `- Not met:` line, a ` — blocked:` note or an `**Audit**` line with findings fixed, unless it ends ` — full run due: …` or reads `fix due (…)` (checked only in an epic where another story holds a `**Signal**:` field, a line that starts with that text and not a template quoted in prose, or when the story isn't `Complete`; a `pass` with no findings fixed is not suspect). Report these without interpreting them.
- **Git**: the branch, uncommitted changes, and recent commit subjects: the last few days' if there was activity today, otherwise the last twenty.

For a single spec, also list its Must Have requirements that no story's `**Satisfies**` names.

## Report

Write for someone picking the project up cold:

- **Where it stands**: a few short paragraphs of prose: what the project is, what has been built (grouped into themes, not listed), what recent work has been about, and what is in flight, leading with in-flight work when there is any.
- **Needs you**: each waiting item and suspect record with its path and your recommendation: what to decide and which way, or the command that settles it. Don't ask the user about each one; the skill that settles it does that. Leave the heading out if there are none.
- **Next**: the commands worth running, most useful first, such as:
  - `/cpm-next:do {epic}` to build, only for an epic with a story that is unblocked, not marked blocked and not waiting on a user check;
  - `/cpm-next:do {epic} --parallel check` when two or more of its stories are unblocked at once;
  - `/cpm-next:plan {spec}` for a spec without epics or a pending pivot;
  - `/cpm-next:review {epic}` before a large epic's first run, unless a review record covers it (its **Source** names the epic's path, its title has no `— Story N`, and it is dated on or after the epic's latest-dated `**Amended**` line, in the header form or a story's, the date read from either as the contract's **Amending an existing artefact** says);
  - `/cpm-next:library learn` while any item `library` **Learn** collects remains, a signal marked raised waits, or an overlay holds one of those lines (after the renaming, where two such rules share a title).

When no CPM artefacts exist, say so in one line and suggest `/cpm-next:party` or `/cpm-next:plan`.
