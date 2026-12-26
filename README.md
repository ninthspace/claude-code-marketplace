# Claude Code Marketplace

A Claude Code plugin marketplace whose main offering is **cpm-next**: a planning and building method for Claude Code, plus the mods that keep its model, effort and progress in view. It also holds smaller development tools.

## cpm-next in brief

cpm-next turns an idea into working, tested code through a short chain of artefacts kept in your repository's `docs/` folder: a discussion record, a product brief, a specification, and epics made of stories with acceptance criteria. Six skills cover the whole path:

| Skill | What it does | Finished when |
|---|---|---|
| `/cpm-next:party` | Discussion with named specialist personas (PM, Architect, Developer, UX, QA and others) | A discussion record is saved and the next step is named |
| `/cpm-next:plan` | Writes whatever is missing of brief, spec and epics, from whatever already exists | The artefacts down to the epics exist and trace upward |
| `/cpm-next:review` | Independent challenge of the epics before they are built | Critical and Warning findings are fixed or waiting on you |
| `/cpm-next:do` | Builds stories, verifies each acceptance criterion with evidence, and has each story audited | Every story in scope is Complete and the tests pass |
| `/cpm-next:library` | Curates reference documents in `docs/library/` that planning and building read, and turns what the repository has learned into overlay rules in `docs/overlays/` | Documents carry complete front-matter; accepted rules are written |
| `/cpm-next:status` | Read-only report of where things stand and the next command to run | Nothing is written |

Each skill declares its model and effort: Opus plans, reviews and builds, an Opus `test-writer` agent writes a marked story's acceptance tests before it is built, an Opus `auditor` agent checks every story before it closes, a Haiku `scout` agent answers lookups, and `status` runs on Haiku. The artefact formats are defined in `cpm-next/shared/artifacts.md`, and those of the brief, the spec's `## Challenge` section, the review record and the library document in `cpm-next/shared/planning-formats.md`; the plugin's own log of changes is in `cpm-next/README.md`.

**Training material** (open in a browser):
- [`cpm-next-onboarding.html`](cpm-next-onboarding.html) — install it and run your first spec in an afternoon
- [`cpm-next-presentation.html`](cpm-next-presentation.html) — a slide deck introducing the method
- [`cpm-next-training-guide.html`](cpm-next-training-guide.html) — the full guide: every skill, the artefacts, the mods and day-to-day practice

CPM and DPM, the earlier planning plugins, were withdrawn on 2026-10-08. Their source is in this repository's git history.

## Installation

Inside Claude Code:

```bash
/plugin marketplace add ninthspace/claude-code-marketplace
```

**The suffix is the marketplace's name, not the repository's.** `marketplace.json` declares `ninthspace-marketplace`, and every installed plugin is keyed by it, so `cpm-next@claude-code-marketplace` resolves to nothing.

### The cpm-next set

Install these at user scope (the default), so one install serves every repository:

```bash
/plugin install cpm-next@ninthspace-marketplace           # the six skills, the auditor, test-writer and scout agents
/plugin install cpm-next-models@ninthspace-marketplace    # mod: holds each skill's model and effort, per-story effort
/plugin install cpm-next-progress@ninthspace-marketplace  # mod: /progress-tracker, claude.ai trackers per spec and an overview of every project
/plugin install whats-next@ninthspace-marketplace         # mod: /next, a live pane of the work left in the repository
/plugin install plugin-sync@ninthspace-marketplace        # mod: reloads open sessions when a plugin here is updated
/reload-plugins
```

Only `cpm-next` is required. The four mods are optional, and each adds one thing:

| Plugin | Kind | Without it |
|---|---|---|
| `cpm-next` | Skills and agents, and a commit guard (a hooks module) | — |
| `cpm-next-models` | Mod (function hooks) | A skill's model and effort last only for the turn that invoked it; later turns of a `do` run fall back to the session model, and stories are not given their own effort |
| `cpm-next-progress` | Mod, adds `/progress-tracker` | No shareable progress pages or cross-project overview; read the epic docs or run `/cpm-next:status` |
| `whats-next` | Mod, adds `/next` and lists the stories waiting on you apart from those to build | No live pane; run `/cpm-next:status` |
| `plugin-sync` | Mod | After an update, run `/reload-plugins` in each open session |

**Mods** are plugins of function hooks that run inside Claude Code. They load like any plugin, run no model calls of their own unless stated, and are switched off and on with the plugin. A session that was open before you installed one needs `/reload-plugins` to load it.

