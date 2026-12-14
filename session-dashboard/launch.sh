#!/bin/sh
# Started by launchd. Runs the session-dashboard server from where resolve.ts says it is installed:
# the plugin cache entry, or the checkout an `install --from` named. With none, exits 0 and starts
# nothing. The node to use is the first argument, else the path `install` wrote to node-path.
support="$HOME/Library/Application Support/session-dashboard"

if [ -n "$1" ]; then
  node="$1"
else
  node="$(cat "$support/node-path")" || exit 1
fi

# install writes the first resolve.ts and each server start replaces it; without one there is
# nothing to resolve with, which counts as no install found.
if [ ! -f "$support/resolve.ts" ]; then
  echo "session-dashboard: no resolve.ts in $support; run /session-dashboard install" >&2
  exit 0
fi

install="$("$node" "$support/resolve.ts")" || exit 1
[ -n "$install" ] || exit 0

exec "$node" "$install/server/main.ts"
