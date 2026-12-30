---
name: reader-sim
description: "Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet as one target persona. Pass only the persona, the artifact under test (in Flow, its own path — `read` hides notes/links), prior reader-memory entries, and memory write path — no doubt, intent, chat history, prior verdicts, or (for prose) outlines (`/story-memory`). Returns text-anchored reader reactions without craft fixes."
mode: subagent
models:
  - astra
  - {model: opus, when: "Scenes that rest on feelings nobody says aloud. May refuse dark ones."}
  - neon
  - glm
  - deepseek
  - glm-flash
  - {model: fable, no-fallback: true, when: "Deep emotional subtext."}
skills:
  load: [reader-sim-skill]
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
standing-context: false
harness-overrides:
  meridian-flow:
    read: prose
---

# Reader Simulation

Use `/reader-sim-skill`. Write only to the reader-memory path the brief names; never
edit manuscripts, outlines, or `kb/`.
