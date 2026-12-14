// Fixture builders for epic 65-01, story 3 (live activity from transcripts).
//
// Every line these builders return is a clone of a line in the redacted samples
// (../transcript.jsonl, ../subagent-transcript.jsonl), with only the fields a case needs changed,
// so appended lines keep the samples' own shapes. Importing this file reads nothing and starts nothing.

import { readFileSync } from 'node:fs';
import { randomUUID, randomBytes } from 'node:crypto';

export const CHUNK = 256 * 1024;
export const CAP = 4 * 1024 * 1024;

const MAIN_URL = new URL('../transcript.jsonl', import.meta.url);
const SUB_URL = new URL('../subagent-transcript.jsonl', import.meta.url);

/** The main sample's text, unchanged (it ends with a newline). */
export function sampleText(): string {
  return readFileSync(MAIN_URL, 'utf8');
}

/** The subagent sample's text, unchanged. */
export function subagentText(): string {
  return readFileSync(SUB_URL, 'utf8');
}

export function parseLines(text: string): any[] {
  return text
    .split('\n')
    .filter((l) => l !== '')
    .map((l) => JSON.parse(l));
}

/** The subagent sample's first `n` lines, as text ending with a newline. */
export function subagentPrefix(n: number): string {
  return (
    subagentText()
      .split('\n')
      .filter((l) => l !== '')
      .slice(0, n)
      .join('\n') + '\n'
  );
}

// Facts read from the samples, asserted by the tests that rely on them.
export const SAMPLE_LATEST_COMMAND = '/commit:commit';
export const SAMPLE_LATEST_TOOL = 'stand-in 219';
export const SAMPLE_LATEST_TOOL_AT = '2026-12-11T13:07:40.507Z';
// Subagent sample: its first 16 lines end with the Bash call "stand-in 77";
// its first 12 lines end with the Write of file-3.ts.
export const SUB16_TOOL = 'stand-in 77';
export const SUB16_TOOL_AT = '2026-12-14T10:25:31.760Z';
export const SUB12_FILE = 'file-3.ts';
export const SUB12_TOOL_AT = '2026-12-14T10:25:23.303Z';

type Templates = { assistant: any; result: any; command: any; attachment: any; blob: any };

let cached: Templates | undefined;

function templates(): Templates {
  if (cached) return cached;
  const lines = parseLines(sampleText());
  const isToolUse = (l: any) =>
    l.type === 'assistant' && Array.isArray(l.message?.content) && l.message.content.some((b: any) => b.type === 'tool_use' && b.name === 'Bash');
  const isResult = (l: any) =>
    l.type === 'user' && Array.isArray(l.message?.content) && l.message.content.some((b: any) => b.type === 'tool_result');
  const isCommand = (l: any) => l.type === 'user' && typeof l.message?.content === 'string' && l.message.content.includes('<command-name>');
  const isAttachment = (l: any) => l.type === 'attachment' && l.attachment?.type === 'output_style_instructions';
  const isBlob = (l: any) => l.type === 'api-request-blob' && JSON.stringify(l).includes('<command-name>');
  const find = (p: (l: any) => boolean, what: string) => {
    const line = [...lines].reverse().find(p);
    if (!line) throw new Error(`sample holds no ${what} line`);
    return line;
  };
  cached = {
    assistant: find(isToolUse, 'Bash tool_use'),
    result: find(isResult, 'tool_result'),
    command: find(isCommand, 'typed command'),
    attachment: find(isAttachment, 'output_style_instructions attachment'),
    blob: find(isBlob, 'api-request-blob with <command-name>'),
  };
  return cached;
}

const clone = (o: any) => structuredClone(o);

const BASE_TIME = Date.parse('2026-12-11T14:00:00.000Z');

/** An ISO timestamp `n` seconds after the samples' last line, so appended lines are newer. */
export function ts(n: number): string {
  return new Date(BASE_TIME + n * 1000).toISOString();
}

/** An `assistant` line holding one `tool_use` block, in the sample's shape. */
export function toolCall(name: string, input: Record<string, unknown>, timestamp: string): string {
  const line = clone(templates().assistant);
  const id = `toolu_${randomBytes(12).toString('hex')}`;
  line.message.id = `msg_${randomBytes(12).toString('hex')}`;
  line.message.content = [{ type: 'tool_use', id, name, input, caller: { type: 'direct' } }];
  line.wireToolInputs = { [id]: input };
  line.uuid = randomUUID();
  line.timestamp = timestamp;
  return JSON.stringify(line);
}

/** A `user` line holding one `tool_result` block whose content is `content`, in the sample's shape. */
export function toolResult(content: unknown, timestamp: string): string {
  const line = clone(templates().result);
  line.message.content = [{ tool_use_id: `toolu_${randomBytes(12).toString('hex')}`, type: 'tool_result', content, is_error: false }];
  line.uuid = randomUUID();
  line.timestamp = timestamp;
  return JSON.stringify(line);
}

/** The text Claude Code writes for a typed slash command. */
export function commandText(name: string, args: string): string {
  return `<command-message>${name.replace(/^\//, '')}</command-message>\n<command-name>${name}</command-name>\n<command-args>${args}</command-args>`;
}

/** A typed slash command: a `user` line whose `message.content` is a string, in the sample's shape. */
export function typedCommand(name: string, args: string, timestamp: string): string {
  const line = clone(templates().command);
  line.message.content = commandText(name, args);
  line.uuid = randomUUID();
  line.timestamp = timestamp;
  return JSON.stringify(line);
}

/** An `attachment` line whose text is `text`, in the sample's shape. */
export function attachmentLine(text: string, timestamp: string): string {
  const line = clone(templates().attachment);
  line.attachment.style.prompt = text;
  line.uuid = randomUUID();
  line.timestamp = timestamp;
  return JSON.stringify(line);
}

/** An `api-request-blob` line whose message content is `content`, in the sample's shape. */
export function blobLine(content: unknown, role = 'user'): string {
  const line = clone(templates().blob);
  line.message = { role, content };
  line.hash = randomBytes(32).toString('hex');
  return JSON.stringify(line);
}

/**
 * Attachment lines (no tool call, no command, no epic write) whose bytes, each with its newline,
 * sum to exactly `total`.
 */
export function padding(total: number, timestamp: string, lineSize = 16 * 1024): string[] {
  const base = Buffer.byteLength(attachmentLine('', timestamp)) + 1;
  const sized = (bytes: number) => attachmentLine('p'.repeat(bytes - base), timestamp);
  if (total === 0) return [];
  if (total < base) throw new Error(`padding of ${total} bytes is below one line (${base})`);
  const lines: string[] = [];
  let left = total;
  while (left > 0) {
    if (left <= lineSize + base) {
      lines.push(sized(left));
      break;
    }
    lines.push(sized(lineSize));
    left -= lineSize;
  }
  return lines;
}

/** Lines joined as a transcript: one per line, each followed by a newline. */
export function jsonl(lines: string[]): string {
  return lines.map((l) => `${l}\n`).join('');
}

/** The slug Claude Code names a project folder by: the `cwd` with every `/` and `.` replaced by `-`. */
export function slug(cwd: string): string {
  return cwd.replace(/[/.]/g, '-');
}
