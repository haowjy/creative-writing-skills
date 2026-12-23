---
name: creative-writing-craft
description: |
  Load when writing or judging fiction on the page: reader reward channels, production modes, POV and prose, dialogue, openings and scenes, pacing styles, comedy and tonal shifts, action blocking, style analysis, and genre addenda.
metadata:
  type: reference
---

# Creative Writing Craft

How fiction works on the page, shared by writers and critics. Take the story's
contract (POV, exposition, emotional volume, description, comedy, pacing) from
the author, the project's style files, and the story's own accepted pages
first. Where they don't specify a mode, these resources default to restrained,
close third person without treating other traditions as errors.

## Fiction Reader-Reward Channels

Readers enjoy fiction through overlapping channels; optimizing one at the
expense of the others breaks the page:

- **Transportation:** entering the story world, protected by coherent
  progression, a consistent POV contract, and concrete sensory grounding.
- **Aesthetic:** sentence-level pleasure, protected by rhythm, word choice,
  sentence shape, and voice. Style is a reward channel, not decoration.
- **Social simulation:** modeling characters as minds, protected by behavior,
  interiority, distinct voices, and legible stakes.
- **Flow:** smooth comprehension matched to pacing, with sentences and
  structure that carry the reader without turning trivial or opaque.
- **Curiosity and prediction:** wanting to know what happens, what a clue
  means, or how a rule plays out, protected by information gaps, setup/payoff,
  **and** rules the reader knows well enough to reason with.

## Style Analysis

Use `resources/style-analysis.md` when reading writer samples to build concise,
sample-cited style files (including what not to imitate). To hand that to a
`subagent`, tell it to load this skill (naming that resource),
`/creative-writing-skills:writing-principles`, and `/creative-writing-skills:llm-writing`, and pass the prose samples or voice
goals and the project's styles directory.

## Resources

Load only the resource the pass needs:

- `resources/prose-modes.md`: production modes (fresh draft, revision, cold
  redraft, bridge, alternate take, line polish) and inline comments (per-beat
  default, linking, and phrase-by-phrase deep audit). Read its opening rules and
  the section for your pass before writing.
- `resources/pov-and-prose.md`: POV contracts (limited, multi-focal,
  omniscient, retrospective), psychic distance, exposition and withholding,
  description and reader promises, emotional volume, rhythm, literal-sense
  audits, and paragraph focus.
- `resources/dialogue.md`: priority-driven speech, subtext vs. direct
  declaration, rhythm, status and forms of address, tags and action beats.
- `resources/psychology-and-minds.md`: behavioral grounding for human scenes
  (on-the-record cost, wrong-object fights, justification search, spoken reason
  vs. mechanism, cutting therapy-speak and pop-psych labels) and non-human,
  animal, or alien minds (Umwelt/sensors first, killjoy test, real social
  units).
- `resources/scene-and-openings.md`: story and serial openings, transitions,
  and narrative proportion.
- `resources/pacing.md`: pacing styles (plot-driven, slice of life, cozy,
  downtime, progression, quick payoff, episodic, mystery, slow burn, four-part
  turn, mosaic), what each gives the reader, and how each fails.
- `resources/comedy-and-tone.md`: deadpan, knowing narrators and explicit
  retorts, farce/misunderstanding/parody/callbacks, light scenes, and tonal
  shifts.
- `resources/action-and-blocking.md`: fight and movement craft (ground before
  blow, state-changing exchanges, spatial/limb/sightline staging).
- `resources/style-analysis.md`: analyzing prose samples into style files.
- Genre addenda (open only the genre shaping the page):
  `resources/genre/fantasy.md`, `resources/genre/horror.md`,
  `resources/genre/litfic.md`, `resources/genre/mystery.md`,
  `resources/genre/romance.md`, `resources/genre/thriller.md`.
