// Acceptance tests for epic 65-03, story 1: resolveInstall(home) in ./install.ts.
//
// Boundary: resolveInstall(home), awaited, so a sync or async result both read. State read:
// {home}/.claude/plugins/installed_plugins.json and
// {home}/Library/Application Support/session-dashboard/from.
//
// Each test builds a temp HOME from the sample fixtures/installed_plugins.json, with `/Users/user`
// rewritten to the temp home, and applies one variant from
// fixtures/65-03-epic-install-and-release-1/ to its `plugins` object (a key set to null is
// removed; a key the sample lacks is placed before the sample's keys). "None" is read as
// undefined or null; the story does not say which.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { resolveInstall } from './install.ts'

const SAMPLE_URL = new URL('./fixtures/installed_plugins.json', import.meta.url)
const VARIANTS = new URL('./fixtures/65-03-epic-install-and-release-1/', import.meta.url)
const KEY = 'session-dashboard@ninthspace-marketplace'
const SUPPORT = ['Library', 'Application Support', 'session-dashboard']

// ---------------------------------------------------------------- fixtures

function rewriteHome(text: string, home: string): string {
  return text.replace(/\/Users\/user(?=[/"])/g, home)
}

async function variant(name: string, home: string): Promise<Record<string, unknown>> {
  return JSON.parse(rewriteHome(await readFile(new URL(name, VARIANTS), 'utf8'), home))
}

// The sample's `plugins` with a variant applied.
async function pluginsFile(home: string, variantName?: string): Promise<any> {
  const sample = JSON.parse(rewriteHome(await readFile(SAMPLE_URL, 'utf8'), home))
  if (variantName === undefined) return sample
  const patch = await variant(variantName, home)
  const added: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(patch)) if (!(k in sample.plugins) && v !== null) added[k] = v
  const plugins: Record<string, unknown> = { ...added, ...sample.plugins }
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete plugins[k]
    else plugins[k] = v
  }
  return { ...sample, plugins }
}

async function tempHome(t: any): Promise<string> {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'sd-65-03-1-install-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const home = join(root, 'home')
  await mkdir(home)
  return home
}

// A directory holding server/main.ts.
async function installDir(dir: string): Promise<string> {
  await mkdir(join(dir, 'server'), { recursive: true })
  await writeFile(join(dir, 'server', 'main.ts'), '// install fixture\n')
  return dir
}

const cacheInstall = (home: string, version = '0.1.0') =>
  join(home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', version)

// A temp HOME with installed_plugins.json from the sample (and variant), and the sample's
// session-dashboard install directory present under the cache with server/main.ts.
async function makeHome(t: any, variantName?: string): Promise<string> {
  const home = await tempHome(t)
  await mkdir(join(home, '.claude', 'plugins'), { recursive: true })
  await writeFile(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify(await pluginsFile(home, variantName), null, 2))
  await installDir(cacheInstall(home))
  return home
}

async function writeFrom(home: string, target: string): Promise<void> {
  await mkdir(join(home, ...SUPPORT), { recursive: true })
  await writeFile(join(home, ...SUPPORT, 'from'), target)
}

function assertNone(result: unknown, why: string): void {
  assert.ok(result === undefined || result === null, `${why}: expected none, got ${JSON.stringify(result)}`)
}

// Every object key in `text` that repeats within its object, as `{path}/{key}`. JSON.parse keeps
// the last of a repeated key silently, so the raw text is scanned.
function duplicateKeys(text: string): string[] {
  let i = 0
  const dups: string[] = []
  const ws = () => {
    while (i < text.length && /\s/.test(text[i])) i++
  }
  const str = (): string => {
    const start = i
    i++
    while (text[i] !== '"') {
      if (text[i] === '\\') i++
      i++
    }
    i++
    return JSON.parse(text.slice(start, i))
  }
  const value = (path: string): void => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      ws()
      if (text[i] === '}') {
        i++
        return
      }
      const seen = new Set<string>()
      for (;;) {
        ws()
        const k = str()
        if (seen.has(k)) dups.push(`${path}/${k}`)
        seen.add(k)
        ws()
        i++
        value(`${path}/${k}`)
        ws()
        if (text[i++] === '}') return
      }
    }
    if (c === '[') {
      i++
      ws()
      if (text[i] === ']') {
        i++
        return
      }
      for (let n = 0; ; n++) {
        value(`${path}/${n}`)
        ws()
        if (text[i++] === ']') return
      }
    }
    if (c === '"') {
      str()
      return
    }
    while (i < text.length && !/[\s,\]}]/.test(text[i])) i++
  }
  value('')
  return dups
}

