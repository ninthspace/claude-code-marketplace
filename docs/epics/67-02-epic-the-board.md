# The board

**Source spec**: docs/specifications/67-spec-session-board.md  
**Date**: 2026-12-25  
**Status**: Complete  
**Blocked by**: Epic 67-01-epic-snapshot-fields

The test command is `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root.

## Sessions sit in the column of their state
**Story**: 1  
**Status**: Complete  
**Blocked by**: —  
**Satisfies**: FR1, FR2, FR3, FR4, FR6, NFR3  
**Amended**: times under a minute and over an hour worded; a harness that reaches `tick`; the control's data; the button, title fallback and every escaped field; `page-cpm.test.ts` moved here from Story 2 (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 2 (0 full, 2 targeted) — targeted — node --test: 61 passed, 0 failed in 2s — tree cf6fc46c6f571cce9ab7f8256a49439d6fbeb1fa — session-dashboard/page/index.html → page-turn.test.ts, page-cpm.test.ts, page.test.ts, server-65-02-epic-server-and-page-1.test.ts; session-dashboard/server/fixtures/page.ts → page-turn.test.ts, imports.test.ts; session-dashboard/server/page-turn.test.ts, session-dashboard/server/page-cpm.test.ts → themselves  
**Signal**: kept-test-dropped — the test of the header that the spec's Testing Strategy keeps was left out of the rebuilt page-turn.test.ts, so no test read a drawn board's header (session-dashboard/server/page-turn.test.ts; audit 1)  
**Audit**: pass (2026-12-26), 1 findings fixed  

**Acceptance Criteria**:

- The page, its script run in `node:vm` with a fixed clock (Task 1.3's harness), shows Needs you, Your turn, Working and Quiet in that order, and a snapshot with a row for each branch of FR1's rules, a `busy` row last active 45 minutes ago and a `compacting` row included, puts every row in the column its rule names, and in no other: the cards' pids across the columns are the snapshot's pids, once each. Each heading's number is its cards' number `[unit]`
  - Evidence: `the four columns stand in order, and every row is in the one its rule names, once`, session-dashboard/server/page-turn.test.ts:34 — red: `idle with subagents, long since: 'quiet' !== 'work'` with mutation of session-dashboard/page/index.html:144: the rule for an idle session with subagents removed
- A row 30 minutes past its `since`, last active 5 minutes ago, is in Your turn, and one second later in Quiet, by the page's tick alone with no new snapshot; between such moves the tick refreshes the whole phrase (`finished 2 min ago` becomes `finished 3 min ago`), never the bare time. Control: today's tick (`session-dashboard/page/index.html:334` at b361d7a) leaves the row in place `[unit]`
  - Evidence: `a row turns quiet one second past its 30 minutes, by the tick alone`, session-dashboard/server/page-turn.test.ts:43 — red: `'turn' !== 'quiet'` with mutation of session-dashboard/page/index.html:114: 31 minutes for 30
  - Evidence: `a row turns quiet one second past its 30 minutes, by the tick alone`, session-dashboard/server/page-turn.test.ts:43 [control] — red: `'turn' !== 'quiet'` with mutation of session-dashboard/page/index.html:324: the tick compares no column, as today's leaves the row
  - Evidence: `between moves the tick refreshes the whole phrase and draws nothing else`, session-dashboard/server/page-turn.test.ts:51 [phrase] — red: `+ '3 min' - 'finished 3 min ago'` with mutation of session-dashboard/page/index.html:328: the tick writes the bare time
- Each card reads its time as FR3 words it for its column, the idle-with-subagents phrase included; a row with no `since` reads `active 3 min ago`, never `waiting`, `finished`, `working` or `quiet` with a time, and one with neither shows no time. Under a minute they read `waiting under 1 min`, `just finished`, `working under 1 min`, `subagents running · turn just ended` and `active just now`; past an hour `waiting 1 h 5 min`. Control: a phrase built from `lastActive` puts a state word on the second `[unit]`
  - Evidence: `subagents running: the time in the state reads in the column's words`, session-dashboard/server/page-turn.test.ts:72; `needs you, your turn, working and no turn yet: the time in the state reads in the column's words`, session-dashboard/server/page-turn.test.ts:72; `days are counted from 24 hours`, session-dashboard/server/page-turn.test.ts:87 — red: `+ 'subagents running · turn ended undefined ago' - 'subagents running · turn just ended'` with mutation of session-dashboard/page/index.html:165: no words of its own under a minute
  - Evidence: `a row with no since reads when it was last active, with no state word, and one with neither shows no time`, session-dashboard/server/page-turn.test.ts:79 [control] — red: `+ 'waiting 3 min' - 'active 3 min ago'` with mutation of session-dashboard/page/index.html:153: the phrase built from `lastActive`
- Each kind of card shows the text FR4 gives it, and none when that text is missing `[unit]`
  - Evidence: `what a card says, a question: the reply's end`, session-dashboard/server/page-turn.test.ts:107; `what a card says, … (the seven other kinds)`, session-dashboard/server/page-turn.test.ts:107 — red: `+ 'The start.' - 'Which one?'` with mutation of session-dashboard/page/index.html:175: the reply's start given for a question
  - Evidence: `a card whose text is missing shows none`, session-dashboard/server/page-turn.test.ts:112 [missing] — red: `+ 'The start.' - undefined` with mutation of session-dashboard/page/index.html:173: the reply shown where a tool call is missing
