/** What a session last said: its first paragraph's beginning and its last paragraph's end, as plain words. */
export type Reply = { start: string; end: string }

/** The most characters (code points) of a paragraph that are kept. */
const LIMIT = 240

const FENCE = /^\s*(?:(`{3,})[^`]*$|(~{3,}))/
const HEADING = /^\s{0,3}#{1,6}(?:\s|$)/
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/
const TABLE_DIVIDER = /^\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?$/
const QUOTE_MARK = /^\s*(?:>\s?)+/
/** Every list and quote mark a line opens with, one inside another. */
const MARKS = /^\s*(?:(?:>|(?:[-*+]|\d{1,3}[.)])(?=\s|$))\s*)*/

/**
 * Stands in the text for something whose characters are not marks: a code span's words, or an escaped
 * mark. It holds its place in the list of them, since a link's address goes with those it has.
 */
const HELD = /\uE000(\d+)\uE001/g
const heldAs = (place: number) => `\uE000${place}\uE001`

/** The first and last paragraphs of an assistant's Markdown; undefined when it holds no prose. */
export function shapeReply(markdown: string): Reply | undefined {
  const paragraphs = proseOf(markdown)
  const first = firstWords(paragraphs)
  if (first === undefined) return undefined

  return { start: cutAfter(first), end: cutBefore(firstWords(paragraphs.reverse()) ?? first) }
}

/** `text` on one line, keeping its last characters when it is too long: a question is at the end. */
export function cutBefore(text: string): string {
  const line = oneLine(text)
  // Two code units a character at most, and one more character to tell that something was cut.
  const points = Array.from(line.slice(-2 * (LIMIT + 1)))

  return points.length <= LIMIT ? line : `…${points.slice(-LIMIT).join('')}`
}