// ---------------------------------------------------------------- the sample

test('sample: every `{plugin}@{marketplace}` key in installed_plugins.json is unique', async () => {
  const text = await readFile(SAMPLE_URL, 'utf8')
  const keys = Object.keys(JSON.parse(text).plugins)
  // Floor: the scan reads the keys a test relies on.
  assert.ok(keys.includes(KEY), `the sample holds ${KEY}`)
  assert.ok(keys.includes('cpm-next@ninthspace-marketplace'), 'the sample holds cpm-next@ninthspace-marketplace')
  assert.equal(keys.length, 25, 'the sample holds 25 plugins')
  assert.deepEqual(duplicateKeys(text).filter(k => k.startsWith('/plugins/') && k.split('/').length === 3), [])
})

test('sample control: the same scan finds a key repeated in the plugins object', async () => {
  const text = await readFile(SAMPLE_URL, 'utf8')
  const doubled = text.replace('"plugins": {', `"plugins": {\n    "${KEY}": [],`)
  assert.notEqual(doubled, text, 'precondition: the key was inserted')
  assert.deepEqual(duplicateKeys(doubled), [`/plugins/${KEY}`])
})

test('sample: the session-dashboard entry is one user-scope entry under the cache', async () => {
  const sample = JSON.parse(await readFile(SAMPLE_URL, 'utf8'))
  const entries = sample.plugins[KEY]
  assert.equal(entries.length, 1)
  assert.equal(entries[0].scope, 'user')
  assert.ok(entries[0].installPath.startsWith('/Users/user/.claude/plugins/cache/'))
})

// ---------------------------------------------------------------- cache entry

test('control: the in-cache user-scope entry from the sample returns its path', async t => {
  const home = await makeHome(t)
  assert.equal(await resolveInstall(home), cacheInstall(home))
})

test('a user-scope entry beside a project-scope one returns the user-scope entry\'s path', async t => {
  const home = await makeHome(t, 'project-then-user.json')
  await installDir(cacheInstall(home, '0.0.9'))
  assert.equal(await resolveInstall(home), cacheInstall(home, '0.1.0'))
})

test('an installPath reached through a symlink inside the cache returns the real path', async t => {
  const home = await makeHome(t)
  const real = await installDir(cacheInstall(home, '0.1.1'))
  const link = join(home, '.claude', 'plugins', 'cache', 'ninthspace-marketplace', 'session-dashboard', 'current')
  await symlink(real, link)
  const file = join(home, '.claude', 'plugins', 'installed_plugins.json')
  const data = JSON.parse(await readFile(file, 'utf8'))
  data.plugins[KEY][0].installPath = link
  await writeFile(file, JSON.stringify(data, null, 2))
  assert.equal(await resolveInstall(home), real)
})

test('a missing entry returns none', async t => {
  const home = await makeHome(t, 'missing-entry.json')
  assertNone(await resolveInstall(home), 'no session-dashboard entry')
})

test('an entry under another marketplace, with no ninthspace-marketplace entry, returns none', async t => {
  const home = await makeHome(t, 'lookalike-only.json')
  await installDir(join(home, '.claude', 'plugins', 'cache', 'other-marketplace', 'session-dashboard', '0.1.0'))
  assertNone(await resolveInstall(home), 'session-dashboard@other-marketplace only')
})

