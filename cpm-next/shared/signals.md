# Signals and Overlay Entries

Part of the artefact contract, with `artifacts.md`, read by `do` and `library` before they write a signal, an overlay rule or a discussion record.

## Signals

A signal records a failure `do` found, on the story or in the `docs/quick/` record where it happened, so that the second occurrence can be recognised:

`**Signal**: {class-slug} — {what failed, one line} ({file and step, rule or check involved}){ — recurs: {reference} ({why it matches})}{ — raised {YYYY-MM-DD}}{ — promoted {YYYY-MM-DD}}{ — declined {YYYY-MM-DD}}`

For example:

```markdown
**Signal**: check-cannot-fail — a must-not criterion passed with its control removed (cpm-next/skills/plan/SKILL.md Epics)
**Signal**: spec-drift — the criterion named a file the spec never listed (src/Exports/Report.php)
```

- The parenthesis names the file and step where the failure happened, or the cpm-next file and step whose rule could have prevented it.
- A class slug is kebab-case and names the kind of failure, not the instance. Reuse a slug from an overlay's `**Class**` lines first, then one already in a signal, then a seed, before making one; use a narrower slug when one class holds two distinct rules. Seeds: `check-cannot-fail`, `shared-state-collision`, `unprovable-in-session`, `instance-not-rule`, `spec-drift`, `fix-not-carried-through`, `definition-in-two-places`, `missed-regression`, `decision-relitigated`, `shared-assumption`, `identity-key`.
- The `recurs` reference is an overlay rule in the lesson reference form under **Fields on the epic header** in `artifacts.md`, or a signal reference.
- A mark is appended to the end of the line's text, before any trailing spaces.
- `raised` marks a signal listed as a promotion candidate; `promoted` one whose proposal the user accepted: an overlay rule written, reworded or retired, or a change in a discussion record (**Discussion record from `do`**); `declined` one the user refused. `do` **Signals** routes and marks a repeat.

## Overlay entries

```markdown
# Overlay: {name}

## {rule title}
**Step**: {file under the plugin root} → {heading}{ {n}}
**Class**: {class-slug}
**Added**: {YYYY-MM-DD} — cpm-next {version}
**Reworded**: {YYYY-MM-DD}

{The rule: what the reader does at that step in this repository, written to stand on its own.}
```

Where a rule came from stands in `docs/overlays/sources.md`, one file for the five overlays, with one entry per rule:

```markdown
# Overlay sources

## {overlay name} → {rule title}
**Source**: {signal reference}, … | {former path} → "{heading or opening words}", …
**Reworded**: {YYYY-MM-DD} — {signal reference}, …
```

- A rule's title is unique in its overlay, and is kept when the rule is reworded, since `**Lessons**`, `recurs:` and `Applied:` lines quote it.
- A `**Step**` is read as `artifacts.md` (**Overlays**) says.
- **Class** is chosen by the slug rule in **Signals**.
- **Added** gives the day the rule was written and the `version` in the installed plugin's `.claude-plugin/plugin.json`, the release whose text the `**Step**` was read against.
- **Source** gives, for a rule `do` wrote, the signal references of its candidate; for a rule `library learn` converted, each item converted: a signal's reference, and `{former path} → "{heading or opening words}"` for any other item, kept as provenance after that item is deleted.
- **Reworded** is appended to the `sources.md` entry at each rewording or narrowing, naming the signals that led to it, with the rule text rewritten in place; an entry never reworded has none. The rule itself has one such line, with the latest of those dates alone, only when it was reworded.
- A rule is retired by deleting it from its overlay, and then its `sources.md` entry.
- A rule in an overlay may itself hold its `**Source**` line, or `**Reworded**` lines that name signals. Such an **inline line** is read as written, wherever it stands in the rule, and `skills/library/move-sources.sh` moves it to `sources.md`.

## Discussion record from `do`

In the plugin's own repository, `do` writes the candidate plugin changes the user says yes to into one discussion record per run, `docs/discussions/{nn}-discussion-{slug}.md`, numbered as `artifacts.md` (**Numbering**) says, for `/cpm-next:plan`. The record is created at the run's first yes, and each later yes in the same run is appended to it:

```markdown
# Discussion: {Title}

**Date**: {YYYY-MM-DD}
**Status**: Concluded

## {cpm-next file} → {step}
**Signals**: {signal reference}, …

{The change proposed.}
```
