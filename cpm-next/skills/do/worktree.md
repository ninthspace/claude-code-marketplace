# Worktree mode

Read by `do` when it runs with `--parallel` or `--parallel check`, or when unblocked stories that share files or runtime state are waiting to be built. `SKILL.md` beside this file defines the terms used here (the isolated suite, the red pass).

With `--parallel`, unblocked stories are built together even when they share files, each subagent in its own git worktree (the Agent tool's `isolation: "worktree"`), merged by the lead. Worktrees isolate files, not the running app, its domains, real databases, webhooks or third-party services, so these stories still run one at a time, after the batch:

- one that depends on another story in the batch;
- one that changes a dependency lock file, `.env` or shared config;
- a migration that changes a table another story in the batch uses;
- one whose criteria need the running app: a `[browser]` criterion, a browser check, Dusk, a real webhook or a third-party call.

Run at most three at once. A worktree starts from the last commit, so commit the run's own work before each fan-out. If the tree holds changes this run didn't make, don't use worktree mode: say so, and build one at a time.

A worktree's test results count only if the suite is isolated (see **Scratch directories and isolation**), outbound HTTP is faked with stray requests prevented (`Http::preventStrayRequests()`), queues and mail are faked, and no build output the checkout lacks is needed (in Laravel, Vite's manifest, unless tests call `withoutVite()`). Otherwise the subagents write code only, and the lead makes the batch's run after merging, as `SKILL.md`'s parallel rules give.

Each subagent's prompt adds:

- Read the contract and `shared/test-runs.md` (the lead gives their absolute paths) to find the story's targeted set and whether it closes its spec (the lead takes its deferred full run, as `full-runs.md` gives); when the worktree's results count, it takes its targeted run, as any other story does, in the foreground; a run that reaches the foreground limit is left to the lead's run after merging (`watch.md`).
- Set up the worktree first. Install dependencies from the lock file (`composer install`, `npm ci`); never symlink `vendor/` or `node_modules/`, since Composer's autoloader would then load the lead's code. Copy from the lead's checkout the gitignored files its tests need (`.env`, local settings), pointed at test resources.
- The `do` overlay rules whose `**Step**` is a build step (the contract's **Overlays**).
- Count your own edits and run the simplifier as `SKILL.md` step 2 says, before the red pass and the commit.
- Reds on process-wide state (import cache, globals, environment, files): taken alone in fresh processes and in the targeted run, naming both; passing there abandons the pass; retake held reds.
- Step 2's design reference rule: build only parts the story's criteria cover; if leaving out later stories' parts breaks a criterion, stop; report it as one you can't meet.
- Start no server, run no migrations or seeders against a real database, call no real service, and leave the epic doc alone.
- When the worktree's test results count (above), take the story's red pass (step 4), with the reds the contract's **Reds a criterion takes** gives each criterion, before committing: its directory is at the same path in the main repository's common directory, with the worktree in its `tree` file, and it is gone when the commit is made. Otherwise write code only; the lead takes the pass after merging.
- Commit the story on the worktree's branch, and report the branch, the files changed, the tests run with their output, what proves each criterion, each red the contract gives each test-proven one, the `Applied:` line for each of those overlay rules it applied, and the failures it met (a test failing for a reason it can't explain, a criterion it can't meet, a wording fix it made), for the lead to record as signals. The lead writes the `Evidence` lines.

The lead merges the branches in story order with `git merge --no-ff`, so each story's merge commit, against its first parent, is that story alone for its audit. After resolving a conflict, it maps each file the resolution changed `→ deferred full run` on both stories' lines (`test-runs.md` **The targeted set**), runs both stories' targeted sets again, with no full run for the conflict, and retakes each red whose files the resolution changed. The lead's run after merging is the targeted union `SKILL.md`'s parallel rules give, and it is the one handed to each audit. In a worktree batch whose stories share files, a sibling's fix to a shared file gives the other story a whole-story audit. It removes each worktree and its branch once the story is merged.

`--parallel check` reports the unblocked stories in scope, the batches worktree mode would form and why any story stays out, whether the suite is isolated (citing the config lines that show it), and the setup each worktree would need.
