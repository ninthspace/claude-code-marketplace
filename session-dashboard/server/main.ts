/**
 * Run as `node server/main.ts`: serves the dashboard on 127.0.0.1, on `SESSION_DASHBOARD_PORT` or
 * 4777, for the sessions under this user's home. Importing this file starts nothing, since its
 * imports are made inside the `import.meta.main` block.
 *
 * Once serving, it copies its `install.ts` to the launcher's `resolve.ts`, so the launcher resolves
 * with the version that runs, and it exits when its own `server/` directory goes or the plugin's
 * entry in `installed_plugins.json` moves to another path; launchd then starts it again from the
 * new install.
 */
if (import.meta.main) {
  const { homedir } = await import('node:os')
  const { startServer } = await import('./server.ts')
  const { execRunner } = await import('./snapshot.ts')

  const port = Number(process.env.SESSION_DASHBOARD_PORT ?? 4777)

  try {
    const bound = await startServer({ home: homedir(), port, run: execRunner })
    process.stdout.write(`session-dashboard on http://127.0.0.1:${bound}\n`)
    await copyResolver(homedir())
    exitOnUpdate(homedir())
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    process.stderr.write(code === 'EADDRINUSE' ? `port ${port} in use\n` : `session-dashboard: ${(error as Error).message}\n`)
    process.exit(1)
  }
}

/** Copies this server's `install.ts` over the launcher's `resolve.ts`, by rename so it is never half written. */
async function copyResolver(home: string): Promise<void> {
  const { copyFile, mkdir, rename } = await import('node:fs/promises')
  const { join } = await import('node:path')
  const { supportDir } = await import('./install.ts')
  const support = supportDir(home)

  try {
    await mkdir(support, { recursive: true })
    const temp = join(support, `resolve.ts.${process.pid}`)
    await copyFile(new URL('./install.ts', import.meta.url), temp)
    await rename(temp, join(support, 'resolve.ts'))
  } catch (error) {
    process.stderr.write(`session-dashboard: could not write resolve.ts: ${(error as Error).message}\n`)
  }
}

/**
 * Checks every second, and exits when this server's `main.ts` is gone or the plugin entry's
 * `installPath` differs from the one read at start. A file that does not parse (mid-rewrite) is skipped.
 */
async function exitOnUpdate(home: string): Promise<void> {
  const { existsSync } = await import('node:fs')
  const { fileURLToPath } = await import('node:url')
  const { readEntry } = await import('./install.ts')
  const self = fileURLToPath(import.meta.url)
  const first = readEntry(home)
  // A file mid-rewrite at start leaves the entry to the first read that parses.
  let known: { path: string | undefined } | undefined = first.ok ? { path: first.path } : undefined

  setInterval(() => {
    if (!existsSync(self)) {
      process.stdout.write('session-dashboard: its install was removed; exiting\n')
      process.exit(0)
    }
    const entry = readEntry(home)
    if (!entry.ok) return
    if (known === undefined) known = { path: entry.path }
    else if (entry.path !== known.path) {
      process.stdout.write(`session-dashboard: the plugin moved to ${entry.path ?? 'nowhere'}; exiting\n`)
      process.exit(0)
    }
  }, 1000)
}
