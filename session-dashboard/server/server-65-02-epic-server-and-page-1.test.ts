// Acceptance tests for epic 65-02, story 1: HTTP server, request checks and focus.
//
// Boundary: startServer({ home, port, host?, run }) in ./server.ts, returning the bound port,
// called over HTTP; and ./main.ts run as `node server/main.ts`. Outbound seam: the injected
// Runner. State read: {home}/.claude/monitor/sessions.json.
//
// Each server runs in a child Node process that imports server.ts and calls startServer on
// port 0 with a recording runner, so a server left open cannot hold this test process open.
// The child reports the bound port and, on request, the runner calls it has seen, over IPC.
// Calls to `git` (the snapshot's own use of the runner, epic 65-01 FR2) are left out of the
// focus counts; every other call counts.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir, networkInterfaces } from 'node:os';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import net from 'node:net';

const SERVER_URL = new URL('./server.ts', import.meta.url).href;
const MAIN_PATH = fileURLToPath(new URL('./main.ts', import.meta.url));
const MAIN_URL = new URL('./main.ts', import.meta.url).href;
const PLUGIN_DIR = fileURLToPath(new URL('..', import.meta.url));
const SAMPLE_URL = new URL('./fixtures/monitor-sessions.json', import.meta.url);
const TRANSCRIPT_URL = new URL('./fixtures/transcript.jsonl', import.meta.url);
const LOOKALIKE_URL = new URL('./fixtures/65-02-epic-server-and-page-1/lookalike-session.json', import.meta.url);

// A pid listed in the sample.
const LISTED = 10111;
// A pid in no fixture.
const UNLISTED = 424242;

type Call = [string, string[]];
type Res = { status: number; headers: http.IncomingHttpHeaders; body: string };

// ---------------------------------------------------------------- fixtures

function loadSample(): any {
  return JSON.parse(readFileSync(SAMPLE_URL, 'utf8'));
}

// The sample with appPid set to this test process (a live process), plus a session whose pid
// is 123, so `0123` and `123abc` read as numbers would name a listed pid.
async function sessionsData(appPid: number = process.pid): Promise<any> {
  const sample = loadSample();
  const lookalike = JSON.parse(await readFile(LOOKALIKE_URL, 'utf8'));
  return { ...sample, appPid, sessions: [...sample.sessions, lookalike] };
}

async function tempDir(t: any, prefix: string): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), prefix)));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

async function writeSessions(home: string, data: any): Promise<void> {
  const dir = join(home, '.claude', 'monitor');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'sessions.json'), JSON.stringify(data));
}

async function makeHome(t: any, data?: any): Promise<string> {
  const home = await tempDir(t, 'sd-65-02-1-home-');
  await writeSessions(home, data ?? (await sessionsData()));
  return home;
}

async function deadPid(): Promise<number> {
  const child = spawn(process.execPath, ['-e', '']);
  const pid = child.pid as number;
  await new Promise((resolve) => child.on('exit', resolve));
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' }, 'precondition: child pid is dead');
  return pid;
}

// Values from the sample that only snapshot data would carry.
function snapshotMarkers(): string[] {
  const sample = loadSample();
  const markers = new Set<string>();
  for (const s of sample.sessions) {
    markers.add(s.title);
    markers.add(s.sessionId);
    markers.add(basename(s.cwd));
  }
  return [...markers];
}

// ---------------------------------------------------------------- server in a child process

const CHILD = `
const { startServer } = await import(process.env.SD_SERVER_URL);
const calls = [];
const fail = process.env.SD_RUN_FAIL === '1';
const run = async (command, args, opts) => {
  calls.push([command, Array.isArray(args) ? [...args] : args]);
  if (String(command).split('/').pop() === 'git') throw new Error('git is not run in these tests');
  if (fail) throw new Error('runner failed (test)');
  return { stdout: '' };
};
const opts = { home: process.env.SD_HOME, port: 0, run };
if (process.env.SD_HOST) opts.host = process.env.SD_HOST;
process.on('disconnect', () => process.exit(0));
process.on('message', (m) => { if (m === 'calls') process.send({ calls }); });
const port = await startServer(opts);
process.send({ port });
`;

