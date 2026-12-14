// Tests for epic 65-03, story 1 (audit fix): launch.sh with no resolve.ts yet starts nothing and exits 0.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chmod, copyFile, mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const LAUNCH = fileURLToPath(new URL('../launch.sh', import.meta.url))

/** A HOME whose support directory holds launch.sh and node-path, and an install whose main.ts writes a marker. */
async function setup(t: any) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'sd-launch-missing-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const home = join(root, 'home')
  const support = join(home, 'Library', 'Application Support', 'session-dashboard')
  await mkdir(support, { recursive: true })
  await copyFile(LAUNCH, join(support, 'launch.sh'))
  await chmod(join(support, 'launch.sh'), 0o755)
  await writeFile(join(support, 'node-path'), `${process.execPath}\n`)
  const install = join(root, 'install')
  const marker = join(root, 'main-ran')
  await mkdir(join(install, 'server'), { recursive: true })
  await writeFile(join(install, 'server', 'main.ts'), `import { writeFileSync } from 'node:fs'\nwriteFileSync(${JSON.stringify(marker)}, 'ran')\n`)

  return { home, support, install, marker }
}

function run(home: string, support: string): Promise<{ code: number | null; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn('/bin/sh', [join(support, 'launch.sh')], { cwd: '/', env: { HOME: home, PATH: '/usr/bin:/bin:/usr/sbin:/sbin' } })
    let output = ''
    child.stdout.on('data', d => (output += d))
    child.stderr.on('data', d => (output += d))
    const timer = setTimeout(() => (child.kill('SIGKILL'), reject(new Error(`still running; output: ${output}`))), 10_000)
    child.on('exit', code => (clearTimeout(timer), resolve({ code, output })))
  })
}

test('with no resolve.ts yet, launch.sh exits 0, says to run install, and starts nothing', async t => {
  const { home, support, marker } = await setup(t)
  const { code, output } = await run(home, support)
  assert.equal(code, 0, output)
  assert.match(output, /no resolve\.ts .*run \/session-dashboard install/)
  assert.equal(existsSync(marker), false)
})

test('control: with a resolve.ts that prints the install, the same launch.sh runs its main.ts', async t => {
  const { home, support, install, marker } = await setup(t)
  await writeFile(join(support, 'resolve.ts'), `process.stdout.write(${JSON.stringify(`${install}\n`)})\n`)
  const { code, output } = await run(home, support)
  assert.equal(code, 0, output)
  assert.equal(existsSync(marker), true, output)
})