- Within each column cards follow FR6: `since` oldest first, in Quiet those with no turn after the rest, then rows without `since`, by pid, which also settles equal times. Changing every row's `lastActive`, title and activity leaves the order unchanged (control: a sort on `lastActive` changes it), and a row whose state changes goes below the rows of its new column that have `since` `[unit]`
  - Evidence: `cards sort by since, oldest first, then rows with none, by pid, which settles equal times`, session-dashboard/server/page-turn.test.ts:123; `quiet sessions that have had no turn follow the rest, and rows without since come last`, session-dashboard/server/page-turn.test.ts:128; `a row whose state changes goes below the rows of its new column that have since`, session-dashboard/server/page-turn.test.ts:148 — red: `- 3, 1, 4, + 3, 2, 5` with mutation of session-dashboard/page/index.html:188: `since` sorted newest first
  - Evidence: `a change to every lastActive, title and activity leaves the order`, session-dashboard/server/page-turn.test.ts:134 [control] — red: `needs: + 9, 10, - 9` with mutation of session-dashboard/page/index.html:188: sorted by `lastActive` first
- A card shows its title, or its folder's name when it has none; its repository; and its branch and subagent count only when it has them. Two repositories named `api` read `work/api` and `home/api`, taking further parents until they differ. Every card has the terminal button for its own pid, and a failed raise shows today's message on that card `[unit]`
  - Evidence: `repositories of the same folder name show the parents that tell them apart`, session-dashboard/server/page-turn.test.ts:166; `a card shows its title and repository, and its branch and subagents only when it has them`, session-dashboard/server/page-turn.test.ts:158 — red: `+ 'api', + 'api' - 'work/api', - 'home/api'` with mutation of session-dashboard/page/index.html:198: no parent folder added
  - Evidence: `every card's terminal button raises its own pid, and a failed raise shows its message on that card alone, until one works`, session-dashboard/server/page-turn.test.ts:176 [failed raise] — red: `+ undefined - 'Could not raise this session: claude-monitor is not running'` with mutation of session-dashboard/page/index.html:404: the message kept for another pid
- A card's open details show the command, the epic, the folder only when it is not the repository's, and its checkout's stories being built. All details opens every card `[unit]`
  - Evidence: `open details show the command, the epic, a folder that is not the repository's, and the checkout's stories being built`, session-dashboard/server/page-turn.test.ts:201; `closing one card while All details is on leaves the others open`, session-dashboard/server/page-turn.test.ts:218 — red: `+ [ 'Folder', '/work/api' ]` with mutation of session-dashboard/page/index.html:238: the folder shown in the repository too
