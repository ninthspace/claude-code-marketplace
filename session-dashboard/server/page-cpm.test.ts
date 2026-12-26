// Tests for epic 65-02, story 3: the page groups a checkout's stories and decisions by reference.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const PAGE = new URL('../page/index.html', import.meta.url)

/** The page's `organise` function, run from the page's own script text without a browser. */
async function organiseFromPage(): Promise<(section: unknown) => Record<string, any[]>> {
  const html = await readFile(PAGE, 'utf8')
  const start = html.indexOf('const DECISION')
  const end = html.indexOf('function sectionOf(')
  assert.ok(start > 0 && end > start, 'the page defines DECISION … organise before sectionOf')
  const context = vm.createContext({})
  vm.runInContext(`${html.slice(start, end)}\nthis.organise = organise`, context)

  // Values made in the context have its own prototypes; copy them into this realm to compare.
  return section => JSON.parse(JSON.stringify(context.organise(section)))
}

const story = (epic: string, n: number, title: string, kind = 'in-progress') => ({ epic, story: n, title, kind })

test('stories in epics of a three-digit spec keep distinct references, and a decision sits under the story it names', async () => {
  const organise = await organiseFromPage()
  const groups = organise({
    stories: [story('100-01-epic-a', 1, 'Story A'), story('100-02-epic-b', 1, 'Story B')],
    decisions: ['[100-02 S1, review] look'],
  })
  assert.deepEqual(groups.building.map(i => i.ref), ['100-01 S1'])
  assert.deepEqual(groups.needs.map(i => [i.ref, i.title, i.notes]), [['100-02 S1', 'Story B', [{ label: 'review', text: 'look' }]]])
})

test('control: two-digit specs group the same way', async () => {
  const organise = await organiseFromPage()
  const groups = organise({
    stories: [story('07-02-epic-payments', 3, 'Refunds'), story('07-02-epic-payments', 5, 'Import', 'blocked')],
    decisions: ['[07-02 S3, review] approve', '[07-01 S2, input] VAT code'],
  })
  assert.deepEqual(groups.needs.map(i => i.ref), ['07-02 S3', '07-01 S2'])
  assert.deepEqual(groups.blocked.map(i => i.ref), ['07-02 S5'])
  assert.deepEqual(groups.building, [])
})
