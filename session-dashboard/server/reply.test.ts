// Tests for epic 67-01, story 2: the reply's text where Markdown is awkward, and which lines open a
// turn beyond the kinds the samples hold.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shapeReply } from './reply.ts'
import { assertSampleReply, assistant, command, finishedReply, metaLine, outputAsSystem, prompt, replyOf, skillCommand, assertNoReply, text } from './fixtures/67-01-epic-snapshot-fields-2/transcripts.ts'

const WORDS: Record<string, [string, string | undefined]> = {
  'a mark inside emphasis that is not one itself': ['**foo*bar**', 'foo*bar'],
  'emphasis opened after a search that found none': ['x**b*b**_***a*x', 'xb*b_**ax'],
  'marks inside a code span': ['`a*b*c` and *d*', 'a*b*c and d'],
  'a code span of two backticks': ['``x ` y`` z', 'x ` y z'],
  'a backtick with no partner': ['un`closed *x*', 'un`closed x'],
  'escaped marks': ['\\*not\\* it', '*not* it'],
  'a link around code, and one with brackets in its address': ['[`a.ts`](src/a.ts) and [b](u_(x))', 'a.ts and b'],
  'an escape in a link\'s address, before a code span': ['See [Foo](https://a.example/Foo_\\(bar\\)) and run `npm test` now.', 'See Foo and run npm test now.'],
  'code in a link\'s title, before a code span': ['[a](u "the `t` title") then `y`', 'a then y'],
  'an image in a link': ['[![alt](i.png)](u)', 'alt'],
  'a number with a tilde': ['~5 min, ~~gone~~', '~5 min, gone'],
  'a numbered list': ['1. one\n2. two', 'one two'],
  'a table with no outer pipes': ['a | b\n---|---\n1 | 2\n\nafter', 'after'],
  'a pipe that is no table': ['either a | b here', 'either a | b here'],
  'a reference that is no heading': ['#67 is done', '#67 is done'],
  'a fence on a list item\'s own line': ['1. ```bash\n   npm test\n   ```\n2. Then go.', 'Then go.'],
  'fences inside lists and quotes inside lists': ['- - ```\n    x\n    ```\n\n- > ```\n  > y\n\n> - ```\n>   z\n>   ```\n\nafter', 'after'],
  'a quoted fence that ends with its quote': ['> ```\n> code\n\nAfter?', 'After?'],
  'a tilde fence, and a backtick fence inside a longer one': ['~~~\ncode\n~~~\n\n````\n```\nin\n```\n````\n\nprose', 'prose'],
  'a quoted fence': ['> ```\n> code\n> ```\n> said', 'said'],
  'code fenced on one line': ['```inline``` text', 'inline text'],
  'the character that stands for a code span': ['a \uE000 b `c`', 'a \uE000 b c'],
  'only white space': [' \n\n ', undefined],
}

/** Lines whose paths keep their stars, some beside emphasis that loses its own. */
const PATHS: Record<string, string> = {
  'Changed src/*.ts and lib/*.ts files.': 'Changed src/*.ts and lib/*.ts files.',
  'Changed src/*.ts, lib/**/*.ts and (*.js) *files*.': 'Changed src/*.ts, lib/**/*.ts and (*.js) files.',
  'Read *.ts and (*.js) files.': 'Read *.ts and (*.js) files.',
  'Changed *.ts and src/* files.': 'Changed *.ts and src/* files.',
  'Moved *.ts to lib/*, then src/* and (bin/*).': 'Moved *.ts to lib/*, then src/* and (bin/*).',
  'Ignored **/*.log and dist/** now.': 'Ignored **/*.log and dist/** now.',
  'Allowed src/**/*.ts and docs/**.': 'Allowed src/**/*.ts and docs/**.',
  'Matches *.test.* files, src/*.* and *.{ts,js}.': 'Matches *.test.* files, src/*.* and *.{ts,js}.',
  'Edited *_test.go, *-test.ts, *Test.php and src/*': 'Edited *_test.go, *-test.ts, *Test.php and src/*',
  '**Edited src/* files**': 'Edited src/* files',
  '**Changed src/* and lib/*.** Next?': 'Changed src/* and lib/*. Next?',
  '**Allow Bash(git/*) and Read** now': 'Allow Bash(git/*) and Read now',
  '**Files in src/* and *.ts** ok': 'Files in src/* and *.ts ok',
  '**Changed foo.* and *.test.* files** today': 'Changed foo.* and *.test.* files today',
  '*Edited src/** files* now': 'Edited src/** files now',
  'Read foo.*, bar.*.': 'Read foo.*, bar.*.',
  '**Use *.ts files**, not *.js ones': 'Use *.ts files, not *.js ones',
  '**bold** *.ts and *em* src/*': 'bold *.ts and em src/*',
}

