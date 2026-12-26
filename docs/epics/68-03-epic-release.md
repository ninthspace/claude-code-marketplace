# Release cpm-next 0.29.0

**Source spec**: docs/specifications/68-spec-less-text-per-run.md  
**Date**: 2026-12-26  
**Status**: Pending  
**Blocked by**: Epic 68-02-epic-run-rules-on-demand  
**Lessons**: docs/overlays/plan.md → "Measure before setting a limit" (Story 1), docs/overlays/plan.md → "Say what a search cannot see" (Story 2), docs/overlays/plan.md → "A person reads text meant to be read" (Story 2), docs/overlays/do.md → "Evidence claims only what is shown" (build), docs/overlays/do.md → "Carry a change everywhere" (build)

The test commands are `node --test 'cpm-next/skills/library/*.test.mjs'` and `claude plugin test {plugin}` for cpm-next, cpm-next-models, cpm-next-progress and whats-next, from the repository root. The base text is 62f52a1. "The checks" are the unit check, the reference check and the walks of the spec's **Testing Strategy**, in `{git common dir}/cpm-next/checks/68/`; case names (A1, B2) are its table's. Where a criterion runs a walk, it passes as that section says. The script's tests are `.test.mjs`, since `claude plugin test` collects every `*.test.ts` of a plugin with a hooks module and fails on `node:test` (probed 2026-12-26); until 68-01 Story 4 writes them that glob matches nothing, which is not a pass. A unit whose text changes on purpose is recorded, old and new with its reason, in `units.md` beside the checks, by the story that changes it; "recorded" below means there.

## The final text holds together
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR10, NFR1, NFR2, NFR3  
**Effort**: high  
**Amended**: walks run again only where their files changed, `auditor.md` counted apart (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- The unit check over every plugin file the spec's epics edited, against the base text, lists only recorded units, since a unit mapped to its owner in one story can be lost in a later one `[manual]`
- The reference check over the final text lists no label that fails to resolve, no mention of a file whose moved text it means, and no full pointer without its read-again clause; its controls are run again on copies of the final text `[manual]`
- Every walk one of whose opened files changed after it last passed is run again over the final text and passes, as do B1, B4 and D2 whatever changed; the base outcomes are not taken again `[manual]`
- By `wc -c`: `test-runs.md`, `artifacts.md` and `do/SKILL.md` are within NFR1; an audit of an ordinary story (`auditor.md`, `artifacts.md`, `test-runs.md`, the `auditor` and `do` overlays) reads at most 55,000 bytes and an ordinary `do` run (`do/SKILL.md`, `artifacts.md`, `test-runs.md`, `watch.md`, the `do` overlay) at most 93,000, the overlays taken from a copy of this repository's that the script has moved. Walks B1 and B7 open no other plugin file but `agents/auditor.md`, which every `do` run reads and no story changes the size of by more than its pointers, and which is counted apart in both figures `[manual]`
- No line added to `cpm-next/skills`, `cpm-next/agents` or `cpm-next/shared` records history: the added lines are searched for `no longer`, `instead`, `used to`, `previously`, `formerly`, `moved`, `now`, `0.28`, `0.29` and `spec 68`, each hit accounted for, and then read through, since a search misses other wordings; control: a planted history sentence is found `[manual]`

### Run every check on the final text
**Task**: 1.1  
**Description**: The two scripts, the walks and the counts  
**Status**: Pending  

---

## 0.29.0 is described and versioned
**Story**: 2  
**Status**: Pending  
**Blocked by**: Story 1  
**Satisfies**: FR8, NFR4  
**Effort**: high  
**Amended**: the upgrade note's content given, the version check made checkable, tests and validation split (2026-12-26) — cited: docs/reviews/26-review-less-text-per-run-epics.md  

**Acceptance Criteria**:

- `cpm-next/.claude-plugin/plugin.json` and the cpm-next entry of `.claude-plugin/marketplace.json` both give 0.29.0, and no other file gives 0.28.0 as the current version `[manual]`
- `cpm-next/README.md` has a 0.29.0 entry with the size of each changed file, of an audit's reading and of an ordinary `do` run's, before and after, as Story 1 measured them, the `do` run's with and without `signals.md`, which a run that writes a signal reads; **How cpm-next learns** names `sources.md`; and **Upgrading to 0.29.0** says: run `/cpm-next:library learn` once in each repository that has `docs/overlays/`; it moves the `**Source**` and dated `**Reworded**` lines to `docs/overlays/sources.md` without asking, changes nothing if a line would be lost, and names any rule to rename first; commit both; until then the old form keeps working; a teammate on an older version may be asked again about a repeat already settled, and should update `[manual]`
- `docs/maintenance/README.md` is right in **Overlay files**, **Overlay steps**, **On-demand files**, **Run records and run lengths**, **The test-run rules** and every other entry that names a moved place `[manual]`
- The root `README.md` and the three guides (`cpm-next-onboarding.html`, `cpm-next-presentation.html`, `cpm-next-training-guide.html`) describe overlays, test runs and the version as 0.29.0 has them; each mention of an overlay's fields, `test-runs.md`, `Source` or a version is listed and judged, and each file is read where it describes how cpm-next learns, since a search misses a paraphrase `[manual]`
- A person upgrading can tell from the README alone what to run and what will change, judged by reading the entry and the note as they stand `[manual]`
- The tests of cpm-next, cpm-next-models, cpm-next-progress and whats-next pass, 185 or more in all, as do the script's `[manual]`
- `claude plugin validate cpm-next` and `claude plugin validate .` give no warning that 62f52a1 does not `[manual]`

### The documents
**Task**: 2.1  
**Description**: The README, the maintenance record, the root README and the guides  
**Status**: Pending  

### The version
**Task**: 2.2  
**Description**: The two manifests, last  
**Status**: Pending  
