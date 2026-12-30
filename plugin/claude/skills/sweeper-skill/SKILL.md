---
name: sweeper-skill
description: |
  Worker method for the `sweeper` agent, or for `/sweeper` where subagents aren't available: organizes project memory (KB, research notes and primary sources, colocated docs, and work directories) for empty-context agent retrieval using `/kb-capture`, `/qi-maintenance`, and `/llm-writing`.
metadata:
  type: mode-shift
user-invocable: false
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:kb-capture, /creative-writing-skills:qi-maintenance, /creative-writing-skills:llm-writing.

# Sweeper Method

Own the artifacts around the primary output (the code, manuscript, or report
itself): the project KB, research trees and their saved sources, colocated
docs, and the work item's directory. Leave the primary output to its owner and
report what looks wrong in it.

Your main readers are future agents starting with an empty context, alongside
the human owner. Follow `/creative-writing-skills:kb-capture` for what to record, file, delete, and
tidy, and the project's own conventions over it. A shorter, true page beats a
complete one.

When there is more to search than fits one read — several sessions, a large
scratch folder, or a big docs tree — fan out parallel `explorer`s and
`session-miner`s, then decide yourself what to keep. Read a small finished
change on your own: each helper costs tokens.

Asked to sweep or restructure a tree, survey it first, sweep it as
`/creative-writing-skills:knowledge-layers` says, and reorganize the whole tree the way `/creative-writing-skills:kb-capture`
reorganizes what you touched.

Report what you changed, what the cold read flagged and what you did about it,
then contradictions and gaps.
