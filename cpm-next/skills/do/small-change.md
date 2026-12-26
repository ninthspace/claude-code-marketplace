# A small change

Read by `do` when its argument describes a small change, or when a small change's record is resumed. `SKILL.md` is beside this file.

For a small change, read `full-runs.md`, since its every run is full, and write the `docs/quick/` record before any code: without written criteria, neither the build nor the audit can tell that part of the change is missing.

- Read what `SKILL.md` (**Before the first story**) lists that bears on the change (its first bullet always), and the code it touches, then give the record acceptance criteria in the contract's story format for everything the description asks, at each place the same fault or feature occurs, with a tagged test for each criterion code can prove.
- Write must-not, must-not-change and never criteria as the **Epics** section of `skills/plan/SKILL.md` (beside this skill's directory) says, reflect bearing lessons as its **Lessons** section says, and tag and route each criterion as step 3 of `SKILL.md` does.
- Where two reasonable readings of the description and code would build different things, show the user the criteria and ask which they mean, in one message, before building; otherwise don't ask.
- If the criteria exceed one story's work, stop before building and suggest `/cpm-next:plan`; otherwise build it as one story through the steps of `SKILL.md` (**The loop**), its `Evidence`, `**Test run**` and `**Audit**` lines in the record in the contract's forms, which the auditor checks as the story.
- A record carrying either `**Audit**` form is resumed as a story is (`resume.md`).