type Served = { port: number; calls: () => Promise<Call[]>; child: ChildProcess };

async function serve(t: any, opts: { home: string; host?: string; fail?: boolean }): Promise<Served> {
  const env: NodeJS.ProcessEnv = { ...process.env, SD_SERVER_URL: SERVER_URL, SD_HOME: opts.home };
  delete env.SD_HOST;
  delete env.SD_RUN_FAIL;
  if (opts.host !== undefined) env.SD_HOST = opts.host;
  if (opts.fail) env.SD_RUN_FAIL = '1';

  const child = spawn(process.execPath, ['--input-type=module', '-e', CHILD], {
    env,
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  });
  let stderr = '';
  child.stderr!.on('data', (d) => (stderr += d));
  child.stdout!.resume();

  const port = await new Promise<number>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server did not report a port within 10 s; stderr: ${stderr}`)), 10_000);
    child.on('message', (m: any) => {
      if (m && 'port' in m) {
        clearTimeout(timer);
        resolve(m.port);
      }
    });
    child.on('exit', (code, signal) => {
      clearTimeout(timer);
      reject(new Error(`server child exited (${code ?? signal}) before reporting a port; stderr: ${stderr}`));
    });
  });
  assert.ok(Number.isInteger(port) && port > 0, `startServer returned the bound port, got ${JSON.stringify(port)}`);

  // The runner calls seen so far, other than git. IPC is ordered, so every call the child made
  // before it read the request is in the reply.
  const calls = () =>
    new Promise<Call[]>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('server child did not report its calls')), 5_000);
      const onMessage = (m: any) => {
        if (m && 'calls' in m) {
          clearTimeout(timer);
          child.off('message', onMessage);
          resolve((m.calls as Call[]).filter(([command]) => String(command).split('/').pop() !== 'git'));
        }
      };
      child.on('message', onMessage);
      child.send('calls');
    });

  return { port, calls, child };
}

// ---------------------------------------------------------------- HTTP

type Req = {
  method?: string;
  path: string;
  // undefined: the own Host `127.0.0.1:{port}`; null: no Host header at all.
  host?: string | null;
  origin?: string;
  headers?: Record<string, string>;
  // Resolve once the status and headers arrive (for event streams).
  headersOnly?: boolean;
};

function request(port: number, req: Req, address = '127.0.0.1'): Promise<Res> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = { ...(req.headers ?? {}) };
    if (req.host !== null) headers.Host = req.host ?? `127.0.0.1:${port}`;
    if (req.origin !== undefined) headers.Origin = req.origin;
    const method = req.method ?? 'GET';
    if (method === 'POST') headers['Content-Length'] = '0';

    const r = http.request({ host: address, port, method, path: req.path, headers, setHost: false, agent: false }, (res) => {
      const done = (body: string) => {
        res.destroy();
        resolve({ status: res.statusCode as number, headers: res.headers, body });
      };
      if (req.headersOnly) return done('');
      let body = '';
      // A refused request ends its body; a stream that does not end is cut after 1.5 s.
      const timer = setTimeout(() => done(body), 1_500);
      res.setEncoding('utf8');
      res.on('data', (d) => (body += d));
      res.on('end', () => {
        clearTimeout(timer);
        done(body);
      });
      res.on('error', () => {
        clearTimeout(timer);
        done(body);
      });
    });
    r.setTimeout(5_000, () => r.destroy(new Error(`no response to ${method} ${req.path} within 5 s`)));
    r.on('error', reject);
    r.end();
  });
}

function ownOrigins(port: number): string[] {
  return [`http://127.0.0.1:${port}`, `http://localhost:${port}`];
}

