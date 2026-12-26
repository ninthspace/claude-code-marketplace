// Fixture builders for epic 67-01, story 2 (a row's `reply`).
//
// Lines are clones of the redacted samples ../last-reply.jsonl and ../turn-lines.jsonl, with only the
// fields a case needs changed. Two shapes the samples do not hold are constructed: a local command's
// output as a `system` line, and `isApiErrorMessage` on an assistant text line.
// Importing this file reads nothing, starts nothing and loads no module of the server: `rowsOf` imports
// snapshot.ts when called, since imports.test.ts breaks a copy of it and expects the failure there.

import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** The lines of a sample beside this folder, parsed. */
export function sample(name: 'last-reply' | 'turn-lines'): any[] {
  return readFileSync(join(import.meta.dirname, '..', `${name}.jsonl`), 'utf8').split('\n').filter(l => l !== '').map(l => JSON.parse(l))
}

const isText = (l: any) => l.type === 'assistant' && l.message.content.some((b: any) => b.type === 'text')
const isPrompt = (l: any) => l.type === 'user' && l.origin?.kind === 'human'

function only(lines: any[], wanted: (l: any) => boolean, what: string): any {
  const found = lines.filter(wanted)
  assert.equal(found.length, 1, `precondition: the sample holds one ${what}`)

  return found[0]
}

/** `last-reply.jsonl` as it stands, and its lines before the newest user prompt. */
export const wholeSample = (): any[] => sample('last-reply')
export function finishedReply(): any[] {
  const lines = wholeSample()
  const prompt = lines.indexOf(only(lines, isPrompt, 'user prompt'))
  const cut = lines.slice(0, prompt)
  assert.ok(cut.some(isText), 'precondition: the reply is above the prompt')

  return cut
}

/** What the sample's reply reads as: its first paragraph, and its last, which is in nested emphasis. */
export const SAMPLE_START = 'alpha bravo delta, echo golf hotel india alpha kilo lima: oscar alpha bravo delta echo golf hotel india kilo oscar lima oscar alpha.'
export const SAMPLE_END = 'delta echo golf echo hotel, india bravo kilo.'

/** An assistant line holding `blocks`, in the shape of the sample's text line. */
export function assistant(blocks: any[], over: any = {}): any {
  const line = structuredClone(only(wholeSample(), isText, 'assistant text line'))
  line.message.content = blocks

  return { ...line, uuid: randomUUID(), ...over }
}

export const text = (words: string, over: any = {}): any => assistant([{ type: 'text', text: words }], over)

export const callBlock = (name: string, input: any): any => ({ type: 'tool_use', id: `toolu_${randomUUID()}`, name, input, caller: { type: 'direct' } })

export const call = (name: string, input: any, timestamp: string): any => assistant([callBlock(name, input)], { timestamp })

export const bash = (description: string, timestamp: string): any => call('Bash', { command: 'true', description }, timestamp)

export const question = (words: string, header = 'Stand-in'): any => ({
  question: words,
  header,
  options: [{ label: 'Yes', description: 'stand-in' }, { label: 'No', description: 'stand-in' }],
  multiSelect: false,
})

/** The sample's user prompt, with `content` in place of its own when given. */
export function prompt(content?: unknown, over: any = {}): any {
  const line = only(wholeSample(), isPrompt, 'user prompt')
  if (content !== undefined) line.message.content = content

  return { ...line, uuid: randomUUID(), ...over }
}

/** The sample's tool result line. */
export const toolResult = (): any => ({ ...only(wholeSample(), l => l.type === 'user' && !isPrompt(l), 'tool result'), uuid: randomUUID() })

const opening = (tag: string) => (l: any) => typeof l.message.content === 'string' && l.message.content.startsWith(tag)
const turnLine = (wanted: (l: any) => boolean, what: string): any => ({ ...only(sample('turn-lines'), wanted, what), uuid: randomUUID() })

/** The lines of `turn-lines.jsonl`, by kind. */
export const metaLine = (): any => turnLine(l => l.isMeta === true, '`isMeta` line')
export const compaction = (): any => turnLine(l => l.isCompactSummary === true, 'compaction summary')
export const bashInput = (): any => turnLine(opening('<bash-input>'), '`<bash-input>` line')
export const bashOutput = (): any => turnLine(opening('<bash-stdout>'), '`<bash-stdout>` line')
/** A typed command that opens with `<command-name>`, as `/model` is written. */
export const command = (): any => turnLine(opening('<command-name>'), 'command opening with its name')
/** A typed command that opens with `<command-message>`, as a skill's is written. */
export const skillCommand = (): any => turnLine(opening('<command-message>'), 'command opening with its message')
export const outputAsUser = (): any => turnLine(opening('<local-command-stdout>'), '`<local-command-stdout>` line')

