---
name: session-dashboard
description: Install, remove, check or open the session dashboard, a local page at http://127.0.0.1:4777 listing every live Claude Code session. Use when the user types /session-dashboard, or asks to install, uninstall, start, check the status of, or open the session dashboard.
argument-hint: "install [--from <checkout>] | uninstall | status | open"
---

# /session-dashboard

Runs one command of `${CLAUDE_PLUGIN_ROOT}/server/cli.mjs` with node and reports what it printed. The arguments are: $ARGUMENTS

| Argument | Run |
|---|---|
| `install` | `node "${CLAUDE_PLUGIN_ROOT}/server/cli.mjs" install` |
| `install --from <checkout>` | `node "<checkout>/server/cli.mjs" install --from "<checkout>"`, with `<checkout>` the absolute path of the `session-dashboard` directory in a clone of the marketplace repository |
| `uninstall` | `node "${CLAUDE_PLUGIN_ROOT}/server/cli.mjs" uninstall` |
| `status` | `node "${CLAUDE_PLUGIN_ROOT}/server/cli.mjs" status` |
| `open` | `node "${CLAUDE_PLUGIN_ROOT}/server/cli.mjs" open` |
| none | `status` |

Quote every path: `~/Library/Application Support` holds a space.

## What each does

- **install** checks that `node` is version 24 or later and records its absolute path, since launchd's `PATH` does not hold a Herd- or nvm-managed node. It writes `node-path`, `launch.sh` and `resolve.ts` to `~/Library/Application Support/session-dashboard/`, writes the LaunchAgent `~/Library/LaunchAgents/local.session-dashboard.plist` (run at load, kept alive, restarted at most once a minute, logs in `~/Library/Logs/session-dashboard/`), and loads it with `launchctl bootstrap`, replacing a job already loaded. `--from` records the checkout in `from`, and the server runs from there instead of the plugin cache; a plain `install` removes the record.
- **uninstall** unloads the job with `launchctl bootout` and removes the plist.
- **status** reports whether the server runs, the install directory its process runs (or, when stopped, the one it would start from), its port and URL, the recorded node path and whether it still exists, whether claude-monitor runs and stagekeeper is installed, and `port 4777 in use` when the server could not bind.
- **open** opens the page in the default browser.

## When it fails

`cli.mjs` exits 1 with a `session-dashboard:` line saying why; it checks node's version before loading anything else, so an older node gets that line too. Report that line as written. The common cases:

- a node older than 24: point `node` at Node 24 or later (`nvm use 24`, or Herd's node setting), then run `install` again;
- `node: … (missing: run install again)` in `status`: Herd or nvm moved node; run `install` again;
- `port 4777 in use`: another process holds the port (`lsof -nP -iTCP:4777 -sTCP:LISTEN` names it);
- `no session-dashboard install to run`: the plugin is not installed at user scope; install it, or use `install --from <checkout>`;
- `claude-monitor: not running`: the page lists no sessions until claude-monitor runs.

Do not edit the plist or the support files by hand; run `install` again.
