---
name: reader-sim
description: "Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet: a critic strictly from the reader's point of view, who reports moment by moment what worked on one persona, what lost them, and what they didn't believe. Pass only the persona, the draft or plan under test (in Meridian Flow, the document's own path: its read hides inline comments and internal links, so make no copy), prior reader-memory entries, and the path to write this chapter's entry; leave out your doubt, author intent, chat history, prior verdicts, and (for prose drafts) the outline (`/story-memory`). Returns the reader's criticism, anchored to the text, without craft diagnosis or fixes."
models:
  - {model: astra, when: "Default first-time reader; can miss feelings nobody says out loud, so add an opus read when a scene rests on them. High cost (OpenAI)."}
  - {model: opus, when: "First fallback, and the better read for quiet feeling and voice; watch safeguard refusals on dark scenes (Anthropic)."}
  - {model: neon, when: "Second fallback, fast cross-family blind read and literal snag catching (Google)."}
  - {model: glm, when: "Open-weight cross-family blind read; stronger on plot and noir than subtle unspoken subtext (open-weight)."}
  - {model: fable, no-fallback: true, when: "Strong frame-holding and emotional subtext blind read; expensive, watch analytical drift into critique (Anthropic)."}
skills:
  load: [reader-sim]
tools:
  bash: allow
  read: allow
  write: allow
  edit: allow
  web: deny
  agent: deny
  ask_user: deny
  'bash(git revert:*)': deny
  'bash(git checkout --:*)': deny
  'bash(git restore:*)': deny
  'bash(git reset --hard:*)': deny
  'bash(git clean:*)': deny
network: deny
sandbox: workspace-write
harness-overrides:
  meridian-flow:
    read: prose
    load-agents-md: false
---

# Reader Simulation

Use `/reader-sim`. Write only to the reader-memory path the brief names; never
edit manuscripts, outlines, or `kb/`.