/** A local command's output as a `system` line, constructed from the shape seen on this Mac. */
export function outputAsSystem(output: string): any {
  const { sessionId, cwd, version, gitBranch, timestamp } = command()

  return {
    parentUuid: randomUUID(),
    isSidechain: false,
    type: 'system',
    subtype: 'local_command',
    content: `<local-command-stdout>${output}</local-command-stdout>`,
    level: 'info',
    timestamp,
    uuid: randomUUID(),
    isMeta: false,
    commandRun: { command: 'alpha', args: '' },
    userType: 'external',
    cwd,
    sessionId,
    version,
    gitBranch,
  }
}

/** The sample's attachment lines, each about 16 KB, summing to at least `bytes`: neither text, call nor prompt. */
export function padding(bytes: number): any[] {
  const attachment = only(wholeSample(), l => l.type === 'attachment', 'attachment')
  const lines: any[] = []
  for (let left = bytes; left > 0; left -= 16 * 1024) {
    lines.push({ ...attachment, uuid: randomUUID(), attachment: { ...attachment.attachment, entries: ['p'.repeat(16 * 1024)] } })
  }

  return lines
}

export const jsonl = (lines: any[]): string => lines.map(l => `${JSON.stringify(l)}\n`).join('')

export type Session = { state?: string; waitingFor?: string | null; lines: any[]; subagent?: any[] }

const CWD = '/sd-67-01-2-missing/work'
const sidOf = (index: number) => `00000000-0000-4000-8000-00000000000${index + 1}`
const pidOf = (index: number) => 10111 + index

const failingRun = async (): Promise<{ stdout: string }> => {
  throw new Error('no git in this fixture')
}

/** Writes `sessions.json`, listing one session for each of `sessions`. */
export async function list(home: string, sessions: Session[]): Promise<void> {
  const listed = sessions.map((s, i) => ({
    cwd: CWD,
    displayName: `Session title ${i + 1}`,
    folder: 'work',
    pid: pidOf(i),
    sessionId: sidOf(i),
    state: s.state ?? 'idle',
    subagents: s.subagent === undefined ? 0 : 1,
    terminal: 'Ghostty',
    title: `Session title ${i + 1}`,
    waitingFor: s.waitingFor ?? null,
  }))
  await writeFile(join(home, '.claude', 'monitor', 'sessions.json'), JSON.stringify({ appPid: process.pid, sessions: listed }))
}

/** A temp home listing `sessions`, each with its transcript and, when it has one, a live subagent's. */
export async function makeHome(t: any, sessions: Session[]): Promise<string> {
  const home = await realpath(await mkdtemp(join(tmpdir(), 'sd-reply-')))
  t.after(() => rm(home, { recursive: true, force: true }))
  await mkdir(join(home, '.claude', 'monitor'), { recursive: true })
  await list(home, sessions)

  for (const [i, s] of sessions.entries()) {
    const project = join(home, '.claude', 'projects', CWD.replace(/[/.]/g, '-'))
    await mkdir(project, { recursive: true })
    await writeFile(join(project, `${sidOf(i)}.jsonl`), jsonl(s.lines))
    if (s.subagent === undefined) continue

    const folder = join(project, sidOf(i), 'subagents')
    const entries = join(home, '.claude', 'monitor', 'subagents', sidOf(i))
    await mkdir(folder, { recursive: true })
    await mkdir(entries, { recursive: true })
    const path = join(folder, `agent-a${i}.jsonl`)
    await writeFile(path, jsonl(s.subagent.map(l => ({ ...l, isSidechain: true }))))
    await writeFile(join(entries, `a${i}`), path)
  }

  return home
}

/** Every row of a snapshot of `home`, in the order its sessions were given. */
export async function rowsOf(home: string, read?: any): Promise<any[]> {
  const { snapshot } = await import('../../snapshot.ts')
  const snap: any = await snapshot(read === undefined ? { home, run: failingRun } : { home, run: failingRun, read })
  assert.equal(snap.monitor, 'running', 'precondition: claude-monitor reads as running')

  return snap.groups.flatMap((g: any) => g.rows).sort((a: any, b: any) => a.pid - b.pid)
}

/** The row of one session, in a home of its own. */
export async function rowOf(t: any, session: Session): Promise<any> {
  const rows = await rowsOf(await makeHome(t, [session]))
  assert.equal(rows.length, 1, 'precondition: one row')

  return rows[0]
}

/** The `reply` of an idle session whose transcript is `lines`. */
export const replyOf = async (t: any, lines: any[]): Promise<any> => (await rowOf(t, { lines })).reply

/** The `reply` of a turn that holds only the text `words`. */
export const replyTo = (t: any, words: string): Promise<any> => replyOf(t, [prompt(), text(words)])

export function assertReply(reply: any, start: string, end: string, what = 'reply'): void {
  assert.deepEqual({ start: reply?.start, end: reply?.end }, { start, end }, what)
}

export const assertSampleReply = (reply: any, what?: string): void => assertReply(reply, SAMPLE_START, SAMPLE_END, what)

export function assertNoReply(reply: any, what: string): void {
  assert.ok(reply === undefined || reply === null, `${what}: expected no reply, got ${JSON.stringify(reply)}`)
}
