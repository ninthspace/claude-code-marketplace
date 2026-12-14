// Acceptance tests for epic 65-02, story 4: the stagekeeper stage in the header (FR11).
//
// Boundary: readStage(home, run) in ./stage.ts, called by snapshot({ home, run }) in ./snapshot.ts.
// Outbound seam: the injected Runner, faked here with a recording runner. State read: whether
// {home}/.local/bin/stagekeeper exists. The snapshot's field is `stage`, holding the current
// stage's `label` and `colour`.
//
// Fixtures: ./fixtures/stagekeeper-list.json (the redacted sample of `stagekeeper list --json`),
// and variants of it under ./fixtures/65-02-epic-server-and-page-4/. Each home is a temp
// directory whose sessions.json lists no sessions and names this test process as claude-monitor,
// so the snapshot is a live one and the runner is asked for nothing but stagekeeper.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdtemp, mkdir, writeFile, rm, realpath, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, basename } from 'node:path'

const SAMPLE_URL = new URL('./fixtures/stagekeeper-list.json', import.meta.url)
const VARIANTS = new URL('./fixtures/65-02-epic-server-and-page-4/', import.meta.url)

const sampleText = (): string => readFileSync(SAMPLE_URL, 'utf8')
const sample = (): any => JSON.parse(sampleText())
const variantText = (name: string): string => readFileSync(new URL(name, VARIANTS), 'utf8')

type Call = { command: string; args: string[] }

// What the faked stagekeeper does when the runner is asked to run it.
type Outcome = { stdout: string } | { exit: number; stdout: string; stderr: string }

// A runner that records every call and answers a stagekeeper call with `outcome`; a non-zero
// exit rejects as execFile does, with the exit code and output on the error. Any other
// command rejects, as a command outside git would.
function fakeRunner(outcome: Outcome) {
  const calls: Call[] = []
  const run = async (command: string, args: string[], _opts: { cwd: string }) => {
    calls.push({ command, args: [...args] })
    if (basename(command) !== 'stagekeeper') throw Object.assign(new Error(`not faked: ${command}`), { code: 128 })
    if ('exit' in outcome) {
      throw Object.assign(new Error(`Command failed: ${command} ${args.join(' ')}`), {
        code: outcome.exit,
        stdout: outcome.stdout,
        stderr: outcome.stderr,
      })
    }
    return { stdout: outcome.stdout }
  }
  const stagekeeperCalls = () => calls.filter(c => basename(c.command) === 'stagekeeper')
  return { run, calls, stagekeeperCalls }
}

const ok = (stdout: string): Outcome => ({ stdout })

function nonZeroExit(): Outcome {
  const fixture = JSON.parse(variantText('nonzero-exit.json'))
  return { exit: fixture.code, stdout: fixture.stdout, stderr: fixture.stderr }
}

async function tempDir(t: any, prefix: string): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), prefix)))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

// A home with a live, empty sessions.json and, when `binary` is true, an executable file at
// {home}/.local/bin/stagekeeper.
async function makeHome(t: any, binary: boolean): Promise<string> {
  const home = await tempDir(t, 'sd-stage-')
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: [] }))
  await mkdir(join(home, '.local', 'bin'), { recursive: true })
  if (binary) await writeFile(join(home, '.local', 'bin', 'stagekeeper'), '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  return home
}

const binaryPath = (home: string) => join(home, '.local', 'bin', 'stagekeeper')

async function readStage(home: string, run: any): Promise<any> {
  const mod: any = await import('./stage.ts')
  return await mod.readStage(home, run)
}

async function takeSnapshot(home: string, run: any): Promise<any> {
  const mod: any = await import('./snapshot.ts')
  return await mod.snapshot({ home, run })
}

// ---------------------------------------------------------------- the sample

test('sample: stage labels (the identity) are unique', () => {
  const labels = sample().stages.map((s: any) => s.label)
  assert.equal(labels.length, 9)
  assert.equal(new Set(labels).size, labels.length, `duplicate labels in ${JSON.stringify(labels)}`)
})

