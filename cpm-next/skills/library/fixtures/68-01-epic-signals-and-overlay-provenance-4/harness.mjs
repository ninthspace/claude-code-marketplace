// Shared by the acceptance tests of epic 68-01, story 4.
//
// Entry point: sh {path}/move-sources.sh {directory}. Seams: a stand-in move-sources.awk beside a copy of
// the script, and an mv first on PATH. State read: the directory's files, stdout, stderr, the exit code.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  readlinkSync, realpathSync, rmSync, utimesSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const LIBRARY = join(HERE, '..', '..');
export const SCRIPT = join(LIBRARY, 'move-sources.sh');
export const OVERLAYS = ['plan', 'do', 'review', 'auditor', 'test-writer'];
export const WORKING = '.move-sources.tmp';
export const OLD = new Date('2001-02-03T04:05:06Z');

export function tempDir(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'move-sources-')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// Writes { 'plan.md': text, … } to a directory of its own, every file dated OLD so that a rewrite shows.
export function overlaysDir(t, files, name = 'overlays') {
  const dir = join(tempDir(t), name);
  mkdirSync(dir, { recursive: true });
  for (const [file, text] of Object.entries(files)) writeFileSync(join(dir, file), text);
  age(dir);
  return dir;
}

export function age(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (lstatSync(path).isFile()) utimesSync(path, OLD, OLD);
  }
}

export function run(args, { script = SCRIPT, path, cwd } = {}) {
  const env = { ...process.env };
  if (path) env.PATH = `${path}:${env.PATH}`;
  const result = spawnSync('sh', [script, ...args], {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000,
  });
  return { code: result.status, stdout: result.stdout, stderr: result.stderr };
}

export function runOk(dir, options) {
  const result = run([dir], options);
  assert.equal(result.code, 0, `exit ${result.code}: ${result.stderr}`);
  assert.ok(!existsSync(join(dir, WORKING)), 'the working directory is removed');
  return result;
}

// Exit 1, and a `move-sources: {reason}` line on standard error that matches every pattern given.
export function assertRefused(result, ...patterns) {
  assert.equal(result.code, 1, `exit ${result.code}: ${result.stdout}${result.stderr}`);
  const reasons = result.stderr.split('\n').filter((line) => /^move-sources: \S/.test(line));
  assert.ok(reasons.length > 0, `a reason on standard error, not: ${result.stderr}`);
  for (const pattern of patterns) assert.match(reasons.join('\n'), pattern);
}

// Every entry of the directory: kind, mode, modification time and bytes.
export function snapshot(dir) {
  const found = {};
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    const stat = lstatSync(path, { bigint: true });
    const mode = Number(stat.mode & 0o777n);
    const entry = { mode: mode.toString(8), mtime: String(stat.mtimeNs) };
    if (stat.isSymbolicLink()) entry.link = readlinkSync(path);
    else if (stat.isDirectory()) entry.files = snapshot(path);
    else {
      if (!(mode & 0o400)) chmodSync(path, 0o600);
      entry.bytes = readFileSync(path, 'latin1');
      if (!(mode & 0o400)) chmodSync(path, mode);
    }
    found[name] = entry;
  }
  return found;
}

export function changedFiles(before, after) {
  const names = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  return names.filter((name) => JSON.stringify(before[name]) !== JSON.stringify(after[name]));
}

export function contents(dir) {
  const found = {};
  for (const name of readdirSync(dir).sort()) found[name] = readFileSync(join(dir, name), 'utf8');
  return found;
}

export const read = (dir, name) => readFileSync(join(dir, name), 'utf8');
const ended = (text) => (text.endsWith('\n') ? text : `${text}\n`);

// The overlay is `expected`, but for a final newline the script may have added.
export function assertOverlay(dir, name, expected) {
  assert.equal(ended(read(dir, name)), ended(expected), name);
}

// An overlay before and after a run, from one text whose lines start with a space (kept), '-' (moved
// away) or '+' (the date line the script writes). An empty line is a kept blank line.
export function overlay(marked) {
  const lines = marked.replace(/^\n/, '').replace(/\n$/, '').split('\n');
  for (const line of lines) assert.match(line, /^([ +-]|$)/, `fixture line without a marker: ${line}`);
  const side = (drop) => `${lines.filter((line) => line[0] !== drop).map((line) => line.slice(1)).join('\n')}\n`;
  return { before: side('+'), after: side('-') };
}

