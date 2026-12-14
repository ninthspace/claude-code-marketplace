# Session dashboard

A local web server, started at login, that serves one page listing every live Claude Code session grouped by repository, with what each is doing, updated in real time. The terminal icon on a session raises its terminal tab through claude-monitor.

## Requirements

- macOS, since the server runs as a LaunchAgent.
- [claude-monitor](https://github.com/ninthspace/claude-monitor), installed and running. The page lists sessions from its `~/.claude/monitor/sessions.json` and asks it to focus a session. While it is not running the page says so and lists nothing.
- Node 24 or later. `install` records node's absolute path, since launchd's `PATH` does not hold a Herd- or nvm-managed node.
- stagekeeper is optional. When `~/.local/bin/stagekeeper` exists, the header shows the current stage's label and colour.

## Install

```bash
/plugin install session-dashboard@ninthspace-marketplace
/session-dashboard install
/session-dashboard open
```

The page is served at `http://127.0.0.1:4777`, on this Mac only.

## Commands

| Command | What it does |
|---|---|
| `/session-dashboard install` | Records node's path, writes `launch.sh` and `resolve.ts` to `~/Library/Application Support/session-dashboard/`, and writes and loads the LaunchAgent `~/Library/LaunchAgents/local.session-dashboard.plist`, which starts the server at login and restarts it when it exits. |
| `/session-dashboard install --from <checkout>` | The same, but runs the server from that checkout's `session-dashboard/` instead of the plugin cache. A plain `install` goes back to the cache. |
| `/session-dashboard status` | Whether the server runs, the install directory its process runs (or, when stopped, the one it would start from), its port and URL, the recorded node path and whether it still exists, and whether claude-monitor and stagekeeper are present. |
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
