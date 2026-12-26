---
name: library
description: Curate the project reference library in docs/library/ — import a local file or URL with front-matter that tells every skill what the document constrains and when to read it, convert the repository's existing lessons, amendments, retro observations and recurring signals into overlay rules, back-fill front-matter on documents that have none, or fold accumulated amendment blocks into a clean current version. Use whenever the user wants to add standards, architecture notes, API contracts, domain glossaries or other reference material for planning and building. Triggers on "/cpm-next:library".
model: sonnet
effort: medium
---

# Library

Before writing anything, read `shared/planning-formats.md` and `shared/artifacts.md` at the plugin root, two levels above this skill's directory. `planning-formats.md` defines the library document front-matter, the scope mapping and the amendment block; `artifacts.md` defines the overlay and who reads it. `signals.md`, beside them, defines the signal forms and marks and the overlay entry, and **Learn** says when to read it. The forms **Learn** reads as input are in **Learn**.

## Scope and finish line

Read `$ARGUMENTS`:

| Argument | Action | Done when |
|---|---|---|
| a file path or URL | import it | the document is saved in `docs/library/` with complete front-matter |
| `learn`, optionally with a path or keyword | move the overlays' inline lines to `sources.md`, then convert lessons, amendments, retro observations and recurring signals into overlay rules (**Learn**) | where `docs/overlays/` exists, the script has run and its report is given; every group the user accepted has its rules in the overlays and its sources deleted, folded or marked, and each emptied file is removed |
| `consolidate` alone | back-fill (`consolidate.md` in this skill's directory; read it again if it is not in context) | every library document starts with complete front-matter |
| `consolidate {path}` | consolidate (`consolidate.md` in this skill's directory; read it again if it is not in context) | that document's amendments are folded into its body and removed |
| nothing | ask which document to import, in one line | as for an import |

## Import

1. Read the source (WebFetch for a URL). If it can't be read, say so with the path or URL and stop.
2. Write the front-matter, with `summary` written for the skills that read it: the constraints, decisions and rules the document imposes, in two to five sentences, such as "PSR-12 enforced by Pint. Repository pattern for data access. No inline SQL outside migrations." rather than "This document describes the team's PHP standards." Choose `scope` by what the document constrains, from the contract's mapping.
3. Show the front-matter and the filename in one message, then save unless the user redirects. Ask only when the scope is genuinely ambiguous, in one AskUserQuestion call with a recommended option.
4. Save to `docs/library/{kebab-case-title}.md`, with no number prefix: front-matter first, then the source content unchanged. If the filename is taken, say so and ask whether this replaces it.

## Learn

`learn` turns what a repository has learned into overlay rules, in the contract's **Overlay entries** form, and removes each item from where it was, in every repository, the plugin's own included. A `docs/cpm/` folder is read as its `docs/` counterpart; `docs/archive/retros/` is not read.

**The items it reads.**

- **A lesson entry**: a `##` entry of a file whose name ends in `lessons-learned.md`, from its heading to the next `##`: `## {Lesson title}`, then optional `**Promoted**: {YYYY-MM-DD}`, `**Class**: {slug}`, `**Source**: {…}` and `**Scope**: {…}` lines, then the rule text. An `## Amendment` block in such a file is an entry too.
- **An amendment**: an `## Amendment — {YYYY-MM-DD}` block, in the contract's form, in any other `docs/library/` document.
- **A retro observation**: a bullet under `## Observations` in a `docs/retros/` file, usually in a `### {Category}` group (Smooth Deliveries, Scope Surprises, Criteria Gaps, Complexity Underestimates, Codebase Discoveries, Testing Gaps or Patterns Worth Reusing): `- {observation}: {what it means for the next piece of work}`. A category written inline in the bullet is its category, a retro with no groups is read bullet by bullet, and an observation runs from its bullet to the next bullet or heading. It is retired when a `**Retired` marker sits anywhere in it, whatever date or time and reason follow (`**Retired {YYYY-MM-DD}**: {reason}` is the usual form), and a retired observation is not collected. A `**Recurrence**: {reference}` in it names a lesson that already describes it.
- **A recurring signal**: a `**Signal**:` field line at the start of a line in `docs/epics/`, `docs/archive/epics/` or `docs/quick/` (not a template quoted in prose or code) with a ` — recurs:` suffix and no ` — promoted` or ` — declined` mark, one marked ` — raised` included.

Before **1. Collect**, in every run, a narrowed one and one with nothing to collect included:

- Read `shared/signals.md`, beside the two files above, and again if it is not in context.
- When `docs/overlays/` exists, run `sh {this skill's directory}/move-sources.sh docs/overlays`, asking nothing. It moves the inline lines of every overlay (the contract's **Overlay entries**) to `sources.md` byte for byte. Report what it prints, a rule to rename included. When it exits 1, stop there: collect, write and delete nothing, and give the reason it printed.

**1. Collect** every lesson entry, amendment, unretired retro observation and recurring signal, narrowed to the path or keyword given. With nothing to collect, say so, with the script's report when it ran, and stop; otherwise name, beside the counts by kind, each source that holds nothing to collect: each lessons-learned file, each other `docs/library/` document, `docs/retros/`, and each of the three signal folders, a folder standing for its files. The contract's start-up line counts these items.

**2. Group and propose.** Items of one class and one rule form one group: a signal with the collected items its `recurs:` names (anything else it names is not an item and is left as it is), and an item with no `**Class**` by reading. An item that draws a general rule from code since removed is grouped by that rule. An item that states no rule, only a fact about one piece of code, joins no rule's group: such items are grouped by the file they sit in and proposed for drop. Each group gets one proposed outcome:

- **Rules**: one or more overlay rules, each naming its overlay, `**Step**`, `**Class**` and `**Source**` in the contract's forms, and its text. The overlay and step are the layer the item says owns the rule, or, when it names none, the layer whose step acts on it, and the heading in the installed plugin's file (two levels above this skill's directory) where that layer acts on it; the `**Class**` is the item's own, or one chosen by the contract's slug rule.
- **Already held**: an existing overlay rule states the same rule, confirmed by reading, whatever its `**Class**`; name that rule.
- **Drop**, with its reason (an item an existing overlay rule states is **Already held**, never dropped): the plugin's own text, an existing overlay rule or a library document already covers it, it states no rule, or it is about code since removed. An item whose failure recurred while the plugin's text that covers it was in place is not covered by that text: it gets a rule for what the text leaves out.

**3. Ask.** Show every group in one numbered table: its number, its items (kind and path), its outcome, and for each proposed rule the overlay, step and opening words. Then ask one AskUserQuestion call per target overlay, in the order of the contract's list of names, holding the groups whose rules or holding rule are in that overlay, and one more for the drop groups: accept the recommendations (the first option), change them by group number in the free-text answer, or leave them for now (the last option). A group with rules in several overlays is asked once, under the first of them, and its row shows every rule. An overlay with no group to ask about gets no question. A change that moves a group to another overlay is written there, at the step the answer names or, when it names none, one chosen as step 2 says, and is not asked again.

**4. Write, then act on the sources.** For each accepted group, in table order:

- Read the overlays as they now stand, check that no rule already holds each of the group's rules (as **Already held** says), and write each one that is not held: its `docs/overlays/sources.md` entry first, then the rule, creating either file with its header when it is missing.
  - A title that a rule of that overlay already has is not used for another: choose one that is free. An entry whose rule is gone is replaced by the new rule's.
  - A held rule with neither a `sources.md` entry nor an inline `**Source**` line gets its entry, naming the group's items.
- Only once every rule of the group is written or held, its entry with it, act on its sources, alike for a converted, an already-held and a dropped group:
  - a lesson entry, an `## Amendment` in a lessons-learned file included, is deleted;
  - an observation is deleted;
  - an amendment in another library document is folded into the body where it belongs and its block removed, as `consolidate.md` (beside this file) does, with no separate approval of the rewrite, since accepting the group approved it; a contradiction with the body is still asked as `consolidate.md` says. A dropped one is folded the same way, unless it is dropped as about code since removed, when its block alone is removed;
  - a signal is marked ` — promoted {YYYY-MM-DD}`, or ` — declined {YYYY-MM-DD}` when its group is dropped.
- A write that fails leaves every source of its group untouched, and the failure is reported. A rerun after a failed delete finds the group's rules already held and acts only on the sources.
- An item in no accepted group is left as it is.

**5. Remove emptied files.** A `### {Category}` heading left with no observation under it is removed. A `lessons-learned.md` file with no `##` entry left is deleted, as is a retro whose observations are all deleted or retired, and `docs/retros/` and `docs/cpm/retros/` once empty. A folder that held only deleted files is removed. No other library document is deleted.

## Finishing

End with the path of each file written or skipped and, for an import, the scope it was given. After a `learn`, also give the script's report when it ran, and name each overlay rule written, each item deleted or folded, each signal marked and each file removed.