function ownHosts(port: number): string[] {
  return [`127.0.0.1:${port}`, `localhost:${port}`];
}

function focus(port: number, pid: string | number, origin: string | undefined, extra: Partial<Req> = {}): Promise<Res> {
  return request(port, { method: 'POST', path: `/focus/${pid}`, origin, ...extra });
}

function openCall(pid: string | number): Call {
  return ['/usr/bin/open', ['-g', `claude-monitor://focus/${pid}`]];
}

// ---------------------------------------------------------------- samples

test('sample: every session pid in monitor-sessions.json (the documented identity) is unique', () => {
  const pids = loadSample().sessions.map((s: any) => s.pid);
  assert.ok(pids.length > 0);
  assert.equal(new Set(pids).size, pids.length, `pids: ${pids.join(', ')}`);
  assert.ok(pids.includes(LISTED), 'the listed pid these tests use is in the sample');
  assert.ok(!pids.includes(UNLISTED) && !pids.includes(123), 'the unlisted and lookalike pids are not in the sample');
});

test('sample: every transcript line uuid (the documented identity) is unique, and the file holds one sessionId', () => {
  const lines = readFileSync(TRANSCRIPT_URL, 'utf8')
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => JSON.parse(l));
  const uuids = lines.map((l: any) => l.uuid).filter((u: unknown) => u !== undefined);
  assert.ok(uuids.length > 0);
  assert.equal(new Set(uuids).size, uuids.length, 'uuids unique');
  const ids = new Set(lines.map((l: any) => l.sessionId).filter((s: unknown) => s !== undefined));
  assert.equal(ids.size, 1, `sessionIds: ${[...ids].join(', ')}`);
});

// ---------------------------------------------------------------- main.ts

// A free port on 127.0.0.1, found by binding port 0 and closing it.
async function freePort(): Promise<number> {
  const s = net.createServer();
  await new Promise<void>((resolve) => s.listen(0, '127.0.0.1', resolve));
  const port = (s.address() as net.AddressInfo).port;
  await new Promise((resolve) => s.close(resolve));
  return port;
}

function mainEnv(home: string, port: number): NodeJS.ProcessEnv {
  return { ...process.env, HOME: home, SESSION_DASHBOARD_PORT: String(port) };
}

test('main.ts: with SESSION_DASHBOARD_PORT in use it logs `port {port} in use` and exits 1', async (t) => {
  const home = await makeHome(t);
  const occupier = net.createServer();
  await new Promise<void>((resolve) => occupier.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => occupier.close(resolve)));
  const port = (occupier.address() as net.AddressInfo).port;

  const child = spawn(process.execPath, [MAIN_PATH], { cwd: PLUGIN_DIR, env: mainEnv(home, port), stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  });
  let output = '';
  child.stdout!.on('data', (d) => (output += d));
  child.stderr!.on('data', (d) => (output += d));

  const code = await new Promise<number | null | string>((resolve) => {
    const timer = setTimeout(() => resolve('still running after 10 s'), 10_000);
    child.on('exit', (c, signal) => {
      clearTimeout(timer);
      resolve(c ?? signal);
    });
  });

  assert.equal(code, 1, `exit status; output: ${output}`);
  assert.ok(output.includes(`port ${port} in use`), `logs "port ${port} in use"; output: ${output}`);
});

test('main.ts: run as `node server/main.ts`, it serves on SESSION_DASHBOARD_PORT from sessions.json under HOME', async (t) => {
  const home = await makeHome(t);
  const port = await freePort();

  const child = spawn(process.execPath, ['server/main.ts'], { cwd: PLUGIN_DIR, env: mainEnv(home, port), stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  });
  let output = '';
  child.stdout!.on('data', (d) => (output += d));
  child.stderr!.on('data', (d) => (output += d));

  let res: Res | undefined;
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      res = await request(port, { path: '/snapshot' });
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  assert.ok(res, `nothing answered on port ${port} within 10 s (exit ${child.exitCode}); output: ${output}`);
  assert.equal(res.status, 200, `GET /snapshot; body: ${res.body}`);
  for (const s of loadSample().sessions) {
    assert.ok(res.body.includes(s.title), `the snapshot holds ${s.title} from HOME's sessions.json`);
    assert.ok(res.body.includes(String(s.pid)), `the snapshot holds pid ${s.pid} from HOME's sessions.json`);
  }
});

