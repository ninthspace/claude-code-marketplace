// Tests for epic 65-03, story 3: checkNode accepts node 24 or later and refuses an older one and a
// missing path, each refusal naming the path. The nodes are stub executables printing a version.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkNode } from './install.ts'

async function stub(t: any, version: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'sd node stub '))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, 'node')
  await writeFile(path, `#!/bin/sh\necho ${version}\n`)
  await chmod(path, 0o755)
  return path
}

test('control: a node printing v24.0.0 is accepted', async t => {
  const path = await stub(t, 'v24.0.0')
  assert.deepEqual(checkNode(path), { ok: true, version: 'v24.0.0' })
})

test('a node printing v25.1.0 is accepted', async t => {
  const path = await stub(t, 'v25.1.0')
  assert.equal(checkNode(path).ok, true)
})

test('a node printing v22.1.0 is refused, the message naming the path and the version', async t => {
  const path = await stub(t, 'v22.1.0')
  const result = checkNode(path)
  assert.equal(result.ok, false)
  assert.ok(!result.ok && result.message.includes(path) && result.message.includes('v22.1.0'), JSON.stringify(result))
})

test('a missing path is refused, the message naming the path', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'sd node missing '))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const path = join(dir, 'node')
  const result = checkNode(path)
  assert.equal(result.ok, false)
  assert.ok(!result.ok && result.message.includes(path), JSON.stringify(result))
})

test('an executable that prints no version is refused, the message naming the path', async t => {
  const path = await stub(t, 'hello')
  const result = checkNode(path)
  assert.equal(result.ok, false)
  assert.ok(!result.ok && result.message.includes(path), JSON.stringify(result))
})
