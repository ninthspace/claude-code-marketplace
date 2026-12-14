// Acceptance tests for epic 65-03, story 1: session-dashboard/launch.sh.
//
// Boundary: launch.sh, copied into {HOME}/Library/Application Support/session-dashboard/ (where
// `install` writes it) and run there with HOME set and launchd's PATH, which holds no node.
// Outbound seam: the node binary, a stub at a path holding a space, as on this Mac. The stub
// records each call (its pid and arguments); for a `*/resolve.ts` call it then runs the real node,
// so the resolver copy in the support directory really runs, and for any other call it exits 0.
//
// The story does not say how the node path reaches launch.sh, so each run gives it both ways:
// as the first argument and in {support}/node-path, the file `install` writes (story 3).
// launch.sh is run through its own `#!` line when it has one, otherwise with /bin/sh.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, copyFile, chmod } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const LAUNCH = fileURLToPath(new URL('../launch.sh', import.meta.url))
const INSTALL_TS = fileURLToPath(new URL('./install.ts', import.meta.url))
const SAMPLE_URL = new URL('./fixtures/installed_plugins.json', import.meta.url)
const KEY = 'session-dashboard@ninthspace-marketplace'
const LAUNCHD_PATH = '/usr/bin:/bin:/usr/sbin:/sbin'
const NODE_IN_HOME = ['Library', 'Application Support', 'Herd', 'config', 'nvm', 'versions', 'node', 'v24.22.2', 'bin', 'node']

type Call = { pid: number; args: string[] }
type Run = { code: number | null; signal: string | null; pid: number; output: string; calls: Call[] }
type Env = { root: string; home: string; support: string; node: string; log: string }