test('main.ts: importing it (not run as main) starts no server on SESSION_DASHBOARD_PORT and the process ends on its own', async (t) => {
  const home = await makeHome(t);
  const port = await freePort();
  const script = `
import net from 'node:net';
import { writeSync } from 'node:fs';
await import(process.env.SD_MAIN_URL);
const listening = await new Promise((resolve) => {
  const s = net.connect({ host: '127.0.0.1', port: Number(process.env.SESSION_DASHBOARD_PORT) });
  s.on('connect', () => { s.destroy(); resolve(true); });
  s.on('error', () => resolve(false));
});
writeSync(1, '\\n' + JSON.stringify({ listening }) + '\\n');
`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    env: { ...mainEnv(home, port), SD_MAIN_URL: MAIN_URL },
    encoding: 'utf8',
    timeout: 10_000,
  });
  const line = (r.stdout ?? '').split('\n').reverse().find((l) => l.startsWith('{'));
  assert.ok(line, `child reported nothing; stderr: ${r.stderr}`);
  assert.equal(JSON.parse(line).listening, false, 'nothing listens on the port after the import');
  assert.equal(r.signal, null, 'the importing process did not end on its own');
  assert.equal(r.status, 0, `stderr: ${r.stderr}`);
});

// ---------------------------------------------------------------- bind address

function nonLoopbackIPv4(): string[] {
  const found: string[] = [];
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) {
      if ((a.family === 'IPv4' || (a.family as unknown) === 4) && !a.internal && !a.address.startsWith('127.')) found.push(a.address);
    }
  }
  return found;
}

// A connection to an address on this host is made or refused at once; where the
// firewall's stealth mode drops it, nothing answers, and the wait ends as TIMEOUT.
const CONNECT_WAIT_MS = 1_000;

function connect(address: string, port: number): Promise<{ ok: boolean; code?: string }> {
  return new Promise((resolve) => {
    const s = net.connect({ host: address, port });
    s.setTimeout(CONNECT_WAIT_MS, () => {
      s.destroy();
      resolve({ ok: false, code: 'TIMEOUT' });
    });
    s.on('connect', () => {
      s.destroy();
      resolve({ ok: true });
    });
    s.on('error', (e: NodeJS.ErrnoException) => resolve({ ok: false, code: e.code }));
  });
}

test('bind: a connection to each non-loopback IPv4 address on the port is not made (refused, or dropped by stealth mode)', async (t) => {
  const addresses = nonLoopbackIPv4();
  if (addresses.length === 0) {
    t.skip('floor not met: os.networkInterfaces() lists no non-loopback IPv4 address');
    return;
  }
  const { port } = await serve(t, { home: await makeHome(t) });
  for (const address of addresses) {
    const r = await connect(address, port);
    assert.equal(r.ok, false, `connection to ${address}:${port} was made`);
    assert.ok(
      r.code === 'ECONNREFUSED' || r.code === 'TIMEOUT',
      `connection to ${address}:${port}: expected refused or dropped, got ${r.code}`,
    );
  }
  // The server is up: the loopback address answers.
  assert.equal((await connect('127.0.0.1', port)).ok, true, 'loopback connection');
});

test('bind control: a server started with host 0.0.0.0 accepts the same connections', async (t) => {
  const addresses = nonLoopbackIPv4();
  if (addresses.length === 0) {
    t.skip('floor not met: os.networkInterfaces() lists no non-loopback IPv4 address');
    return;
  }
  const { port } = await serve(t, { home: await makeHome(t), host: '0.0.0.0' });
  for (const address of addresses) {
    assert.deepEqual(await connect(address, port), { ok: true }, `connection to ${address}:${port}`);
  }
});

