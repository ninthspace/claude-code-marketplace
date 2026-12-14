import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Runner } from './snapshot.ts'
import type { ChunkReader } from './activity.ts'
import type { Hub } from './watch.ts'

/**
 * The snapshot and watch modules, loaded when the server starts rather than on import, so importing
 * this file loads nothing of the snapshot's (the import check in imports.test.ts finds a fault in
 * snapshot.ts at snapshot.ts, not at the first file that imports it).
 */
const snapshotModule = () => import('./snapshot.ts')
const watchModule = () => import('./watch.ts')

/** The page the server answers `/` with; until it exists, a placeholder. */
const PAGE = fileURLToPath(new URL('../page/index.html', import.meta.url))

const PLACEHOLDER = '<!doctype html><meta charset="utf-8"><title>Session dashboard</title><p>Session dashboard</p>\n'

/** A focus pid: a positive decimal integer with no leading zero. */
const PID = /^[1-9][0-9]{0,9}$/

export type ServerOptions = {
  home: string
  port: number
  /** The address to listen on; 127.0.0.1 unless a test says otherwise. */
  host?: string
  /** Runs git for the snapshot and `/usr/bin/open` for focus; never through a shell. */
  run: Runner
  /** Reads transcripts for the snapshot; a test passes one to count its reads. */
  read?: ChunkReader
  /** Closes the server, its event streams and its watches when aborted. */
  signal?: AbortSignal
}

/**
 * Starts the dashboard's HTTP server and resolves to the port it bound. Every request must name
 * the server by its own `Host` (`127.0.0.1:{port}` or `localhost:{port}`), which keeps out a page
 * that reaches it by DNS rebinding; a request carrying an `Origin` must come from the same host and
 * port, and focus requires one. No response carries a CORS header.
 */
export function startServer(opts: ServerOptions): Promise<number> {
  const host = opts.host ?? '127.0.0.1'
  let port = opts.port
  let hub: Promise<Hub> | undefined
  const theHub = () => (hub ??= watchModule().then(m => m.createHub({ home: opts.home, run: opts.run, read: opts.read })))

  // Node answers a request with no Host header with 400 before the handler runs unless told not to.
  const server = createServer({ requireHostHeader: false }, (req, res) => {
    handle(req, res, opts, port, theHub).catch(() => {
      if (!res.headersSent) send(res, 500, 'internal error')
      else res.destroy()
    })
  })

  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(opts.port, host, () => {
      server.off('error', reject)
      const address = server.address()
      port = typeof address === 'object' && address !== null ? address.port : opts.port
      theHub().catch(() => {})
      opts.signal?.addEventListener('abort', () => {
        server.close()
        server.closeAllConnections()
        theHub().then(h => h.close(), () => {})
      }, { once: true })
      resolve(port)
    })
  })
}

async function handle(req: IncomingMessage, res: ServerResponse, opts: ServerOptions, port: number, hub: () => Promise<Hub>): Promise<void> {
  const own = [`127.0.0.1:${port}`, `localhost:${port}`]
  const hostHeader = req.headers.host?.toLowerCase()

  if (hostHeader === undefined || !own.includes(hostHeader)) return send(res, 403, 'forbidden')

  const origin = req.headers.origin
  const isOwnOrigin = origin !== undefined && own.some(h => origin.toLowerCase() === `http://${h}`)
  const path = (req.url ?? '/').split('?')[0]
  const focus = /^\/focus\/(.*)$/.exec(path)

  if (focus !== null) {
    if (req.method !== 'POST') return send(res, 405, 'method not allowed', { Allow: 'POST' })
    if (!isOwnOrigin) return send(res, 403, 'forbidden')

    return await focusSession(res, opts, focus[1])
  }

  if (path !== '/' && path !== '/snapshot' && path !== '/events') return send(res, 404, 'not found')
  if (req.method !== 'GET') return send(res, 405, 'method not allowed', { Allow: 'GET' })
  if (origin !== undefined && !isOwnOrigin) return send(res, 403, 'forbidden')

  if (path === '/') return await sendPage(res)
  if (path === '/snapshot') {
    const { snapshot } = await snapshotModule()
    return send(res, 200, JSON.stringify(await snapshot({ home: opts.home, run: opts.run, read: opts.read })), { 'Content-Type': 'application/json' })
  }

  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' })
  await (await hub()).subscribe(res)
}

/**
 * Asks claude-monitor to bring the session's window forward, after reading `sessions.json` again,
 * so a pid that has left since the last snapshot, or a monitor that has stopped, runs nothing.
 */
async function focusSession(res: ServerResponse, opts: ServerOptions, raw: string): Promise<void> {
  if (!PID.test(raw)) return send(res, 400, 'bad pid')
  const pid = Number(raw)
  let data: { appPid?: unknown; sessions?: unknown }

  try {
    data = JSON.parse(await readFile(join(opts.home, '.claude', 'monitor', 'sessions.json'), 'utf8'))
  } catch {
    return send(res, 409, 'claude-monitor is not running')
  }
  const { isAlive } = await snapshotModule()
  if (data === null || typeof data !== 'object' || !isAlive(data.appPid)) return send(res, 409, 'claude-monitor is not running')

  const sessions = Array.isArray(data.sessions) ? data.sessions : []
  if (!sessions.some(s => s !== null && typeof s === 'object' && s.pid === pid)) return send(res, 404, 'no such session')

  try {
    await opts.run('/usr/bin/open', ['-g', `claude-monitor://focus/${pid}`], { cwd: opts.home })
  } catch {
    return send(res, 502, 'focus failed')
  }

  res.writeHead(204).end()
}

async function sendPage(res: ServerResponse): Promise<void> {
  let page: string

  try {
    page = await readFile(PAGE, 'utf8')
  } catch {
    page = PLACEHOLDER
  }

  send(res, 200, page, { 'Content-Type': 'text/html; charset=utf-8' })
}

function send(res: ServerResponse, status: number, body: string, headers: Record<string, string> = {}): void {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers }).end(body)
}
