# cpm-next Artefact Contract

The `whats-next` and `cpm-next-progress` mods parse these files, so the formats below are a contract: write them exactly, read them tolerantly.

## Where things live

| Artefact | Path | Written by |
|---|---|---|
| Discussion | `docs/discussions/{nn}-discussion-{slug}.md` | party; do, in the plugin's own repository (**Discussion record from `do`**) |
| Brief | `docs/briefs/{nn}-brief-{slug}.md` | plan |
| ADR (only for decisions that outlive one spec) | `docs/architecture/{nn}-adr-{slug}.md` | plan |
| Spec | `docs/specifications/{nn}-spec-{slug}.md` | plan |
| Epic | `docs/epics/{parent}-{seq}-epic-{slug}.md` | plan (structure), do (status, signals), library (signal marks) |
| Review | `docs/reviews/{nn}-review-{slug}.md` | review |
| Quick change record | `docs/quick/{nn}-quick-{slug}.md` | do; library (signal marks) |
| Reference library | `docs/library/*.md` | library, or the user; every skill reads it |
| Overlay (see **Overlays**) | `docs/overlays/{name}.md` | do, on the user's yes to a candidate or a rewording; library learn. Read by the skills and agents in **Overlays**' readers table |
| Persona roster override | `docs/agents/roster.yaml` | the user; replaces the plugin default entirely |
| Test-run rules | `shared/test-runs.md` at the plugin root | the maintainer; `do` and the auditor read it |

Read all of these as context whenever they bear on the work. Files from CPM v3, including legacy flat epics (`{nn}-epic-{slug}.md`) and coverage matrices (`*-coverage-*.md`), are valid input. This plugin does not create coverage matrices; the `**Satisfies**` field on each story carries the traceability instead.

## Numbering

`{nn}` is `max + 1` over the integer prefixes in both `docs/{type}/` and `docs/archive/{type}/`. Compare as integers, never as strings. Pad to at least two digits (`01`, `99`, `100`). Numbers are never reused and existing files are never renamed.

Epic prefixes are two-part. `{parent}` is the source spec's number, or `00` when the epic comes from a brief, discussion or description with no spec. `{seq}` is `max + 1` over existing epics with that parent, again across active and archive.

## Status vocabulary

The first token of a `**Status**:` value is what tools read. Anything after ` — ` is a human note.

