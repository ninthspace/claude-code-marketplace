// Tests for epic 65-03, story 3 (audit fix): cli.mjs refuses a node older than 24 before it loads
// any TypeScript, so such a node prints why rather than a syntax or extension error.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
// @ts-ignore: a plain JavaScript module with no types.
import { tooOld } from './cli.mjs'

const CLI = fileURLToPath(new URL('./cli.mjs', import.meta.url))

test('control: node 24.0.0 and 25.2.1 are not refused', () => {
  assert.equal(tooOld('24.0.0', '/x/node'), undefined)
  assert.equal(tooOld('25.2.1', '/x/node'), undefined)
})

test('node 23.4.0 and 20.17.0 are refused, naming the path and the version', () => {
  assert.equal(tooOld('23.4.0', '/x/my node'), '/x/my node is node v23.4.0; session-dashboard needs node 24 or later')
  assert.match(tooOld('20.17.0', '/x/node') ?? '', /^\/x\/node is node v20\.17\.0;/)
})

/** An installed node older than 24 (from nvm or Herd), to run cli.mjs under; none on a machine without one. */
function olderNode(): string | undefined {
  for (const dir of [join(homedir(), 'Library', 'Application Support', 'Herd', 'config', 'nvm', 'versions', 'node'), join(homedir(), '.nvm', 'versions', 'node')]) {
    if (!existsSync(dir)) continue
    const old = readdirSync(dir).filter(v => /^v(1[89]|2[0-3])\./.test(v)).sort().at(-1)
    if (old !== undefined && existsSync(join(dir, old, 'bin', 'node'))) return join(dir, old, 'bin', 'node')
  }
  return undefined
}

test('run under an installed node older than 24, cli.mjs exits 1 with the refusal and no stack trace', t => {
  const node = olderNode()
  if (node === undefined) return t.skip('no node older than 24 installed')
  const result = spawnSync(node, [CLI, 'status'], { encoding: 'utf8', timeout: 30_000 })
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /^session-dashboard: .* is node v(1[89]|2[0-3])\.[\d.]+; session-dashboard needs node 24 or later\n$/)
})
