import { expect, test } from 'claude-code/testing'

import { parseEpic } from './plan'

const story = (header: string) => `# Epic

**Source spec**: docs/specifications/01-spec-x.md  
**Date**: 2026-11-09  
**Status**: In Progress  
**Blocked by**: —  

## First
**Story**: 1  
**Status**: In Progress  
**Blocked by**: —  
**Satisfies**: FR1  
${header}
**Acceptance Criteria**:

- the first criterion \`[manual]\`
  - Evidence: read it — red: n/a — manual
- the second criterion \`[user]\`

### A task
**Task**: 1.1  
**Description**: d  
**Status**: Pending

---
`

const LINE = '**Test run**: 2 (1 full, 1 targeted) — targeted — npm test: 12 passed, 0 failed — tree abc123 — src/a.ts → tests/a.test.ts  \n'

test('a **Test run** header line changes nothing the plan reads', () => {
  const without = parseEpic({ name: '01-01-epic-x.md', text: story(''), isArchived: false })
  const withLine = parseEpic({ name: '01-01-epic-x.md', text: story(LINE), isArchived: false })
  expect(without.stories.length).toBe(1)
  expect(without.stories[0]?.criteria.length).toBe(2)
  const strip = (e: typeof without) => ({ ...e, stories: e.stories.map(({ text: _text, ...rest }) => rest) })
  expect(strip(withLine)).toEqual(strip(without))
  expect(withLine.stories[0]?.text).toContain('**Test run**')
})

test('the same line as a `- ` bullet under the criteria heading would be a criterion, which is why it sits in the header block', () => {
  const misplaced = story('').replace('**Acceptance Criteria**:\n', `**Acceptance Criteria**:\n\n- ${LINE.trim()} \`[manual]\`\n`)
  const parsed = parseEpic({ name: '01-01-epic-x.md', text: misplaced, isArchived: false })
  expect(parsed.stories[0]?.criteria.length).toBe(3)
})

const TIMED = '**Test run**: 3 (2 full, 1 targeted) — full — npm test: 12 passed, 0 failed in 95s; vendor/bin/pest: 40 passed, 1 failed in 31m 4s — tree abc123 — closes epic  \n'

test('a **Test run** line giving each runner\'s length changes nothing the plan reads', () => {
  const without = parseEpic({ name: '01-01-epic-x.md', text: story(''), isArchived: false })
  const timed = parseEpic({ name: '01-01-epic-x.md', text: story(TIMED), isArchived: false })
  expect(timed.stories.length).toBe(1)
  expect(timed.stories[0]?.criteria.length).toBe(2)
  const strip = (e: typeof without) => ({ ...e, stories: e.stories.map(({ text: _text, ...rest }) => rest) })
  expect(strip(timed)).toEqual(strip(without))
  expect(timed.stories[0]?.text).toContain('in 31m 4s')
})
