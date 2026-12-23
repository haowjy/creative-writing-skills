# Style Analysis

How to analyze a project's prose and produce style reference files that writer
and critic agents can use.

## Style Has Dimensions

Style varies independently along multiple axes: some bound to a character,
some to a scene type, some to both, some that cross everything. The first job
is identifying what dimensions exist in *this* project, not arriving with a
predetermined taxonomy.

Look at the text: what varies independently? If a character's narration voice
changes by scene type, that's two dimensions interacting. If action pacing
stays consistent regardless of narrator, that's scene-bound. The text tells
you where the boundaries are.

## File Splitting

Style files are the unit of context selection: the agent briefing a writer chooses which
individual files to pass to each writer. Every file boundary is a context
decision: would an agent ever need this chunk without that chunk?

Split where a caller would plausibly want one part without the other. A
character with distinct dialogue and narration modes might need separate files.
A character with a simple, consistent voice needs one. A scene type that works
the same regardless of POV is its own file.

## What to Analyze

These dimensions are worth investigating, though the text determines which
matter. Back each pattern you record with a brief sample citation. The first
five are often missed when reading samples:

- **POV contract** *(often missed)*: limited third/first, multi-focal,
  omniscient/storyteller (loud or quiet), or retrospective first person, and
  how shifts or hindsight are marked.
- **Time handling and scene proximity** *(often missed)*: real-time scenes
  versus summary or montage (for example, whether the author plays scenes in
  real time with hard breaks rather than summary bridges).
- **Character introductions and naming discipline** *(often missed)*: whether
  the narrator name-drops characters immediately or withholds names until
  spoken naturally in dialogue or revealed by action.
- **Paragraph camera and subject boundaries** *(often missed)*: whether the
  author breaks paragraphs on every character or subject shift.
- **Emotional temperature and forms of address** *(often missed)*: baseline
  warmth, domestic humor, nicknames, and forms of address, so restraint in one
  sample isn't misread as coldness everywhere.
- **Exposition style**: immersive use-before-explanation, explicit rule
  systems/stat readouts, or voiced/essayistic telling.
- **Sentence patterns**: length distribution, rhythm, how it shifts with
  emotional intensity. Fragment usage, compound tendencies.
- **Interiority**: depth of internal monologue. Direct thought, indirect
  thought, stream of consciousness: when each activates.
- **Vocabulary and register**: recurring word choices, domain language,
  register shifts.
- **Dialogue patterns**: how characters sound distinct. Tag frequency, action
  beats, subtext vs. direct declaration and vows.
- **Humor mechanics**: deadpan, knowing narrator, explicit retorts, farce,
  what's played for laughs vs. what's sacred.
- **Emotional volume**: named emotions, character-specific behavior, physical
  manifestation, or melodrama, and how much space emotional beats get.
- **Sensory detail and ornament**: privileged senses, spare vs. lush density,
  how density shifts by scene type.
- **Pacing and paragraph rhythm**: how paragraph length and whitespace shift
  between scene types.

## File Structure

Samples alone rarely install a distant voice, and rules alone stay abstract.
Pair plain-word descriptions of the observed moves with varied quoted passages:

- **Principle:** the core move in a few sentences: what the pattern is and
  when it applies.
- **Representative passages:** a few varied, chapter-cited excerpts showing the
  move across different topics/moods.
- **Don't imitate / don't copy:** tics, unintended habits, or tones to avoid,
  plus concrete elements from the quotes not to copy (names, events, signature
  lines).
- **Chapter pointers:** where to see more of the pattern in context.

Each file should be self-describing: a caller reading it should understand
what it covers and when to load it.

## Patterns vs Problems

Intentional patterns go in style files: the voice a writer should reproduce.
Unconscious tics and inconsistencies go in the issues directory: problems for
the critic to watch for and the author to address in revision.

The test: would the author want a writer agent to reproduce this? A stock phrase
that recurs in chapter after chapter with no purpose is a tic. An emotional
technique that works in some chapters and is missing where the same situation
recurs is an inconsistency to log as an issue.

## Without Samples

When the project has no sample chapters, build the file from the author's stated
voice goals and mark which patterns the author specified and which you
inferred, so the first drafts can confirm or correct the inferred ones.

## Quality Tests

1. **Voice test**: could a writer, reading only this file and a scene brief,
   produce prose the author recognizes as their voice?
2. **Brevity test**: could a writer internalize this file in one read? If
   they need to keep it open as reference while drafting, it's over-prescribed.