const shq = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`

const cacheInstall = (home: string) =>
  join(home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', '0.1.0')

async function installDir(dir: string): Promise<string> {
  await mkdir(join(dir, 'server'), { recursive: true })
  await writeFile(join(dir, 'server', 'main.ts'), '// install fixture\n')
  return dir
}

// A temp HOME with installed_plugins.json from the sample (`/Users/user` rewritten), its
// session-dashboard install under the cache, the support directory, and a stub node under
// Application Support. `dropEntry` removes the session-dashboard entry.
async function makeEnv(t: any, dropEntry = false): Promise<Env> {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'sd-65-03-1-launch-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const home = join(root, 'home')
  const sample = JSON.parse((await readFile(SAMPLE_URL, 'utf8')).replace(/\/Users\/user(?=[/"])/g, home))
  if (dropEntry) delete sample.plugins[KEY]
  await mkdir(join(home, '.claude', 'plugins'), { recursive: true })
  await writeFile(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify(sample, null, 2))
  await installDir(cacheInstall(home))

  const support = join(home, 'Library', 'Application Support', 'session-dashboard')
  await mkdir(support, { recursive: true })

  const node = join(home, ...NODE_IN_HOME)
  const log = join(root, 'node-calls.log')
  await mkdir(join(node, '..'), { recursive: true })
  await writeFile(node, [
    '#!/bin/sh',
    `{ printf 'call %s\\n' "$$"; for a in "$@"; do printf 'arg %s\\n' "$a"; done; printf 'end\\n'; } >> ${shq(log)}`,
    'case "$1" in',
    `  */resolve.ts) exec ${shq(process.execPath)} "$@" ;;`,
    'esac',
    'exit 0',
    '',
  ].join('\n'))
  await chmod(node, 0o755)
  await writeFile(join(support, 'node-path'), `${node}\n`)

  assert.ok(support.includes(' '), 'precondition: the Application Support path holds a space')
  assert.ok(node.includes(' '), 'precondition: the node path holds a space')
  return { root, home, support, node, log }
}

// A resolver copy that prints `path` (and a newline), or prints nothing.
async function writeResolver(env: Env, path: string | null): Promise<void> {
  const body = path === null ? '' : `process.stdout.write(${JSON.stringify(`${path}\n`)})\n`
  await writeFile(join(env.support, 'resolve.ts'), body)
}

async function calls(env: Env): Promise<Call[]> {
  if (!existsSync(env.log)) return []
  const out: Call[] = []
  let current: Call | undefined
  for (const line of (await readFile(env.log, 'utf8')).split('\n')) {
    if (line.startsWith('call ')) current = { pid: Number(line.slice(5)), args: [] }
    else if (line.startsWith('arg ') && current) current.args.push(line.slice(4))
    else if (line === 'end' && current) {
      out.push(current)
      current = undefined
    }
  }
  return out
}

async function runLaunch(t: any, env: Env): Promise<Run> {
  const script = join(env.support, 'launch.sh')
  await copyFile(LAUNCH, script)
  await chmod(script, 0o755)
  const shebang = (await readFile(script, 'utf8')).startsWith('#!')
  const [command, args] = shebang ? [script, [env.node]] : ['/bin/sh', [script, env.node]]

  const child = spawn(command, args, {
    cwd: '/',
    env: { HOME: env.home, PATH: LAUNCHD_PATH, TMPDIR: tmpdir() },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  t.after(() => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
  })
  let output = ''
  child.stdout!.on('data', d => (output += d))
  child.stderr!.on('data', d => (output += d))
  const [code, signal] = await new Promise<[number | null, string | null]>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`launch.sh still running after 10 s; output: ${output}`)), 10_000)
    child.on('error', error => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('exit', (c, s) => {
      clearTimeout(timer)
      resolve([c, s])
    })
  })
  return { code, signal, pid: child.pid as number, output, calls: await calls(env) }
}

const resolveArgs = (env: Env) => [join(env.support, 'resolve.ts')]
const mainArgs = (install: string) => [join(install, 'server', 'main.ts')]

test('control: a resolver copy that prints a path makes launch.sh exec the node it was given on {path}/server/main.ts', async t => {
  const env = await makeEnv(t)
  await writeResolver(env, cacheInstall(env.home))
  const run = await runLaunch(t, env)

  assert.deepEqual(run.calls.map(c => c.args), [resolveArgs(env), mainArgs(cacheInstall(env.home))], `output: ${run.output}`)
  assert.equal(run.calls[1].pid, run.pid, 'main.ts runs in launch.sh\'s own process (exec)')
  assert.equal(run.code, 0, `output: ${run.output}`)
})

test('a printed install path holding a space reaches node as one argument', async t => {
  const env = await makeEnv(t)
  const checkout = await installDir(join(env.home, 'Work', 'my checkout', 'session-dashboard'))
  await writeResolver(env, checkout)
  const run = await runLaunch(t, env)

  assert.deepEqual(run.calls.map(c => c.args), [resolveArgs(env), mainArgs(checkout)], `output: ${run.output}`)
})

test('with no path printed, launch.sh exits 0 without starting anything', async t => {
  const env = await makeEnv(t)
  await writeResolver(env, null)
  const run = await runLaunch(t, env)

  assert.deepEqual(run.calls.map(c => c.args), [resolveArgs(env)], `only the resolver ran; output: ${run.output}`)
  assert.equal(run.code, 0, `output: ${run.output}`)
})

test('with a copy of install.ts as the resolver, launch.sh runs main.ts from the cache entry', async t => {
  const env = await makeEnv(t)
  await copyFile(INSTALL_TS, join(env.support, 'resolve.ts'))
  const run = await runLaunch(t, env)

  assert.deepEqual(run.calls.map(c => c.args), [resolveArgs(env), mainArgs(cacheInstall(env.home))], `output: ${run.output}`)
})

test('with a copy of install.ts as the resolver and no session-dashboard entry, launch.sh exits 0 without starting anything', async t => {
  const env = await makeEnv(t, true)
  await copyFile(INSTALL_TS, join(env.support, 'resolve.ts'))
  const run = await runLaunch(t, env)

  assert.deepEqual(run.calls.map(c => c.args), [resolveArgs(env)], `only the resolver ran; output: ${run.output}`)
  assert.equal(run.code, 0, `output: ${run.output}`)
})