test('an entry under another marketplace listed first does not replace the ninthspace-marketplace entry', async t => {
  const home = await makeHome(t, 'lookalike-beside.json')
  await installDir(join(home, '.claude', 'plugins', 'cache', 'other-marketplace', 'session-dashboard', '0.1.0'))
  assert.equal(await resolveInstall(home), cacheInstall(home))
})

test('a project-scope-only entry returns none', async t => {
  const home = await makeHome(t, 'project-scope-only.json')
  assertNone(await resolveInstall(home), 'project-scope entry only')
})

test('an installPath outside the cache returns none', async t => {
  const home = await makeHome(t, 'outside-cache.json')
  await installDir(join(home, 'elsewhere', 'session-dashboard', '0.1.0'))
  assertNone(await resolveInstall(home), 'path outside the cache')
})

test('an installPath of `cache/../..` returns none', async t => {
  const home = await makeHome(t, 'cache-dotdot.json')
  await installDir(join(home, '.claude', 'session-dashboard', '0.1.0'))
  assertNone(await resolveInstall(home), 'cache/../..')
})

test('an installPath under a `cache-evil/` sibling of the cache returns none', async t => {
  const home = await makeHome(t, 'cache-evil.json')
  await installDir(join(home, '.claude', 'plugins', 'cache-evil', 'ninthspace-marketplace', 'session-dashboard', '0.1.0'))
  assertNone(await resolveInstall(home), 'cache-evil/ sibling')
})

test('an installPath that is a symlink in the cache pointing outside it returns none', async t => {
  const home = await tempHome(t)
  await mkdir(join(home, '.claude', 'plugins'), { recursive: true })
  await writeFile(join(home, '.claude', 'plugins', 'installed_plugins.json'), JSON.stringify(await pluginsFile(home), null, 2))
  const outside = await installDir(join(home, 'outside', 'session-dashboard'))
  await mkdir(join(cacheInstall(home), '..'), { recursive: true })
  await symlink(outside, cacheInstall(home))
  assertNone(await resolveInstall(home), 'symlink out of the cache')
})

test('an in-cache user-scope installPath without server/main.ts returns none', async t => {
  const home = await makeHome(t)
  await rm(join(cacheInstall(home), 'server', 'main.ts'))
  assertNone(await resolveInstall(home), 'no server/main.ts')
})

// ---------------------------------------------------------------- from

test('a `from` naming a directory holding server/main.ts returns that directory in place of the cache entry', async t => {
  const home = await makeHome(t)
  const checkout = await installDir(join(home, 'Work', 'checkout', 'session-dashboard'))
  await writeFrom(home, checkout)
  assert.equal(await resolveInstall(home), checkout)
})

test('a `from` naming a directory through a symlink returns the directory\'s real path', async t => {
  const home = await makeHome(t)
  const checkout = await installDir(join(home, 'Work', 'checkout', 'session-dashboard'))
  const link = join(home, 'checkout-link')
  await symlink(checkout, link)
  await writeFrom(home, link)
  assert.equal(await resolveInstall(home), checkout)
})

test('a `from` naming a directory without server/main.ts returns none, though the cache entry is valid', async t => {
  const home = await makeHome(t)
  const checkout = join(home, 'Work', 'checkout', 'session-dashboard')
  await mkdir(join(checkout, 'server'), { recursive: true })
  await writeFrom(home, checkout)
  assertNone(await resolveInstall(home), '`from` without server/main.ts')
})

test('control: with `from` removed, it returns the cache entry', async t => {
  const home = await makeHome(t)
  const checkout = await installDir(join(home, 'Work', 'checkout', 'session-dashboard'))
  await writeFrom(home, checkout)
  assert.equal(await resolveInstall(home), checkout, 'precondition: `from` is used')
  await rm(join(home, ...SUPPORT, 'from'))
  assert.equal(await resolveInstall(home), cacheInstall(home))
})
