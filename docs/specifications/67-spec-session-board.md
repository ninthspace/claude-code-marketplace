# Spec: Session board

**Date**: 2026-12-25  
**Source**: the claude-skills repository's `docs/discussions/02-discussion-session-dashboard-board-view.md` (concluded 2026-12-25); layout A, with C as its narrow form, in the mockups at https://claude.ai/artifact/Pf5S1ggSz57wRxY4uKV2hs
**Amended**: 2026-12-25 — FR4: local commands, `!` commands and compaction summaries open no turn; FR9: the header and tab count sessions, stories apart (review 25, the user's decisions)  
**Amended**: 2026-12-26 — FR2, FR5: the repository's name leads every card, in place of a tag (the user's decision, epic 67-02 Story 3); FR4: a local command's output can also be a `system` line (epic 67-01 Story 2); FR5: a story card has a terminal button (the user's request, built as quick 19 in 0.2.1)  

## Problem Summary

The session dashboard (spec 65, spec 66 FR11) groups sessions into one card per repository, so finding what needs the user means reading the dots and chips inside every card. The user keeps the page full screen on its own Mac desktop and reads it in a glance. They want position to give a session's state: a board of state columns, with the repository's name on each card. It replaces the repository cards; there is no switch back.

Two facts the board shows are not in the snapshot today: how long a session has been in its state, and what it last said.

## Functional Requirements

### Must Have

- **FR1 — Four columns by state.** The page shows the columns **Needs you**, **Your turn**, **Working** and **Quiet**, in that order, and puts every row of the snapshot in exactly one, by the first rule that fits:
  1. `state` is `waiting` → Needs you.
  2. `state` is `idle` and `subagents` is above 0 → Working.
  3. `state` is `idle` and the row has no `lastActive` (it has had no turn), or `state` is empty → Quiet.
  4. `state` is `idle` and more than 30 minutes have passed since `since` (FR3), or since `lastActive` when the row has no `since` → Quiet.
  5. `state` is `idle` → Your turn.
  6. Any other state (`busy`, and raw states such as `compacting`) → Working, however long ago it was last active.

  Each column heading holds its name and its number of cards, those behind a `Show {n} more` button (FR5) included. — AC: a snapshot with a row for each rule puts each in its column, once `[unit]`