**Per-project setup for `/progress-tracker`.** In a repository whose spec has epics in `docs/epics/`, run `/progress-tracker 01` (the spec's number). The mod writes the page and asks Claude to publish it, then saves the tracker's link and keeps the table in step with the epic docs from then on. `/progress-tracker all` then shows every project's trackers in a pane, and `/progress-tracker all publish` puts the same overview on a claude.ai page. Details under [CPM Next Progress](#cpm-next-progress).

**Keeping up to date.** The marketplace auto-updates when Claude Code starts. `plugin-sync` then reloads sessions that were already open. To update straight away, from any directory:

```bash
claude plugin marketplace update ninthspace-marketplace
claude plugin update cpm-next@ninthspace-marketplace      # and each other plugin that changed
```

### Other plugins

```bash
/plugin install noteplan@ninthspace-marketplace
/plugin install php-lsp@ninthspace-marketplace
/plugin install js-simplifier@ninthspace-marketplace
/plugin install filament-mockup@ninthspace-marketplace
/plugin install generated-files@ninthspace-marketplace
/plugin install weather@ninthspace-marketplace
/plugin install commit@ninthspace-marketplace
/plugin install session-dashboard@ninthspace-marketplace
```

## Available Plugins

### CPM Next

**Plan and build with six skills: party, plan, review, do, library, status**

The skills read and write Markdown artefacts under `docs/`: `discussions/`, `briefs/`, `architecture/`, `specifications/`, `epics/`, `reviews/`, `quick/`, `library/` and `overlays/`, with legacy lessons-learned files and `retros/` converted by `library learn` and otherwise only counted. The artefacts are the only state; there are no progress files to clean up. A typical path:

1. `/cpm-next:party` to talk an idea through (optional).
2. `/cpm-next:plan` to write the brief, spec and epics. It reads what in `docs/` bears on the work (the specs, epics, ADRs and reviews of the area it changes, the library, and a search of the rest), asks its questions in one batch, and fills only the gaps. In a brownfield project it grounds every requirement in the current code.
3. `/cpm-next:review`: `plan` runs it for a qualifying epic, and you run it yourself for any other.
4. `/cpm-next:do` to build: one story (`/cpm-next:do 3`), one epic, one spec's epics (`/cpm-next:do all 49`) or `all`, which run unattended and mark a blocked story instead of stopping, or a description of a small change (`/cpm-next:do add a CSV export button`), which gets a `docs/quick/` record with written acceptance criteria before any code. A story `plan` marked `**Independent tests**: due` (one with a test-proven criterion that reads an external source, upserts or merges records by an identity, imports or exports records, serves an API other systems call, or changes security, authorisation, the shape of stored data or an executable script or hook; `**Effort**: high` alone does not mark one) first gets its acceptance tests from the `test-writer` agent, written from the spec, the story and the source's real sample through the boundary the story names; `do` runs them before the build, counts a failure against a boundary that already answered as its red (`before the build`), and the builder makes them pass without changing them. Each acceptance criterion gets an `Evidence` line, and a criterion a test proves records the failure that test gives when the lines it covers are undone (one red per criterion, and one more for its control when it names one), taken in one red pass per story. A criterion only you can prove (`[user]`) is checked at the end of the run, and a story waiting only on such checks is skipped. Each story is audited before it closes. Before the audit, `do` reads the story through the auditor's own checks (defects, scope, conventions, unexpected inputs and words over the diff, then the evidence and tests once the reds are in) and takes its targeted test run (only the story that closes its spec takes the full suite, after its audit, and a small change runs full). A failed audit is fixed and followed by another, scoped to its findings and their fixes, which audits the fix code as new code, until one passes, at most four, attended or not, with each round recorded so a resumed story carries on its count. A fourth audit holding a Critical marks the story blocked; one holding Warnings only has them fixed and the story closes with no audit after. The lead builds a story that nothing builds beside, makes every audit fix and takes every red pass outside worktree mode; a subagent builds only as one of a parallel batch, or a `**Model**: haiku` story. Start `do` in a new session (after `/clear`): a session that ran `party`, `plan` or `review` first is slower. Stories that share no files or state are built in parallel by default; `--parallel` builds unblocked stories together in git worktrees, one subagent each, even when they touch the same files, and merges them; it covers code and tests, and stories that need the running app, a lock-file change or a shared migration still go one at a time. `--parallel check` says what it would do, and whether the test suite is isolated enough for it, without building anything. Without the flag, `do` makes the same check for stories that do share files, and names any batch that qualifies. A run ends with **Needs you**, only what waits on you, and then walks through each item one at a time with a recommendation. A failure `do` finds is recorded as a `**Signal**`; one seen a second time is offered under **Needs you**, unless it joins a candidate already waiting or matches one you declined: against the rule it broke, as a rewording or retirement of that rule; otherwise as a candidate listing each option that fits, in the order more effort for such stories, retiring or narrowing the rule that caused or allowed it, and a new overlay rule, with the first recommended and a reason for each passed over. In a Laravel project, `do` runs the `laravel-simplifier` agent over a story's changes only when the story has `**Effort**: high`, its builder changed more than 200 lines of PHP and Blade outside `tests/` and `database/`, or it was resumed from an earlier session.
5. `/cpm-next:status` whenever you return to the project.

**Overlays.** Each repository keeps what it has learned as rules in `docs/overlays/`, one file per reader (`plan`, `do`, `review`, the auditor and the test-writer). Each reader applies its rules at the step they name, over the plugin's own text and `docs/library/` (your `CLAUDE.md` still wins), and reports which it applied. Where each rule came from is kept beside them in `docs/overlays/sources.md`. A rule is written, narrowed or retired only on your answer: to a candidate `do` raises when a failure repeats, or to the rules `/cpm-next:library learn` proposes from a repository's lessons, retros and recurring signals. In the plugin's own repository a repeated failure that no overlay rule covers becomes a candidate change to cpm-next itself, written to a discussion record for `plan`; a repeat against an overlay rule is proposed as a rewording or retirement there too.

**Test runs.** Stories and epics take targeted runs: a story runs the tests its evidence cites, the test files it changed and the tests that run its changed code (`cpm-next/shared/test-runs.md`). A file many tests rely on, code no test runs, a deleted or renamed code file and a file a merge conflict changed wait for the spec's one full run, taken by the story that closes the spec after its audit and its fixes; a small change runs full. Before a spec's first story `do` pins its reference: the last passing full run that still stands, or one full run taken then. A test that fails in a targeted run and that the story did not touch is run alone: a pass names it flaky, a failure the reference lists is pre-existing, and anything else is the story's to fix. The spec's run passes when it fails no test the reference does not list; a regression it finds is fixed in the closing story, and the `Complete` story whose change explains it gets a `missed-regression` signal. A spec held back by a blocked story is listed under **Needs you** every run. There is no setting.

**Story effort.** `plan` gives a story `**Effort**: high` where a mistake is costly or hard to see, and `**Effort**: low` for mechanical edits; with `cpm-next-models` installed, `do` builds each story, and the fixes after a failed audit, at that effort. A `low` story marked `**Model**: haiku` is built by a Haiku subagent.

**Data Sources.** A spec that reads records from outside the codebase names each source's documented identity and a real, redacted sample under the test fixtures in its `## Data Sources` section (or `sample due`, with a story for you to supply one), and every story that stores, upserts or merges records gets criteria that records sharing all but their identity are all kept, that every record received is accounted for, and that a repeat delivery changes nothing.

**Agents:** `test-writer` (Opus) writes a marked story's acceptance tests before the build, as new files only, and runs none; `auditor` (Opus, read-only) checks a finished story's evidence (including each recorded red), diff, scope, tests, unexpected inputs and user-facing text, reading the `**Test run**` line and result `do` hands it rather than running tests again (it runs none on a targeted result, and warns when the run left out a test, was too narrow, is missing, or names no deferred full run for a story the rules make full), and running probes only in a suite that is isolated or that `do` says is free, and checking with `git hash-object` that no independent test on a story's line was changed; `scout` (Haiku, read-only) answers lookups such as where something is used or what a read-only query returns.

**Quick Start:**
```bash
/plugin install cpm-next@ninthspace-marketplace
/reload-plugins
/cpm-next:plan a CSV export for the bookings report
```

### CPM Next Models

**Holds each cpm-next skill's model and effort for its whole run**

A Claude Code mod. A skill's `model` and `effort` frontmatter normally lasts only for the turn that invoked it. This mod keeps them for every later turn of the run, including your replies to the skill's questions, until you run another skill, switch model or effort yourself, or `/clear`. A skill Claude loads during the run, such as one for publishing a page, leaves the hold in place. It runs `do all` at `medium` effort, and gives `/cpm-next:do` a `set_story_effort` tool so each story is built at its own `**Effort**`, never below `medium` in a `do all` run. The footer shows what is held, for example `cpm-next:do · story 3 · opus · low`.

**Commands:** `/cpm-models` shows what is held; `/cpm-models off` releases it.

**Works under `sec-default`.** Claude Code's built-in `sec-default` mod sends `classic.*` and `skill.prompt` events past every user-installed plugin, so the mod reads skills from the typed prompt and the Skill tool instead. A typed built-in such as `/cost` leaves the hold alone. No managed settings are needed: seating the mod in the prepend tier through `prependPlugins` works only when the marketplace is a local folder declared in managed `extraKnownMarketplaces`.

**Quick Start:**
```bash
/plugin install cpm-next-models@ninthspace-marketplace
/reload-plugins
```

**Develop:** `claude plugin validate cpm-next-models` and `claude plugin test cpm-next-models`.

### CPM Next Progress

**claude.ai progress trackers for cpm-next specs, kept in step with the epic docs, and an overview of every project's**

A Claude Code mod (a plugin of function hooks). Name a spec and the mod writes a build order for its stories to a small JSON file, which you can edit; Claude then publishes a private claude.ai artifact showing that order as a table, grouped by phase. The mod compares the table with the epic docs in `docs/epics/` whenever they change, and tells Claude which rows to update. Status, titles and outstanding blockers come from the epic docs; the order, phase labels, notes and open decisions come from the build-order file. Every check also saves each tracker's counts to the mod's own store, which feeds a pane and an overview page showing all projects at once. A project that keeps its CPM documents under `docs/cpm/` instead, with a `docs/cpm/specifications/` folder and no `docs/specifications/`, is read from there; the paths below then start `docs/cpm/`.

**The mod only reads.** It lists the artifact's rows through the `ArtifactData` tool, which auto mode does not ask about, and never writes to it. Claude's own `ArtifactData` calls do the writing, so no permission rule is needed. An earlier version wrote to the artifact itself, and auto mode refused those calls intermittently with "The server-side auto mode classifier gave no verdict for ArtifactData".

**Build-order file:** `docs/specifications/NN-build-order.json`:
```json
{
  "title": "01-Series Build Order",
  "spec": "docs/specifications/01-spec-requirements-matrix-todos.md",
  "decisions": [
    "[01-05 S2, input] New name from the client",
    "Questions for no one story, shown in a strip above the table"
  ],
  "phases": [
    { "label": "No visible change", "items": [
      { "epic": "01-05", "story": 1, "note": "Default value keeps today's text" },
      { "epic": "01-05", "task": "3.1" }
    ] },
    { "label": "Waiting on input", "note": "Shown beside the phase label", "items": [
      { "epic": "01-05", "story": 2, "waitingOn": "new name from the client" }
    ] }
  ]
}
```
An item is a story (`story`) or one task (`task`) of an epic, named by the epic's number prefix. `waitingOn` shows the item as **Waiting on input** until it is removed from the file. `artifact` holds the tracker's link; the mod adds it when Claude publishes the page.

**Decisions.** A decision that starts with `[{epic} {S|T}{id}, {kind}]`, such as `[01-05 S2, input]` or `[01-05 T3.1, review]`, belongs to that row: the row shows it under Needs you, with its kind, and the text after the prefix. The prefix is read tolerantly (`s` or `S`, `S04` for story 4, spaces around the comma, a kind of several words). A decision with no such prefix, or one naming no row of the tracker, is listed in a strip above the table headed "Not matched to a row".

**The first build order** is written from the spec's epics (those whose number starts with the spec's): one phase per epic, epics ordered by their `**Blocked by**` epics, each epic's stories ordered by their `**Blocked by**` stories and then by number. Superseded and withdrawn epics and stories are left out. Edit the file afterwards to reorder, regroup, split a story into tasks or add `waitingOn`.