// ---------------------------------------------------------------- Host check

test('Host: a foreign Host, a missing Host and a Host with no port get 403 and no snapshot data, and run nothing', async (t) => {
  const { port, calls } = await serve(t, { home: await makeHome(t) });
  const markers = snapshotMarkers();
  const hosts: Array<string | null> = [
    `evil.example:${port}`,
    'evil.example',
    null,
    '127.0.0.1',
    'localhost',
    `127.0.0.1:${port + 1}`,
    `localhost:${port + 1}`,
  ];
  const routes: Req[] = [
    { path: '/' },
    { path: '/snapshot' },
    { path: '/events' },
    { method: 'POST', path: `/focus/${LISTED}`, origin: `http://127.0.0.1:${port}` },
  ];

  for (const host of hosts) {
    for (const route of routes) {
      const res = await request(port, { ...route, host });
      const label = `${route.method ?? 'GET'} ${route.path} with Host ${host === null ? '(none)' : host}`;
      assert.equal(res.status, 403, label);
      for (const m of markers) assert.ok(!res.body.includes(m), `${label}: body holds snapshot data (${m})`);
    }
  }
  assert.deepEqual(await calls(), [], 'focus with a refused Host ran nothing');
});

test('Host control: the same requests with each own Host get 200, and /snapshot carries the snapshot', async (t) => {
  const { port } = await serve(t, { home: await makeHome(t) });
  for (const host of ownHosts(port)) {
    for (const path of ['/', '/snapshot', '/events']) {
      const res = await request(port, { path, host, headersOnly: path === '/events' });
      assert.equal(res.status, 200, `GET ${path} with Host ${host}`);
    }
    const snap = await request(port, { path: '/snapshot', host });
    for (const s of loadSample().sessions) assert.ok(snap.body.includes(s.title), `Host ${host}: /snapshot holds ${s.title}`);
  }
});

// ---------------------------------------------------------------- focus

test('focus: POST with each own Origin and a listed pid calls the runner exactly once with /usr/bin/open and answers 204', async (t) => {
  for (const which of [0, 1]) {
    const { port, calls } = await serve(t, { home: await makeHome(t) });
    const origin = ownOrigins(port)[which];
    const res = await focus(port, LISTED, origin);
    assert.equal(res.status, 204, `Origin ${origin}; body: ${res.body}`);
    assert.deepEqual(await calls(), [openCall(LISTED)], `Origin ${origin}`);
  }
});

test('focus: a runner that fails gives 502', async (t) => {
  const { port, calls } = await serve(t, { home: await makeHome(t), fail: true });
  const res = await focus(port, LISTED, ownOrigins(port)[0]);
  assert.equal(res.status, 502, `body: ${res.body}`);
  assert.deepEqual(await calls(), [openCall(LISTED)], 'the runner was called once before it failed');
});

test('focus refusals: an unlisted pid 404, malformed pids 400, each calling nothing', async (t) => {
  const { port, calls } = await serve(t, { home: await makeHome(t) });
  const origin = ownOrigins(port)[0];
  const cases: Array<[string, number]> = [
    [String(UNLISTED), 404],
    ['123abc', 400],
    ['0123', 400],
    [encodeURIComponent('1;rm -rf x'), 400],
    ['1;rm%20-rf%20x', 400],
  ];
  for (const [pid, status] of cases) {
    const res = await focus(port, pid, origin);
    assert.equal(res.status, status, `POST /focus/${pid}`);
  }
  assert.deepEqual(await calls(), [], 'no refused focus called the runner');
});