/** Emphasis whose words open or end as a path does. */
const EMPHASIS: Record<string, string> = {
  'Run **/cpm-next:do all** or */clear*, then **/clear**.': 'Run /cpm-next:do all or /clear, then /clear.',
  '**/clear opens no turn.** *.env is read.*': '/clear opens no turn. .env is read.',
  'Edit **.env** and *.gitignore* (**.NET**).': 'Edit .env and .gitignore (.NET).',
  '***a* b** and ***c.* d**, *foo.md is new*': 'a b and c. d, foo.md is new',
  '**Done.** *Really.*': 'Done. Really.',
  'See **src/** and *docs/*.': 'See src/ and docs/.',
  '**/clear** leaves **/*.ts and src/* alone': '/clear leaves **/*.ts and src/* alone',
}

for (const [markdown, words] of Object.entries({ ...PATHS, ...EMPHASIS })) {
  test(`stars: ${markdown}`, () => assert.equal(shapeReply(markdown)?.start, words))
}

for (const [kind, [markdown, words]] of Object.entries(WORDS)) {
  test(`a reply holding ${kind}`, () => {
    assert.equal(shapeReply(markdown)?.start, words)
    assert.equal(shapeReply(markdown)?.end, words)
  })
}

test('1 MB of marks that never pair is shaped in under 2 s', () => {
  for (const unit of ['`', '*a ', ' a*', '_a', '`a ``b ', '[a](<', '*a **b ', '\t|-', ' ', '- ', '> ', '*_~~', '*.a ', '*.a.', 'src/*, ']) {
    const start = performance.now()
    shapeReply(`${unit.repeat(Math.ceil(2 ** 20 / unit.length))}x${unit}`)
    const took = performance.now() - start
    assert.ok(took < 2000, `${JSON.stringify(unit)} took ${took.toFixed(0)} ms`)
  }
})

/** A command that Claude Code writes as a `system` line, as `/auto-mode-setup` is. */
const systemCommand = () => ({ ...outputAsSystem(''), content: '<command-name>/alpha</command-name>\n<command-message>alpha</command-message>\n<command-args></command-args>' })

test('a command and its output that are both system lines leave the reply, and do not hide the turn a typed command opened', async t => {
  assertSampleReply(await replyOf(t, [...finishedReply(), systemCommand(), outputAsSystem('')]))
  assertNoReply(await replyOf(t, [...finishedReply(), skillCommand(), systemCommand(), outputAsSystem('')]), 'a skill was typed before it')
})

test('control: a typed command followed by its output as a system line leaves the reply', async t => {
  assertSampleReply(await replyOf(t, [...finishedReply(), command(), outputAsSystem('')]))
})

test('a subagent\'s lines in the session\'s own transcript give no reply and open no turn', async t => {
  const side = (line: any) => ({ ...line, isSidechain: true })
  assertSampleReply(await replyOf(t, [...finishedReply(), side(prompt('stand-in task')), side(text('A subagent\'s words.'))]))
})

test('a text of white space alone is passed over for the one before it', async t => {
  assertSampleReply(await replyOf(t, [...finishedReply(), metaLine(), assistant([{ type: 'text', text: '\n\n' }])]))
})
