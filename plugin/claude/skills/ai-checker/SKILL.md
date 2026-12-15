---
name: ai-checker
description: 'Load when checking whether prose reads as AI-written: the user asks, or during a polish or critique pass on a draft or post. Flags paragraphs and phrases to re-read; needs a shell.'
metadata:
  type: reference
---

# AI Checker

Rules in `AGENTS.md` (backend choice, local-only, `ai-checker: off`) override this skill.

## Using the Signal

Each backend resource states what that backend measures and misses.

- Re-read flagged passages aloud and rewrite only where reading confirms a real issue; keep clarity, facts, and voice intact even if a score stays high.
- Report what re-reading showed. If the user treats a score as a verdict, state what the active backend can and cannot see.

## Run

Needs a shell; without one, skip this check and rely on craft review.

```bash
python3 <skill-folder>/scripts/ai_check.py <file.md>
```

Strips non-prose Markdown and runs offline (`--help` for flags). Never installs packages or downloads weights automatically: exit `2` means the venv is missing, exit `3` means weights are uncached.

- **Cannot ask the user, or ephemeral environment (cloud container, Meridian Flow):** stop, report the backend is missing, and continue without the check. Never install non-interactively or in an ephemeral container.
- **Interactive local session:** open the backend resource below, state its disk, RAM, and speed cost, and ask before installing. If a sandbox blocks install, print the host commands for the user.

## Backends

- `resources/meld.md` — local MELD (`odeveloper/meld`, MIT): offline, private, free. Open for what it measures, install, cache/device flags, and limits. Default when `AGENTS.md` names no backend.
- Future cloud API backends (such as Pangram) live as separate resources and require explicit project or user approval before sending prose off-machine.