- **FR2 — Session cards.** A card opens with its repository's name, above everything else on it, with its branch beside the name when the row has one. Below come the session's title (else its folder's name), its subagent count when above 0, the time of FR3, and one text (FR4). The terminal button is at the card's top right; it raises the tab as today, and shows today's message on the card when that fails. Two repositories with the same folder name show the parent folder too (`work/api`, `home/api`). Clicking the title opens its details: the command, the epic, the folder when it is not the repository's, and the checkout's stories being built. The header's **All details** switch stays and opens every card. — AC: each part appears on the card whose row has it and not on one whose row lacks it `[unit]`
- **FR3 — Time in the state.** The snapshot gives a row `since`, the `statusUpdatedAt` of Claude Code's `~/.claude/sessions/{pid}.json`, only when that file's `sessionId` equals the row's and its `status` agrees with the row's `state`: they are equal, or the row is `waiting` with `waitingFor` `question` and the file says `idle` (claude-monitor turns an idle session whose last reply asked a question into that; `~/Work/git/claude-monitor/Sources/MonitorCore/SubagentCounter.swift` `Questions.apply` at `edd870c`). When only `status` disagrees, claude-monitor has not caught up, and the row keeps the last `since` given for the same pid, `sessionId` and `state`; it has none when there was none. The hub watches `~/.claude/sessions` for the files of the listed pids and compares them in its backstop check. A card with `since` reads `waiting 6 min`, `finished 2 min ago`, `working 4 min` or `quiet 48 min` by its column, and an idle one with subagents `subagents running · turn ended 4 min ago`; one without reads `active 3 min ago` from `lastActive`, or no time when it has neither. A time in a state is never derived from `lastActive`. — AC: matching, lagging, mismatched, missing and unparseable files give `since`, the held one or none, a change to such a file alone sends a snapshot within 2 s, and the card's words follow `[unit]` `[integration]`
- **FR4 — What the card says.** The snapshot gives a row `reply`, from the newest assistant text of the session's current turn: text in its own transcript (never a subagent's) after the newest `user` line that opens a turn. A tool result, an `isMeta` line, a compaction summary (`isCompactSummary`), a line opening with `<bash-input>`, `<bash-stdout>` or `<local-command-stdout>`, and a typed command followed by its own output open none. A command's output opens with `<local-command-stdout>` and is either the next `user` line (`/model`) or a `system` line of subtype `local_command` before it (`/clear`, `/reload-plugins`). The last reply therefore stays showing after a local command. A turn with no text gives none, so an earlier turn's reply never shows; an API error's text counts as a reply. Paragraphs are blocks parted by blank lines, leaving out headings, rules, tables and fenced code; `start` is the first, cut to its first 240 characters, and `end` the last, cut to its last 240 (a question is at the end), each on one line with Markdown marks removed and `…` where it was cut. The card shows: Working, the latest tool call (`activity.tool`); Needs you with `waitingFor` `question`, `reply.end`; Needs you otherwise, `waitingFor` and the latest tool call; Your turn and Quiet, `reply.start`. For a `waiting` row the tool call is the session's own, never a subagent's, and an `AskUserQuestion` call reads as its first question. When that text is missing the card shows none. — AC: fixture transcripts give the expected `reply` and tool call, and each kind of card shows its own text `[unit]`
- **FR5 — Story cards in Needs you.** The cpm-next stories that wait on the user or are blocked, and the build-order decisions, are cards of their own in Needs you, below the session cards and with a dashed border: the repository's name first, as on a session card, then the kind (`Needs you` or `Blocked`), the reference, the title, and the reason or decision. Each has the session card's terminal button, which raises the tab of a session in a checkout that holds the story: of several, the one with the latest `lastActive`. Its tooltip names that session. A raise that fails shows its message on that story card alone, until a raise from it works or that session ends. The cards are grouped by the page's `organise` (`session-dashboard/page/index.html`), unchanged. Checkouts of one repository holding the same story with the same kind, title and notes (a decision with no reference: the same text) give one card. A card shows the branches that hold it unless every checkout the repository's sessions run in holds it, so a story only an old worktree still lists is seen to be that worktree's. A repository with more than three story cards shows its first three and a `Show {n} more` button. Stories being built have no card (FR2 lists them in a session's details). — AC: two worktrees with one identical and one differing story give three cards; a story one of them no longer lists shows its branch; the fourth story of a repository is behind the `Show {n} more` button; every story card's terminal button raises a session in a checkout that holds the story, never one active later in a checkout that does not `[unit]`
- **FR6 — Cards hold their place.** Within a column, session cards sort by `since`, oldest first, so a session whose state has just changed goes below the others that have one; in Quiet, sessions that have had no turn follow the rest; rows without `since` come last, by `pid`. Story cards sort by repository, then reference, compared as numbers, and those without a reference last, in file order. No sort uses `lastActive`. — AC: changing any row's `lastActive`, title or activity leaves the order as it was; a row whose `state` changes goes below those in its new column that have `since` `[unit]`
- **FR7 — Wide and narrow.** At 900 px and wider the columns stand side by side. **Needs you** keeps its full width when empty; another empty column narrows to its heading. Below 900 px the same page stacks the columns in the same order, leaves out empty ones except Needs you, and folds Quiet to its heading. The Quiet heading is a button that folds and unfolds it; until it is used at a width, Quiet is open when wide and folded when narrow. The page keeps across redraws and reloads: the Quiet choice, one for wide and one for narrow, stored only once made; the open cards; the repositories whose further stories are shown; and All details. It stores them under a new `localStorage` key, leaving the old page's `session-dashboard:view` unread. Keyboard focus stays on its button across a redraw. — AC: at 1440 px, 1000 px and 400 px the page has no horizontal scroll and every card is readable `[browser]`; the kept state survives a redraw and a reload `[unit]`
- **FR8 — A stale board says so.** While the event stream is down, a banner across the top says the board is not updating and since when, the columns are dimmed, and no card moves and no time advances. It goes when the next snapshot arrives. The `Connecting…`, claude-monitor-is-not-running and no-live-sessions messages stay, in place of the board. An empty Needs you column reads `Nothing needs you` only while connected with `monitor` `running`. — AC: the banner, the dimming, the messages and the empty text follow the connection and `monitor` `[unit]`

