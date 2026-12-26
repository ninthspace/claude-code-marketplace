// Acceptance tests for epic 67-01, story 2: how a reply's text is shaped into `start` and `end`,
// through snapshot({ home, run }).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assertNoReply, assertReply, assertSampleReply, finishedReply, prompt, replyOf, replyTo, text } from './fixtures/67-01-epic-snapshot-fields-2/transcripts.ts'

const points = (words: string) => Array.from(words)
const first240 = (words: string) => `${points(words).slice(0, 240).join('')}…`
const last240 = (words: string) => `…${points(words).slice(-240).join('')}`

/** Neither a part over 241 code points nor half of a surrogate pair. */
function assertBounded(reply: any): void {
  for (const part of [reply?.start, reply?.end]) {
    assert.equal(typeof part, 'string')
    assert.ok(points(part).length <= 241, `${points(part).length} code points`)
    assert.ok(part.isWellFormed(), 'an emoji was split')
  }
}

// --- Paragraphs and marks -------------------------------------------------------------------------

test('the sample\'s reply gives its first paragraph and its last, in nested emphasis, as words alone', async t => {
  assertSampleReply(await replyOf(t, finishedReply()))
})

test('a reply of one paragraph is both start and end', async t => {
  assertReply(await replyTo(t, 'Only this.'), 'Only this.', 'Only this.')
})

const MARKS: Record<string, [string, string]> = {
  'emphasis': ['An *italic*, an _underlined_, a **bold** and a ~~struck~~ word.', 'An italic, an underlined, a bold and a struck word.'],
  'nested emphasis': ['**bold with _nested_ and *more* words**', 'bold with nested and more words'],
  'backticks': ['Run `npm test` now.', 'Run npm test now.'],
  'a link': ['See [the spec](docs/specifications/67.md) and [**this**](https://example.com/a) too.', 'See the spec and this too.'],
  'a list with -': ['- one\n- **two**\n- three', 'one two three'],
  'a list with *': ['* one\n* two', 'one two'],
  'a quote': ['> said *once*\n> and again', 'said once and again'],
  'several lines': ['one\ntwo\nthree', 'one two three'],
  'snake_case and *.ts': ['The snake_case_name and other_name in *.ts and *.js files stay.', 'The snake_case_name and other_name in *.ts and *.js files stay.'],
  'snake_case and *.ts beside emphasis': ['**Both** `snake_case` and `*.ts` are _whole_.', 'Both snake_case and *.ts are whole.'],
}

for (const [kind, [markdown, words]] of Object.entries(MARKS)) {
  test(`marks: ${kind} on one line, in start and in end`, async t => {
    assertReply(await replyTo(t, `${markdown}\n\nMiddle.\n\nLast.`), words, 'Last.', 'as the first paragraph')
    assertReply(await replyTo(t, `First.\n\nMiddle.\n\n${markdown}`), 'First.', words, 'as the last paragraph')
  })
}

// --- Lines left out ----------------------------------------------------------------------------------

const TABLE = '| File | Tests |\n|---|---|\n| a.ts | 3 |'
const FENCE = '```ts\nconst a = 1\n\nconst b = 2\n```'

test('a heading and a table before, and a code block holding a blank line after, leave the prose between', async t => {
  assertReply(await replyTo(t, `## Result\n\n${TABLE}\n\nThe first prose.\n\nThe middle.\n\nThe last prose.\n\n${FENCE}`), 'The first prose.', 'The last prose.')
})

test('a heading with prose on the next line gives that prose', async t => {
  assertReply(await replyTo(t, '## Result\nAll of it passes.'), 'All of it passes.', 'All of it passes.')
})

test('rules before and after the prose are left out', async t => {
  assertReply(await replyTo(t, '---\n\nThe prose.\n\n***\n\nMore prose.\n\n___'), 'The prose.', 'More prose.')
})

test('a fence never closed runs to the end', async t => {
  assertReply(await replyTo(t, 'Before the code.\n\n```ts\nconst a = 1\n\nconst b = 2\n\nnot prose'), 'Before the code.', 'Before the code.')
})

test('a reply of headings, rules, tables and code alone gives none; the same with a line of prose gives that', async t => {
  const bare = `# Result\n\n---\n\n${TABLE}\n\n${FENCE}`
  assertReply(await replyTo(t, `${bare}\n\nProse.`), 'Prose.', 'Prose.', 'with prose')
  assertNoReply(await replyTo(t, bare), 'without prose')
})

test('an API error\'s text is a reply', async t => {
  const error = 'API Error: 529 Overloaded.'
  assertReply(await replyOf(t, [prompt(), text('Working on it.'), text(error, { isApiErrorMessage: true })]), error, error)
})

// --- Cuts ----------------------------------------------------------------------------------------------

test('a first paragraph over 240 characters keeps its beginning, a last one its end and closing question', async t => {
  const opening = `Opening ${'abcdefghi '.repeat(40)}done.`
  const closing = `${'jklmnopqr '.repeat(40)}so which of the two do you want?`
  const reply = await replyTo(t, `${opening}\n\nMiddle.\n\n${closing}`)
  assertReply(reply, first240(opening), last240(closing))
  assert.ok(reply.end.endsWith('which of the two do you want?'))
  assertBounded(reply)
})

test('240 characters are not cut and 241 are, counted as code points', async t => {
  for (const [what, unit] of [['letters', 'a'], ['emoji', '🎨']]) {
    const exact = unit.repeat(240)
    assertReply(await replyTo(t, exact), exact, exact, `240 ${what}`)
    const over = `x${unit.repeat(239)}y`
    const reply = await replyTo(t, over)
    assertReply(reply, first240(over), last240(over), `241 characters of ${what}`)
    assertBounded(reply)
  }
})

test('no emoji is split at either cut', async t => {
  // The odd letter at each end puts a cut counted in UTF-16 units inside a pair.
  const words = `a${'🎨🔍'.repeat(200)}b?`
  const reply = await replyTo(t, words)
  assertReply(reply, first240(words), last240(words))
  assertBounded(reply)
})

test('emphasis that spans a cut leaves no mark', async t => {
  const reply = await replyTo(t, `**${'abcdefghi '.repeat(40)}end**`)
  assertBounded(reply)
  assert.ok(reply.start.startsWith('abcdefghi ') && reply.start.endsWith('…'), reply.start)
  assert.ok(reply.end.startsWith('…') && reply.end.endsWith('end'), reply.end)
  assert.ok(!`${reply.start}${reply.end}`.includes('*'), 'a mark is left')
})

test('a reply of 1 MB gives both parts within their limit', async t => {
  const filler = 'abcdefghi *.ts snake_case '.repeat(21_000)
  const opening = `Opening ${filler}done.`
  const closing = `${filler}so which of the two do you want?`
  const words = `${opening}\n\n${closing}`
  assert.ok(Buffer.byteLength(words) > 1024 * 1024, 'precondition: over 1 MB')
  const reply = await replyTo(t, words)
  assertReply(reply, first240(opening), last240(closing))
  assertBounded(reply)
})
