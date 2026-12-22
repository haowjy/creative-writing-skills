# Voice Review

Evaluate dialogue quality, POV consistency, subtext, and voice drift.

## Dialogue

Judge dialogue against `/creative-writing-skills:creative-writing-craft` `resources/dialogue.md` and flag concrete failures:

- **Single-purpose or "As You Know, Bob" lines:** characters trading mutual exposition for the reader's benefit instead of pursuing a stake.
- **On-the-nose speech:** characters stating exact feelings, motives, or themes aloud where evasion, face-saving, or oblique answers were plausible (direct candor is fine when speaking plainly carries real cost).
- **Homogenized or symmetrical exchanges:** speakers indistinguishable without tags (same priorities, syntax, and register), or `symmetrical echo-parry dialogue` (`/creative-writing-skills:writing-principles` `resources/antipatterns.md`).
- **Writerly tags and unmotivated beats:** loud speech verbs or adverbial tags intruding on the line, or mechanical physical beats that add nothing to the exchange.
- **Flat forms of address:** missed status cues or unmotivated shifts in titles, nicknames, or formality.

## POV Consistency

POV violations are the most common craft error in AI-generated prose. The POV character can only report what they perceive, think, and feel.

### Head-Hopping

Reporting the internal states of non-POV characters as fact: "She felt angry" when we're in a different character's POV. The fix: show the anger through observable behavior. "She lined up the forks before answering" or "She turned away without answering."

### Knowledge Violations

The narrator knowing things the POV character couldn't know: what happened in a room they weren't in, what someone looks like from behind when the POV character is facing them, what a character is planning when they haven't revealed it.

### Tonal Drift

The POV character's narration should reflect their way of processing the world: their education, preoccupations, blind spots, and emotional state. If the narration reads the same regardless of which character holds the POV, voice is flattening.

Check whether the prose sounds like THIS character telling THIS story, or like a competent narrator who happens to be using "I."

## Voice Drift

Compare the prose against the project's established voice (style files, earlier chapters). Watch for:

- Register shifts (casual narration suddenly becoming formal, or vice versa)
- Vocabulary changes (the narrator using words the character wouldn't know)
- Sentence rhythm changes (short punchy prose giving way to flowing literary sentences mid-chapter)
- Emotional processing changes (a character who internalizes suddenly becoming externally expressive)

Voice drift often happens gradually: any single paragraph reads fine, but comparing the opening to the ending reveals the shift. Read the first and last pages of a chapter against each other.

## Subtext in Narration

The narrator's observations reveal character even outside dialogue. What the POV character notices, what they ignore, how they describe things: all carry subtext.

A character who describes a room by its exits is different from one who notices the books on the shelf. A character who describes another person by their posture is different from one who notices their clothes.

Flag narration that's too neutral: describing things without the filter of the POV character's personality and preoccupations.