- Every string field of a row, a section and a decision (title, reply, tool call, command, epic, `waitingFor`, `state`, branch, repository, folder) holding `"><img src=x onerror=…>` reaches the page escaped, in text and in attributes. Control: the title written unescaped fails the check `[unit]`
  - Evidence: `every string of a row, a section and a decision reaches the page escaped, in text and in attributes`, session-dashboard/server/page-turn.test.ts:247 — red: `an element was let in` with mutation of session-dashboard/page/index.html:223: the repository's path unescaped in an attribute
  - Evidence: `every string of a row, a section and a decision reaches the page escaped, in text and in attributes`, session-dashboard/server/page-turn.test.ts:247; `control: the title written unescaped lets the element in`, session-dashboard/server/page-turn.test.ts:254 [control] — red: `an element was let in` with mutation of session-dashboard/page/index.html:219: the title written unescaped
- `session-dashboard/server/page-cpm.test.ts` passes, changed at most in the text that marks where `organise` ends `[unit]`
  - Evidence: `stories in epics of a three-digit spec keep distinct references, and a decision sits under the story it names`, session-dashboard/server/page-cpm.test.ts:25 — red: `+ '100-02 S1'` with mutation of session-dashboard/page/index.html:260: a story being built stays so when a decision names it; the test's one change is the text that ends `organise`

### Columns, order and tick
**Task**: 1.1  
**Description**: The column rule, sorting, headings and the tick's redraw key  
**Status**: Complete

### The session card
**Task**: 1.2  
**Description**: Its parts, words, details and errors; the repository card and its styles go  
**Status**: Complete

### The page's tests
**Task**: 1.3  
**Description**: `page-turn.test.ts` as the spec's Testing Strategy says, over one harness that runs the page's whole script with stubs for `document` (with `querySelectorAll`), `localStorage`, `EventSource`, `matchMedia`, `fetch` and `setInterval`, since `tick` calls `draw`, which lies outside the section today's harness runs; Story 3 uses it too  
**Status**: Complete

---