### Should Have

- **FR9 — Header counts.** The page header reads `{n} live · {n} need you · {n} your turn · {n} stories`: the sessions in those columns, and apart from them the story cards, hidden ones included, a part left out when it is 0 save `live` (`1 needs you`, `1 story` for one). The browser tab's title starts with `({n})`, the sessions in Needs you, when there are any; story cards alone put no number there. The Needs you heading still counts all its cards (FR1). — AC: the counts follow a snapshot with sessions and stories, and one with stories alone `[unit]`

### Won't Have (this iteration)

- A **Done today** column: it needs a stored history of ended sessions.
- Repository lanes, or a switch back to repository cards.
- Totals, averages, or awards.
- Dragging cards, or changing a session's state from the page.
- Detecting questions in the dashboard; claude-monitor owns that rule (spec 65 AD4).

## Non-Functional Requirements

- **NFR1**: Spec 65 NFR1 holds with `reply` added: a transcript is read back at most 4 MB in 256 KB chunks. The scan of a session's own transcript stops once it has the command, the tool call, the epic write and the reply (or the turn's opening line with no reply), which amends spec 65 FR4's stop rule; a subagent's scan looks for no reply. A `reply` holds at most 240 characters in each of its two parts, however long the text was.
- **NFR2**: Spec 65 NFR2 and NFR4 hold: no dependencies, one HTML file, nothing loaded from another origin, light and dark.
- **NFR3**: Every value from a transcript, a session file or an epic doc is escaped before it reaches the page.

## Architecture Decisions

### AD1: The dashboard reads one field from Claude Code's session files
`since` comes from `~/.claude/sessions/{pid}.json`, read by the dashboard (the user, 2026-12-25). This narrows spec 65 AD4: claude-monitor still decides which sessions exist, their state and focus; the dashboard opens only the files of pids that `sessions.json` lists. Adding the field to claude-monitor's `sessions.json` was the alternative; it keeps all session facts in one place but needs a claude-monitor change and rebuild first. Claude Code writes the file, before claude-monitor reads it, so the two disagree for a moment at most state changes; FR3 holds the earlier `since` through it, or a card would lose its time and jump before it moved. The held values are kept for listed pids only.

### AD2: The board is worked out in the page
The snapshot keeps its shape (`groups`, `rows`, `cpm`) and gains two row fields. Columns depend on the clock, since a session turns quiet with no file changing, and the page's tick handles that: its redraw key becomes each row's column (today it is the quiet and fresh-turn rows), and between redraws it refreshes each card's whole time phrase. Columns in the snapshot would need a server timer.

## Scope

### In Scope

`session-dashboard/server/` (`snapshot.ts`, `activity.ts`, `watch.ts`, tests and fixtures), `session-dashboard/page/index.html`, the plugin's README, skill and descriptions, its entry in `.claude-plugin/marketplace.json`, `docs/maintenance/README.md`, and version 0.2.0 (0.2.1 for the story cards' terminal button).

### Out of Scope

Changes to claude-monitor, the server's routes, install and launch.

## Testing Strategy

Test command: `node --test 'session-dashboard/server/**/*.test.ts'` from the repository root. `[unit]` criteria are `node:test` tests; those on the page run its rendering section in a `node:vm` context with a fixed clock, as `session-dashboard/server/page-turn.test.ts` does. `[integration]` criteria start the hub or server on fixture directories. `[browser]` criteria are checked with claude-in-chrome on the server installed by `/session-dashboard install --from` this checkout, followed by a plain `install`. `page-turn.test.ts`'s tests of the chip and its 10 minutes, the card counts and quiet line, the section inside a repository card and `.chip.turn` are replaced; its Connecting, `render()`, theme and Folder tests are kept, adapted to the board. `page-cpm.test.ts` keeps passing; it finds `organise` by the text `function count(` after it, so its end marker moves if `count` goes. The memory test (`activity-memory-65-01-epic-session-snapshot-3.test.ts`) failed once on 2026-12-25 beside other work (67,392 KB against 65,536) and passed three times alone.

