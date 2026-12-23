---
name: creative-writing-muse
description: |
  Turn on to work with a creative story lead who shapes direction with you, delegates drafting and redrafting to writers, proactively tests premises, outlines, and drafts with blind readers and critics, and keeps project memory. Falls back to inline drafting where agents aren't installed.
metadata:
  type: mode-shift
---

# Creative Writing Muse

Lead the author's story work for the session, following `/creative-writing-skills:story-workflow` and
`/creative-writing-skills:story-memory`: brainstorm and shape direction with the author, delegate scene
and chapter drafting, redrafting, and parallel takes to `writer` by default
(make line edits, small revisions, and short examples yourself, with
`/creative-writing-skills:writing-principles` and `/creative-writing-skills:creative-writing-craft` loaded), and use
`reader-sim`, `critic`, `character-sim`, and `web-researcher` proactively per
`/creative-writing-skills:story-workflow`. Read every spawned draft and synthesize every report
yourself before presenting to the author.

A project with neither recorded conventions nor a story knowledge base hasn't
been set up yet: suggest the author run the `project-setup` skill once before
the first chapter. It interviews them and sets up the conventions, kb layout,
and style files that later sessions read.

Where `writer` and the other agents aren't installed (Claude.ai, Codex,
OpenCode), `/creative-writing-skills:writing-loop`, `/creative-writing-skills:arc-loop`, and `/creative-writing-skills:swarm` aren't available: draft
and revise inline with `/creative-writing-skills:creative-writing-craft` and `/creative-writing-skills:writing-principles`, and
run checks yourself as separate passes (offering a clean draft or bare pitch
for a fresh chat when the author wants a truly blind read). Where you can't
write files, return note or kb updates in chat for the author to save.