test('sample: exactly one stage is current, agentRunning is true, colours are #RRGGBB', () => {
  const data = sample()
  assert.equal(data.agentRunning, true)
  assert.deepEqual(
    data.stages.filter((s: any) => s.current === true).map((s: any) => s.label),
    ['Stage 3'],
  )
  for (const s of data.stages) assert.match(s.colour, /^#[0-9A-Fa-f]{6}$/)
})

// Each failure variant differs from the sample only in the one property it tests, so the
// sample's own tests below are the control for each: the same output with that property
// as captured gives a stage.
test('fixtures: each failure variant differs from the sample only in what it tests', () => {
  const s = sample()

  const notRunning = JSON.parse(variantText('agent-not-running.json'))
  assert.deepEqual(notRunning, { ...s, agentRunning: false })

  const noCurrent = JSON.parse(variantText('no-current-stage.json'))
  assert.deepEqual(noCurrent, { ...s, stages: s.stages.map((x: any) => ({ ...x, current: false })) })

  const invalid = variantText('invalid-json.txt')
  assert.ok(sampleText().startsWith(invalid), 'invalid-json.txt is a truncated copy of the sample')
  assert.throws(() => JSON.parse(invalid))

  const exit = JSON.parse(variantText('nonzero-exit.json'))
  assert.notEqual(exit.code, 0)
})

// ---------------------------------------------------------------- criterion 2

test('binary present: the runner is called with its absolute path and list --json', async t => {
  const home = await makeHome(t, true)
  const fake = fakeRunner(ok(sampleText()))

  await readStage(home, fake.run)

  assert.deepEqual(fake.stagekeeperCalls(), [{ command: binaryPath(home), args: ['list', '--json'] }])
})

test('binary present: snapshot calls the runner with the absolute path and list --json', async t => {
  const home = await makeHome(t, true)
  const fake = fakeRunner(ok(sampleText()))

  await takeSnapshot(home, fake.run)

  assert.deepEqual(fake.stagekeeperCalls(), [{ command: binaryPath(home), args: ['list', '--json'] }])
})

test('binary present as a symlink: the runner is called with the path under home, not its target', async t => {
  const home = await makeHome(t, false)
  const target = join(await tempDir(t, 'sd-stage-app-'), 'stagekeeper')
  await writeFile(target, '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  await symlink(target, binaryPath(home))
  const fake = fakeRunner(ok(sampleText()))

  const snap = await takeSnapshot(home, fake.run)

  assert.deepEqual(fake.stagekeeperCalls(), [{ command: binaryPath(home), args: ['list', '--json'] }])
  assert.equal(snap.stage?.label, 'Stage 3')
})

test('the sample output gives the current stage label and colour from readStage', async t => {
  const home = await makeHome(t, true)
  const fake = fakeRunner(ok(sampleText()))

  const stage = await readStage(home, fake.run)

  assert.equal(stage?.label, 'Stage 3')
  assert.equal(stage?.colour, '#C8383E')
})

test('the sample output gives the snapshot a stage with the current stage label and colour', async t => {
  const home = await makeHome(t, true)
  const fake = fakeRunner(ok(sampleText()))

  const snap = await takeSnapshot(home, fake.run)

  assert.equal(snap.stage?.label, 'Stage 3')
  assert.equal(snap.stage?.colour, '#C8383E')
})

test('the stage follows whichever stage is current, not a position in the list', async t => {
  const home = await makeHome(t, true)
  const s = sample()
  const moved = { ...s, stages: s.stages.map((x: any) => ({ ...x, current: x.number === 9 })) }
  const fake = fakeRunner(ok(JSON.stringify(moved)))

  const snap = await takeSnapshot(home, fake.run)

  assert.equal(snap.stage?.label, 'Stage 9')
  assert.equal(snap.stage?.colour, '#D9A21F')
})

// ---------------------------------------------------------------- criterion 3

const failures: [string, () => Outcome][] = [
  ['a non-zero exit', nonZeroExit],
  ['invalid JSON', () => ok(variantText('invalid-json.txt'))],
  ['agentRunning: false', () => ok(variantText('agent-not-running.json'))],
  ['no current stage', () => ok(variantText('no-current-stage.json'))],
]

for (const [name, outcome] of failures) {
  test(`${name}: readStage resolves with no error and no stage`, async t => {
    const home = await makeHome(t, true)
    const fake = fakeRunner(outcome())

    const stage = await readStage(home, fake.run)

    assert.equal(fake.stagekeeperCalls().length, 1, 'stagekeeper was asked')
    assert.equal(stage?.label, undefined)
    assert.equal(stage?.colour, undefined)
  })

  test(`${name}: the snapshot resolves with no stage field`, async t => {
    const home = await makeHome(t, true)
    const fake = fakeRunner(outcome())

    const snap = await takeSnapshot(home, fake.run)

    assert.equal(fake.stagekeeperCalls().length, 1, 'stagekeeper was asked')
    assert.equal(snap.monitor, 'running')
    assert.equal('stage' in snap, false, `stage: ${JSON.stringify(snap.stage)}`)
  })
}

// ---------------------------------------------------------------- criterion 4

test('binary absent: readStage gives no stage and does not call the runner for stagekeeper', async t => {
  const home = await makeHome(t, false)
  const fake = fakeRunner(ok(sampleText()))

  const stage = await readStage(home, fake.run)

  assert.deepEqual(fake.stagekeeperCalls(), [])
  assert.equal(stage?.label, undefined)
})

test('binary absent: the snapshot has no stage field and the runner is not called for stagekeeper', async t => {
  const home = await makeHome(t, false)
  const fake = fakeRunner(ok(sampleText()))

  const snap = await takeSnapshot(home, fake.run)

  assert.deepEqual(fake.stagekeeperCalls(), [])
  assert.equal(snap.monitor, 'running')
  assert.equal('stage' in snap, false, `stage: ${JSON.stringify(snap.stage)}`)
})

test('control: with the binary present, the same snapshot calls the runner for stagekeeper once', async t => {
  const home = await makeHome(t, true)
  const fake = fakeRunner(ok(sampleText()))

  const snap = await takeSnapshot(home, fake.run)

  assert.equal(fake.stagekeeperCalls().length, 1)
  assert.equal('stage' in snap, true)
})
