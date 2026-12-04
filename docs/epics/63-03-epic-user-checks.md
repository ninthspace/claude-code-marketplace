# User checks

**Source spec**: docs/specifications/63-spec-full-run-at-spec-end.md  
**Date**: 2026-12-04  
**Status**: Pending  
**Blocked by**: Epic 63-02-epic-release-0-26

## A real spec built with one full run
**Story**: 1  
**Status**: Pending  
**Blocked by**: —  
**Satisfies**: FR9

**Acceptance Criteria**:

- With 0.26.0 installed, run `/cpm-next:do all {spec}` in a fresh session in a project whose suite takes over a minute, on a spec with no story started, and report its **Changed** section and the spec's epic docs: the run made at most two full runs (the spec's closing run, and the reference run where the spec had none), every other story's `**Test run**` line is targeted or `none`, and any regression the spec's run found was fixed in the closing story with a `missed-regression` signal on the story that caused it. `[user]`

---