// sources.md as [{ name, lines }], blank lines left out, having checked its header and spacing.
export function sources(dir) {
  const lines = ended(read(dir, 'sources.md')).slice(0, -1).split('\n');
  assert.equal(lines[0], '# Overlay sources');
  const entries = [];
  lines.slice(1).forEach((line, index) => {
    if (line.startsWith('## ')) {
      if (entries.length) {
        assert.equal(lines[index], '', `a blank line before ${line}`);
        assert.notEqual(lines[index - 1], '', `only one blank line before ${line}`);
      }
      entries.push({ name: line.slice(3), lines: [] });
    } else if (line !== '') {
      assert.ok(entries.length, `a line before the first entry: ${line}`);
      entries.at(-1).lines.push(line);
    }
  });
  return entries;
}

export const entry = (name, ...lines) => ({ name, lines });

export function sourcesText(...entries) {
  return ['# Overlay sources\n', ...entries.map(({ name, lines }) => `## ${name}\n${lines.join('\n')}\n`)].join('\n');
}

// Standard output: the rules left inline and the entries with no rule, each list in overlay order (the
// two are not ordered against each other), then the counts, in the order moved, merged, untouched, left.
export function assertOutput(stdout, { left = [], gone = [], counts }) {
  const lines = stdout.replace(/\n$/, '').split('\n');
  const [moved, merged, untouched, inline] = counts;
  assert.equal(lines.pop(), `${moved} moved, ${merged} merged, ${untouched} untouched, ${inline} left inline`);
  assert.deepEqual(
    lines.filter((line) => line.startsWith('left inline: ')),
    left.map((name) => `left inline: ${name}: two rules share this title, rename one`),
  );
  assert.deepEqual(lines.filter((line) => line.startsWith('no rule: ')), gone.map((name) => `no rule: ${name}`));
  assert.equal(lines.length, left.length + gone.length, `no other line in: ${stdout}`);
}

const quoted = (text) => `'${text.replaceAll("'", "'\\''")}'`;

// A copy of the script beside a stand-in move-sources.awk, which runs the real one and then removes a line
// from, or swaps two lines in, all it produced; or ends with a failure ('fail'); or changes nothing ('none').
// It cannot see the script's `-v` options, so it passes on each variable whose `-v name=` the script's text
// holds, and FS. Its log says whether it found the lines.
export function standIn(t, directory, op, ...lines) {
  const bin = tempDir(t);
  const script = join(bin, 'move-sources.sh');
  const log = join(bin, 'stand-in.log');
  copyFileSync(SCRIPT, script);
  copyFileSync(join(LIBRARY, 'move-sources.awk'), join(bin, 'real.awk'));
  writeFileSync(log, '');
  writeFileSync(join(bin, 'config.json'), JSON.stringify({ op, lines, directory, log, program: join(bin, 'real.awk') }));
  const names = [...readFileSync(SCRIPT, 'utf8').matchAll(/-v\s*["']?([A-Za-z_]\w*)=/g)].map((match) => match[1]);
  const command = ['exec', process.execPath, join(HERE, 'stand-in.mjs'), join(bin, 'config.json')]
    .map((word, index) => (index ? quoted(word) : word)).join(' ');
  writeFileSync(join(bin, 'move-sources.awk'), `
function quote(text,   out, i, c) {
  out = "\\047"
  for (i = 1; i <= length(text); i++) {
    c = substr(text, i, 1)
    out = out (c == "\\047" ? "\\047\\\\\\047\\047" : c)
  }
  return out "\\047"
}
BEGIN {
  standInCommand = ${JSON.stringify(command)}
${[...new Set(['FS', ...names])].map((name) => `  standInCommand = standInCommand " " quote("${name}=" ${name})`).join('\n')}
  standInCommand = standInCommand " --"
  for (standInIndex = 1; standInIndex < ARGC; standInIndex++)
    standInCommand = standInCommand " " quote(ARGV[standInIndex])
  exit system(standInCommand)
}
`);
  return { script, hits: () => readFileSync(log, 'utf8').split('\n').filter(Boolean).length };
}

// A directory for the front of PATH whose mv fails on its nth call (0: never), moving nothing, and
// otherwise is the real one. calls() is how many times it was called.
export function failingMv(t, nth) {
  const bin = tempDir(t);
  const count = join(bin, 'calls');
  writeFileSync(count, '');
  writeFileSync(join(bin, 'mv'), `#!/bin/sh
echo call >> ${quoted(count)}
n=$(grep -c call ${quoted(count)})
if [ "$n" -eq ${nth} ]; then echo 'mv: planted failure' >&2; exit 1; fi
exec /bin/mv "$@"
`, { mode: 0o755 });
  return { bin, calls: () => readFileSync(count, 'utf8').split('\n').filter(Boolean).length };
}
