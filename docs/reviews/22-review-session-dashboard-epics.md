# Review: Session dashboard — epics

**Date**: 2026-12-14  
**Source**: docs/epics/65-01-epic-session-snapshot.md, docs/epics/65-02-epic-server-and-page.md, docs/epics/65-03-epic-install-and-release.md  
**Reviewers**: Jordan, Bella, Casey  
**Findings**: 41 (7 critical, 27 warnings, 7 suggestions)

## Summary

Three reviewers, each given the spec without its Challenge section. Seven Critical findings, after merging duplicates. Five were fixed in the epics. Two are waiting on the user. The first is that the install checks cannot run from the plugin cache before a release. The second is a set of spec texts that the fixes depart from: the test command, how NFR1 is measured, FR4's stop rule and live-subagent rule, and FR10's install path. Most Warnings were controls, floors and fixture cases missing from criteria, plus error states with no criterion. They were fixed in place. 65-02's page story was split from its live-updates story, and 65-03's registration story now comes before the skill story. No overlay rules exist in this repository.

## Findings

- **[Critical]** 💻 **Bella**: `node --test session-dashboard/server/` fails on Node 24, which treats a directory argument as a module  
  → 65-01 Story 1, criterion 1, and the spec's Testing Strategy: every recorded test command would fail
- **[Critical]** 💻 **Bella** / 📋 **Jordan**: the launcher refuses paths outside the plugin cache, so the manual install checks cannot pass before the plugin is registered, pushed and installed, and registration was blocked by the skill story  
  → 65-03 Stories 2 and 3
- **[Critical]** 🧪 **Casey** / 💻 **Bella**: the memory check measured retained growth after `gc()`, so a whole-file reader that frees its buffers passes the control  
  → 65-01 Story 3, NFR1 criterion
- **[Critical]** 🧪 **Casey**: the reader stops once it has found the command and the tool call, so the epic write (FR12), usually older than both, is never reached  
  → 65-01 Story 3, reader criteria
- **[Critical]** 📋 **Jordan**: the user check expects each `do` session's story, but no story delivers a story for each row  
  → 65-04 Story 1, criterion 1
- **[Critical]** 💻 **Bella**: no story owns `server/main.ts`, which 65-03 and the browser checks depend on  
  → 65-02 Story 1
- **[Critical]** 💻 **Bella**: "first token" reads `In` from `In Progress`; waiting-on-user stories are usually Pending, which contradicts "no Pending one"  
  → 65-01 Story 2, criterion 1
- **[Warning]** 🧪 **Casey** / 💻 **Bella**: the redacted fixture `cwd`s don't exist, so three groups can't come out; there is no floor on groups and no identity case  
  → 65-01 Story 1, criteria 2–3
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 💻 **Bella**: the branch display rule is untested; "default branch" is undefined; detached HEAD is not covered; the branch cached forever goes stale  
  → 65-01 Story 1, criterion 5
- **[Warning]** 🧪 **Casey**: the import-every-file check has no floor, and its enum control would run inside `server/` alongside parallel test files  
  → 65-01 Story 1, criterion 9
- **[Warning]** 💻 **Bella**: raw `state` values and null `title`/`subagents` are untested; `EPERM` from `kill` means the process is alive  
  → 65-01 Story 1
- **[Warning]** 🧪 **Casey**: unparseable `sessions.json` on the first read has no defined result  
  → 65-01 Story 1, criterion 8
- **[Warning]** 🧪 **Casey** / 📋 **Jordan** / 💻 **Bella**: waiting-on-user needs tags, Evidence, `Waiting on user:` lines and blocker resolution, and has no control; the cache must hold parses  
  → 65-01 Story 2, criteria 1 and 5
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: build-order decisions have no floor; the folder contradicts the spec; there is no invalid-file case  
  → 65-01 Story 2, criterion 3
- **[Warning]** 🧪 **Casey**: "no cpm docs" has no control; the mtime cache has no floor and no `utimes`  
  → 65-01 Story 2, criteria 4–5
- **[Warning]** 🧪 **Casey** / 💻 **Bella**: worktree sessions read the main checkout's docs, which `do` in a worktree does not edit  
  → 65-01 Story 2
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: command detection must ignore the tag inside tool results and blob lines, and must include arguments; fixtures need older and newer calls  
  → 65-01 Story 3, criterion 2
- **[Warning]** 📋 **Jordan** / 💻 **Bella**: FR4's "when it happened" is unchecked; output for other tools is undefined  
  → 65-01 Story 3
- **[Warning]** 🧪 **Casey**: a truncated last line blanks all activity; chunk-boundary, UTF-8 and cap cases are missing  
  → 65-01 Story 3, criterion 3
- **[Warning]** 💻 **Bella** / 🧪 **Casey**: "a file without `.stopped`" disagrees with claude-monitor's live rule; the transcript path is the entry's content; there are no cases for two subagents or a missing transcript  
  → 65-01 Story 3, criterion 4
- **[Warning]** 🧪 **Casey**: slug derivation and the fallback are untested; the 50 MB fixture must keep the items beyond the cap  
  → 65-01 Story 3
- **[Warning]** 💻 **Bella**: up to 4 MB re-read per session on every refresh breaks NFR3's 200 ms on real files  
  → 65-01 Story 3, 65-02 Story 2
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: the bind check has no control and no floor, and passes on a loopback-only host  
  → 65-02 Story 1, criterion 1
- **[Warning]** 🧪 **Casey**: the fresh read of `sessions.json` before focus is untested; the route list has no floor; the header check has no control  
  → 65-02 Story 1, criteria 4 and 6
- **[Warning]** 🧪 **Casey**: timing checks are flaky (2 s with no value assertion, 12 real seconds, 200 ms including cold `git`)  
  → 65-02 Story 2