- Stories and tasks: `Pending`, `In Progress`, `Complete`.
- Epics: those three, derived from their stories, plus the user-set terminal values `Superseded` and `Withdrawn`. Never set the terminal values yourself.
- Read `Done` as `Complete`; always write `Complete`.
- A story `do` has to stop on (a `Not met` line, an audit finding left unresolved, a failure it can't explain) is marked blocked: it keeps its status and adds the note ` — blocked: {reason}`, so tools still read the first token. The note comes off when the user settles what blocked the story and nothing else still blocks it; `do` then resumes the story. A story waiting on the user is not blocked.
- A story is unblocked when its `**Blocked by**` is `—` or every item it names is `Complete`, and every item its epic's `**Blocked by**` names is `Complete`. A `Superseded` or `Withdrawn` epic never satisfies a dependency.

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

## Spec

```markdown
# Spec: {Title}

**Date**: {YYYY-MM-DD}
**Source**: {brief / discussion / ADR paths, or "conversation"}

## Problem Summary

## Functional Requirements
### Must Have
- **FR1**: {requirement} — AC: {testable criterion} `[unit|feature|integration|browser|manual|user]`
### Should Have
### Could Have
### Won't Have (this iteration)

## Non-Functional Requirements
- **NFR1**: {requirement with a measurable threshold}

## Architecture Decisions
### AD1: {Decision}
{Choice, the alternatives considered, and why. Cite an ADR file if one exists.}

## Scope
### In Scope
### Out of Scope

## Testing Strategy
{Test command, which tags map to which suites, integration boundaries.}

## Data Sources
- {source}: identity {field(s)} ({where the source defines it}) — sample: {repository path} ({YYYY-MM-DD}{, version}) | sample due: {documentation path or URL}

## Assumptions

## Challenge
**Personas**: {name}, … ({YYYY-MM-DD})
- {name}[ / {name}]: {finding} → Folded in: {where}
- {name}[ / {name}]: {finding} → Rejected: {why}
- {name}[ / {name}]: {finding} → Does not hold: {what the files show}
```

`## Challenge` is written by a challenge pass and only by one: a spec with no pass has no section. Its first line is `**Personas**:`, the roster `name` values of the personas used, from the roster `review` uses (the project's `docs/agents/roster.yaml`, else the plugin's); it is the only field line in the section, and every other line is a bullet, one per finding after merging duplicates and one per part of a finding partly acted on. A pass that found nothing has the bullet `- none`. A later pass adds its own `**Personas**:` line and bullets below, and the latest bullet on a point governs. A change to a point a bullet decided appends ` — superseded ({YYYY-MM-DD}): {what changed}` to it, and the user's confirmation of a `Rejected` bullet appends ` — confirmed by the user ({YYYY-MM-DD})`.

`## Data Sources` is present only when the spec reads records from outside the codebase (an external API, a file feed, an import, a webhook), with one bullet per source.

- **Identity**: the source's own unique key for a record, taken from its documentation or contract, never inferred from field names.
- **Sample**: the smallest real extract from the source that holds every record shape the spec uses, two consecutive pages where the source pages its results, and records that share non-identity values where the source has them; it is under 100 KB and sits under the project's test fixtures.
- **Redaction**: every personal value and secret gets one stand-in per distinct value across the whole sample, an identity that is personal data included, so records that shared a value still share it and references between records still resolve; it removes no record and no field a criterion names.
- **Sample due**: a source with no sample yet reads `sample due`, naming the documentation its tests are built from.

`[browser]` marks a criterion proved only by a rendered page. `[manual]` marks a step `do` performs in the session outside the test suite. `[user]` marks one only the user can prove: a production run, a deploy, a sign-off, a third-party account.

Requirement labels (`FR3`, `NFR2`, `AD1`) are stable identifiers. When amending, add new numbers rather than renumbering.

## Epic

```markdown
# {Epic Name}

**Source spec**: {path, or the brief/discussion path for a 00- epic}
**Date**: {YYYY-MM-DD}
**Status**: Pending
**Blocked by**: —

## {Story Title}
**Story**: {N}
**Status**: Pending
**Blocked by**: —
**Satisfies**: {FR1, NFR2 — omit only for 00- epics}
**Effort**: {low | high — optional}
**Model**: haiku {optional, on a low story only}
**Independent tests**: due {optional}

**Acceptance Criteria**:
- {criterion} `[tag]`

### {Task Title}
**Task**: {N.1}
**Description**: {what this task covers within the story}
**Status**: Pending

---
```

`**Effort**` is how hard `do` thinks while building the story, and `**Model**: haiku` marks a `low` story as one a Haiku subagent can make (`plan` **Story fields** says when each is set, `do` step 1 how a story without `**Effort**` is built). Neither field changes what the story must deliver or how it is audited.

`**Independent tests**` marks a story whose acceptance tests the `test-writer` agent writes before the build; `plan` writes it as `due`, and `do` rewrites it in one of two forms: `{path} {blob}, … ({YYYY-MM-DD})` over every file the test-writer wrote, `{blob}` the first 12 characters of the file's `git hash-object`, with ` — revised {YYYY-MM-DD}: {path} ({citation})` appended for each revision, which also writes that file's new `{blob}`; or `skipped — {reason}` (`do`'s `independent-tests.md` says when). It is one line in the story's header block, before `**Acceptance Criteria**`, like `**Test run**`.

Stories are numbered from 1 within each epic. Tasks use `{story}.{seq}`. Intra-epic dependencies name stories (`Story 2`); cross-epic dependencies name the epic by filename prefix (`Epic 28-01-epic-setup`).

### Evidence against each criterion

`do` records evidence as an indented line directly under the criterion it proves, never in a separate block:

```markdown
**Acceptance Criteria**:
- {criterion} `[tag]`
  - Evidence: {test name, file:line}{ ({command})} — red: {message} with {lines undone in {file:lines} | mutation of {file:line}: {change}}
  - Evidence: {test name, file:line} — red: {failure text} — deferred full run, before the fix
  - Evidence: {test name, file:line} — red: {message} — before the build
- {criterion} `[tag]`
  - Evidence: {proof} — red: n/a — {manual | browser-observed | static | existing (reaches {file:line})}
- {criterion} `[user]`
  - Evidence (user, {YYYY-MM-DD}): {what the user reported} — red: n/a — user
- {criterion} `[tag]`
  - Not met: {what was tried and why it fell short}
- {criterion} `[tag]`
  - Waiting on user: {the steps the user carries out}
```

A test-proven criterion's evidence is incomplete without each of its red results, or an `existing` reason.

**Reds a criterion takes.** On a story whose `**Started**` line gives 0.22.0 or later, a test-proven criterion takes one red, plus one for its control when it names one (as the `existing` paragraph below says); alternatives it joins with "or" take none of their own. Each red is its own `Evidence` line; the control's names `[control]` in brackets after the test (`- Evidence: {test name, file:line} [control] — red: …`), and a criterion with a single red needs no bracket. A red recorded with an alternative's bracket (`[{alternative}]`) stands and is not a finding, and on a story resumed with such reds the first alternative's stands as the criterion's red. A held `before the build` red stands as the criterion's red, its control red still taken. `existing` is judged per red. A red's undone lines or mutation lie in the code that produces the value the cited assertion reads; a test double standing between that code and the assertion is a finding unless the criterion names it as its seam. A story with no `**Started**` line, or one below 0.22.0, takes one red per test-proven criterion. The `— deferred full run, before the fix` form records a regression a deferred full run showed (`shared/test-runs.md`). The `— before the build` form records an independent test's failure in the run `do` makes before the story's code is written, and applies only when the story's boundary already answered before the build (its route, command or component existed) and the failing assertion is the one that proves the criterion, not an earlier status, existence or setup assertion, and only while the `**Independent tests**` line has no ` — revised` note for the test's file. `{message}` is the first line of the failure message, or for a multi-line diff the first line that names the expected and actual values. The command is left out when it is the project's test command run on the named test.

Each `n/a` reason fits particular tags:

- `manual`: a `[manual]` criterion;
- `static`: a `[manual]` criterion proven by reading code or by `grep` with no test, and an untagged one proven that way;
- `user`: a `[user]` criterion, or a criterion whose `Evidence` line is in the `Evidence (user, {YYYY-MM-DD}):` form, which is the only form that carries it;
- `browser-observed`: a `[browser]` criterion checked with claude-in-chrome;
- `existing`: as the next paragraph defines it.

The fit is checked only on tagged criteria; `existing` is judged on every criterion, and its misuse, whatever the tag, is a Warning, not the Critical that an `n/a` reason misfitting its tag is.

`existing`, written `red: n/a — existing (reaches {file:line})`, fits a test-proven criterion (a tag the project's Testing Strategy maps to a suite, or untagged and proved by a test) that keeps behaviour the code already had and names no control. Its test's own body must be unchanged in the story's diff and must not be listed failing in the spec's reference (`shared/test-runs.md` **Run lengths**), and `{file:line}` is a line the story changed that the test executes. A criterion names a control when it is a must-not, must-not-change or never criterion under `plan`'s rule, or its text says `control`. A criterion a test proves takes no other `n/a`. An `existing` reason on a criterion for new behaviour, on one naming a control, on a test whose body the story changed, on one whose test the reference lists failing, or naming a line the test does not execute is a finding.

`- Waiting on user:` marks a criterion `do` treats as `[user]` though it is not tagged so (a browser check with no server or browser, a deploy); `do` writes it under that criterion and removes it when it writes the criterion's `Evidence` line.

How a tool reads a story's criteria: a criterion is a `- ` line under `**Acceptance Criteria**:`, continued on indented lines that are not sub-bullets; its tag is the last backticked word in it; its indented `- Evidence`, `- Evidence (user, …)`, `- Not met:` and `- Waiting on user:` lines belong to it; and a legacy story-level `**Evidence**:` field counts as evidence for every criterion of the story.

The criterion line itself is never edited to record verification, so its text stays comparable with coverage matrices and earlier readings. A story is `Complete` only when every criterion has an `Evidence` line; a `Not met` line leaves it blocked. A story that is unblocked, is not marked blocked, and has at least one criterion lacking `Evidence`, every such criterion being `[user]` or treated as `[user]` by `do`, is waiting on the user: it keeps its status, and `do` does not pick it. Read a legacy story-level `**Evidence**:` field as valid input, but don't write one.

### Fields `do` may add to a story

- `**Signal**: {class-slug} — {what failed, one line} ({file and step, rule or check involved})`, also in a `docs/quick/` record; see **Signals**.
- `**Test run**: {n} ({f} full, {t} targeted) — {full | targeted | none} — {command}: {passed} passed, {failed} failed in {length} — tree {hash} — {reason; …}{ — the changed file → tests that run it; …}`, also in a `docs/quick/` record (a deferred run's line gives its reasons, then the mapping). One line in the story's header block, before `**Acceptance Criteria**`, with no sub-bullets, rewritten on every test run by `do` (not by a red pass, the pre-build run of the independent tests or an auditor probe) and describing the story's last test run (the one the next audit is handed, or the deferred full run), its `flaky: {test}` reasons excepted (`shared/test-runs.md`). `{n}` counts the story's runs, `{f}` and `{t}` its full and targeted runs; `{failed}` counts failures and errors; `{length}` is the runner's serial length (`95s`, `31m 4s`), for readers, absent on lines written before 0.23.0; a run of zero tests is not a pass; a run over several test runners gives a command and counts for each; `none` (the story has no targeted set) keeps `{n} ({f} full, {t} targeted)` unchanged (`0 (0 full, 0 targeted)` for a story with no earlier line) and carries no command, pass/fail counts or hash, only its mapping of files `→ deferred full run` when it has any (`none — {file} → deferred full run; …`). The rules for the run, the reasons and `{hash}` are in `shared/test-runs.md`.
- `{git common dir}/cpm-next/run-lengths`, not a story field: one line appended after every full and runner run, `{YYYY-MM-DD} {full | runner} tree {hash} — {spec} — {pass | fail} — {runner}: {seconds}s{ ({part}: {seconds}s, …)}, {passed} passed{, failing: `{test}` `{test}` …}; …`, each runner's length serial (its parts' lengths summed). `{spec}` is `spec {nn}`, `spec {epic file stem}` for a `00-` or legacy flat epic, `quick {nn}`, or `reference`; `{pass | fail}` is whether the run passed (`shared/test-runs.md` **A pass**), or for a reference run whether any test failed; each failing test sits in backticks. Entries written without these fields stay valid and are never pinned as a reference. `{git common dir}/cpm-next/reference/{spec}` (`quick-{nn}`) holds the entry pinned as that spec's reference (`shared/test-runs.md` **Run lengths**). `{git common dir}/cpm-next/runs/{run}`, while a watched run (`do`'s `watch.md`) goes on: its PID and that process's start time (one of each per part a split run starts on its own), command, parts, snapshot, expected length, output and exit-code paths, and a `tree` line naming the checkout.
- `**Scratch**: {absolute path}` while a red pass runs, naming `{absolute git common dir}/cpm-next/scratch/{epic file stem}-{story}/` (or `quick-{nn}/`), the directory that holds the copies of the files being changed, a `manifest` of the working tree's changed paths with their blob hashes, and a `tree` file naming the checkout the pass runs in; the line and the directory are removed once the files are restored and the manifest compared.
- `**Audit**: pass ({YYYY-MM-DD}){, n findings fixed}` or `**Audit**: skipped — {reason}`, written when the story closes. A story that needs a deferred full run (`shared/test-runs.md`) has the line written when its audits are done, with ` — full run due: {reason}; … — story tree {hash}` appended (`{reason}` each reason the story is full, `{hash}` its story snapshot), and `**Audit**: fix due ({YYYY-MM-DD}) — full run failed: {test}; … — story tree {hash}` from a failing deferred run until the line reads `full run due` again (`shared/test-runs.md` **The deferred full run**); the `skipped — {reason}` form takes the same suffix. A story with either suffix is `In Progress`, so its dependents stay blocked; `do` step 6 rewrites the line without the suffix. Also in a `docs/quick/` record. A `**Test run**` line's `closes epic` reason, and a `full run due` or `fix due` line, written by cpm-next 0.25.0 or earlier, read as written; `do`'s resume bullets say what such a story takes.
- `**Started**: cpm-next {version} ({YYYY-MM-DD})`, also in a `docs/quick/` record: written by `do` at step 1 when it first sets the story `In Progress`, `{version}` from the installed plugin's `.claude-plugin/plugin.json`, and never rewritten; it says which rules the story follows (**Reds a criterion takes**).
- `**Probed**: {claim} → {observed} ({how}); {claim} → unprobed: {credentials | deploy | hardware | a person}; … ({YYYY-MM-DD})`, also in a `docs/quick/` record: written by `do` at step 1, before any test or code, and added to by a later probe (`do` step 1), on a story whose `**Started**` line gives 0.22.0 or later, one entry for each claim its criteria make about a runtime outside the repository's own code (a browser API, a third-party engine or library at run time, a checkout of one the repository builds against, the operating system); a claim about the repository's own code is not one. `unprobed` takes only those four reasons. A story whose criteria make no such claim has no line.
- `**Inline change**: {one-line summary} ({YYYY-MM-DD}){ — cited: probe: {what was run} → {observed}}` for a wording fix with no scope change.
- `**Amended**: {what changed} ({YYYY-MM-DD}) — cited: {file:line | FRn | conflicting criterion | probe: {what was run} → {observed}}`, also written by `review` when it edits a `Pending` story.
- `**Pivot deferred**: {change} → {artefact path} (Story {N}, {YYYY-MM-DD}) — cited: {citation}`

### Fields on the epic header

- `**Lessons**: {lesson reference} (Story {N}), {lesson reference} (build), …` names the overlay rules and signals that bear on the epic. Optional; omitted when none bears. A lesson reference is `{overlay path} → "{heading, verbatim}"` or a signal reference; a reference in an older form is read as it stands. A `**Lessons**` or `recurs:` reference whose target no longer exists is spent: it is read as naming nothing, and is not a finding. `(Story {N})` marks a lesson a criterion of that story reflects, listed once per such story; `(build)` one about how to build, which no criterion needs.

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
- A signal reference is `{epic path} → Story {N} → {slug}` or `{quick path} → {slug}`. The `recurs` reference is an overlay rule in the lesson reference form under **Fields on the epic header**, or a signal reference.
- A mark is appended to the end of the line's text, before any trailing spaces.
- `raised` marks a signal listed as a promotion candidate; `promoted` one written to an overlay or, in the plugin's own repository, to a discussion record (**Discussion record from `do`**); `declined` one the user refused. `do` **Signals** says how a repeat is routed and marked.

A signal written in the old form, with a second field after its slug and a version segment at its end, is read as it stands, with that field and that segment ignored.

A signal that never recurs is never read as context or reported.

## Overlays

An overlay holds the rules one repository adds to a cpm-next skill or agent. There is one file per layer, at `docs/overlays/{name}.md`, `{name}` one of `plan`, `do`, `review`, `auditor` and `test-writer`, in every repository, a `docs/cpm/` layout included. No mod parses an overlay.

```markdown
# Overlay: {name}

## {rule title}
**Step**: {file under the plugin root} → {heading}{ {n}}
**Class**: {class-slug}
**Added**: {YYYY-MM-DD} — cpm-next {version}
**Source**: {signal reference}, … | {former path} → "{heading or opening words}", …
**Reworded**: {YYYY-MM-DD} — {signal reference}

{The rule: what the reader does at that step in this repository, written to stand on its own.}
```

- **Step** names where the rule applies: a heading of the file, and `{n}` a numbered item or a bullet's bold lead-in under it, such as `skills/do/SKILL.md → The loop 4` or `agents/auditor.md → What to check 4`. A **build step** is `skills/do/SKILL.md → The loop` items 1 to 5, or any heading of `skills/do/worktree.md`.
- **Class** is chosen by the slug rule in **Signals**.
- **Added** gives the day the rule was written and the `version` in the installed plugin's `.claude-plugin/plugin.json`, the release whose text the `**Step**` was read against.
- **Source** gives, for a rule `do` wrote, the signal references of its candidate; for a rule `library learn` converted, each item converted: a signal's reference, and `{former path} → "{heading or opening words}"` for any other item, kept as provenance after that item is deleted.
- **Reworded** is appended once per rewording, naming the signal whose repeat showed the rule did not hold, and the rule text is rewritten in place. An entry with none has no such line.
- A rule is retired by deleting its entry.

**Precedence.** `CLAUDE.md` wins over an overlay rule, and an overlay rule wins over the plugin's own text and over `docs/library/`. Between two overlay rules that disagree, the one whose latest `**Added**` or `**Reworded**` date is later wins; on the same date, the one later in its file, and between two files, the one in the file later in the list of names above.

**Readers.** Each reader reads the overlays its row gives, and applies each rule at the step the rule names:

| Reader | Overlays it reads |
|---|---|
| `plan` | `plan` |
| `review` | `plan`, `review` |
| `do` | `do`; `plan` whenever it writes or edits a criterion, a small change's record included |
| `auditor` agent | `auditor`, `do` |
| `test-writer` agent | `test-writer` |
| `do`'s recurrence check (**Signals** in `do`) | all five |

**Report lines.** Two lines the readers write, in these forms:

- `Applied: {overlay path} → "{heading}"{ — overrides {skill} {step}}`, one for each rule the reader applied (it reached the step the rule names and acted on the rule there), in its closing report under the heading the reader names. ` — overrides {skill} {step}` is added where the rule departs from the plugin's text, `{skill}` the skill or agent and `{step}` the rule's `**Step**` heading and item.
- The start-up line, written by a reader that names it when it starts: `{n} items wait to become overlay rules: run /cpm-next:library learn`, `{n}` the count of the items `library` **Learn** collects. The reader then carries on. It is not written when the count is zero.

## Discussion record from `do`

In the plugin's own repository, `do` writes the candidate plugin changes the user says yes to into one discussion record per run, `docs/discussions/{nn}-discussion-{slug}.md`, numbered as **Numbering** says, for `/cpm-next:plan`. The record is created at the run's first yes, and each later yes in the same run is appended to it:

```markdown
# Discussion: {Title}

**Date**: {YYYY-MM-DD}
**Status**: Concluded

## {cpm-next file} → {step}
**Signals**: {signal reference}, …

{The change proposed.}
```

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

`do` writes no lessons to the library; repeated failures become overlay rules (**Overlays**). An amendment block, appended to a library document by the user, records a change to what the document says, and `library` consolidate folds it into the body:

```markdown
## Amendment — {YYYY-MM-DD}

**Source**: {where the change came from}
**Class**: {slug}

{The rule, how a criterion or check shows it holds, and the layer that owns it; what should change in this document.}
```

`last-reviewed` in the document's front-matter moves to today when an amendment is appended or folded.

## Amending an existing artefact

Edit in place and add an `**Amended**: {YYYY-MM-DD} — {summary}` line under the header. That header form is written on a document's header, by `plan` and by `review` amending a document; a line on a story takes the story-field form (**Fields `do` may add to a story**), written by `do` and by `review` editing a `Pending` story. `status` reads the date in either form: the `{YYYY-MM-DD}` the line carries, leading in the header form and in parentheses in the story form. Never rewrite a `Complete` story's criteria; add a new story for new work instead. When an upstream change alters what a `Pending` story must do, update that story in the same pass.
