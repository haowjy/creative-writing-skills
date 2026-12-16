# Producers

Agents that write or gather: prose, options, outlines, style files, research,
simulated conversation, and kb updates.

## `writer`

Spawn it for the prose passes `/creative-writing-skills:story-workflow` § Produce hands off. Name the mode from `/creative-writing-skills:creative-writing-craft`
`resources/prose-modes.md` (fresh draft, revision, bridge, alternate take, line
polish) and the path to write to. Tell it to load `/creative-writing-skills:character-sim` for voice
fidelity and `/creative-writing-skills:shared-dao` when the scene uses project vocabulary.

One writer per scene: voice consistency degrades when several writers handle
adjacent content.

## `brainstormer`

Run parallel lanes on different angles, not the same angle: three perspectives
beat five instances of one. Tell it to load `/creative-writing-skills:character-sim` for character
arcs, and spawn `creative-researcher` alongside it for real-world grounding.

## `outliner`

Start outlining once the author has confirmed direction; when direction is still
open, brainstorm first rather than locking provisional ideas into structure.

## `character-sim`

Name the scenario or relationship to explore. Run one lane per character or
perspective for independent exploration, or one shared simulation to test how
they interact.

## `kb-lead`

Tell it to load `/creative-writing-skills:story-memory` for the fiction-specific fact categories and
kb layout. When to spawn it and what its brief carries are in
`/creative-writing-skills:story-workflow` § Record Accepted Work.
