// Tests for epic 65-02, story 3: the page loads nothing from another origin.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, realpath, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import http from 'node:http'
import { startServer } from './server.ts'

const PAGE = new URL('../page/index.html', import.meta.url)

/**
 * Every reference in `html` that would make the browser load something from another origin than
 * `origin`: `src` attributes, `<link href>`, and CSS `@import` and `url(...)`. Plain `<a href>`
 * links load nothing until followed, so they are not counted.
 */
export function foreignLoads(html: string, origin: string): string[] {
  const found: string[] = []
  const foreign = (ref: string) => {
    try {
      return new URL(ref, origin).origin !== origin
    } catch {
      return false
    }
  }

  for (const m of html.matchAll(/<[a-z][^>]*?\ssrc\s*=\s*["']?([^"'\s>]+)/gi)) if (foreign(m[1])) found.push(`src ${m[1]}`)
  for (const m of html.matchAll(/<link\b[^>]*?\shref\s*=\s*["']?([^"'\s>]+)/gi)) if (foreign(m[1])) found.push(`link ${m[1]}`)
  for (const m of html.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/gi)) if (foreign(m[1])) found.push(`@import ${m[1]}`)
  for (const m of html.matchAll(/url\(\s*["']?([^"')\s]+)/gi)) if (foreign(m[1])) found.push(`url ${m[1]}`)

  return found
}

async function served(t: { after: (fn: () => unknown) => void }): Promise<{ html: string; origin: string }> {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-page-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  const controller = new AbortController()
  t.after(() => controller.abort())
  const port = await startServer({ home, port: 0, run: async () => ({ stdout: '' }), signal: controller.signal })
  const html = await new Promise<string>((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path: '/', headers: { Host: `127.0.0.1:${port}` }, agent: false }, res => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', d => (body += d))
      res.on('end', () => resolve(body))
    }).on('error', reject)
  })

  return { html, origin: `http://127.0.0.1:${port}` }
}

test('the served page is page/index.html and loads nothing from another origin', async t => {
  const { html, origin } = await served(t)
  assert.equal(html, await readFile(PAGE, 'utf8'), 'the server answers / with page/index.html')
  assert.match(html, /<script>/, 'the page carries its script inline')
  assert.deepEqual(foreignLoads(html, origin), [])
})

test('control: a copy of the page with an external stylesheet link, script or import fails the check', async t => {
  const { html, origin } = await served(t)
  const withLink = html.replace('</head>', '<link rel="stylesheet" href="https://cdn.example/x.css">\n</head>')
  assert.deepEqual(foreignLoads(withLink, origin), ['link https://cdn.example/x.css'])
  const withScript = html.replace('</body>', '<script src="//cdn.example/x.js"></script>\n</body>')
  assert.deepEqual(foreignLoads(withScript, origin), ['src //cdn.example/x.js'])
  const withImport = html.replace('<style>', '<style>\n  @import url("https://fonts.example/f.css");')
  assert.deepEqual(foreignLoads(withImport, origin), ['@import https://fonts.example/f.css', 'url https://fonts.example/f.css'])
  assert.ok(html.includes('href="https://github.com/'), 'precondition: the page links to GitHub, which is not a load')
})
