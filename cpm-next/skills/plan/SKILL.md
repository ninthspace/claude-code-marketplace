---
name: plan
description: Turn whatever planning material already exists into the next artefacts needed to build — product brief, spec, and epics with stories and acceptance criteria — for greenfield or brownfield projects in any starting state. Reads existing discussions, briefs, specs, ADRs, epics, PRDs, READMEs and code, fills only the gaps, and amends existing documents when direction changes. Use whenever the user wants to plan, scope, specify, break down or re-plan work, even if they only name one of brief, spec or epics. Triggers on "/cpm-next:plan".
model: opus
effort: medium
---

# Plan

Write the planning artefacts `do` needs to build the right thing: only what's missing, at the depth the work needs. The brief, spec and epics are outputs, not stages to walk through.

Read `shared/artifacts.md` and `shared/planning-formats.md`, at the plugin root two levels above this skill's directory, before writing anything. Other tools parse the artefacts, so their formats, paths, numbering and status values are fixed.

## Done means

Unless the user names a nearer target ("just the brief", "up to spec", "only epics for FR7–FR9"), where the run stops, it is done when:

- every artefact from where the project stands down to epics exists, and each traces to the one above it;
- every Must Have requirement is satisfied by at least one story, and every story's `**Satisfies**` names real requirements;
- every acceptance criterion is something `do` can check, by a test or by a concrete manual step, or is a `[user]` criterion written with its exact steps and the observation that proves it;
- nothing the user still has to decide is hidden inside a story: decisions go in Assumptions or come back as questions.

## 1. Take stock

When you start, write the contract's start-up line (**Overlays**).

Read what exists before asking anything:

- The overlays the contract's readers table gives `plan` (**Overlays**), before anything else, and again after an overlay is written in this run. Apply each rule at the step it names. Pass over a missing overlay, or a missing `docs/overlays/`, without a word.
- What bears on the work, so the plan builds on what the project has already decided, deferred and recorded about it. At least: the document the run starts from (with no argument, the discussion headers and the spec and epic lists that choose it, as `$ARGUMENTS` below says); the specs, epics, ADRs and review records of the area the work changes; `docs/library/`, except the files whose name ends in `lessons-learned.md`; every open `**Pivot deferred**` line; and a search of the rest of `docs/` for the terms the work uses, with each hit read where it bears on the work. Leave out the `docs/retros/` folder throughout. Also planning material outside CPM's shape: `PRD.md`, `README.md`, `CLAUDE.md`, issue text the user pastes.
- In a brownfield project, the code: stack, conventions, the modules the work touches, the test setup and test command. For a large codebase, give each area to its own subagent on `opus`, in parallel, and check each report against the files it cites. For a plain lookup, use the `cpm-next:scout` agent.
- `$ARGUMENTS`: a description, a path, a target, or nothing. With nothing, the likely starting point is the most recent unconcluded discussion or the most recent spec without epics; say which you picked.

Then state the starting point in one or two sentences, what exists, what's missing and what this run will produce, and carry on without waiting for approval.

## 2. Ask once, then work

Ask every question that only the user can answer and whose answer would change scope, cost or a choice that is hard to reverse, together in one AskUserQuestion call: up to four, merging or dropping the rest, each with options and a recommended default. Don't ask what the material already answers. Decide everything else yourself and record it in the artefact's Assumptions, for the user to overturn at review. If there are no such questions, say so and go straight to writing.

When the spec will read records from outside the codebase, one of those questions covers every such source together: it asks for a real sample of each (a path, or leave to fetch one through access the session already has) and for the source's documentation. Never ask for credentials.

## 3. Write what's missing

Work top-down from the first missing artefact, skipping any level that would only restate the one above. A small, well-understood change can go from a discussion or description straight to a `00-` epic.

**Brief**: when the problem, users or value aren't yet written down anywhere. Offer two or three genuinely different approaches, pick one with reasons, and keep the rest as alternatives considered.

**Spec**: the contract's sections, with the testing strategy tied to the project's real test command. In a brownfield project, ground every requirement in the current code by naming the models, routes or components it extends. Write a separate ADR only for a decision that will outlive this spec.