**Statuses:** Complete, Waiting on input (a `waitingOn` item, or an unblocked story, not marked blocked, whose only criteria without `Evidence` are `[user]` or carry a `- Waiting on user:` line, whether Pending or In Progress), In progress (the story says so, or one of its tasks has started), Pending. The page shows a Pending row with no blockers as Ready, as whats-next does; the stored status stays Pending. A row's date moves only when its status changes. Blockers shown are the story's and epic's `**Blocked by**` items not yet Complete, earlier unfinished tasks of the same story, and any `waitingOn`.

**The page** is a split view: a table on the left with the columns #, Title, Status, Model, Effort, Time and Needs you, grouped by phase, and the selected row's detail on the right, which stays in view while the table scrolls. Below 900 px the Model and Effort columns are hidden (the detail always shows both), and below 760 px the detail sits above the table.
- **#** is the row's `{epic} {story}` (`01-05 S2`). Blockers show under the status as `after 01-05 S2`, `after Epic 01-03`, or `waiting on …` for anything else. A row's note shows its first line under the title.
- **Model** is the model the story was built on: its `**Model**` field when it has one, else the model the mod saw write the story's epic doc when the story started (the family of the model that answered that agent loop's last step), else, for a story not yet started, `cpm-next` `do`'s planned model from its SKILL.md frontmatter, shown muted. **Effort** is the story's `**Effort**`, medium when it has none.
- **Time** is `took {span}` for a finished story that was timed, `{span} in` for a timed story in progress, and `typically {range}` beside it, or alone for a story not yet started, once that effort has a steady range.
- **Needs you** counts the row's decisions. The summary above the table gives the total of every row's decisions and the unmatched ones, with a button that selects the next row holding any.
- **The detail** shows the row's model and effort, its start, expected-by window and running time (or how far past the typical range it has run), the typical range for its effort, the time it took, its blockers, its full note, its decisions with their kind, and how many of its criteria are met.
- The page picks a row to show: the one you picked while it exists, else the first holding decisions, else the first in progress, else the first not finished. Each title is a button, so Tab and Enter or Space select a row.