## Stories that need you are cards too
**Story**: 2  
**Status**: Complete  
**Blocked by**: Story 1  
**Satisfies**: FR5, FR6, NFR3  
**Amended**: decisions as `organise` places them; `Show fewer`; escaping of the new markup (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 2 (0 full, 2 targeted) — targeted — node --test: 71 passed, 0 failed in 1s — tree 2ebc7ad0b55b337d74a7acb1cfbbd03eca4a6bca — session-dashboard/page/index.html → page-stories.test.ts, page-turn.test.ts, page-cpm.test.ts, page.test.ts, server-65-02-epic-server-and-page-1.test.ts; session-dashboard/server/fixtures/page.ts → page-stories.test.ts, page-turn.test.ts, imports.test.ts; session-dashboard/server/page-stories.test.ts → itself  
**Signal**: case-unhandled — cards with no two-part reference kept waiting stories ahead of blocked ones, since only the all-waiting case was ordered and tested (session-dashboard/page/index.html needing; audit 1) — recurs: docs/epics/67-01-epic-snapshot-fields.md → Story 1 → case-unhandled (a rule written for one case that leaves another reachable one with no handling)  
**Signal**: evidence-overstated — the control's red named one of the two lines its mutation changed, and that line alone fails nothing (docs/epics/67-02-epic-the-board.md Story 2 criterion 3; audit 1) — recurs: docs/epics/67-01-epic-snapshot-fields.md → Story 2 → evidence-overstated (evidence that claims more than it shows)  
**Audit**: pass (2026-12-26), 2 findings fixed  

**Acceptance Criteria**:

- The page, its script run as in Story 1, shows each story waiting on the user, each blocked story and each decision that names no listed story as a dashed card (a decision that names one is a note on that story's card) below Needs you's session cards, with its kind, reference, repository, title and reason or decision; a story being built has no card. The heading's number includes them `[unit]`
  - Evidence: `a waiting story, a blocked story and a decision that names no listed story are cards below the sessions, counted in the heading; a story being built is none`, session-dashboard/server/page-stories.test.ts:19 — red: `+ 'Needs you · 07-02 S6 · api', + 'Export'` with mutation of session-dashboard/page/index.html:301: a story being built given a card
- Cards are merged by repository, reference, kind, title and notes together: two worktrees holding one identical story and one whose reason differs give three cards; stories of the same title in two repositories, in two epics and under two numbers all stay. Control: merging on the title, or on the reference alone, loses one `[unit]`
  - Evidence: `two worktrees with one identical story and one whose reason differs give three cards`, session-dashboard/server/page-stories.test.ts:43; `stories of one title in two repositories, in two epics and under two numbers all stay`, session-dashboard/server/page-stories.test.ts:63 — red: `- [ 'Differs', 'There' ]` with mutation of session-dashboard/page/index.html:327: the notes left out of the merging key
  - Evidence: `stories of one title in two repositories, in two epics and under two numbers all stay`, session-dashboard/server/page-stories.test.ts:63; `control: merging on the title, or on the reference, alone loses one`, session-dashboard/server/page-stories.test.ts:67 [control] — red: `- 'Needs you · 07-02 S2 · api'` with mutation of session-dashboard/page/index.html:327: the reference left out of the merging key
- Every waiting or blocked story of the snapshot's sections is on exactly one card, and every decision on one card or in one card's notes, counting those behind `Show {n} more`; a section given twice for one checkout changes nothing. Control: a list that appends every section's stories doubles them `[unit]`
  - Evidence: `every story and decision is on one card, hidden ones counted, and a section given twice for one checkout changes nothing`, session-dashboard/server/page-stories.test.ts:74 — red: `the hidden ones are counted 7 !== 8` with mutation of session-dashboard/page/index.html:292: stories that share a reference given to `organise` together
  - Evidence: `every story and decision is on one card, hidden ones counted, and a section given twice for one checkout changes nothing`, session-dashboard/server/page-stories.test.ts:74 [control] — red: `the hidden ones are counted 16 !== 8` with mutation of session-dashboard/page/index.html:325 and 330: a section repeated for one checkout kept, and every story appended
- A card shows the branches that hold it when a checkout the repository's sessions run in does not hold it, a checkout with no cpm-next docs included, and no branch when all do; a checkout with no branch is named by its folder `[unit]`
  - Evidence: `a card names the branches that hold it when a checkout with a session does not, and none when all do`, session-dashboard/server/page-stories.test.ts:94 — red: `[ 'Both', + [] - [ 'main', 'api-2' ] ]` with mutation of session-dashboard/page/index.html:333: the sections asked in place of the sessions' checkouts
- A repository's cards beyond three are behind `Show {n} more`, which reveals them and becomes `Show fewer`, which hides them again; three show no button. Cards sort by repository, then reference as numbers (`07-02 S3` before `07-10 S1`, and `100-01 S1` after both), then those with no two-part reference in file order `[unit]`
  - Evidence: `a repository's cards beyond three are behind Show more, which reveals them and becomes Show fewer`, session-dashboard/server/page-stories.test.ts:106 — red: `+ 'Show 2 more' - 'Show fewer'` with mutation of session-dashboard/page/index.html:354: the button's words kept
  - Evidence: `cards sort by repository, then reference as numbers, then those with no two-part reference in file order`, session-dashboard/server/page-stories.test.ts:120 [order] — red: `+ 'a10', 'a3', - 'a10'` with mutation of session-dashboard/page/index.html:311: references compared as text
  - Evidence: `cards sort by repository, then reference as numbers, then those with no two-part reference in file order`, session-dashboard/server/page-stories.test.ts:120 [file order] — red: `- 'y', 'x', '', + 'y'` with mutation of session-dashboard/page/index.html:302: waiting stories left ahead of blocked ones
- Titles, reasons, decisions, references and branches on story cards holding `"><img src=x onerror=…>` reach the page escaped. Control: the reason written unescaped fails the check `[unit]`
  - Evidence: `titles, reasons, decisions, references and branches on story cards reach the page escaped`, session-dashboard/server/page-stories.test.ts:138 — red: `an element was let in` with mutation of session-dashboard/page/index.html:345: a branch written unescaped
  - Evidence: `titles, reasons, decisions, references and branches on story cards reach the page escaped`, session-dashboard/server/page-stories.test.ts:138; `control: the reason written unescaped lets the element in`, session-dashboard/server/page-stories.test.ts:144 [control] — red: `an element was let in` with mutation of session-dashboard/page/index.html:344: the reason written unescaped

### Story cards
**Task**: 2.1  
**Description**: Merging, branches, order and the button  
**Status**: Complete

---

## The board fits its window and says when it is stale
**Story**: 3  
**Status**: Complete  
**Blocked by**: Story 2  
**Satisfies**: FR7, FR8, FR9, NFR2  
**Amended**: layout checked on fixture homes, to 2560 px, since real sessions can't supply the cases; the clock held while disconnected; focus and the banner's look moved to browser checks; crossing 900 px; the header and tab count sessions, stories apart (2026-12-25) — cited: docs/reviews/25-review-session-board-epics.md  
**Amended**: the repository's name leads every card in place of the tag at its foot (2026-12-26) — cited: the user's decision on seeing the board, "I would like more prominance for the repo name"  
**Pivot deferred**: FR2 gives the repository's name as a tag; it is now the card's top line, before the title, on story cards (FR5) too → docs/specifications/67-spec-session-board.md (Story 3, 2026-12-26) — cited: the user's decision, as the **Amended** line  
**Started**: cpm-next 0.28.0 (2026-12-26)  
**Test run**: 5 (0 full, 5 targeted) — targeted — node --test: 86 passed, 0 failed in 1s — tree e7635ccbe251c9f19efec77f500114191c96849b — session-dashboard/page/index.html → page-board.test.ts, page-stories.test.ts, page-turn.test.ts, page-cpm.test.ts, page.test.ts, server-65-02-epic-server-and-page-1.test.ts; session-dashboard/server/fixtures/page.ts → page-board.test.ts, page-stories.test.ts, page-turn.test.ts, imports.test.ts; session-dashboard/server/page-board.test.ts, session-dashboard/server/page-stories.test.ts, session-dashboard/server/page-turn.test.ts → themselves  
**Signal**: design-changed-on-sight — the repository's name was planned as a small tag, and the user asked for more prominence as soon as the board was shown to them (docs/specifications/67-spec-session-board.md FR2; plan's approval of a look before it is drawn)  
**Signal**: check-cannot-fail — two tests looked for the exact text `class="board"`, which the page stopped writing when the board gained its layout classes, so they passed whatever was drawn, and the first check of the terminal button's place matched it anywhere on the card (session-dashboard/server/page-turn.test.ts, page-board.test.ts; audits 1 and 2) — recurs: docs/epics/65-01-epic-session-snapshot.md → Story 1 → check-cannot-fail (a test that stays green when what it guards is broken)  
**Signal**: evidence-overstated — the criterion on the repository's name cited a test of its place alone, and a must-not criterion took `existing` (docs/epics/67-02-epic-the-board.md Story 3; audit 1) — recurs: docs/epics/67-01-epic-snapshot-fields.md → Story 2 → evidence-overstated (evidence that claims more than it shows)  
**Audit**: pass (2026-12-26), 4 findings fixed  

**Acceptance Criteria**:

- On a server started with `HOME` a fixture home and `SESSION_DASHBOARD_PORT` a free port, whose sessions give every kind of card, a 200-character title with no spaces, four story cards in one repository and full-length replies: at 2560 px, 1440 px and 1000 px the columns stand side by side across the window's whole width, and at 400 px (an iframe of that width) they stack in the same order. At each width, light and dark, there is no horizontal scroll, nothing overlaps or is cut beyond FR4's `…`, and the console has no errors `[browser]`
  - Evidence: http://127.0.0.1:4791/, the checkout's `main.ts` on a fixture home of nine sessions; same-origin iframes of 2560, 1440, 1000 and 400 px, each light and dark, Quiet and `Show 1 more` opened, every card, part and column measured. 2560: needs 16–690, turn 702–1375, work 1387–2061, quiet 2073–2544; 1440: 16–387, 399–770, 782–1152, 1164–1424; 1000: 16–268, 280–532, 544–796, 808–984; 400: all 16–384, tops 78, 1090, 1554, 2018 in the same order. At all eight: 13 cards, no horizontal scroll, no overlap, nothing cut, no console error. Header: "9 live · 2 need you · 2 your turn · 4 stories" — red: n/a — browser-observed
- On that server with it stopped, the banner is across the top and the columns are visibly dimmed, light and dark `[browser]`
  - Evidence: http://127.0.0.1:4791/ with that server stopped, light and dark: "Not updating since Sat 00:43. Reconnecting…" from 16 to 1182 of 1198 px at the top, and the board at opacity 0.45 in both — red: n/a — browser-observed
- On the server installed with `/session-dashboard install --from` this checkout, `http://127.0.0.1:4777` shows every session of `~/.claude/monitor/sessions.json` once `[browser]`
  - Evidence: `node session-dashboard/server/cli.mjs install --from` this checkout, then http://127.0.0.1:4777/: "3 live · 1 story", its session cards' pids the three of `~/.claude/monitor/sessions.json`, each once; a plain `install` from the plugin cache afterwards, `status` naming 0.1.5 — red: n/a — browser-observed
- On fixture homes whose Needs you, Your turn or Working is empty: at 900 px and wider an empty Needs you keeps its full width, and another empty column, or a folded Quiet, narrows to its heading; below 900 px empty columns other than Needs you are left out. Taking an open page from 900 px to 899 px and back, with no snapshot between, switches the layout and Quiet's fold `[browser]`
  - Evidence: http://127.0.0.1:4792/, a fixture home with one long-quiet session, so Needs you, Your turn and Working are empty: at 2560 px needs 1325, turn 120, work 120, quiet 927 px; at 900 needs 348, turn 120, work 120, quiet 244, and with Quiet folded 472, 120, 120, 120; at 899 and 400 only "Needs you 0 Nothing needs you" and "Quiet 1". http://127.0.0.1:4791/ in an iframe taken from 900 to 899 and back: wide with Quiet open (2 cards), narrow with it folded (0), wide with it open — red: n/a — browser-observed
  - Evidence: `a wide board narrows an empty column and a folded Quiet, never Needs you; a narrow one leaves empty columns out`, session-dashboard/server/page-board.test.ts:56 [unit] — red: `+ 'needs'` with mutation of session-dashboard/page/index.html:410: Needs you narrowed too
- With nothing stored, Quiet is open when wide and folded when narrow; a click on its heading changes only that width's choice, and drawing the page without a click stores no choice. A stored `session-dashboard:view` with `quiet: []` and `all: true` changes nothing. Control: a page reading the old key opens every card `[unit]`
  - Evidence: `Quiet is open when wide and folded when narrow until its heading is clicked, which changes that width alone`, session-dashboard/server/page-board.test.ts:18; `drawing the page without a click stores no choice`, session-dashboard/server/page-board.test.ts:33 — red: `the narrow choice stands false !== true` with mutation of session-dashboard/page/index.html:159: one choice for both widths
  - Evidence: `what the old page stored changes nothing`, session-dashboard/server/page-board.test.ts:44; `control: a page reading the old key opens every card`, session-dashboard/server/page-board.test.ts:51 [control] — red: `+ [ [ 'Command', '/run' ] ] - []` with mutation of session-dashboard/page/index.html:482: the old key read
  - Evidence: `drawing the page without a click stores no choice`, session-dashboard/server/page-board.test.ts:33 [no click] — red: `+ { narrow: false, wide: true } - {}` with mutation of session-dashboard/page/index.html:411: a draw records the fold it shows
- The Quiet choices, the open cards, the repositories showing all their stories and All details are as they were after a new snapshot and after a reload `[unit]`
  - Evidence: `the Quiet choices, the open cards and the repositories showing all their stories are kept over a snapshot and a reload`, session-dashboard/server/page-board.test.ts:98 — red: `+ stories: 3 - stories: 5` with mutation of session-dashboard/page/index.html:496: the repositories showing all left out of the store
  - Evidence: `All details is kept over a snapshot and a reload`, session-dashboard/server/page-board.test.ts:112 [All details] — red: `0 !== 1` with mutation of session-dashboard/page/index.html:496: All details left out of the store
- Keyboard focus stays on the button or switch that had it across a redraw: a card's title and terminal button when its card changes column, `Show {n} more` as it becomes `Show fewer`, Quiet's heading and All details `[browser]`
  - Evidence: http://127.0.0.1:4791/, the focused element read after each redraw: `Show 1 more`, Return → "Show fewer", focused; Quiet's heading, Return → folded, focused; All details, Space → checked, focused; a card's title as its session went from idle to waiting (Your turn → Needs you) and its terminal button as it went to busy (Needs you → Working), each on the same card's new button — red: n/a — browser-observed
- While the event stream is down, the page shows a banner with the time it was lost, dims the columns, and draws with the clock held at that time: neither a tick nor opening a card 31 minutes later moves a card or changes a time, and a second stream error does not change the time lost. The next snapshot removes the banner and updates the board. Control: a draw on the running clock moves a card past its 30 minutes `[unit]`
  - Evidence: `while the stream is down the board says since when, is dimmed, and neither a tick nor a click moves a card or a time`, session-dashboard/server/page-board.test.ts:131 — red: `+ undefined - 'Not updating since Sun 16:07. Reconnecting…'` with mutation of session-dashboard/page/index.html:445: no stale banner
  - Evidence: `while the stream is down the board says since when, is dimmed, and neither a tick nor a click moves a card or a time`, session-dashboard/server/page-board.test.ts:131; `control: a draw on the running clock moves the card past its 30 minutes`, session-dashboard/server/page-board.test.ts:150 [control] — red: `+ 'quiet', 'quiet 34 min' - 'turn', 'finished 3 min ago'` with mutation of session-dashboard/page/index.html:155: the clock runs while disconnected
- An empty Needs you reads `Nothing needs you` when connected with `monitor` `running`, and not while disconnected, connecting, or with `monitor` `not-running` or `unreadable`, which show their messages in place of the board, as does a snapshot with no sessions. Control: a check on the empty column alone shows it `[unit]`
  - Evidence: `an empty Needs you says that nothing does only while connected with claude-monitor running and sessions live`, session-dashboard/server/page-board.test.ts:161 — red: `connected false !== true` with mutation of session-dashboard/page/index.html:415: the words left out
  - Evidence: `an empty Needs you says that nothing does only while connected with claude-monitor running and sessions live`, session-dashboard/server/page-board.test.ts:161; `control: a check on the empty column alone shows it while disconnected`, session-dashboard/server/page-board.test.ts:180 [control] — red: `disconnected true !== false` with mutation of session-dashboard/page/index.html:415: the empty column alone checked
  - Evidence: `the header before the first snapshot ("Connecting…") holds no summary and no board`, session-dashboard/server/page-turn.test.ts:264 [connecting] — red: `<div class="banner"><h2>Connecting…</h2></div><div class="board wide ">` with mutation of session-dashboard/page/index.html:450: the board drawn under Connecting…
  - Evidence: `claude-monitor not running, and no sessions, show their messages in place of the board`, session-dashboard/server/page-turn.test.ts:278 [no sessions] — red: `No live sessions` with mutation of session-dashboard/page/index.html:455: the board drawn under the message
- With one session and four story cards in Needs you, one of them hidden, and two sessions in Your turn of seven, the header reads `7 live · 1 needs you · 2 your turn · 4 stories`, the Needs you heading 5, and the tab's title starts `(1)`; with story cards alone the title has no number and the header no `need you` part. Control: a title counting the heading's cards reads `(5)` `[unit]`
  - Evidence: `the header counts sessions by column and stories apart, and the tab only the sessions that need the user`, session-dashboard/server/page-board.test.ts:192 — red: `+ '7 live · 1 needs you · 2 your turn' - '7 live · 1 needs you · 2 your turn · 4 stories'` with mutation of session-dashboard/page/index.html:427: the stories left out when a session waits
  - Evidence: `the header counts sessions by column and stories apart, and the tab only the sessions that need the user`, session-dashboard/server/page-board.test.ts:192; `control: a title counting the heading's cards gives another number`, session-dashboard/server/page-board.test.ts:207 [control] — red: `+ '(5) Sessions' - '(1) Sessions'` with mutation of session-dashboard/page/index.html:464: the title counts the heading's cards
- The page loads nothing from another origin: `session-dashboard/server/page.test.ts` passes with its body unchanged `[unit]`
  - Evidence: `the served page is page/index.html and loads nothing from another origin`, session-dashboard/server/page.test.ts:54 — red: `+ [ '@import https://fonts.example/f.css' ] - []` with mutation of session-dashboard/page/index.html:7: a style sheet imported from another origin
  - Evidence: `control: a copy of the page with an external stylesheet link, script or import fails the check`, session-dashboard/server/page.test.ts:61 [control] — red: `+ 'src //cdn.example/y.js'` with mutation of session-dashboard/page/index.html:594: a script loaded from another origin
- Every card opens with its repository's name, the largest and heaviest text on it: on a session's card before the branch and the title, with the terminal button beside it, and on a story's card before its kind, reference and title, which no longer repeat it `[unit]`
  - Evidence: `every card opens with its repository, a session's before its branch and title and a story's before its kind`, session-dashboard/server/page-board.test.ts:67 — red: `The input did not match /^work\/api\s*main\s*Session 1/: 'Session 1 work/api main Session 1'` with mutation of session-dashboard/page/index.html:251: the title put before the repository
  - Evidence: `the repository's name is the largest and heaviest text of a card, with the terminal button beside it`, session-dashboard/server/page-board.test.ts:75 [size] — red: `11 is larger than 13.5,11,12.5,11.5,11,12,11.5,11.5` with mutation of session-dashboard/page/index.html:99: the name at 11 px
  - Evidence: `the repository's name is the largest and heaviest text of a card, with the terminal button beside it`, session-dashboard/server/page-board.test.ts:75 [weight] — red: `500 is heavier than 500,600,600,500` with mutation of session-dashboard/page/index.html:99: the name at weight 500
  - Evidence: `the repository's name is the largest and heaviest text of a card, with the terminal button beside it`, session-dashboard/server/page-board.test.ts:75 [button] — red: `The input did not match the regular expression /<div class="card-top">\s*<div class="place"><span class="repo"(?:(?!<\/div>).)*<\/div>\s*<button class="icon"/s` with mutation of session-dashboard/page/index.html:252: the button put under the top line

### Wide and narrow
**Task**: 3.1  
**Description**: Layout across the window's width (today's `main` stops at 1440 px), the Quiet button and empty columns. After the browser checks a plain `/session-dashboard install` returns the server to the cache, also when a check fails  
**Status**: Complete

### What the page keeps
**Task**: 3.2  
**Description**: The new storage key, restore, and focus  
**Status**: Complete

### Stale and empty
**Task**: 3.3  
**Description**: Banner, dimming, the tick while disconnected, messages, header and title  
**Status**: Complete

---
