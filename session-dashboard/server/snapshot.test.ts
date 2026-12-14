// Acceptance tests for epic 65-01, story 1: sessions and grouping.
// Entry point: snapshot({ home }) in ./snapshot.ts, reading {home}/.claude/monitor/sessions.json.
// Git runs for real (the default runner) against repositories made in temp directories.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, writeFile, rm, realpath, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';

const execFileP = promisify(execFile);

const SAMPLE_URL = new URL('./fixtures/monitor-sessions.json', import.meta.url);
const SAMPLE_PIDS = [10111, 10222, 10333, 10444, 10555, 10999];

const GIT_ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid',
};

async function git(cwd: string, ...args: string[]): Promise<string> {
  const { stdout } = await execFileP('git', args, { cwd, env: GIT_ENV });
  return stdout.trim();
}

async function loadSample(): Promise<any> {
  return JSON.parse(await readFile(SAMPLE_URL, 'utf8'));
}

async function snapshotFn(): Promise<(opts: { home: string }) => any> {
  const mod: any = await import('./snapshot.ts');
  return mod.snapshot;
}

async function takeSnapshot(home: string): Promise<any> {
  const snapshot = await snapshotFn();
  return await snapshot({ home });
}

// A temp directory with its real path, so paths compare equal to what git prints.
async function tempDir(t: any, prefix: string): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), prefix)));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

async function makeRepo(dir: string, branch = 'main'): Promise<string> {
  await mkdir(dir, { recursive: true });
  await git(dir, 'init', '-q', '-b', branch);
  await git(dir, 'commit', '-q', '--allow-empty', '-m', 'init');
  return dir;
}

async function writeSessions(home: string, content: string): Promise<void> {
  const dir = join(home, '.claude', 'monitor');
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'sessions.json'), content);
}

async function makeHome(t: any, data: any): Promise<string> {
  const home = await tempDir(t, 'sd-home-');
  await writeSessions(home, JSON.stringify(data));
  return home;
}

// The sample with each session's cwd moved from /…/{name} to a path given by `map`,
// and appPid set to the test process (alive) unless given.
function rewrite(sample: any, map: (name: string) => string, appPid: number = process.pid): any {
  return {
    ...sample,
    appPid,
    sessions: sample.sessions.map((s: any) => ({ ...s, cwd: map(basename(s.cwd)) })),
  };
}

// The sample with its three repositories made as git repos under `base`.
async function sampleInRepos(t: any): Promise<{ home: string; base: string; data: any }> {
  const base = await tempDir(t, 'sd-repos-');
  for (const name of ['repo-a', 'repo-b', 'repo-c']) await makeRepo(join(base, name));
  const data = rewrite(await loadSample(), (name) => join(base, name));
  const home = await makeHome(t, data);
  return { home, base, data };
}

function session(template: any, over: any): any {
  return { ...template, ...over };
}

function allRows(snap: any): any[] {
  return snap.groups.flatMap((g: any) => g.rows);
}

function rowByPid(snap: any, pid: number): any {
  const row = allRows(snap).find((r: any) => r.pid === pid);
  assert.ok(row, `row for pid ${pid}`);
  return row;
}