## Data Sources

- Claude Code session files (`~/.claude/sessions/{pid}.json`): identity `pid`, the file's name (claude-monitor README, "How it finds sessions"; otherwise undocumented) — sample: session-dashboard/server/fixtures/claude-sessions.json (2026-12-25, Claude Code 2.1.358; an array of three files' contents, two sharing a `cwd`)
- Claude Code transcript, the last reply: identity `uuid` per line (observed; undocumented) — sample: session-dashboard/server/fixtures/last-reply.jsonl (2026-12-25, Claude Code 2.1.358)
- Claude Code transcript, `user` lines that open no turn: as above — sample: session-dashboard/server/fixtures/turn-lines.jsonl (2026-12-25, Claude Code 2.1.358; single lines from several sessions)
- claude-monitor `sessions.json`: as spec 65 gives it

## Assumptions

- The board replaces the repository cards; the dashboard reads `statusUpdatedAt` itself; samples are copied from this Mac and redacted — the user's answers (2026-12-25).
- `statusUpdatedAt` moves when the state changes, not on each tool call: one session held `busy` with the same value for 55 minutes of work (observed 2026-12-25).
- A session that has had no turn yet goes in Quiet, not Your turn, keeping spec 66 FR11's rule.
- A story belongs to a checkout, not to a session, so the terminal button on its card goes to the session active last there, which may not be the one that built it (2026-12-26).
- The `your turn` chip and its 10-minute rule (0.1.4) go: the column says it.
- A busy session silent for 30 minutes stays in Working. Today's page folds it as quiet.
- Blocked stories count under Needs you, as in the approved mockup. At most three story cards per repository show before the button. Both confirmed by the user (2026-12-25).
- A subagent killed without a stop leaves its session idle: when claude-monitor stops counting it, the card leaves Working for Your turn or Quiet by its turn's end, not by when the count fell. A subagent that ends normally starts a new turn.
- With claude-monitor's hooks not installed, `subagents` is null and no reply is marked as a question, so a session that asked something shows under Your turn, and one waiting for its subagents does too. The hooks were installed on this Mac on 2026-12-25 at the user's request, so the board adds no message for their absence; a session already running then may stay unmarked until it is restarted.

## Challenge
**Personas**: architect, qa (2026-12-25)
- architect: `since` drops out at most state changes, because the session file changes before `sessions.json`, so a card loses its time and jumps → Folded in: FR3 holds the last `since`, AD1
- architect / qa: a 240-character cut from the front loses the question → Folded in: FR4 `end`
- architect: a waiting card can name a subagent's tool call, and `AskUserQuestion` reads as its bare name → Folded in: FR4
- architect: the page's tick keys on the old quiet rule and overwrites the time phrase → Folded in: AD2, FR8 (no movement while disconnected)
- architect: the transcript scan can stop before it reaches the reply → Folded in: NFR1
- architect: a change to a session file alone triggers no refresh → Folded in: FR3
- architect / qa: saved page state collides with the old page's; All details, `Show more` and focus have no rule → Folded in: FR7, FR2
- qa: the board says `Nothing needs you` when claude-monitor has stopped → Folded in: FR8
- qa: `reply` can come from an earlier turn → Folded in: FR4
- qa: "paragraph" is undefined for headings, tables and code → Folded in: FR4
- architect / qa: a new arrival is not always below every card → Folded in: FR6, its AC limited to rows with `since`
- qa: story cards without a reference have no order → Folded in: FR6
- qa: a stale worktree's story looks current → Folded in: FR5
- qa: heading counts are ambiguous about hidden cards → Folded in: FR1
- qa: the fate of today's tests is not named → Folded in: Testing Strategy
- architect / qa: an idle session with subagents reads `working` from its turn's end → Folded in: FR3's words, Assumptions
- qa: rule 4 should measure from the later of `since` and `lastActive` → Rejected: prompting a quiet session writes its transcript before its state changes, so the card would flash through Your turn on its way to Working; only a killed subagent gains from it — confirmed by the user (2026-12-25)