- **[Warning]** 🧪 **Casey**: a session in a new repository after start never gets watches  
  → 65-02 Story 2
- **[Warning]** 📋 **Jordan** / 🧪 **Casey**: the browser check combines rendering, ordering, the stale message and focus; there are no criteria for the install link, a dropped stream, a failed focus or ticking times  
  → 65-02 Story 2, criterion 6
- **[Warning]** 🧪 **Casey** / 💻 **Bella** / 📋 **Jordan**: stagekeeper is a data source with no independent tests; the header is unchecked; failure cases are missing; it must be called by absolute path  
  → 65-02 Story 3
- **[Warning]** 💻 **Bella** / 📋 **Jordan**: stories that share files were left parallel (65-01 S2/S3, 65-02 S3/S4)  
  → Blocked by lines
- **[Warning]** 💻 **Bella** / 📋 **Jordan**: `launch.sh` cannot parse JSON or import the resolver from an install it hasn't resolved yet  
  → 65-03 Story 1, criterion 3
- **[Warning]** 🧪 **Casey**: path traversal, sibling-prefix and symlink cases are missing; there is no control for exit on update; "next read" has no time bound  
  → 65-03 Story 1, criteria 2 and 4
- **[Warning]** 🧪 **Casey** / 📋 **Jordan**: the node check and `status` are only manual; re-install and `open` are unchecked; the story ends uninstalled; a port in use goes unreported  
  → 65-03 Story 2
- **[Warning]** 💻 **Bella**: the registration story has no Satisfies  
  → 65-03 Story 3
- **[Warning]** 🧪 **Casey**: the update check needs a release that no epic plans  
  → 65-04 Story 1, criterion 3
- **[Suggestion]** 📋 **Jordan**: defer FR13 (quiet rows)
- **[Suggestion]** 📋 **Jordan**: cut FR11 (stage label in the header)
- **[Suggestion]** 📋 **Jordan**: narrow cross-epic Blocked by to stories
- **[Suggestion]** 🧪 **Casey**: tags differ from the spec for FR5 and FR10; real `git` and child processes are tagged `[unit]`
- **[Suggestion]** 💻 **Bella**: `localhost` may resolve to `::1`
- **[Suggestion]** 💻 **Bella**: use `launchctl bootstrap`/`bootout`; quote the Application Support path
- **[Suggestion]** 🧪 **Casey** / 💻 **Bella**: avoid writing 500 MB of fixtures per run

## Remediation

- Fixed: test command → 65-01 S1 criterion 2 uses `node --test 'session-dashboard/server/**/*.test.ts'`
- Fixed: the spec's Testing Strategy still names the directory form → spec 65 amended by the user's decision (2026-12-14)
- Fixed: install checks cannot run from the cache before a release → the user chose `install --from <checkout>`; spec FR9, FR10 and AD3 amended; 65-03 S1 gains a `from` criterion, and S3's manual checks run with `--from`
- Fixed: registration ordering → 65-03 S2 registration has no blocker; the skill is now S3, blocked by S1 and S2
- Fixed: memory measurement → 65-01 S3 measures a high-water mark in the injected reader and the child's `maxRSS` against a baseline, over sparse files; the whole-file control fails both
- Fixed: NFR1 still names `arrayBuffers + external` growth → spec 65 amended by the user's decision (2026-12-14)
- Fixed: stop rule → 65-01 S3 stops when command, tool and epic write are found, or at 4 MB
- Fixed: FR4 still stops at command and tool → spec 65 amended by the user's decision (2026-12-14)
- Fixed: per-row story → 65-04 S1 checks the row's epic, and the group's In Progress stories
- Fixed: `main.ts` → 65-02 S1 criterion 1
- Fixed: status value and waiting-on-user → 65-01 S2 criteria 1–2, one fixture per input, blocker control
- Fixed: fixtures, identity, sorting, null fields, branch rule, staleness, import check → 65-01 S1
- Fixed: decisions floor and folder, no-docs control, worktree sections, parse cache → 65-01 S2
- Fixed: command detection, tool output, timestamp, chunk edges, truncated line, live-subagent rule from claude-monitor, slug, per-transcript cache → 65-01 S3
- Fixed: FR4 still says live means "a file without `.stopped`"; FR3 says nothing about worktrees → spec 65 amended by the user's decision (2026-12-14)
- Fixed: bind control and floor, fresh read, route floor, header control, status codes, port variable, port in use → 65-02 S1
- Fixed: timing and live updates → 65-02 S2 (value assertions, rename spacing, new repositories, fake clock, disconnect, cached median)
- Fixed: page → 65-02 S3, one criterion per observation, with install link, ticking times, failed focus, dropped stream
- Fixed: stagekeeper → 65-02 S4 marked for independent tests, absolute path, failure cases, header `[browser]`
- Fixed: shared files → 65-01 S3 blocked by S2; 65-02 stories in sequence
- Fixed: launcher → 65-03 S1 runs a resolver copy that the server writes into Application Support, with path cases, controls and time bounds
- Fixed: AD3 now describes the copied resolver (amended with the `--from` decision)
- Fixed: skill → 65-03 S3 unit tests for `checkNode` and `statusReport`, `open`, re-install, ends installed, `bootstrap`/`bootout`
- Fixed: Satisfies → 65-03 S2 names FR9
- Fixed: update check → 65-04 S1 names the version bump and push as the user's steps
- Not acted on: defer FR13, cut FR11 → suggestions; both are spec scope the user approved
- Not acted on: narrow cross-epic Blocked by → the contract names epics, not stories, across epics
- Not acted on: tag differences, `::1` → suggestions; the page uses `127.0.0.1`
- Fixed: 500 MB of fixtures → sparse files (part of the memory fix)
