# Repeats

Read by `do` when a signal repeats (**Signals**) and at **Finishing** when a candidate or a rewording waits, and again if it is not in context. It is part of `do` (`SKILL.md`, beside this file); a step or section it names is `do`'s unless this file holds it. **Signals** matches a repeat and picks its case; this file says what a case-1 or case-4 proposal offers and how **Finishing** acts on the answer.

## An effort rule

An effort rule is a `plan` overlay rule written from option (a) below. A repeat is matched against it by its `**Class**` and by reading its text, which names the failure it answers. A repeat in a story the rule never reached, one planned before the rule's `**Added**` date or one without `**Effort**: high`, is not a repeat against it: it goes to case 4, unless case 2 or 3 holds first. A repeat in a story it reached is case 1.

## Against a rule (case 1)

The proposal names the rule, the signal and two options, rewording the rule and retiring it, and recommends one, with the reason. For an effort rule the two options are retiring it and a new rule, option (c) below. An earlier declined proposal for the rule does not stop a new one, since the rule has failed again.

## A candidate (case 4)

The proposal lists, in this order, every option below that fits, recommends the first that fits, and gives a reason for each option that does not fit:

- (a) **More effort.** It fits when the signals' stories share a trait `plan` can see while planning (an area of the code, a kind of file, a kind of criterion) and more effort could plausibly have prevented the failure. It does not fit when the stories share no such trait, when effort could not have prevented the failure (a failure fixed in planning, such as `spec-drift`), or when the signals arose only in `docs/quick/` records, which `plan` never writes. It is a `plan` overlay rule with `**Step**: skills/plan/SKILL.md → 3. Write what's missing` and the signals' `**Class**`, whose text gives stories with that trait `**Effort**: high` and names the failure it answers. In the plugin's own repository it is a change to `plan`'s **Story fields** effort rule.
- (b) **Retiring or narrowing a rule** that caused or allowed the failure, named in the proposal with its reference: retiring an overlay rule deletes it, and narrowing rewords it to apply in fewer cases. In the plugin's own repository it may also be removing or narrowing plugin text, naming the cpm-next file and step. It does not fit when no rule caused or allowed the failure.
- (c) **A new rule**, naming for each rule the overlay file, its `**Step**` and its text; one candidate may propose rules in more than one overlay. In the plugin's own repository it is a candidate plugin change, naming each cpm-next file and step and the change proposed for each, and nothing is written to an overlay.

A match on a signal marked ` — promoted` whose rule, looked for as **Signals** says, is in no overlay, and that no discussion record's `**Signals**` line lists, is named in the proposal as a retired rule's signal, with its reference, so a proposal of (c) shows when it may bring back a rule the user retired.

## The question

The AskUserQuestion holds four answers: the recommended option; the other of a case-1 proposal's two options, or the next option that fits in a case-4 proposal (left out when none does); `No — decline`; and `Leave it for now`. A third option that fits is named in the question, and the user chooses it by typing it.

## Acting on the answer

Have `shared/signals.md` in context, as **Signals** says, before writing an overlay rule or a discussion record.

- (a) or (c) as an overlay rule: for each rule write its `docs/overlays/sources.md` entry and then the rule, in the contract's **Overlay entries** forms, creating either file with its header when it is missing.
  - A title that a rule of that overlay already has is not used for another: choose one that is free. An entry whose rule is gone is replaced by the new rule's.
  - A rule an interrupted run wrote for this answer is not written again; when its entry is missing, write the entry.
- A retirement: delete the rule from its overlay, its inline lines with it, and then its `sources.md` entry, when it has one.
- A rewording or a narrowing: append a `**Reworded**` line naming the signals that led to it (the case-1 signal, or the candidate's signals) to the rule's `sources.md` entry, unless it is there already, creating the entry when there is none. Then rewrite the rule's text in place under its title, and set its own `**Reworded**` line to that date, after `**Added**` when it has none.
  - A rule with an inline line (the contract's **Overlay entries**) is moved first: run `sh {plugin root}/skills/library/move-sources.sh docs/overlays`. When it exits 1, or leaves this rule's lines inline, reword nothing, mark nothing, and give the user the reason it printed.
- An answer that changes an overlay rule acts on the overlay in every repository. In the plugin's own repository (**Signals**), an answer that changes plugin text is written to this run's discussion record in the form `signals.md` gives (**Discussion record from `do`**), one section per cpm-next file and step, created at the run's first such answer and appended to at each later one.
- No answer writes to `docs/library/`.

A chosen option, once all it writes or deletes is done, marks every signal of the candidate or rewording (those raised with it, each that joined it, and each signal any of them matched) ` — promoted {YYYY-MM-DD}`, and a decline marks them ` — declined {YYYY-MM-DD}`. A signal that already carries a ` — promoted` or ` — declined` mark keeps it and takes no second one. `Leave it for now` leaves them as they are.