function groupOf(snap: any, pid: number): any {
  const group = snap.groups.find((g: any) => g.rows.some((r: any) => r.pid === pid));
  assert.ok(group, `group holding pid ${pid}`);
  return group;
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

async function deadPid(): Promise<number> {
  const child = spawn(process.execPath, ['-e', '']);
  const pid = child.pid as number;
  await new Promise((resolve) => child.on('exit', resolve));
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' }, 'precondition: child pid is dead');
  return pid;
}

// --- The sample's identity -------------------------------------------------------------

test('sample: every session pid (the documented identity) is unique', async () => {
  const sample = await loadSample();
  const pids = sample.sessions.map((s: any) => s.pid);
  assert.equal(pids.length, 6);
  assert.equal(new Set(pids).size, pids.length);
  assert.deepEqual([...pids].sort((a: number, b: number) => a - b), SAMPLE_PIDS);
});

// --- Every session exactly once, three groups -------------------------------------------

test('every session appears exactly once under three groups named for the repositories', async (t) => {
  const { home, base } = await sampleInRepos(t);
  const snap = await takeSnapshot(home);

  assert.equal(snap.monitor, 'running');
  const pids = allRows(snap).map((r: any) => r.pid);
  for (const pid of SAMPLE_PIDS) assert.ok(pids.includes(pid), `pid ${pid} listed`);
  assert.equal(new Set(pids).size, pids.length, 'no pid appears twice');
  assert.equal(pids.length, SAMPLE_PIDS.length);

  const repos = snap.groups.map((g: any) => g.repo).sort();
  assert.deepEqual(repos, [join(base, 'repo-a'), join(base, 'repo-b'), join(base, 'repo-c')]);
});

test('rows carry the session fields from sessions.json', async (t) => {
  const { home, data } = await sampleInRepos(t);
  const snap = await takeSnapshot(home);
  for (const s of data.sessions) {
    const row = rowByPid(snap, s.pid);
    assert.equal(row.sessionId, s.sessionId);
    assert.equal(row.title, s.title);
    assert.equal(row.state, s.state);
    assert.equal(row.waitingFor, s.waitingFor);
    assert.equal(row.subagents, s.subagents);
    assert.equal(row.cwd, s.cwd);
  }
});

// --- Two sessions sharing cwd and title -------------------------------------------------

test('two sessions sharing a cwd and title but not a pid are two rows', async (t) => {
  const { home, base, data } = await sampleInRepos(t);
  const a = data.sessions.find((s: any) => s.pid === 10222);
  const b = data.sessions.find((s: any) => s.pid === 10999);
  assert.equal(a.cwd, b.cwd, 'precondition: same cwd');
  assert.equal(a.title, b.title, 'precondition: same title');

  const snap = await takeSnapshot(home);
  const group = snap.groups.find((g: any) => g.repo === join(base, 'repo-a'));
  assert.ok(group);
  const pids = group.rows.map((r: any) => r.pid).sort();
  assert.deepEqual(pids, [10111, 10222, 10999]);
});

// --- Sorting ----------------------------------------------------------------------------

test('waiting groups first, then by repository path; waiting rows first, then title, then pid', async (t) => {
  // Map the sample's repositories so path order differs from waiting order:
  // repo-a (waiting) -> r3, repo-b (waiting) -> r1, repo-c (no waiting) -> r0.
  const base = await tempDir(t, 'sd-repos-');
  const paths: Record<string, string> = {
    'repo-a': join(base, 'r3'),
    'repo-b': join(base, 'r1'),
    'repo-c': join(base, 'r0'),
  };
  for (const p of Object.values(paths)) await makeRepo(p);
  const home = await makeHome(t, rewrite(await loadSample(), (name) => paths[name]));

  const snap = await takeSnapshot(home);
  assert.deepEqual(
    snap.groups.map((g: any) => g.repo),
    [join(base, 'r1'), join(base, 'r3'), join(base, 'r0')],
  );
  assert.deepEqual(
    snap.groups.map((g: any) => g.rows.map((r: any) => r.pid)),
    [
      [10444, 10333],
      [10111, 10222, 10999],
      [10555],
    ],
  );
});

test('non-waiting rows sort by title before pid', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'));
  const sample = await loadSample();
  const tpl = sample.sessions[1];
  const data = {
    appPid: process.pid,
    sessions: [
      session(tpl, { pid: 501, sessionId: 's-501', title: 'bravo', displayName: 'bravo', state: 'idle', waitingFor: null, cwd: repo }),
      session(tpl, { pid: 502, sessionId: 's-502', title: 'alpha', displayName: 'alpha', state: 'busy', waitingFor: null, cwd: repo }),
      session(tpl, { pid: 503, sessionId: 's-503', title: 'charlie', displayName: 'charlie', state: 'waiting', waitingFor: 'question', cwd: repo }),
      session(tpl, { pid: 500, sessionId: 's-500', title: 'bravo', displayName: 'bravo', state: 'idle', waitingFor: null, cwd: repo }),
    ],
  };
  const home = await makeHome(t, data);
  const snap = await takeSnapshot(home);
  assert.equal(snap.groups.length, 1);
  assert.deepEqual(snap.groups[0].rows.map((r: any) => r.pid), [503, 502, 500, 501]);
});

// --- State as given; null title and subagents ---------------------------------------------

test('state is passed through as given, and null title or subagents gives an empty field', async (t) => {
  const { home, data } = await sampleInRepos(t);
  data.sessions = data.sessions.map((s: any) => {
    if (s.pid === 10333) return { ...s, state: 'compacting' };
    if (s.pid === 10555) return { ...s, title: null, displayName: null };
    if (s.pid === 10222) return { ...s, subagents: null };
    return s;
  });
  await writeSessions(home, JSON.stringify(data));

  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'running');
  assert.equal(rowByPid(snap, 10333).state, 'compacting');
  assert.equal(rowByPid(snap, 10111).state, 'waiting');
  assert.equal(rowByPid(snap, 10999).state, 'busy');
  assert.equal(rowByPid(snap, 10222).state, 'idle');
  assert.ok(isEmpty(rowByPid(snap, 10555).title), 'null title gives an empty title');
  assert.ok(isEmpty(rowByPid(snap, 10222).subagents), 'null subagents gives an empty subagents');
  assert.equal(allRows(snap).length, 6);
});

