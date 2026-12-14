# Discussion: An orchestrator for parallel cpm-next sessions

**Date**: 2026-12-14
**Participants**: Jordan (PM), Margot (Software Architect), Sable (DevOps), Priya (UX)
**Status**: Concluded

## Context

The user runs several simultaneous cpm-next sessions on one Mac. Existing tools:

- claude-monitor (ninthspace): macOS menu-bar app. Lists every running Claude Code session with state (waiting, busy, idle), subagent count and tab title; click focuses the terminal tab. Reads state through hooks it installs in `~/.claude/settings.json` (SubagentStart/Stop, SessionEnd, Stop).
- stagekeeper (ninthspace): window stages, labels, colours, radial menu. Window management only.
- In this repo: `cpm-next-progress` (tracker page and `decisions` list per repo), epic docs as the live task list, `/cpm-next:do` unattended modes, `herd-worktree` and `lbox` for isolated copies.

Integration points found in claude-monitor's README: `~/.claude/monitor/sessions.json` (every live session: state, tab title, terminal; rewritten on each change), `~/.claude/sessions/<pid>.json` (written by Claude Code), and `open -g claude-monitor://focus/<pid>` which raises a session's terminal tab. No dashboard needs to reimplement session discovery or click-to-focus.

Question: is there merit in an orchestrator agent or plugin, specific to cpm-next or for ad-hoc work, that initiates and monitors sessions?

## Decisions

- The user's main problem is a live picture of what is happening in every repo, in real time. The tracker artifact is too high-level across repos and too analytical for real work, and its reliability is in doubt while artifact creation has problems.
- Form: a read-only local web dashboard, served by a server process, shipped as a plugin in this marketplace. claude-monitor is a required dependency (session discovery, click-to-focus); stagekeeper is optional. — Margot and Sable argued for a viewer over an orchestrator agent and for a web server over a native app; Priya set the row design (one row per live session, grouped by repo, waiting first).
- claude-monitor and stagekeeper stay; click on the new view must still take the user to the session.

## Open Questions

- How the server starts and stays up: launchd job installed by a skill, or started by a mod hook.
- Relationship to `cpm-next-progress` (it already has `hooks/overview.tsx` and `page/overview.html`).
- What stagekeeper adds when present (switch stage on click?).
- Does the live view need to launch sessions, or only observe?

## Positions Not Taken
- An orchestrator agent that dispatches sessions — Margot: token cost per decision, duplicates `do`'s unattended mode. Jordan would revisit only if starting sessions becomes the pain.
- Native app — Sable: a web server survives restarts and works on a second monitor; claude-monitor already covers the menu bar.
- Launching sessions from the dashboard — Sable favours it later; out of the first version.

## Recommended Next Step

`/cpm-next:plan docs/discussions/30-discussion-orchestrator-for-parallel-sessions.md`. First check what `cpm-next-progress`'s overview page already shows, to decide between a new plugin and a new page in that plugin. Record the claude-monitor `sessions.json` coupling in `docs/maintenance/README.md`.