**How it works:**
1. After any tool call that writes (Edit, Write, Bash and so on), the mod checks whether an epic doc or build-order file changed since the last check. If none did, it does nothing more.
2. If one did, it reads the tracker and works out the writes that would bring it in line. If there are none, it says nothing.
3. If there are some, it saves them to `.claude/cpm-next-progress/NN-build-order.pending.json`, shows you a one-line notice, and gives Claude a note with the artifact link and the writes. Claude applies them with one `ArtifactData` batch, or with the `claude-artifacts` server's `db_write` where a session has that instead. More than eight writes stay in the file, and Claude hands them to a Haiku subagent, which reads the file and applies each batch, so they never enter the main conversation. Writes that only change rows' criteria counts, as each `Evidence` line `do` adds does, get no note and no notice: they wait for the turn's end (step 4).
4. When Claude's turn ends with a tracker still behind, the mod submits a prompt of its own asking for the same writes, so they are not passed over in the middle of a task. The prompt names the rows, the pending file that holds their writes and how to apply it (Claude itself for up to eight writes, a Haiku subagent for more), so the writes are applied from the file; they also go to Claude as context you do not see. It checks again at the end of that turn, and after two such prompts in a row it stops and shows you a notice instead. A tracker left behind by an earlier session is picked up the same way, at the end of the first turn.

**Epics with no spec.** Epics planned straight from a discussion, numbered `00-01` and so on with no `00-spec-*.md`, still get a tracker: `/progress-tracker 00` writes `docs/specifications/00-build-order.json` from the `00-` epics, titled from the first of them, with its `**Source spec**` line as the source.

**A deleted tracker.** Once a spec's work is done you can delete its artifact. The mod then reports that tracker as no longer existing, in one line, and stops reading it; nothing else is checked differently. `/progress-tracker 01` for that spec removes the dead link from the build-order file and publishes a new tracker. To stop the line instead, delete the `artifact` entry from the build-order file yourself.

**Finished work costs nothing.** A tracker whose rows are all Complete and in step, or whose artifact was deleted, is settled: later checks skip it without reading its build-order file or its artifact, until that build-order file changes. A bare `/progress-tracker` still checks it. So a story reopened in a finished spec reaches its tracker only through `/progress-tracker` or an edit to the build-order file. The epic docs are read once per check, not once per tracker.

The folder `.claude/cpm-next-progress/` holds generated files (the pages and the pending writes, including `overview.html` and `overview.pending.json`); `/progress-tracker 01` and `/progress-tracker all publish` add it to the project's `.gitignore`.

**Commands:**
- `/progress-tracker` — checks every tracker in the repository now and prints what differs, or "up to date". In a repository with one spec and no tracker yet, it prepares that spec's tracker instead.
- `/progress-tracker all` — opens the pane of every project's trackers; `/progress-tracker all finished` includes the finished ones.
- `/progress-tracker times` — how long this project's stories have taken and how long each story in progress has run (see **Story timings**).
- `/progress-tracker all publish` — writes the overview page and asks Claude to publish it, or to republish it to its link if it has one.
- `/progress-tracker 01` (or a spec file, or a build-order file) — writes `docs/specifications/01-build-order.json` from the spec's epics if it does not exist yet, writes the page to `.claude/cpm-next-progress/`, and adds that folder to `.gitignore`. It then submits a prompt asking Claude to publish the page. When Claude does, the mod saves the link to the build-order file and gives Claude the rows to write. `init` before the name still works. For a spec that already has a tracker, it rewrites the page from the current template and asks Claude to republish it to the same link; the republish checks the tracker at once and gives Claude the writes its rows lack.