test('focus refusals: a listed pid while sessions.json is stale (appPid dead) gets 409 and calls nothing', async (t) => {
  const home = await makeHome(t, await sessionsData(await deadPid()));
  const { port, calls } = await serve(t, { home });
  const res = await focus(port, LISTED, ownOrigins(port)[0]);
  assert.equal(res.status, 409);
  assert.deepEqual(await calls(), []);
});

test('focus refusals: a pid removed from sessions.json after the last snapshot gets 404 (the file read fresh) and calls nothing', async (t) => {
  const data = await sessionsData();
  const home = await makeHome(t, data);
  const { port, calls } = await serve(t, { home });
  const before = await request(port, { path: '/snapshot' });
  assert.equal(before.status, 200);
  assert.ok(before.body.includes('Session title 1'), 'the last snapshot lists the pid');

  await writeSessions(home, { ...data, sessions: data.sessions.filter((s: any) => s.pid !== LISTED) });
  const res = await focus(port, LISTED, ownOrigins(port)[0]);
  assert.equal(res.status, 404);
  assert.deepEqual(await calls(), []);
});

test('focus refusals: Origin null, a foreign Origin, an own host with another port and no Origin get 403; GET gets 405; each calls nothing', async (t) => {
  const { port, calls } = await serve(t, { home: await makeHome(t) });
  const refused: Array<string | undefined> = [
    'null',
    'http://evil.example',
    `http://evil.example:${port}`,
    `http://127.0.0.1:${port + 1}`,
    `http://localhost:${port + 1}`,
    undefined,
  ];
  for (const origin of refused) {
    const res = await focus(port, LISTED, origin);
    assert.equal(res.status, 403, `POST /focus/${LISTED} with Origin ${origin ?? '(none)'}`);
  }
  for (const origin of ownOrigins(port)) {
    const res = await request(port, { method: 'GET', path: `/focus/${LISTED}`, origin });
    assert.equal(res.status, 405, `GET /focus/${LISTED} with Origin ${origin}`);
  }
  assert.deepEqual(await calls(), [], 'no refused focus called the runner');
});

test('focus refusals control: the listed pid with an own Origin by POST calls the runner once', async (t) => {
  const { port, calls } = await serve(t, { home: await makeHome(t) });
  const res = await focus(port, LISTED, ownOrigins(port)[1]);
  assert.equal(res.status, 204);
  assert.deepEqual(await calls(), [openCall(LISTED)]);
});

// ---------------------------------------------------------------- Origin on reads

test('reads: GET /events and GET /snapshot with a foreign Origin get 403', async (t) => {
  const { port } = await serve(t, { home: await makeHome(t) });
  for (const path of ['/events', '/snapshot']) {
    for (const origin of ['http://evil.example', `http://evil.example:${port}`, `http://127.0.0.1:${port + 1}`]) {
      const res = await request(port, { path, origin });
      assert.equal(res.status, 403, `GET ${path} with Origin ${origin}`);
    }
  }
});

test('reads control: GET /events and GET /snapshot with no Origin or an own one succeed', async (t) => {
  const { port } = await serve(t, { home: await makeHome(t) });
  for (const path of ['/events', '/snapshot']) {
    for (const origin of [undefined, ...ownOrigins(port)]) {
      const res = await request(port, { path, origin, headersOnly: path === '/events' });
      assert.equal(res.status, 200, `GET ${path} with Origin ${origin ?? '(none)'}`);
    }
  }
});

// ---------------------------------------------------------------- no CORS headers

type Seen = { route: string; status: number; allow: string[] };

