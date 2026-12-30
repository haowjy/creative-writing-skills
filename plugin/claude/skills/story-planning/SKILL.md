---
name: story-planning
description: |
  Load when deciding what should happen or how a story should be structured, before prose: creative direction, brainstorming, outlining, and story architecture.
metadata:
  type: mode-shift
user-invocable: false
---

# Story Planning

Settling direction before drafting keeps structural mistakes from compounding
across chapters, while keeping plans loose enough leaves room for discovery on
the page. Use this for pre-page decisions: what the story wants, what options
exist, and how chosen direction becomes outline structure (`/creative-writing-skills:iceberg-theory`
governs outlines and pitches). Do not use this skill for production prose or
critique.

## Planning Judgment

- **Use `/creative-writing-skills:brainstorm` while the space is open:** pull the author's raw sparks and diverge past defaults before proposing settled shapes. Once a direction is chosen and you are settling an outline or confirming details, **propose defaults over questionnaires**: offer concrete defaults and a few pointed questions rather than multi-turn interviews.
- **Calibrate voice early:** before committing to full chapters in a new voice, test the voice and pacing on a short scene so the writer can react before scale amplifies drift.

## Delegating Planning Work

- **Parallel brainstorming angles (`brainstormer`):** specialists pre-loaded with `/creative-writing-skills:brainstorm` (with `/creative-writing-skills:story-planning`, `/creative-writing-skills:worldbuilding`, and web search available). Give parallel `brainstormer`s distinct angles, on different model families where available; copies of one angle return the same ideas. Brief per `/creative-writing-skills:story-memory` (author's sparks, constraints, rejected options, and vocab — not full project history). Pair with `character-sim` for character arcs and `/creative-writing-skills:creative-research` (directly or via parallel `web-researcher`s) for real-world events, primary sources, legends, and comparable works.
- **Standalone outlining (`subagent`):** tell it to load `/creative-writing-skills:story-planning` (`resources/outlining.md` and `resources/story-architecture.md`), `/creative-writing-skills:iceberg-theory`, `/creative-writing-skills:creative-writing-craft` (for pacing styles), `/creative-writing-skills:writing-principles` (for structural AI tells), `/creative-writing-skills:story-memory`, and `/creative-writing-skills:md-validation` for Mermaid diagrams (and pick a strong planning model over `subagent`'s cheap default). An outline builds on a confirmed direction, so pass that with the existing outlines, character state, timeline, and prior chapters.

## Resources

Load only the resource needed:

- `resources/creative-direction.md`: author-facing direction and option synthesis.
- `resources/brainstorming.md`: fiction capture hygiene (chapters, characters, timelines/contradictions) and the brainstorm report (ideation moves live in `/creative-writing-skills:brainstorm`). For world design, cultural/socioeconomic priors, and who-knows-what boundaries, load `/creative-writing-skills:worldbuilding`.
- `resources/story-architecture.md`: structural levers (connection, suspense vs. surprise, coincidence, stakes and emotional trajectory, countering model defaults), symptom-based structural diagnosis, and dependency graphs.
- `resources/outlining.md`: chapter and scene design, what each outline beat carries, pre-draft practicality checks, and outline vs. discovery.
