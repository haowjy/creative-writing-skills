---
name: draft-separately
description: >
  Load when making risky, uncertain, or competing changes — such as unapproved
  rewrites of settled prose, competing takes, speculative bulk plans or lore,
  or autonomous loops — to keep them in a separate draft apart from settled
  pages. Skip for research, notes, decided canon, and specific changes the
  author asked for directly.
model-invocable: false
user-invocable: false
metadata:
  type: reference
---

# Draft Separately

Keep risky, uncertain, or competing changes apart from settled pages so the
author can compare, pick, or discard them without untangling them from finished
work.

- **Draft only what is uncertain or competing.** Research, working notes,
  outlines, inline comments, decided canon, and specific changes the author
  asked for go straight in. Don't update settled `kb/` canon from an unaccepted
  chapter until the author accepts it.
- **Give each competing take its own draft** (with any outline or memory entries
  written for that take), and tell briefed writers and reviewers which draft to
  read or write — keeping intent-revealing draft names out of blind `reader-sim`
  briefs.
- **In Meridian Flow:** use Flow's native drafts, never draft files in Scratch.
- **On disk:** keep drafts out of the live tree (in the work directory, a
  gitignored scratch folder, or a git branch/worktree — never untracked at a
  code repo's root), write relative links for the real destination path, and
  preserve any edits the author made to the real file when moving an accepted
  draft in.
