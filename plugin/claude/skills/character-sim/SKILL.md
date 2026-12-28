---
name: character-sim
description: |
  Run an in-character conversation or POV-bounded post-draft voice/agency check: assembles POV-safe context (character sheet, voice sheet, prior memory) and spawns `character-sim`, or hands the POV-safe bundle to a fresh chat with `/character-sim-skill` where subagents aren't available.
metadata:
  type: mode-shift
disable-model-invocation: true
---

# Character Simulation Launcher

Prepare a POV-bounded context so the character speaks and checks strictly from
what they know at this moment in the story.

1. **Name the character, moment, and task:** in-character conversation (voice
   discovery, relationship testing) or a post-draft voice/agency check on a
   drafted scene or chapter.
2. **Assemble POV-safe context (`/creative-writing-skills:story-memory` `resources/story-context.md`):**
   - Pass the character's sheet (with their own secrets), voice sheet, prior
     `*-memory.md`, scenario or drafted scene (in Meridian Flow, its own path;
     elsewhere, a `prose` clean read), other POV-safe story-note files, and the
     memory write path once drafted.
   - Excerpt any page that contains plans, later-chapter canon, or facts this
     character does not know yet. Leave out planned outcomes and your doubts.
3. **Run the simulation:**
   - **Where `character-sim` can be spawned:** spawn `character-sim` with only
     that POV-safe brief.
   - **Without subagents (skills-only hosts):** hand the user the POV-safe
     bundle and moment to paste into a fresh chat with `/creative-writing-skills:character-sim-skill`.