**Every project at a glance.** `/progress-tracker all` opens a pane with one row per tracker in every project, grouped by project, those with work left first: the title, a bar, done of total, and the stories in progress, or the date the counts last moved. The rows fit the pane's own width: in a narrow pane, such as one side of a split, each title gets a line of its own with the bar beneath it. Finished and deleted trackers are counted under their project rather than listed; `/progress-tracker all finished` lists them too. Each check saves its tracker's counts to the mod's own store, so the pane reads no repository and no artifact; it is redrawn as checks run and once a minute while open, to show other sessions' checks. A project appears once a session there has run a check, and one whose build-order file was removed is dropped when the pane opens.

**The overview as a claude.ai page.** `/progress-tracker all publish` writes `.claude/cpm-next-progress/overview.html` and asks Claude to publish it; the mod keeps its link in its own store, since the page belongs to no one project. The page shows a card per project with a row per tracker, linked to that tracker, and totals across all of them. Finished trackers are counted under each project, with a button to list them; the choice is remembered in that browser. Its rows (collection `trackers`, one document per project and spec, such as `slate--01`) are copied from the index and carry the project's folder name, never its path. They are kept in step as the trackers are: a check that changes the index works out the rows the page lacks, and Claude writes them. The page is read only when the index changed since its rows last matched. A bare `/progress-tracker` brings the page in line from any folder, and asks Claude to write what it found at once. If the page is deleted, the mod forgets the link and says so once; `/progress-tracker all publish` makes a new one.

**Story timings.** Each check that sees an epic doc change records the stories whose status moved, stamped with the time the doc was written. A story is timed from the check that sees it go from Pending to In Progress to the one that sees it Complete; a story already under way when timing began, or one seen to jump straight from Pending to Complete, gets no time, and a reopened story goes on from its first start. Only projects with a build-order file are checked, so only they are timed. Once a project has 10 timed stories, `/progress-tracker times` gives the middle half of their times and the median, overall and for each `**Effort**` with 10 of its own, and for each story in progress, how long it has run and roughly how long is left. An estimate counts as a prediction only while the slower quartile is within three times the quicker one; past that the times are shown but no time left is given. The pane adds the time in to each story in progress, and the typical range when it is a prediction; so do the tracker page, in its Time column and detail, and the overview page, beside each story in progress. The tracker's rows carry only a story's start and the minutes it took, and its meta one typical range per effort, so a moving estimate rewrites the meta and no row; each page works out the time in itself and redraws it every minute. `/progress-tracker times` names the model each story in progress started on beside its effort, as `04-01 S5 (medium, opus): 20 min in`. Pages published before 0.7.0 need their template again: `/progress-tracker 04` for a tracker and `/progress-tracker all publish` for the overview republish to the same links. Times run from the first start to the close, so a story left In Progress overnight takes the night with it; the median and quartiles keep one such story from moving the estimate much.

**Asking in words.** Claude has a `publish_tracker` tool that does what `/progress-tracker 01` does, so "publish the progress tracker" in a prompt gets the plugin's page and not one Claude writes by hand. A `story_times` tool answers "how long until story 5 is done?" from the timings, as `/progress-tracker times` does, rather than from Claude's guess at the steps left.

