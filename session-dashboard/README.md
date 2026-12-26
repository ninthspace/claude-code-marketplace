# Session dashboard

A local web server, started at login, that serves one page: a board of every live Claude Code session, each in the column of its state, updated in real time. The terminal icon on a card raises the session's terminal tab through claude-monitor.

## Requirements

- macOS, since the server runs as a LaunchAgent.
- [claude-monitor](https://github.com/ninthspace/claude-monitor), installed and running. The page lists sessions from its `~/.claude/monitor/sessions.json` and asks it to focus a session. While it is not running the page says so and lists nothing.
- Node 24 or later. `install` records node's absolute path, since launchd's `PATH` does not hold a Herd- or nvm-managed node.

## Install

```bash
/plugin install session-dashboard@ninthspace-marketplace
/session-dashboard install
/session-dashboard open
```

The page is served at `http://127.0.0.1:4777`, on this Mac only.

## What the page shows

A board of four columns. Each live session is one card, in the column of its state:

| Column | Holds | The card's text |
|---|---|---|
| Needs you | A session stopped on a permission prompt or a question. | For a question, the end of the session's last reply. For a permission prompt, what it waits for and the tool call. |
| Your turn | A session that finished its turn within the last 30 minutes and has no subagents running. | The start of its last reply. |
| Working | A busy session, and an idle one whose subagents are still running. | What it is doing now. |
| Quiet | An idle session whose turn ended more than 30 minutes ago, one that has not had a turn yet, or one whose state is not known. | The start of its last reply. |

Every card opens with its repository's name, then the branch. Under its text it shows the subagents running and a time. **The time is how long the session has been in its state**, not when it was last active: `waiting 3 min`, `finished 12 min ago`, `working 1 h 5 min`, `quiet 2 h`. Where the state's start is not known the time reads `active 5 min ago`, without a state. Within a column the longest in its state is at the top, so a card that has just arrived goes below the others and nothing moves while sessions work.

The state is claude-monitor's. **Questions and subagents show only with claude-monitor's hooks installed**: without them a session that has asked a question, or whose subagents are still running, reads as one that finished its turn.

Clicking a card's title opens its details (**All details** opens every card): the command it was started with, the epic it is building, its folder when that differs from the repository's, and the cpm-next stories being built in its checkout.

### Stories that wait on you

Below the sessions in Needs you, a dashed card stands for each cpm-next story that waits on you or is blocked in a repository with a live session, with its repository, reference, title and reason, and for each decision that belongs to no listed story. A decision that names a listed story is on that story's card. The same story in several worktrees is one card, which names its branches when one of the checkouts in use does not hold it. A repository shows three, with the rest behind **Show more**. The terminal icon on a story's card raises a session in a checkout that holds the story, of several the one active last; its tooltip names the session. The page header counts these stories apart from the sessions, and the browser tab's title counts only the sessions that need you.

### Wide and narrow

From 900 px the columns stand side by side across the whole window; an empty one, or a folded Quiet, narrows to its heading, except Needs you, which keeps its width. In a narrower window, such as one beside a terminal, they stack with Needs you on top, the other empty ones are left out and Quiet is folded. Clicking Quiet's heading folds or opens it, remembered for each of the two layouts. An empty Needs you reads `Nothing needs you` while the page is connected.

### When the board is stale

If the page loses the server, a banner across the top says since when it has not been updating, the columns are dimmed, and no card or time moves until the connection is back.

## Commands

| Command | What it does |
|---|---|
| `/session-dashboard install` | Records node's path, writes `launch.sh` and `resolve.ts` to `~/Library/Application Support/session-dashboard/`, and writes and loads the LaunchAgent `~/Library/LaunchAgents/local.session-dashboard.plist`, which starts the server at login and restarts it when it exits. |
| `/session-dashboard install --from <checkout>` | The same, but runs the server from that checkout's `session-dashboard/` instead of the plugin cache. A plain `install` goes back to the cache. |
| `/session-dashboard status` | Whether the server runs, the install directory its process runs (or, when stopped, the one it would start from), its port and URL, the recorded node path and whether it still exists, and whether claude-monitor is present. |
| `/session-dashboard open` | Opens the page in the default browser. |
| `/session-dashboard uninstall` | Unloads and removes the LaunchAgent. |

## How it stays current

The LaunchAgent runs `launch.sh`, which runs `resolve.ts` to find this plugin's current install directory in `~/.claude/plugins/installed_plugins.json` and starts `server/main.ts` from it. When a plugin update changes that directory, the running server exits and launchd starts the new version. When Herd or nvm moves node, `status` reports the recorded path missing; run `install` again.

## Develop

```bash
node --test 'session-dashboard/server/**/*.test.ts'   # from the repository root
claude plugin validate session-dashboard
```

The server uses only `node:` modules and Node's type stripping, so there is nothing to install or build.
