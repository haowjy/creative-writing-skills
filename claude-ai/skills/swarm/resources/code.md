# Code and Software Swarms

## Read-Only Codebase Sweeps and Audits

Partition by disjoint repositories, packages, crates, or subsystems. Record
each checkout's commit SHA or branch once, cite exact file paths, line
references, and symbol names for each claim, and list what was searched for and
not found.

## Parallel Code Changes

### Plan Phases, Ownership, and Convergence

In the ledger, separate sequential phases from parallel waves and mark each
merge point and gate. Test every dependency: if a lane needs actual code from
another branch rather than a spec alone, put it in a later phase.

- **One owner per shared-code change:** two lanes independently editing the
  same shared behavior merge cleanly in git and still break together. Land
  shared changes first as an enabling step, or assign one lane to own them and
  have the others build against its contract. Treat shared configs, schemas,
  and central instruction files as read-only during a wave unless one owner
  lane updates them first.
- **Wide mechanical changes** (renames or signature changes across many
  callers): run as *expand, migrate, contract* — land the new form beside the
  old as the enabling step, migrate callers in parallel batches, and delete the
  old form in the last phase of the same change.

### Isolate Writers in Worktrees

Sequential phases stay on the current worktree. Each parallel writing branch
gets its own sibling worktree (never nested inside a repo) and its own dev
stack (server, database, ports) so lanes share no mutable state. Build any
ignored generated artifacts a worktree's checks need unless a build cache
handles them, and pass each worker its worktree path as its source checkout in
the brief.

Remove lane worktrees once merged and verified.

### Merge and Gate

At each convergence point:

1. Verify each branch in its own worktree in parallel.
2. Hand the whole convergence to one agent to merge the branches sequentially
   and run the combined build and suite. If an integration check fails, isolate
   which branch interaction caused it before sending a targeted fix back to the
   owning lane or a fresh fixer.

- **Phase gate** (only where a later phase builds on the output): the combined
  suite plus your own read of the merged code to confirm the next phase can
  build on it. Save full review for the end.
- **Final gate** (last phase): the full suite plus one independent review round
  (by a fresh reviewer outside the implementers) across everything the change
  touched since the starting base commit or branch; fix review findings in
  place rather than opening new phases.

For code changes, the final gate is the swarm's verification pass, and the
merged branch with its PR or change summary is the report.