// Refused and accepted requests over /, /snapshot, /events and /focus/{pid}. `ownPort` is the
// port the server takes as its own; requests are sent to `port`.
async function corsSweep(port: number, ownPort: number = port): Promise<Seen[]> {
  const own = `127.0.0.1:${ownPort}`;
  const origin = `http://127.0.0.1:${ownPort}`;
  const cases: Array<[string, Req]> = [
    ['/', { path: '/', host: own }],
    ['/', { path: '/', host: 'evil.example' }],
    ['/snapshot', { path: '/snapshot', host: own }],
    ['/snapshot', { path: '/snapshot', host: own, origin }],
    ['/snapshot', { path: '/snapshot', host: own, origin: 'http://evil.example' }],
    ['/events', { path: '/events', host: own, origin, headersOnly: true }],
    ['/events', { path: '/events', host: own, origin: 'http://evil.example' }],
    ['/focus/{pid}', { method: 'POST', path: `/focus/${LISTED}`, host: own, origin }],
    ['/focus/{pid}', { method: 'POST', path: `/focus/${LISTED}`, host: own, origin: 'null' }],
    ['/focus/{pid}', { method: 'GET', path: `/focus/${LISTED}`, host: own, origin }],
    [
      '/focus/{pid}',
      {
        method: 'OPTIONS',
        path: `/focus/${LISTED}`,
        host: own,
        origin: 'http://evil.example',
        headers: { 'Access-Control-Request-Method': 'POST' },
      },
    ],
  ];
  const seen: Seen[] = [];
  for (const [route, req] of cases) {
    const res = await request(port, req);
    seen.push({ route, status: res.status, allow: Object.keys(res.headers).filter((h) => h.toLowerCase().startsWith('access-control-allow-')) });
  }
  return seen;
}

const ROUTES = ['/', '/snapshot', '/events', '/focus/{pid}'];

function assertFloor(seen: Seen[]): void {
  for (const route of ROUTES) {
    assert.ok(seen.some((s) => s.route === route && s.status < 400), `floor: an accepted request to ${route}`);
    assert.ok(seen.some((s) => s.route === route && s.status >= 400), `floor: a refused request to ${route}`);
  }
}

test('CORS: no response over /, /snapshot, /events and /focus/{pid}, refused or accepted, carries an Access-Control-Allow- header', async (t) => {
  const { port } = await serve(t, { home: await makeHome(t) });
  const seen = await corsSweep(port);
  assertFloor(seen);
  assert.deepEqual(
    seen.filter((s) => s.allow.length > 0),
    [],
    'responses carrying Access-Control-Allow- headers',
  );
});

// A wrapper in front of the server that forwards each request (Host and Origin rewritten from
// its own port to the server's) and adds an Access-Control-Allow-Origin header to every response.
async function headerAddingWrapper(t: any, target: number): Promise<number> {
  const wrapper = http.createServer({ requireHostHeader: false }, (req, res) => {
    const headers = { ...req.headers };
    const port = (wrapper.address() as net.AddressInfo).port;
    for (const name of ['host', 'origin']) {
      const v = headers[name];
      if (typeof v === 'string') headers[name] = v.replace(`:${port}`, `:${target}`);
    }
    const up = http.request(
      { host: '127.0.0.1', port: target, method: req.method, path: req.url, headers, setHost: false, agent: false },
      (upRes) => {
        res.writeHead(upRes.statusCode as number, { ...upRes.headers, 'access-control-allow-origin': '*' });
        upRes.pipe(res);
      },
    );
    up.on('error', () => res.destroy());
    res.on('close', () => up.destroy());
    req.pipe(up);
  });
  await new Promise<void>((resolve) => wrapper.listen(0, '127.0.0.1', resolve));
  t.after(
    () =>
      new Promise((resolve) => {
        wrapper.closeAllConnections();
        wrapper.close(resolve);
      }),
  );
  return (wrapper.address() as net.AddressInfo).port;
}

test('CORS control: the same server behind a header-adding wrapper fails the check on every route', async (t) => {
  const { port } = await serve(t, { home: await makeHome(t) });
  const wrapped = await headerAddingWrapper(t, port);
  const seen = await corsSweep(wrapped, wrapped);
  assertFloor(seen);
  const flagged = new Set(seen.filter((s) => s.allow.length > 0).map((s) => s.route));
  assert.deepEqual([...flagged].sort(), [...ROUTES].sort(), 'the check flags every route');
});
