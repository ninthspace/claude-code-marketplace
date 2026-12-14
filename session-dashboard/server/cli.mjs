// The entry the /session-dashboard skill runs: `node server/cli.mjs <command>`. Plain JavaScript,
// so a node too old to strip TypeScript types still reaches the version check and prints why it
// cannot run, instead of failing on setup.ts's syntax.

/** A refusal naming `execPath` when `version` (`process.versions.node`) is older than 24, else undefined. */
export function tooOld(version, execPath) {
  const major = Number(String(version).split('.')[0])
  return major >= 24 ? undefined : `${execPath} is node v${version}; session-dashboard needs node 24 or later`
}

if (process.argv[1]?.endsWith('/cli.mjs')) {
  const refusal = tooOld(process.versions.node, process.execPath)
  if (refusal !== undefined) {
    process.stderr.write(`session-dashboard: ${refusal}\n`)
    process.exit(1)
  }
  const { main } = await import('./setup.ts')
  await main(process.argv.slice(2))
}
