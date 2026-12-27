# Character Voice Sheets & Editorial Style Sheets

Templates and checks for the two separate stores in `/creative-writing-skills:style-creator`.

## Character Voice Sheets (`kb/styles/characters/<name>.md`)

Build voices from **sentence shape, pressure response, evasion moves, and who
the speaker is talking to**, never catchphrases, phonetic eye-dialect, or
personality adjectives ("sarcastic, shy"). Focus on speakers who **share
scenes**; 3–4 voices that differ in syntax, rhythm, and evasion moves hold up
better than thin gimmicks across a whole cast. When speakers share a social
register (siblings, a squad, coworkers), separate them on **evasion move +
rhythm**.

Keep each sheet compact (**5–8 structural lines** + **2–3 off-plot anchor
lines**):

```markdown
# Voice: <Character Name>

- **Syntax baseline:** sentence length, fragments vs. full periods, contractions, trailing off vs. snapping shut.
- **Pressure-state delta:** how speech changes under threat, anger, or intimacy (contracts vs. expands, gets politer vs. blunter, asks questions vs. goes silent).
- **Speech acts & evasion:** default move when cornered (dodge, answer-with-question, over-explain, command, joke, silence/physical action) and competing social wants.
- **Power & floor habits:** speaks early or late, holds floor or stays terse, interrupts or waits, question vs. assertion tilt.
- **Reference domain & proof standard:** what trade, habit, or worldview supplies their analogies and what authorities they cite.
- **Addressee shifts & forms of address:** how they talk to superior / peer / enemy / intimate, and who gets titles, surnames, nicknames, or no name.
- **Taboos / never-say:** words, topics, and speech acts they refuse (breaking one becomes a story event).
- **Contrast pair:** the speaker they collide with most, and the two voice-sheet lines that separate them.

## Anchor Lines (2–3 verbatim lines from unrelated situations)
> "..."
> "..."
```

**Rules for voice sheets:**
- **Off-plot anchors:** pick verbatim lines from approved chapters or
  `character-sim` runs set in *unlike* situations so drafting copies cadence
  and framing rather than recycling scene content.
- **Conditional tic cap:** allow at most one verbal tic, tied to a trigger
  ("only when lying"), never as the speaker's main marker.
- **No phonetic respelling:** convey regional or class register through syntax,
  rhythm, and vocabulary. Where an author deliberately keeps a specific clipped
  form, mirror it as a deliberate voice exception on `kb/styles/style-sheet.md`.
- **Update on character turns:** when a character's status, grief, or power
  shifts across an arc, update their voice sheet so later scenes don't inherit
  an outdated baseline.

## Multi-Voice Anti-Bleed Checks

1. **Deterministic check (`scripts/style_stats.py --voices`):** on drafts with
   ≥5 attributed lines per speaker, compare per-speaker sentence length,
   contractions/100w, `?` %, `!` %, and signature words used over twice the
   cast's rate. A `voice-sound-alike` warning means two speakers converged
   across the first four numeric metrics.
2. **Cover-the-tags test:** strip speaker names, tags, and action beats from a
   3+ speaker scene and read the spoken lines alone. Mark every line that could
   swap mouths without loss, or where every speaker becomes equally articulate
   under threat.
3. **Narrow single-speaker rewrite:** fix a collision by revising **only the
   drifting speaker's lines** along one or two axes from their sheet — never
   regenerate the whole scene, which re-invites generic prose.

## Living Editorial Style Sheet (`kb/styles/style-sheet.md`)

One defensive reference per book or series, capturing decisions a dictionary
cannot settle so Draft 1, Chapter 40, and copyediting agree:

- **Foundations:** English variety (US/UK/etc.), spelling convention
  (`-ize`/`-ise`), serial comma.
- **Punctuation rhythm:** parenthetical dashes (em-dash with no spaces vs.
  spaced en-dash), cut-off speech (`—`) vs. trailing off (`…`), stammer
  hyphens, quotation mark style.
- **Text features to settle (record with one short example each):** direct
  thought formatting (italics / plain roman type / free indirect discourse —
  avoid quotation marks), texts / letters / signage / telepathy / flashbacks /
  non-human speech, scene-break marker.
- **Dialogue & numbers:** commas around a name used in direct address, spelling
  out numbers in dialogue, allowed/disallowed tags, profanity limits (book-wide
  or per character).
- **Word list & naming rules:** invented lexicon (capitalization, plurals,
  italics), hyphenated compounds, `-s` name possessives, and who uses each
  character nickname (linking to `kb/vocab.md` rather than duplicating
  definitions).
- **Deliberate voice exceptions:** explicit do-not-normalize entries copied from
  character voice sheets (for example: *"<Character> never uses contractions —
  intentional"*, *"Retain clipped `'em` in <Character>'s dialogue"*), plus
  literal recurring phrases exempted from AI-slop checks.
- **Measured surface baselines:** saved `scripts/style_stats.py` or
  `/creative-writing-skills:story-review`'s `analyze.py` ranges per POV or narrative mode — label which
  script produced each baseline and compare drafts with the same script so
  metrics stay like-for-like. Update when new chapters are accepted.