// --- Grouping by git common dir -----------------------------------------------------------

test('a repository, its subdirectory and its linked worktree share one group named for the main repository', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'main-repo'));
  const sub = join(repo, 'src', 'deep');
  await mkdir(sub, { recursive: true });
  const wt = join(base, 'linked-wt');
  await git(repo, 'worktree', 'add', '-q', '-b', 'wt-feature', wt);
  const other = await makeRepo(join(base, 'other-repo'));

  const sample = await loadSample();
  const tpl = sample.sessions[1];
  const data = {
    appPid: process.pid,
    sessions: [
      session(tpl, { pid: 601, sessionId: 's-601', title: 'in repo', cwd: repo }),
      session(tpl, { pid: 602, sessionId: 's-602', title: 'in worktree', cwd: wt }),
      session(tpl, { pid: 603, sessionId: 's-603', title: 'in subdir', cwd: sub }),
      session(tpl, { pid: 604, sessionId: 's-604', title: 'elsewhere', cwd: other }),
    ],
  };
  const home = await makeHome(t, data);
  const snap = await takeSnapshot(home);

  assert.deepEqual(snap.groups.map((g: any) => g.repo).sort(), [repo, other].sort());
  const group = snap.groups.find((g: any) => g.repo === repo);
  assert.deepEqual(group.rows.map((r: any) => r.pid).sort(), [601, 602, 603]);
  assert.equal(groupOf(snap, 604).repo, other);
});

// --- Branch rule --------------------------------------------------------------------------

test('branch: a main worktree on the default branch carries none', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'), 'main');
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, { appPid: process.pid, sessions: [session(tpl, { pid: 701, cwd: repo })] });
  const snap = await takeSnapshot(home);
  assert.ok(isEmpty(rowByPid(snap, 701).branch));
});

test('branch: a linked worktree carries its branch', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'));
  const wt = join(base, 'wt');
  await git(repo, 'worktree', 'add', '-q', '-b', 'wt-feature', wt);
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, {
    appPid: process.pid,
    sessions: [session(tpl, { pid: 702, cwd: wt }), session(tpl, { pid: 703, cwd: repo, sessionId: 's-703' })],
  });
  const snap = await takeSnapshot(home);
  assert.equal(rowByPid(snap, 702).branch, 'wt-feature');
  assert.ok(isEmpty(rowByPid(snap, 703).branch), 'the main worktree on main carries none');
});

test('branch: a main worktree on a branch other than the default carries it', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'));
  await git(repo, 'checkout', '-q', '-b', 'topic');
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, { appPid: process.pid, sessions: [session(tpl, { pid: 704, cwd: repo })] });
  const snap = await takeSnapshot(home);
  assert.equal(rowByPid(snap, 704).branch, 'topic');
});

test('branch: a detached HEAD carries the short commit', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'));
  await git(repo, 'commit', '-q', '--allow-empty', '-m', 'second');
  await git(repo, 'checkout', '-q', '--detach', 'HEAD~1');
  const full = await git(repo, 'rev-parse', 'HEAD');
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, { appPid: process.pid, sessions: [session(tpl, { pid: 705, cwd: repo })] });
  const snap = await takeSnapshot(home);
  const branch = rowByPid(snap, 705).branch;
  assert.equal(typeof branch, 'string');
  assert.ok(branch.length >= 7 && branch.length < full.length, `short commit, got ${branch}`);
  assert.ok(full.startsWith(branch), `${branch} is a prefix of ${full}`);
});

test("branch: the default is origin/HEAD's target when it exists", async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const src = await makeRepo(join(base, 'src'), 'trunk');
  const onTrunk = join(base, 'clone-trunk');
  const onMain = join(base, 'clone-main');
  await git(base, 'clone', '-q', src, onTrunk);
  await git(base, 'clone', '-q', src, onMain);
  await git(onMain, 'checkout', '-q', '-b', 'main');
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, {
    appPid: process.pid,
    sessions: [session(tpl, { pid: 706, cwd: onTrunk }), session(tpl, { pid: 707, cwd: onMain, sessionId: 's-707' })],
  });
  const snap = await takeSnapshot(home);
  assert.ok(isEmpty(rowByPid(snap, 706).branch), 'on origin/HEAD target: none');
  assert.equal(rowByPid(snap, 707).branch, 'main', 'main is not the default when origin/HEAD names trunk');
});

