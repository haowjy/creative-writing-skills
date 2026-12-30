---
name: character-sim
description: >
  Run an in-character conversation or POV-bounded post-draft voice/agency check:
  assembles POV-safe context (character sheet, voice sheet, prior memory) and
  spawns `character-sim`, or runs/prepares a POV-bounded pass on skills-only
  hosts.
model-invocable: false
skills:
  available: [character-sim-skill, story-memory]
subagents: [character-sim]
metadata:
  type: mode-shift
---

# Character Simulation

Run a POV-bounded session so backstage plot and future twists can't leak into
speech or bend the character toward what the plot needs: they speak and check
strictly from what they know at this moment.

1. **Name the character, moment, and task:** in-character conversation (voice
   discovery, relationship testing) or a post-draft voice/agency check on a
   drafted scene or chapter.
2. **Assemble POV-safe context (`/story-memory` `resources/story-context.md`):**
   - Pass the character's sheet (with their own secrets), voice sheet, prior
     `*-memory.md`, scenario or drafted scene (in Meridian Flow, its own path;
     elsewhere, a `prose` clean read), other POV-safe story-note files, and the
     memory write path once drafted.
   - Excerpt any page that contains plans, later-chapter canon, or facts this
     character does not know yet. Leave out planned outcomes and your doubts.
3. **Run the simulation:**
   - **Where `character-sim` can be spawned:** spawn `character-sim` with only
     that POV-safe brief.
   - **Without subagents (skills-only hosts):** if this is already a fresh chat
     containing only POV-safe context and the moment, load
     `/character-sim-skill` and run it directly. If this chat holds spoilers or
     planned outcomes, hand the user the POV-safe bundle to paste into a fresh
     chat with `/character-sim`.
