---
name: character-sim
description: "Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, their style file, a POV-safe character-state excerpt plus any character-memory entries up to that moment, and the path to write this chapter's entry once drafted, leaving out planned outcomes and your doubt (`/story-memory`). Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output."
models:
  - {model: opus, when: "Default in-character conversation and distinctive voices under pressure; watch safeguard refusals on dark or explicit scenes (Anthropic)."}
  - {model: deepseek, when: "Cheap character partner that stays in character under pressure; plainer prose, and long scenes may drift into report-like wording (open-weight)."}
  - {model: kimi, when: "Best open-weight emotional and dialogue partner; forbid scripting the other speaker's moves (open-weight)."}
  - {model: glm, when: "Reliable open-weight voice and noir fallback; weaker on subtle unspoken emotion (open-weight)."}
  - {model: neon, when: "Steady cross-family character voice; watch stiff refusals near content limits (Google)."}
  - {model: sol, when: "Multi-character scene tracking and antagonists; may treat fictional grief as a real crisis (OpenAI)."}
  - {model: fable, no-fallback: true, when: "Top overall roleplay, dark/noir/horror, and high-pressure scenes; slow and expensive (Anthropic)."}
  - {model: astra, no-fallback: true, when: "Cold, calculated antagonists; looser on strict voice constraints, expensive (OpenAI)."}
  - {model: glm-flash, no-fallback: true, when: "Cheap tightly framed strict-voice check; breaks character under out-of-character pressure and runs long (open-weight)."}
skills:
  load: [character-sim]
  available: [story-memory, creative-writing-craft]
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
    load-agents-md: false
---

# Character Simulation

Use `/character-sim`. Write only to the character-memory path the brief names;
never edit manuscripts, outlines, or `kb/`.