function cutAfter(text: string): string {
  const points = Array.from(text.slice(0, 2 * (LIMIT + 1)))

  return points.length <= LIMIT ? text : `${points.slice(0, LIMIT).join('')}…`
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The words of the first paragraph that has any. */
function firstWords(paragraphs: string[]): string | undefined {
  for (const paragraph of paragraphs) {
    const words = oneLine(withoutMarks(paragraph))
    if (words !== '') return words
  }

  return undefined
}

/**
 * The paragraphs of `markdown`: heading, rule, table and fenced-code lines are taken out, then the
 * rest is split at blank lines, each line without its quote and list marks.
 */
function proseOf(markdown: string): string[] {
  const paragraphs: string[] = []
  let block: string[] = []
  let fence: { mark: string; isQuoted: boolean } | undefined
  let isTable = false
  const raw = markdown.split(/\r?\n/)
  const lines = raw.map(line => line.replace(QUOTE_MARK, ''))
  const endBlock = () => {
    if (block.length > 0) paragraphs.push(block.join(' '))
    block = []
  }

  for (const [i, line] of lines.entries()) {
    // A quoted fence ends with its quote, closed or not.
    if (fence?.isQuoted && line === raw[i]) fence = undefined
    if (fence !== undefined) {
      const mark = (fence.isQuoted ? line : raw[i]).trim()
      if (mark.startsWith(fence.mark) && mark === fence.mark[0].repeat(mark.length)) fence = undefined
      continue
    }
    const words = raw[i].replace(MARKS, '')
    const fenceMarks = FENCE.exec(words)
    const opened = fenceMarks?.[1] ?? fenceMarks?.[2]
    if (opened !== undefined) {
      fence = { mark: opened, isQuoted: raw[i].slice(0, raw[i].length - words.length).includes('>') }
      isTable = false
      continue
    }
    if (line.trim() === '') {
      isTable = false
      endBlock()
      continue
    }
    // A table is a row with a `|` above a divider, and the rows below it; one may start without a `|`.
    const below = lines[i + 1]?.trim() ?? ''
    if (line.includes('|') && below.includes('|') && TABLE_DIVIDER.test(below)) isTable = true
    if (isTable && line.includes('|')) continue
    isTable = false
    if (line.trimStart().startsWith('|') || HEADING.test(line) || RULE.test(line)) continue
    block.push(words)
  }
  endBlock()

  return paragraphs
}

const LINK = /!?\[([^[\]]*)\]\((?:<[^<>]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g

/** A paragraph without its code, link and emphasis marks. What a code span holds is kept as it is written. */
function withoutMarks(paragraph: string): string {
  const held: string[] = []
  // Twice, since a link's text may be an image.
  const text = withoutEmphasis(holdLiterals(paragraph, held).replace(LINK, '$1').replace(LINK, '$1'))

  return text.replace(HELD, (_, place) => held[Number(place)])
}

/** `text` with each code span and escaped mark replaced by its `heldAs` in `held`. */
function holdLiterals(text: string, held: string[]): string {
  const runs = [...text.matchAll(/`+/g)].map(m => ({ at: m.index, length: m[0].length }))
  // The next run of the same length closes a code span; worked out from the end, so in one pass.
  const closing = new Map<number, number>()
  const nearest = new Map<number, number>()
  for (const run of runs.toReversed()) {
    const close = nearest.get(run.length)
    if (close !== undefined) closing.set(run.at, close)
    nearest.set(run.length, run.at)
  }

  const out: string[] = []
  let done = 0
  for (const m of text.matchAll(/`+|\\[!-/:-@[-`{-~]|\uE000/g)) {
    if (m.index < done) continue
    out.push(text.slice(done, m.index))
    done = m.index + m[0].length
    const close = closing.get(m.index)
    if (m[0][0] === '`' && close === undefined) {
      out.push(m[0])
      continue
    }
    if (close !== undefined) {
      held.push(text.slice(done, close))
      done = close + m[0].length
    } else {
      held.push(m[0].slice(-1))
    }
    out.push(heldAs(held.length - 1))
  }
  out.push(text.slice(done))

  return out.join('')
}

const PATH_AFTER_STAR = /^(?:[\w-]*\.[\w{[]|\.\*|\/)/

type Run = { at: number; mark: string; length: number; left: number; canOpen: boolean; canClose: boolean; opensPath: boolean; endsPath: boolean; followsPath: boolean }

/**
 * `text` without its `*`, `_` and `~~` emphasis marks, by CommonMark's rule for which of them open and
 * close emphasis, so the marks of `snake_case` stay. That rule takes the stars of paths for marks too,
 * so more keep them: a star after a `/` or `.` opens no emphasis unless a word follows it (`src/*.ts`);
 * one that opens a path closes none; one that opens or ends a path pairs only with as many marks
 * (`**Use *.ts and src/* files**`); and one that opens a path never pairs with one that ends a path
 * (`*.ts and src/*`). What reads both ways is taken as emphasis: `*.ts and foo.*` has the form of a
 * sentence in italics (`*.env is read.*`), and `*see src/*` that of its last word.
 */
function withoutEmphasis(text: string): string {
  const runs: Run[] = []
  // Whether a star has opened a path in the word being read, so that `*.test.*` is one path.
  let isPathWord = false
  let read = 0
  for (const m of text.matchAll(/\*+|_+|~+/g)) {
    const mark = m[0][0]
    if (/\s/.test(text.slice(read, m.index))) isPathWord = false
    read = m.index + m[0].length
    if (mark === '~' && m[0].length !== 2) continue
    const before = kindOf(/.$/su.exec(text.slice(Math.max(0, m.index - 2), m.index))?.[0])
    const after = kindOf(/^./su.exec(text.slice(m.index + m[0].length, m.index + m[0].length + 2))?.[0])
    const isStar = mark === '*' && m[0].length <= 2
    const last = text[m.index - 1]
    const opensPath = isStar && before !== 'word' && PATH_AFTER_STAR.test(text.slice(read, read + 40))
    const endsPath = isStar && (last === '/' || (last === '.' && m[0].length === 1 && isPathWord))
    const followsPath = isStar && (last === '/' || (last === '.' && m[0].length === 1))
    const isWithinPath = isStar && (last === '/' || last === '.') && after !== 'word'
    if (opensPath) isPathWord = true
    const isLeft = after !== 'space' && (after !== 'punctuation' || before !== 'word')
    const isRight = before !== 'space' && (before !== 'punctuation' || after !== 'word')
    runs.push({
      at: m.index,
      mark,
      length: m[0].length,
      left: m[0].length,
      canOpen: isLeft && !isWithinPath && (mark !== '_' || !isRight || before === 'punctuation'),
      canClose: isRight && !opensPath && (mark !== '_' || !isLeft || after === 'punctuation'),
      opensPath,
      endsPath,
      followsPath,
    })
  }

  const openers: Record<string, Run[]> = { '*': [], '_': [], '~': [] }
  // How much of a stack a kind of closer has searched in vain, so a long text is not searched again and again.
  const searched = new Map<string, number>()
  for (const run of runs) {
    const stack = openers[run.mark]
    const kind = `${run.mark}${run.canOpen}${run.endsPath}${run.followsPath}${run.length > 2 ? 3 + run.length % 3 : run.length}`
    while (run.canClose && run.left > 0) {
      const bottom = Math.min(searched.get(kind) ?? 0, stack.length)
      let i = stack.length - 1
      while (i >= bottom && !isPair(stack[i], run)) i--
      if (i < bottom) {
        searched.set(kind, stack.length)
        break
      }
      const used = Math.min(stack[i].left, run.left, 2)
      stack[i].left -= used
      run.left -= used
      stack.length = stack[i].left === 0 ? i : i + 1
      // An opener pushed where one was taken away has not been searched.
      for (const [other, depth] of searched) if (other[0] === run.mark && depth > stack.length) searched.set(other, stack.length)
    }
    if (run.canOpen && run.left > 0) stack.push(run)
  }

  const out: string[] = []
  let done = 0
  for (const run of runs) {
    out.push(text.slice(done, run.at), run.mark.repeat(run.left))
    done = run.at + run.length
  }
  out.push(text.slice(done))

  return out.join('')
}

/** CommonMark's "multiple of 3" rule: `**a*b**` is one bold text holding a `*`. */
function isPair(opener: Run, closer: Run): boolean {
  if (opener.opensPath && (closer.endsPath || opener.length !== closer.length)) return false
  if (closer.followsPath && opener.length <= 2 && opener.length !== closer.length) return false
  if (!opener.canClose && !closer.canOpen) return true

  return (opener.length + closer.length) % 3 !== 0 || (opener.length % 3 === 0 && closer.length % 3 === 0)
}

function kindOf(character: string | undefined): 'space' | 'punctuation' | 'word' {
  if (character === undefined || /\s/.test(character)) return 'space'

  return /[\p{P}\p{S}]/u.test(character) ? 'punctuation' : 'word'
}