test('branch: with no origin/HEAD and no main, master is the default', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'), 'master');
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, { appPid: process.pid, sessions: [session(tpl, { pid: 708, cwd: repo })] });
  const snap = await takeSnapshot(home);
  assert.ok(isEmpty(rowByPid(snap, 708).branch));
});

test('branch is read on every snapshot: a checkout changes the row on the next snapshot', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const repo = await makeRepo(join(base, 'repo'));
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, { appPid: process.pid, sessions: [session(tpl, { pid: 709, cwd: repo })] });

  const first = await takeSnapshot(home);
  assert.ok(isEmpty(rowByPid(first, 709).branch));

  await git(repo, 'checkout', '-q', '-b', 'later-branch');
  const second = await takeSnapshot(home);
  assert.equal(rowByPid(second, 709).branch, 'later-branch');

  await git(repo, 'checkout', '-q', 'main');
  const third = await takeSnapshot(home);
  assert.ok(isEmpty(rowByPid(third, 709).branch));
});

// --- Missing and non-git cwd ----------------------------------------------------------------

test('a cwd that does not exist, and one outside git, are grouped by their cwd with no branch', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  const missing = join(base, 'gone', 'away');
  const plain = join(base, 'plain-dir');
  await mkdir(plain, { recursive: true });
  const repo = await makeRepo(join(base, 'repo'));
  const tpl = (await loadSample()).sessions[1];
  const home = await makeHome(t, {
    appPid: process.pid,
    sessions: [
      session(tpl, { pid: 801, sessionId: 's-801', cwd: missing }),
      session(tpl, { pid: 802, sessionId: 's-802', cwd: plain }),
      session(tpl, { pid: 803, sessionId: 's-803', cwd: repo }),
    ],
  });

  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'running');
  assert.equal(groupOf(snap, 801).repo, missing);
  assert.equal(groupOf(snap, 802).repo, plain);
  assert.equal(groupOf(snap, 803).repo, repo);
  assert.ok(isEmpty(rowByPid(snap, 801).branch));
  assert.ok(isEmpty(rowByPid(snap, 802).branch));
});

// --- Staleness ------------------------------------------------------------------------------

test('stale: a missing sessions.json gives not-running with no groups', async (t) => {
  const home = await tempDir(t, 'sd-home-');
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'not-running');
  assert.deepEqual(snap.groups, []);
});

test('stale: an appPid of an exited process gives not-running with no groups', async (t) => {
  const base = await tempDir(t, 'sd-repos-');
  for (const name of ['repo-a', 'repo-b', 'repo-c']) await makeRepo(join(base, name));
  const pid = await deadPid();
  const home = await makeHome(t, rewrite(await loadSample(), (name) => join(base, name), pid));
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'not-running');
  assert.deepEqual(snap.groups, []);
});

test("control: appPid set to the test process's own pid gives running and its groups", async (t) => {
  const { home } = await sampleInRepos(t);
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'running');
  assert.equal(snap.groups.length, 3);
  assert.equal(allRows(snap).length, 6);
});

test('an appPid that exists but belongs to another user (EPERM) counts as alive', async (t) => {
  assert.throws(() => process.kill(1, 0), { code: 'EPERM' }, 'precondition: pid 1 gives EPERM');
  const base = await tempDir(t, 'sd-repos-');
  for (const name of ['repo-a', 'repo-b', 'repo-c']) await makeRepo(join(base, name));
  const home = await makeHome(t, rewrite(await loadSample(), (name) => join(base, name), 1));
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'running');
  assert.equal(allRows(snap).length, 6);
});

// --- Unparseable content ----------------------------------------------------------------------

test('unparseable sessions.json with no earlier good result gives unreadable with no groups', async (t) => {
  const home = await tempDir(t, 'sd-home-');
  await writeSessions(home, '{"appPid": 1, "sessions": [ {"pid": 1');
  const snap = await takeSnapshot(home);
  assert.equal(snap.monitor, 'unreadable');
  assert.deepEqual(snap.groups, []);
});

test('unparseable sessions.json returns the last good result for that home', async (t) => {
  const { home } = await sampleInRepos(t);
  const good = await takeSnapshot(home);
  assert.equal(good.monitor, 'running');
  assert.equal(allRows(good).length, 6);

  await writeSessions(home, 'not json at all {');
  const again = await takeSnapshot(home);
  assert.deepEqual(again, good);

  // The last good result belongs to that home: another home with only bad content has none.
  const otherHome = await tempDir(t, 'sd-home-');
  await writeSessions(otherHome, 'not json at all {');
  const other = await takeSnapshot(otherHome);
  assert.equal(other.monitor, 'unreadable');
  assert.deepEqual(other.groups, []);
});