A requirement that restates a rule another component owns (a counting rule, a file format, a window or threshold) quotes it or cites its `file:line`, and never paraphrases it, since a paraphrase drops the cases its tests are then built without. An architecture decision that names which component writes a file also names what writes it first, before that component has ever run.

A spec that reads a data source gets the contract's **Data Sources** section. Redact a supplied sample as the contract says and write it at the path its bullet names, leaving the commit to the user. A source with no sample gets a `sample due` bullet, an Assumption that its tests are built from the documentation's examples, and two stories in the spec's user-checks epic: one whose only criterion is the `[user]` step of placing a redacted sample at the bullet's path, and one blocked by it and marked for independent tests (**Story fields**), whose test-proven criteria are the identity and conservation criteria (**Epics**) over that sample, written by its own test-writer in new files.

When the spec is non-trivial, put it through a challenge pass before writing epics: two or three roster personas, each a subagent on `opus`, look for what would make the plan fail from their perspective. Fold in what holds up, and write every finding into the spec's **Challenge** section, in the contract's form.

**Epics**: split by coherent deliverable, not by layer, into stories that are each a unit of value.

- **Controls and floors.** A criterion stating what must not happen, must not change or never occurs names its control in its own text: the same inputs, in the same fixture, with the forbidden outcome present, fail the check (remove the guard, or make the forbidden change); and, where it compares a set, a floor that names members the set must contain, since a check that the set is not empty passes with members missing. A negative assertion with no control passes when the feature does nothing.
- **Identity and conservation.** A story that stores, upserts or merges records has three criteria for each record type, over its identity (the **Data Sources** bullet's or, for records the codebase defines, the requirement's): records distinct by identity that share every non-identity attribute the code could mistake for a key (name, title, date, parent, position) are all kept, with its control (a store keyed on any non-identity attribute fails it), in a fixture from the sample with such records added where it has none; every record received is created, updated, unchanged or skipped, the counts summing to the records received, each skip's reason recorded where the spec says; and the same records delivered again, or one identity twice in one delivery, change nothing beyond the first, with its control (a store that inserts on repeat fails it).
- **The rule, not an instance.** State each criterion over the rule its requirement sets, not one instance of it ("every export streams its rows", not "the January export streams its rows"); name one case only when the requirement is about that case, and write a regression for one reported input beside the criterion for the rule the report shows broken, not instead of it. A control's inputs and a floor's members name instances on purpose.
- **Bounded memory.** A story that reads or keeps data that grows without a bound the story sets (a log nothing rotates, a cache keyed by something that comes and goes, transcripts, a table a date range selects from) has a criterion that its peak memory depends on what it shows or on the live set it keeps, not on how much data has ever existed, proved by a test that seeds a large input and asserts a heap or peak-memory ceiling, with its control (the unbounded read fails it).
- **Purpose and agreement.** A criterion names what its requirement is for ("resources the page loads", not "every `href`"), and is read against the other criteria of its story, so that no two of them can only be met by contradicting each other.
- **Tags.** Tag each criterion by who or what proves it, and split one that needs two kinds of proof (a browser check and a test, or a test and a user step) into one criterion per proof.
- **User checks.** A spec's `[user]` criteria go in one final user-checks epic of that spec, so that no other work waits on the user: no other epic names it in `**Blocked by**`, it is blocked by the epics whose work its criteria check, and a story in it that holds `[user]` criteria is blocked by nothing that holds one. A `00-` epic puts its `[user]` criteria in a final story that no other story names in `**Blocked by**` and that is blocked by the stories whose work its criteria check.

**Story fields**:

- Set `**Blocked by**` only for a real ordering constraint, since `do` runs unblocked stories, in parallel where they are independent.
- Give a story `**Effort**: high` when a mistake would be costly or hard to see: security, authorisation, migrations and other data changes, concurrency, executable scripts and hooks, or code the plan found hard to understand. Give it `**Effort**: low` when it is mechanical: a config value, a copy change, a rename, a row in a table. Otherwise leave the field off. Add `**Model**: haiku` only to a `low` story whose edit the story fully determines, leaving no choice of where or how to make it.
- Give a story `**Independent tests**: due` when it has a criterion a test proves and either reads a **Data Sources** source, upserts or merges records by an identity, imports or exports records, serves an API other systems call, or changes security, authorisation, the shape of stored data (a migration, schema or stored file format) or an executable script or hook, never for `**Effort**: high` alone; a story whose criteria are all `[manual]`, `[browser]` or `[user]` is never marked, and a form that saves what its user typed is not marked for that alone.
- A marked story's criteria name its boundary: the entry point (route and method, command signature, job or listener with its input, or the component class a test mounts), the outbound seam a test fakes (the HTTP client and how it is faked, a disk, a file path, a queue) and the stored state a test reads (the tables or models, their identity columns, and where skips are recorded).

**Lessons**:

- Before writing an epic's criteria, decide which rules of the overlays read at **1. Take stock** bear on the epic's area.
- Reflect a rule about what the result must satisfy or how it is checked in a criterion of the story it applies to; name a rule about how to build without a criterion. Name each bearing rule in the epic header's `**Lessons**` line, in the contract's form (**Fields on the epic header**), one that also bears on how to build listed again as `(build)`, and list no rule that doesn't bear.
- When two overlay rules conflict, follow the one the contract's precedence picks (**Overlays**). When a library document has been superseded, follow the newer one. Record either choice in the spec's Assumptions.

## Existing material

- **Adopt, don't regenerate.** Build on an existing brief, spec or epics. Write anything new in CPM format, but don't convert documents that aren't going to change.
- **Foreign epics or task lists** that `do` needs to run are converted into the epic format, with the original's path in `**Source spec**`; items clearly finished become `Complete`.
- **Changing direction** is an amendment, made as the contract's **Amending an existing artefact** says. Resolve every `**Pivot deferred**` breadcrumb that points at a file you're amending, and remove it once resolved.
- **Conflicts between documents**, or between documents and code, are reported with both sources cited. Settle them in the artefact you're writing, or ask if they're the user's call.

## Finishing

End with three short headings:

- **Needs you**: open decisions and the assumptions most worth checking, first, and every `Rejected` finding in the spec's **Challenge** section that governs and is not yet marked confirmed or superseded.
- **Written**: each path, with one line on what it holds (the review record too, when the review ran), then the contract's `Applied:` line (**Overlays**) for each overlay rule applied.
- **Next**: normally `/cpm-next:do {first epic}`, or `/cpm-next:do all {spec}` when the spec's epics are ready to run unattended, run in a new session after `/clear`.

Then take the **Needs you** items one at a time, in order. For each, say in a few lines what it is, which document and section it touches, what each answer would change, and which you recommend and why. Ask it alone in one AskUserQuestion call, with your recommendation as the first option and `Leave it for now` as the last, and act on the answer before raising the next item: amend the document it concerns and the `Pending` stories it reaches, with an `**Amended**` line where the document existed before this run. A confirmed assumption needs no edit; a confirmed `Rejected` challenge finding is marked confirmed, and an overturned one amends the spec and is marked superseded, as the contract defines. After the last item, review the epics (below), then restate **Written**, with the review record, and **Next** if the answers or the review changed them.

**Review.** Whenever the run wrote or amended epics, say in one line before the review which of them you send and the part of the rule each meets, and which you do not send and why. An epic is sent when it has `Pending` stories and is large, touches code you found unfamiliar, or the **Next** this run gives is `/cpm-next:do all {spec}`. Run `/cpm-next:review` through the Skill tool once, on all the epics sent in its several-epic scope, after the last **Needs you** item is settled (an item left for now counts as settled and stays listed). Send nothing when the user's request says not to review.

`review`'s walk recommends `/cpm-next:plan` for a finding that reaches back into the spec. When the user says yes there, settle it now by the amendment rules above, without asking again, and update the finding's Remediation entry, marking superseded the challenge bullet it reopened; one left for now stays open. Epics amended this way are not sent to review again. The **Next** you restate is yours, not the review's, and names each epic with a review finding left open, with that finding, beside the `do` command.