**Data layout** (in the artifact's database, readable by anyone it is shared with, writable by editors): collection `items`, one document per row (`01-05-s1`, `01-05-t3.1`), each with `model` (lowercase family, `opus`), `modelPlanned` (`true` only on a planned model), `effort` (`low`, `medium`, `high` or `xhigh`) and, when it has decisions, `needs` (`[{ kind, text }]`); a story row also has `criteria` (`{ met, total }`), a timed story in progress `started` (epoch ms), and a timed finished one `took` (minutes). No row carries a typical range. Document `meta/tracker` has the title, spec, last update, every decision (`decisions`), the decisions no row holds (`unmatched`), the number of timed stories (`timed`) and one range per effort with a steady estimate (`typical`, each `{ range, low, high }`, the bounds in minutes). The overview page has one collection, `trackers`, one document per project and spec (`slate--01`), with `timings` (story, started, typical) for its timed stories in progress.

**Mod store** (`$.store`, on this machine only): `index:<root>/<file>` per tracker, `settled:` and `gone:` for finished and deleted trackers, `checked:`, `behind:` and `times:` (each story's status, effort, start, finish and the model it started on) per project, and `overview:url` and `overview:synced` for the overview page. `checked:` and `settled:` carry the version of the row shape, so a release that changes it makes the next check read every tracker.

**Upgrading to 0.9.0.** An existing tracker gets the split view with `/progress-tracker {nn}`, which rewrites its page and republishes it to the same link. The first check after the upgrade rewrites every row of every tracker in the project, settled ones included, since the rows gain fields; more than eight writes go through the Haiku subagent as usual. A page not yet republished keeps the old table and loses its "typically" text, which now comes from the meta, until it is republished.

**Quick Start:**
```bash
/plugin install cpm-next-progress@ninthspace-marketplace
/reload-plugins

/progress-tracker 01
/progress-tracker all
/progress-tracker all publish
/progress-tracker times
```
The mod asks Claude to publish each page. The spec needs its epics in `docs/epics/` first.

**Reads:** the cpm-next epic format (`cpm-next/shared/artifacts.md`), as What's Next does.

**Develop:** `claude plugin validate cpm-next-progress` and `claude plugin test cpm-next-progress`. To run the working tree, start Claude Code with `--plugin-dir cpm-next-progress`. Both commands run on the newest Claude Code installed, while open sessions may run an older one; see `docs/maintenance/README.md` for loading the mod under each.

### What's Next

**A live pane and band showing the cpm-next work left in the current repository**

A Claude Code mod (a plugin of function hooks). It reads the `docs/epics/` and `docs/specifications/` folders of the repository the session runs in — or the nearest folder above it that has either, up to the repository's top and never the home folder; a project that keeps its CPM documents under `docs/cpm/` is read from there — and shows every story not yet `Complete`, in the order to build them, and every spec no epic has been planned from yet. It reads the files directly, with no model calls, so it stays current as `/cpm-next:do` or you edit the epics.

**What it shows:**
- **Pane** — the story in progress and its next task, every remaining story in order (`doing`, `ready`, or `after Story 1` / `after Epic …`, with `(your check)` after a dependency that is a story waiting on you, or an epic whose only stories left are such stories), a **Waiting on you** block listing each story only you can finish with each criterion still unproven, and each open epic's story count. Opens by itself in a repository with work left when the terminal is at least 144 columns wide; `/next` opens it at any width.
- **Specs without epics** — each spec in `docs/specifications/` that no epic was planned from, in number order. A spec counts as planned when an epic is numbered after it (`03-spec-…` → `03-01-epic-…`) or an epic names its file in `**Source spec**`; a spec whose own `**Status**` is `Complete`, `Superseded` or `Withdrawn` is left out, as is a withdrawal notice (a `**Withdrawn**` or `**Superseded by**` field, or `WITHDRAWN` / `SUPERSEDED` in its title).
- **Band** — one line above the prompt with the next story, its next task, and how many stories are left; with nothing left to build, the first story waiting on you (`Waiting on you … (n waiting · /next)`), and with none of those, the first spec to plan.
- **Next steps** — an `Ask Claude` button (hotkey `a`) that asks Sonnet for a short note on what to do next, from the ordered list and the first two stories in full. The note is kept per repository across sessions and dimmed once the epics change after it was written; with nothing left to build it asks what to do about the stories waiting on you.

**Order of execution:** stories waiting on you (an unblocked story, not marked blocked, whose only criteria without `Evidence` are `[user]` or carry a `- Waiting on user:` line) are not work to build, so they leave the order and are listed apart; of the rest, stories already `In Progress` first; then the other stories of epics under way (the epic's own `**Status**` is `In Progress`, or one of its stories is); then everything else. Within each group, repeatedly, the ready story with the lowest epic number and story number, treating each as done before choosing the next. So working on a higher-numbered epic out of order moves it to the top once its Status says `In Progress`. A story is ready when everything its own `**Blocked by**` and its epic's `**Blocked by**` name is `Complete`; epics in `docs/archive/epics/` count when resolving those dependencies. Stories whose dependencies can never be met (an unknown epic, a cycle), and stories that depend on a story waiting on your check, are listed last.

**Quick Start:**
```bash
/plugin install whats-next@ninthspace-marketplace
/reload-plugins

# Open the pane and print the ordered list into the conversation
/next
```

**Reads:** the cpm-next epic format (`cpm-next/shared/artifacts.md`) — `**Status**`, `**Blocked by**`, `**Story**` and `**Task**` fields, and a story's criteria (each criterion's last backticked tag and its indented `Evidence`, `Not met:` and `- Waiting on user:` lines, and a legacy `**Evidence**:` field), read case-insensitively, with `Done` read as `Complete`. `Superseded` and `Withdrawn` epics are skipped.

**Develop:** `claude plugin validate whats-next` and `claude plugin test whats-next`. To run the working tree instead of the installed release, start Claude Code with `--plugin-dir whats-next` (and uninstall the release, or both draw).

### Plugin Sync

**Open sessions pick up plugin updates without a manual `/reload-plugins`**

A Claude Code mod (a plugin of function hooks). Every five minutes, and after each answer, it compares `~/.claude/plugins/installed_plugins.json` with the versions of this marketplace's plugins that the session loaded. When one differs, it shows a one-line notice naming the plugins and versions, and runs `/reload-plugins`, which waits until the session is idle. A project-scope install is compared for sessions in that project, and the user-scope install for all others.

**It does not install updates.** The marketplace's auto-update does that when any new session starts, or run it yourself once, from any directory:
```bash
claude plugin marketplace update ninthspace-marketplace
claude plugin update cpm-next@ninthspace-marketplace   # each plugin that changed
```

**Quick Start:**
```bash
/plugin install plugin-sync@ninthspace-marketplace
/reload-plugins
```
Install it at user scope so every session loads it. A session already open needs one manual `/reload-plugins` to load the mod; after that it reloads itself.

**Develop:** `claude plugin validate plugin-sync` and `claude plugin test plugin-sync`.

### NotePlan Search

**Search and query NotePlan notes from Claude Code**

A skill for searching NotePlan content across:
- **Notes folder** - Standalone notes
- **Calendar folder** - Daily/weekly/monthly notes
- **Spaces** - Team/shared notes (SQLite database)
- **iCloud** - If syncing via iCloud Drive

Results are sorted by most recently modified first.

**Quick Start:**
```bash
# Search for a term
/noteplan coffee

# List all Spaces notes
/noteplan --list --spaces

# Fetch full note by ID
/noteplan --get UUID

# Search with date filters
/noteplan meeting --after 2025-01-01

# Natural language queries
/noteplan find me everything about project planning
```

**Key Features:**
- Full-text search across all NotePlan sources
- Date filtering (--after, --before)
- JSON output for AI tools
- Direct noteplan:// URLs to open notes in the app
- Excludes @Templates, @Trash, @Archive by default (use --all to include)

**Requirements:**
- macOS with NotePlan 3 installed
- Python 3

[View full documentation](./noteplan/SKILL.md)

---

### PHP LSP

**PHP semantic code intelligence for Claude Code**

Adds 24 LSP tools to Claude Code for PHP files via [intelephense](https://intelephense.com/) and the [lsp-mcp-server](https://github.com/ProfessioneIT/lsp-mcp-server) bridge.

**Capabilities:**
- Go-to-definition, find references, find implementations
- Hover info (type signatures, documentation)
- Code completion and signature help
- Diagnostics (errors, warnings) per file and project-wide
- Safe rename across entire codebase
- Code actions (quick fixes, refactoring)
- Call hierarchy and type hierarchy
- File analysis (imports, exports, related files)
- Document formatting

**Quick Start:**
```bash
# One-time setup (installs intelephense + lsp-mcp-server, configures project)
/php-lsp:setup

# Restart Claude Code — LSP auto-starts on first use

# Check everything is working
/php-lsp:status
```

**Requirements:**
- Node.js >= 18
- Git

[View full documentation](./php-lsp/README.md)

---

### JS/TS Simplifier

**Simplify and improve JavaScript and TypeScript code across an entire codebase**

A skill that scans all JS/TS files (or a configurable subset) and applies clarity, consistency, and maintainability improvements while preserving exact functionality. Unlike targeted simplification of recently changed files, this skill works across the whole codebase.

**Three parallel analysis agents:**
- **Modern Syntax** — ES2015+ and ES2020+ upgrades (optional chaining, nullish coalescing, async/await, const/let)
- **Code Quality** — Dead code removal, conditional simplification, naming improvements, error handling
- **Structure & Reuse** — DRY violations, module organisation, function complexity, async patterns

**Quick Start:**
```bash
# Simplify all JS/TS files in the project
/js-simplify

# Narrow to a specific directory
/js-simplify src/

# Only git-modified files
/js-simplify only changed

# Focus on a specific pattern
/js-simplify focus on async patterns
```

**Key Features:**
- Parallel three-agent analysis for comprehensive coverage
- Respects project conventions (CLAUDE.md, ESLint, Prettier, tsconfig)
- Configurable scope — all files, specific directories, globs, or git-changed only
- Safety-first — never changes what the code does, only how it does it
- Flags ambiguous cases for manual review rather than auto-applying

**Supported File Types:**
- `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.tsx`

[View full documentation](./js-simplifier/SKILL.md)

### Filament Mockup

**Build high-fidelity Filament v5 admin mockups for stakeholder sign-off**

A skill that turns a product brief or spec into a single self-contained HTML file that looks pixel-accurate to a real Filament v5 admin panel — clickable enough to walk a stakeholder through every screen and flow, and throwaway by design (the real Filament build regenerates all of it natively). Mockups use the real captured Filament theme CSS and Filament's exact `fi-*` markup, so what stakeholders sign off on is what gets built. **Not** for production Filament code or customer-facing/front-end mockups.

**Workflow:**
- **Capture** — lift the compiled theme CSS and design tokens from a real Filament v5 panel
- **Inventory** — build an FR → screen matrix so every element traces back to a numbered functional requirement
- **Build** — reuse Filament's exact `fi-*` grammar; mark genuinely custom components with the `mk-` namespace
- **Verify** — measure with Playwright rather than eyeballing, then sign off with a coverage audit
- **Hand off** — write the durable routing table (`docs/mockups/surface-routing.md`) so the downstream builder `mockup-to-filament` knows which surfaces it owns (works stand-alone — no `brief-to-mockups` prerequisite)

**Quick Start:**
```bash
# Turn a brief/spec into clickable admin screens
create a Filament mockup from docs/specifications/05-spec-admin-panel.md

# Or describe it directly
mock up the admin panel for this PRD
```

**Key Features:**
- Single self-contained HTML file — opens by `file://`, zero environment to stand up
- Maximum fidelity to Filament's real design language (captured theme, Albert Sans, standard layouts)
- Every element traces to a functional requirement — invented UI is flagged, not silently added
- Visible `mk-` vs `fi-*` boundary distinguishes mockup scaffolding from real Filament
- Bundled scaffold, capture/verify scripts, and an `fi-*` grammar cheat-sheet
- Part of the mockup→build family — a *producer* whose output the *builders* consume (`mockup-to-filament` for Filament, `mockup-to-blade` for bespoke); emits a routing handoff naming the lane per surface

**Requires:** Node + Playwright for the capture/verify scripts (`npm i -D playwright && npx playwright install chromium`).

[View full documentation](./filament-mockup/SKILL.md)

### Generated Files

**A pane listing the files Claude generated this session, each with an Open button**

A Claude Code mod (a plugin of function hooks). Skills such as `code-to-uml`, `filament-mockup` and the md2docx wrapper write HTML, Office and image files, often into the session scratchpad; this pane collects them so they can be opened without finding the path.

**What it records:** files with the extensions `.html` `.htm` `.svg` `.png` `.jpg` `.jpeg` `.gif` `.webp` `.docx` `.xlsx` `.pptx` `.pdf` that are
- written or edited with the Write or Edit tools, or
- named in a Bash command and changed while it ran (a leading `cd <dir> &&` sets the folder relative paths resolve against). For `md2docx` and `pandoc` runs, the `.docx` beside each `.md` named is checked too, since md2docx writes there by default.

**What it shows:** a "Files" pane, newest first, up to 30 files: each file's name and folder with **Open** (hotkeys `1`–`9`, macOS `open`, the default app) and **Reveal** (shows it in Finder), and a **Clear** button. The pane opens by itself when the first file is recorded, where the terminal is at least 144 columns wide; `/files` opens it at any width and prints the list into the conversation. The list covers the current session only.

**Quick Start:**
```bash
/plugin install generated-files@ninthspace-marketplace
/reload-plugins

/files
```

**Requires:** macOS (`open`).

**Develop:** `claude plugin validate generated-files` and `claude plugin test generated-files`.

### Weather

**The current weather for a place you set, in the prompt footer**

A Claude Code mod (a plugin of function hooks). Shows the condition and temperature, e.g. `☁️ Overcast 18°C · Inverness`, dimmed at the right-hand end of the footer beside the mode labels. Data comes from Open-Meteo (no API key), refreshed every 15 minutes; if a refresh fails, the last reading stays.

**Location:** the plugin's **Location** row in `/config`, default `Inverness, GB`. A trailing two-letter country code narrows the search: a bare `Inverness` finds a US Inverness first. Each location is geocoded once and remembered across sessions.

**When it fails:** with no reading yet, the footer shows `weather: <reason>` (for example `forecast HTTP 503`). `/weather` refreshes at once and prints the reading, or why the refresh failed.

**Quick Start:**
```bash
/plugin install weather@ninthspace-marketplace
/reload-plugins
```

**Develop:** `claude plugin validate weather` and `claude plugin test weather`.

### Session Dashboard

**Every live Claude Code session on one local board, by what it needs from you**

A local web server, started at login by a LaunchAgent, serving `http://127.0.0.1:4777`. Each session is a card in one of four columns, Needs you, Your turn, Working and Quiet, with how long it has been in that state and what it asks, last said or is doing; its command, epic and folder open on request. The cpm-next stories and decisions waiting on you are cards below the sessions in Needs you. In a narrow window the columns stack, and a banner says when the board has stopped updating. The terminal icon on a card raises its tab through claude-monitor.

**Requires:** macOS, [claude-monitor](https://github.com/ninthspace/claude-monitor) running, and Node 24 or later. Questions and subagents show only with claude-monitor's hooks installed.

**Quick Start:**
```bash
/plugin install session-dashboard@ninthspace-marketplace
/session-dashboard install
/session-dashboard open
```

`/session-dashboard status` reports whether the server runs and what it found; `/session-dashboard uninstall` removes the LaunchAgent. Details in [session-dashboard/README.md](session-dashboard/README.md).

**Develop:** `claude plugin validate session-dashboard`, and `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root.

### Commit

**Stage everything, commit with a structured message, and optionally push and watch the deployment**

Two skills:

| Skill | What it does |
|---|---|
| `/commit [title]` | Runs `git add -A`, reads the staged diff, and commits with a message in four sections: Changes Made, Rationale, Outstanding Issues, Files Modified. When the branch name ends in digits (`feature/auth-123`), the title starts with `#123`. |
| `/commitp [title]` | Does the same, pushes the branch to origin, then watches the push-to-deploy deployment the push starts on Laravel Forge (or, when no Forge site matches, Laravel Cloud) with the Monitor tool, and reports each status change and the outcome. It never starts a deployment itself. |

Both stage every change: neither stages files selectively nor unstages anything.

The full names are `/commit:commit` and `/commit:commitp`. Use them if another plugin or a personal command also defines `/commit` or `/commitp`.

**Deployment watching** uses `skills/commitp/scripts/deploy-watch.php`. Forge needs `forge login` (it reads `~/.laravel-forge/config.json`); Cloud needs the `cloud` CLI signed in. Exit codes: 0 deployed, 1 failed or cancelled, 2 nothing deploys this repository and branch on push, 3 no deployment of the commit appeared within 90 seconds, 4 configuration or API error.

**From a terminal:** `commit/scripts/commit.sh [title]` runs `/commit` through `claude -p`.

**Quick Start:**
```bash
/plugin install commit@ninthspace-marketplace
/reload-plugins

/commit
/commitp "Story 2.9: Implement search functionality"
```

**Requires:** git; PHP for deployment watching.

**Develop:** `claude plugin validate commit`; deploy-watch tests: `php commit/skills/commitp/scripts/tests/deploy-watch-test.php`.

## Removing Plugins (when in Claude Code)

```bash
/plugin uninstall cpm-next@ninthspace-marketplace
/plugin uninstall cpm-next-models@ninthspace-marketplace
/plugin uninstall cpm-next-progress@ninthspace-marketplace
/plugin uninstall whats-next@ninthspace-marketplace
/plugin uninstall plugin-sync@ninthspace-marketplace
/plugin uninstall noteplan@ninthspace-marketplace
/plugin uninstall php-lsp@ninthspace-marketplace
/plugin uninstall js-simplifier@ninthspace-marketplace
/plugin uninstall filament-mockup@ninthspace-marketplace
/plugin uninstall generated-files@ninthspace-marketplace
/plugin uninstall weather@ninthspace-marketplace
/plugin uninstall session-dashboard@ninthspace-marketplace

# Remove the entire marketplace
/plugin marketplace remove ninthspace-marketplace
```

## License

MIT - See [LICENSE](LICENSE) for details

## Contributing

Contributions welcome! Please:
1. Follow the existing plugin structure
2. Include comprehensive documentation
3. Add tests where applicable
4. Update the marketplace manifest
5. Submit a pull request

## Support

For issues or questions:
- Open an issue on GitHub
- Check plugin-specific documentation
- Review the [Claude Code plugin docs](https://docs.claude.com/en/docs/claude-code/plugins)

## Author

Chris Aves

## Links

- [Plugin Documentation](https://docs.claude.com/en/docs/claude-code/plugins)
- [Marketplace Documentation](https://docs.claude.com/en/docs/claude-code/plugin-marketplaces)
- [Claude Code Documentation](https://docs.claude.com/en/docs/claude-code)
