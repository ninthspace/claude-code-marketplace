// Run by the stand-in move-sources.awk that harness.mjs writes: runs the real program with the same
// arguments, environment and standard input, then tampers with what it produced, wherever that landed
// (standard output, or any file it wrote under the overlays directory).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, lstatSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const [configPath, ...rest] = process.argv.slice(2);
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const split = rest.indexOf('--');
const variables = rest.slice(0, split);
const operands = rest.slice(split + 1);

function files(dir, found = new Map()) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (stat.isDirectory()) files(path, found);
    else if (stat.isFile()) found.set(path, readFileSync(path, 'latin1'));
  }
  return found;
}

const latin1 = (line) => Buffer.from(line, 'utf8').toString('latin1');

// Text in, text out; counts what it changed in the log, so that a test can tell the stand-in did its work.
function tamper(text) {
  const [a, b] = (config.lines ?? []).map(latin1);
  let hits = 0;
  let lines = text.split('\n');
  if (config.op === 'remove') {
    lines = lines.filter((line) => (line === a ? (hits++, false) : true));
  } else if (config.op === 'swap') {
    lines = lines.map((line) => (line === a ? (hits++, b) : line === b ? (hits++, a) : line));
  }
  if (hits) appendFileSync(config.log, `${hits}\n`);
  return hits ? lines.join('\n') : text;
}

const args = variables.flatMap((assignment) => [
  '-v',
  assignment.replaceAll('\\', '\\\\').replaceAll('\n', '\\n'),
]);
const before = files(config.directory);
const real = spawnSync('awk', [...args, '-f', config.program, '--', ...operands], {
  stdio: ['inherit', 'pipe', 'inherit'],
  maxBuffer: 1 << 28,
});
for (const [path, text] of files(config.directory)) {
  if (before.get(path) === text) continue;
  const changed = tamper(text);
  if (changed !== text) writeFileSync(path, changed, 'latin1');
}
writeFileSync(1, tamper(real.stdout.toString('latin1')), 'latin1');
if (config.op === 'fail') {
  appendFileSync(config.log, '1\n');
  process.exit(3);
}
process.exit(real.status ?? 1);
