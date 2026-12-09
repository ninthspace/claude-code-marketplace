# Planning Formats

Part of the artefact contract, with `artifacts.md`, read by `plan`, `review` and `library`. No mod parses it.

## Brief

```markdown
# Product Brief: {Title}

**Date**: {YYYY-MM-DD}
**Source**: {paths or "conversation"}

## Problem
## Vision
## Users and Value
## Key Features
### Essential
### Enhancing
## Constraints
## User Journeys
## Assumptions
```

Omit a section that would only contain filler. Keep Assumptions: it is where anything decided without the user is recorded.

## Spec Challenge

```markdown
## Challenge
**Personas**: {name}, … ({YYYY-MM-DD})
- {name}[ / {name}]: {finding} → Folded in: {where}
- {name}[ / {name}]: {finding} → Rejected: {why}
- {name}[ / {name}]: {finding} → Does not hold: {what the files show}
```

`## Challenge` is written by a challenge pass and only by one: a spec with no pass has no section. Its first line is `**Personas**:`, the roster `name` values of the personas used, from the roster `review` uses (the project's `docs/agents/roster.yaml`, else the plugin's); it is the only field line in the section, and every other line is a bullet, one per finding after merging duplicates and one per part of a finding partly acted on. A pass that found nothing has the bullet `- none`. A later pass adds its own `**Personas**:` line and bullets below, and the latest bullet on a point governs. A change to a point a bullet decided appends ` — superseded ({YYYY-MM-DD}): {what changed}` to it, and the user's confirmation of a `Rejected` bullet appends ` — confirmed by the user ({YYYY-MM-DD})`.

## Review

```markdown
# Review: {Epic title, or Epic title — Story N, or Spec title — epics}

**Date**: {YYYY-MM-DD}
**Source**: {epic path}{, epic path …}
**Reviewers**: {persona display names}{ — reused from the challenge: {name}, …}
**Findings**: {n} ({critical} critical, {warning} warnings, {suggestion} suggestions){; {m} decided at challenge}

## Summary

## Findings
- **[{Critical|Warning|Suggestion}]** {icon} **{persona}**: {finding}
  → Story {N}{, criterion or task}: {what is wrong and why it matters}

## Remediation
- Fixed: {finding} → {what changed in the epic}
- Needs you: {finding} → {the decision it waits on}
- Not acted on: {finding} → {why}
- Decided at challenge: {finding} → {spec path} **Challenge** ({date}): {names}: {recorded finding} → Rejected: {why}
- Reopens challenge: {finding} → {recorded decision}; {what was done}
```

A finding decided at challenge is listed under Findings with its persona's severity and counted in `{n}` and in `{m}`; `Reopens challenge:` is the finding's single Remediation entry, in place of `Fixed:`, `Needs you:` or `Not acted on:`.

A review of several epics lists every epic path in **Source**, in full and comma-separated (a prefix expanded, never a range), and takes the spec's title with `— epics`.

Critical means the story can't be built correctly as written. Warning means it can be built but will probably go wrong. Suggestion means it would be better but won't go wrong.

## Library document

```markdown
---
title: {Title}
source: {original path or URL}
added: {YYYY-MM-DD}
last-reviewed: {YYYY-MM-DD}
scope:
  - {scope value}
summary: >
  {two to five sentences of constraints, decisions and rules, written for skills}
---

{source content, unchanged}
```

All six fields are required. Filenames are kebab-case with no number prefix.

`scope` holds v3 skill names, because v3 skills filter the library on them; cpm-next skills read every library document regardless. Choose by what the document constrains:

| The document constrains | Scope values |
|---|---|
| what gets planned: requirements, domain rules, architecture | `discover`, `brief`, `architect`, `spec`, `epics` |
| how code gets written: standards, conventions, API contracts | `do`, `quick`, `review` |
| discussion: team norms, positions to argue from | `party`, `consult` |
| everything: glossaries, domain language, team conventions | `all`, alone |

Combine rows freely; an API contract is usually `spec`, `epics`, `do`.

`do` writes no lessons to the library; repeated failures become overlay rules (**Overlays** in `artifacts.md`). An amendment block, appended to a library document by the user, records a change to what the document says, and `library` consolidate folds it into the body:

```markdown
## Amendment — {YYYY-MM-DD}

**Source**: {where the change came from}
**Class**: {slug}

{The rule, how a criterion or check shows it holds, and the layer that owns it; what should change in this document.}
```

`last-reviewed` in the document's front-matter moves to today when an amendment is appended or folded.
