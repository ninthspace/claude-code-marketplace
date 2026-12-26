# Spec: Session dashboard

**Date**: 2026-12-14  
**Source**: docs/discussions/30-discussion-orchestrator-for-parallel-sessions.md
**Amended**: 2026-12-14 — FR10, FR9, AD3: `install --from <checkout>` runs the server from a checkout (review 22)
**Amended**: 2026-12-14 — Testing Strategy command, NFR1 measurement, FR4 stop and live-subagent rules, FR3 worktree sections, FR7 EPERM (review 22)
**Amended**: 2026-12-14 — FR4 live-subagent windows (30 minutes on entry or transcript; 10 s after a stop), AD3 `install` writes the first `resolve.ts`, FR9 `status` names the running install (resolves 65-01 S3 and 65-03 S3 Pivot deferred)  
**Amended**: 2026-12-14 — FR11 withdrawn: the stage pill and its stagekeeper reading are removed by spec 66 FR12 (the user's request)  
**Amended**: 2026-12-25 — FR1's grouping by repository and FR13 give way to the board of spec 67; FR4's stop rule gains the reply (67 NFR1); AD4 narrowed: the server reads `statusUpdatedAt` from `~/.claude/sessions/{pid}.json` (67 AD1)  

## Problem Summary

The user runs several Claude Code sessions at once on one Mac, most of them `/cpm-next:do` runs in different repositories, some ad-hoc. claude-monitor (menu bar) says which session is waiting, busy or idle and raises its terminal tab; stagekeeper groups windows into stages. Neither says what each session is doing: which repo, which epic and story, which skill, what it is running now. The `cpm-next-progress` tracker and its overview page are per spec and per tracker, depend on claude.ai artifacts, and read as progress figures rather than a picture of current work.

This spec adds a new plugin, `session-dashboard`: a local web server, started at login, that serves one page listing every live Claude Code session grouped by repository, with what each is doing, updated in real time. Clicking a session raises its terminal tab through claude-monitor. claude-monitor is required; stagekeeper is optional.

## Functional Requirements

### Must Have

- **FR1**: The server lists every live session from claude-monitor's `~/.claude/monitor/sessions.json`, one row per session, grouped by repository (the git top-level of the session's `cwd`, or the `cwd` itself outside git), with the session's state (`waiting`, `busy`, `idle`), `waitingFor`, subagent count, tab title and the time since its last activity (the newer modification time of its transcript and of its newest live subagent transcript, FR4). Waiting sessions and the groups that hold them sort first; within that, groups and rows sort alphabetically. — AC: given a fixture `sessions.json` of five sessions in three repositories, two waiting, the page's data lists all five under three groups, the waiting ones first, each with its state, title and subagent count; a session whose `cwd` no longer exists, and one outside git, are grouped by their `cwd` with no error `[unit]`
- **FR2**: A session whose `cwd` is a git worktree or a branch other than the default shows its branch beside the repository name; two sessions in one repository on different worktrees are separate rows of one group. The group is the parent of `git rev-parse --path-format=absolute --git-common-dir`; a failing `git` call groups the session by its `cwd`. — AC: fixture repositories with a worktree give the branch on each row and group both rows under the main repository `[unit]`
- **FR3**: For a repository with cpm-next docs (`docs/epics/` when it exists, otherwise `docs/cpm/epics/`; build-order files from the same folder's `specifications/`), the group shows each `In Progress` story (epic file stem, story number and title), each story marked ` — blocked: {reason}`, each story waiting on the user, and the entries of every `docs/specifications/*-build-order.json` `decisions` list. Statuses are read by the first token of `**Status**:` as `shared/artifacts.md` defines. A group whose sessions run in several worktrees has one cpm section per worktree, read from that worktree's own `docs/`. Parsed epics are cached by file modification time, so a change re-reads only the changed file. A repository with no cpm-next docs shows no cpm section and is not an error. — AC: fixture epic docs covering In Progress, blocked, waiting-on-user, Complete and Pending stories give exactly the first three in the group, and a fixture build-order file's decisions; a repository without docs gives none; a repository with both layouts reads `docs/epics/` only `[unit]`
- **FR4**: Each row shows what the session is doing now, read from the end of its transcript (`~/.claude/projects/{slug}/{sessionId}.jsonl`) and, while the session has a live subagent (by claude-monitor's rule: an entry under `~/.claude/monitor/subagents/{sessionId}/` not marked `.stopped` whose entry or transcript changed within 30 minutes, or one marked `.stopped` whose transcript changed after the stop and within 10 seconds), from the live subagent's transcript that changed last (its path is the entry file's content): the latest slash command the user ran (for example `/cpm-next:do all 04`), the latest tool call as a short description (a Bash call's `description`, a Skill's name, the file an Edit or Write touches, an Agent's `description`), and when it happened. The reader reads backwards in 256 KB chunks until it has found the latest command, the latest tool call and the latest epic-doc write (FR12), or has read 4 MB. A missing, empty or unparseable transcript gives no activity and no error. — AC: fixture transcripts give the expected command and tool description for each tool kind named, including one whose latest tool call lies more than 256 KB from the end and one whose last line is longer than a chunk; a live subagent's transcript gives its tool call in place of the main transcript's `Agent` call; a truncated last line, a missing file and an empty file each give no activity `[unit]`
- **FR5**: Clicking a row sends `POST /focus/{pid}`; the server runs `open` through `execFile('open', ['-g', 'claude-monitor://focus/{pid}'])`, with no shell, only when `{pid}` matches `^\d+$` and equals, as a string, a pid in a fresh read of a `sessions.json` that is not stale (FR7), and refuses anything else. — AC: a focus request for a listed pid calls the injected runner with exactly that argv; a pid not listed, `123abc`, a pid with shell characters, and a listed pid while `sessions.json` is stale call nothing and get a 4xx `[unit]`
- **FR6**: The page updates without reload within 2 seconds of a change to `sessions.json`, an epic doc, a build-order file or a session's transcript, using server-sent events. — AC: an integration test starts the server on fixture directories, opens the event stream, changes each of the four file kinds, and receives an updated snapshot for each within 2 s; `sessions.json` replaced by rename twice in a row gives two updates, and invalid JSON written to it keeps the last good snapshot `[integration]`
- **FR7**: `sessions.json` is stale when it is missing or its `appPid` is not a live process (`process.kill(appPid, 0)` throws `ESRCH`; `EPERM` means alive). While it is stale the page says "claude-monitor is not running" with the install link instead of a list, and focus is refused. — AC: a missing file and a present file whose `appPid` is dead each give the not-running state; a present file whose `appPid` is live (control: the test's own pid) does not `[unit]`
- **FR8**: The server binds to 127.0.0.1 only and sends no `Access-Control-Allow-*` header. It answers only requests whose `Host` is `127.0.0.1:{port}` or `localhost:{port}`. Focus is `POST` only and needs an `Origin` that is one of those two own origins; `Origin: null`, a foreign origin or none is refused. `/events` and the snapshot are refused when an `Origin` header is present and foreign. — AC: a foreign `Host`; a focus request with a foreign, `null` or missing `Origin`; a `GET` focus; and `/events` with a foreign `Origin` each get 403 (or 405 for the method) and run nothing; the same requests with each own `Host` and `Origin` succeed (control) `[integration]`
- **FR9**: The plugin's `/session-dashboard` skill installs, removes, reports and opens the server: `install` (or `install --from <checkout>`, which runs the server from that checkout instead of the plugin cache) writes a LaunchAgent (`~/Library/LaunchAgents/local.session-dashboard.plist`) that runs the server at login with `KeepAlive`, and loads it; `uninstall` unloads and removes it; `status` reports whether it runs, the install directory its process runs (or, when stopped, the one it would start from), its port and URL, the recorded node path and whether it still exists, and whether claude-monitor and stagekeeper are present; `open` opens the page. — AC: run on this Mac, `install` then `status` reports running and the page loads; `uninstall` then `status` reports not installed and the port is closed `[manual]`
- **FR10**: The LaunchAgent runs a launcher that finds the plugin's current install directory from `~/.claude/plugins/installed_plugins.json` and runs `{node} {install}/server/main.ts`, `{node}` the absolute path `install` recorded after checking it is Node 24 or later. The launcher refuses an install path outside `~/.claude/plugins/cache/`, except a checkout that `install --from <checkout>` recorded in `~/Library/Application Support/session-dashboard/from` (a directory holding `server/main.ts`), which it uses in place of the cache entry until a plain `install` removes the record; and when none is found it exits 0 and the plist's `ThrottleInterval` (60 s) limits restarts. The server exits when its install directory changes in that file, or when it cannot read its own files, so launchd restarts it on the new version. — AC: with fixture `installed_plugins.json` files, the resolver gives the `session-dashboard@ninthspace-marketplace` user-scope install path; a path outside the cache and a missing entry give none; changing the path makes the running server's watcher request exit `[unit]`

### Should Have

- **FR11** (withdrawn 2026-12-14 by spec 66 FR12): When stagekeeper is installed (`~/.local/bin/stagekeeper` exists), the page header shows the current stage's label and colour from `stagekeeper list --json`; when it is not, the header shows nothing about stages and nothing fails. — AC: a faked `stagekeeper list --json` output gives the label and colour in the snapshot; no stagekeeper binary gives no stage field and no error `[unit]`
- **FR12**: A row shows the epic a session is building when its transcript's latest epic-doc write (an Edit or Write whose file name matches `-epic-.*\.md$`) names one. — AC: a transcript whose latest such write targets an epic doc gives that epic's file stem on the row; one with no such write gives none `[unit]`

### Could Have

- **FR13**: Rows idle for more than 30 minutes collapse into a "quiet" line per group that expands on click.

### Won't Have (this iteration)

- Starting, stopping or sending prompts to sessions from the page.
- Access from other machines (the user uses Claude's remote control for phone access).
- Matching a session to its stagekeeper stage: `engine.json` keys windows by id with no title, so a session cannot be placed in a stage reliably.
- Progress bars, timings or charts; those stay with `cpm-next-progress`.
- Any claude.ai artifact.

## Non-Functional Requirements

- **NFR1**: Reading a transcript reads at most 4 MB in chunks of at most 256 KB, whatever the file's size, and holds at most one chunk plus one partial line at a time. Asserted two ways: an injected reader records every read and its high-water mark of bytes held, and the test checks each read is at most 256 KB, their total at most 4 MB and the mark at most 512 KB over a 50 MB transcript; and a child process refreshes ten sessions with 50 MB sparse transcripts and keeps `process.resourceUsage().maxRSS` within 64 MB of its baseline. A whole-file reader fails both.
- **NFR2**: No npm dependencies. The server runs on Node 24 or later with its built-in type stripping (`node server/main.ts`), using only `node:` modules; tests run with `node --test`. Source uses only erasable TypeScript (no enums, namespaces or parameter properties) and imports name the `.ts` extension; a test imports every source file, so a file Node cannot strip fails the suite.
- **NFR3**: A refresh of ten sessions in five repositories completes in under 200 ms on this Mac, and the server is idle when no file changes: it watches parent directories (not the files, which are replaced by rename), filters by name, and keeps one modification-time check every 5 s as a backstop.
- **NFR4**: The page is one HTML file served by the server, with no external scripts or stylesheets, readable at a 400 px width, light and dark following the system.

## Architecture Decisions

### AD1: A viewer over files, not an orchestrator agent
The server reads files that other components already write (claude-monitor's `sessions.json`, Claude Code's transcripts, the epic docs) and never calls a model. An orchestrator agent was rejected in the discussion: a token cost per decision, and `do`'s unattended mode already sequences a spec's epics.

### AD2: A Node web server in a plugin, outside the mod runtime
Mods in this repository run inside a Claude Code session through `$`; a server must run when no session is open. The plugin therefore ships `server/` (Node, no dependencies) and a skill, with no `hooks/` module. Swift was rejected as needing a build and signing step; a native app because claude-monitor already holds the menu bar.

### AD3: launchd runs a launcher that resolves the install path
The plugin cache path changes on every version (`~/.claude/plugins/cache/ninthspace-marketplace/session-dashboard/{version}/`), so the plist cannot name it. The plist runs `~/Library/Application Support/session-dashboard/launch.sh`, which `install` writes; it runs a copy of the resolver (`resolve.ts`), which `install` writes first and the server replaces on every start, so a first launch has one before any server has run; which reads `installed_plugins.json` (or the recorded `--from` checkout); the server watches that file and exits when its install moves, and `KeepAlive` restarts it. The same file is already read by `cpm-next-progress` (`pickInstall`), whose rule — the project's install before the user's — becomes "the user-scope install", since a login agent has no project. launchd's `PATH` does not hold the Herd-managed node (`~/Library/Application Support/Herd/config/nvm/versions/node/v24.22.2/bin/node`), so `install` records node's absolute path; when Herd moves node, `status` reports the recorded path missing and `install` is run again.

### AD4: claude-monitor owns session discovery and focus
The server reads `~/.claude/monitor/sessions.json` (and the subagent store under `~/.claude/monitor/subagents/` for FR4) and calls `claude-monitor://focus/{pid}` rather than reading `~/.claude/sessions/*.json` and driving AppleScript itself, so liveness checks, the question-as-waiting rule and terminal-tab focusing stay in one place.

## Scope

### In Scope

- New plugin directory `session-dashboard/` with `.claude-plugin/plugin.json`, `server/`, `page/index.html`, `skills/session-dashboard/SKILL.md`, `README.md`; its entry in `.claude-plugin/marketplace.json`, the root `README.md` and `CLAUDE.md`'s plugin table.
- A record in `docs/maintenance/README.md` of every format the server parses that another component writes.

### Out of Scope

- Changes to claude-monitor, stagekeeper or cpm-next-progress.
- Windows and Linux.

## Testing Strategy

Test command: `node --test 'session-dashboard/server/**/*.test.ts'` (run from the repository root; Node 24 treats a directory argument as a module). `[unit]` criteria are `node:test` tests over pure functions fed fixture files under `session-dashboard/server/fixtures/`; `[integration]` criteria start the server on an ephemeral port against fixture directories (every path comes from an options object or `HOME` override, never the user's real `~/.claude`) and talk to it over HTTP. The command runner (`open`, `stagekeeper`) is injected so tests fake it. `[manual]` criteria are run on this Mac by `do`; `[user]` criteria by the user.

## Data Sources

- claude-monitor `sessions.json`: identity `pid` (claude-monitor README, "Files": one entry per live session) — sample: session-dashboard/server/fixtures/monitor-sessions.json (2026-12-14, claude-monitor installed from main)
- Claude Code session transcript (`~/.claude/projects/{slug}/{sessionId}.jsonl`): identity `uuid` per line, `sessionId` per file (observed; undocumented) — sample: session-dashboard/server/fixtures/transcript.jsonl (2026-12-14, Claude Code 2.1.341)
- `~/.claude/plugins/installed_plugins.json`: identity the `{plugin}@{marketplace}` key (observed; read the same way by `cpm-next-progress/hooks/progress.ts` `pickInstall`) — sample: session-dashboard/server/fixtures/installed_plugins.json (2026-12-14)
- `stagekeeper list --json`: identity stage label (stagekeeper `help`) — sample: session-dashboard/server/fixtures/stagekeeper-list.json (2026-12-14)

## Assumptions

- Plugin name `session-dashboard`, port 4777, overridable by `SESSION_DASHBOARD_PORT`. The name says it covers ad-hoc sessions, not only cpm-next.
- Samples are taken by `do` from this Mac's real files through the session's existing access and redacted as the contract says (directory names, tab titles, prompts and tool inputs replaced by stand-ins), not supplied by the user.
- The transcript slug is the `cwd` with every `/` and `.` replaced by `-` (observed: `/Users/AvesC/Work/git/claude-code-marketplace` → `-Users-AvesC-Work-git-claude-code-marketplace`); the reader falls back to finding `{sessionId}.jsonl` under `~/.claude/projects/*/` when the slugged path is missing.
- Clicking a session whose window is in a hidden stagekeeper stage switches to that stage without the dashboard doing anything: stagekeeper switches when a hidden window is brought forward (stagekeeper README, "Stages").
- The "repository" of a session is `git rev-parse --show-toplevel` of its `cwd`, cached per `cwd`; for a worktree the group is the main worktree (`git rev-parse --git-common-dir`'s parent).
- If a session's latest slash command lies more than 4 MB from the end of its transcript, the row shows no command; the transcript's `last-prompt` line is not used as a fallback in this iteration.
- Claude Code writes subagent transcripts at `{sessionId}/subagents/agent-{id}.jsonl` beside the main transcript, with the id claude-monitor's subagent store uses as the file name (observed 2026-12-14).

## Challenge
**Personas**: architect, qa (2026-12-14)
- architect: launchd's PATH lacks the Herd-managed node → Folded in: FR10, FR9 `status`, AD3
- architect: `sessions.json` has no per-session activity time → Folded in: FR1 uses transcript modification times
- architect: `sessions.json` records no background shells → Folded in: FR12 reduced to the epic-doc write
- architect / qa: a 256 KB tail misses the latest tool call (seen 322 KB from the end) and can fall inside one line (seen 645 KB) → Folded in: FR4 backward chunked read with a 4 MB cap, NFR1
- architect: during `do` the work is in subagent transcripts → Folded in: FR4, FR1
- architect / qa: `sessions.json` is written by rename, so a file watch goes silent → Folded in: NFR3 watches directories, FR6 rename and invalid-JSON cases
- architect / qa: FR7's staleness rule could not be tested and `appRunning` is only in CLI output → Folded in: FR7 uses `appPid` liveness; FR5 refuses focus while stale
- architect: relative `--git-common-dir`, deleted `cwd`, type-stripping limits, the install directory deleted during an update → Folded in: FR2, FR1, NFR2, FR10
- qa: an RSS bound is flaky in Node → Folded in: NFR1 asserts at the read boundary plus `arrayBuffers + external` under `--expose-gc`
- qa: both epic layouts in one repository; re-parsing every epic per refresh → Folded in: FR3
- qa: a faked runner cannot show no shell is used; `parseInt` accepts `123abc` → Folded in: FR5 argv through `execFile`, `^\d+$`
- qa: `Origin: null`, GET focus, cross-origin reads of `/events` → Folded in: FR8
- qa: the launcher runs any path and loops when no install exists → Folded in: FR10
