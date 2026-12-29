---
name: style-creator
description: "Load when extracting an author's or character's voice from samples, building or updating `kb/styles/` voice guides, character voice sheets, or a book editorial style sheet, or calibrating prose that drifts from the project's voice."
---

# Style Creator

Raw, author-approved prose carries voice; a style guide carries structure,
boundaries, and deliberate exceptions. Never let a guide replace verbatim
samples, never put unapproved AI drafts or AI-synthesized examples in
`kb/samples/`, and keep every guide compact enough to internalize in one read —
long rule sheets flatten prose.

## Two Stores, Kept Apart

Keep generative voice files apart from book-level conventions so copyediting and
proofreading never "correct" intentional voice:

1. **Generative Voice Store (`kb/styles/<voice>.md`, `kb/styles/characters/<name>.md`, `kb/samples/`):**
   steers drafting and in-character speech. Split files by narrator/POV voice,
   distinct speaking characters, or a scene mode that holds across POVs, so
   each scene brief includes only the voice files it uses.
2. **Defensive Editorial Style Sheet (`kb/styles/style-sheet.md`):**
   locks book-level conventions (English variety, punctuation rhythm, thought
   styling, spellings, word list) plus **deliberate voice exceptions** (such as
   a speaker who never uses contractions or keeps a specific clipped form) so
   later editing passes preserve them. Open `resources/voices-and-style-sheet.md`
   when building or updating it.

For nonfiction, keep voice notes and style sheets in the project's style or
notes folder and skip Character Voice Sheets.

Intentional patterns go in `kb/styles/`. Unconscious tics and recurring problems
go in `kb/issues/`.

## Building a Voice Guide

1. **Gate on real prose.** Require at least ~1,000 words of author-approved
   prose (mark guides under ~2,000 words *provisional*). With no samples yet,
   record only the voice traits the author has stated, the reference passages
   they named, and the choices still open — never invent defaults — plan a
   short test scene to calibrate voice, and extract from real prose once
   approved.
2. **Curate verbatim slices.** Pull **4–6 continuous excerpts** (~150–300 words,
   or ~200–300 chars in CJK) covering **at least 3 moods or scene types**
   (for example: quiet, tension, dialogue/banter, interiority). Preserve
   original line breaks and punctuation; strip any outside book title or author
   name so the model copies rhythm, not source content.
3. **Measure the approved chapters or samples** (§ Measuring Prose), comparing
   speakers too when several talk, and record the numbers in
   `kb/styles/style-sheet.md` to spot drift in *either* direction.
4. **Close-read selectively.** Open `resources/style-mechanics.md` and **pick
   only the 3–6 mechanics that genuinely distinguish this voice**. Back every
   entry with quoted lines (ideally from two or more passages), written as
   **`Default + Range + Triggered Deviation + Quoted Evidence`** (for example:
   *Default: 10–16w paratactic clauses; Range: 3–30w; Triggered deviation:
   snaps to 3–6w fragments under threat — "quote"*). Skip vague adjectives
   ("lyrical", "punchy") and never write blanket bans on tools the author uses
   strategically (passive voice, perception verbs such as *saw/noticed/felt*,
   explicit emotion labels, em-dashes).
5. **Keep the narrator voice file to ~1 page** (in CJK, ~3,600 chars including
   excerpts):
   - **Calibration & spread:** state the actual range (for example, short pivots
     against longer sweeps, not "short punchy sentences") and name intentional
     roughness or asymmetries to keep so drafting doesn't flatten or caricature
     the voice.
   - **Distinctive mechanics & performable moves:** 3–6 concrete patterns or
     paragraph-level rhetorical moves (what the author *does*, with a brief
     quote).
   - **Do not imitate / justified bans:** flaws in the sample passages *not* to
     copy (such as comma run-ons or lecture dumps) plus only bans with a
     one-sentence reason.
   - **Excerpt bank & chapter rotation:** list the 4–6 mood-tagged slices (or
     point to `kb/samples/`). When briefing the drafting agent (`writer`), pass
     **2 rotating slices per chapter** with an anti-copy note (*match syntax,
     cadence, and transitions; never reuse names, imagery, or lines*).

For projects with 2+ distinct speaking characters, open
`resources/voices-and-style-sheet.md` to build compact **5–8 line Character Voice
Sheets** plus 2–3 off-plot anchor lines per speaker.

## Measuring Prose

Where you can run code, write some that counts, never count by eye: words,
sentence length (mean, median, standard deviation), paragraph length, dialogue
share of words, first words of sentences, pronouns, and words of 5+ letters
used 3+ times within 5 paragraphs. Count by these rules:

- **Each file on its own,** then add the files up. Leave a file you can't measure
  out of the total and say so.
- **Leave out** front matter, comments, code blocks, headings, tables, images and
  link addresses; keep link labels.
- **Words:** "don't" is one, "half-open" is two. "I'd" counts as "I" among
  pronouns and first words.
- **Sentences** end at `.`, `!`, `?` or an ellipsis, plus any closing quote, when
  a new sentence follows, at a quote cut off by a dash when one follows, and at
  the end of each paragraph. "Mr." doesn't end one, and `"Stop!" Hale said.` is
  one sentence. Some ends can't be told by a rule: a name or "I" after such a
  quote may be a tag (`"Stop!" Hale begged.`) or a new sentence (`"Stop!" Hale
  ran.`), and a name after an initial is as unclear. Say how many there are and
  the lowest and highest count they allow.
- **Dialogue** is the text inside straight or curly quotes, double or single,
  whichever that file uses for speech, when the closing quote follows
  punctuation. Quotes inside a quote are part of it. A quote with no partner
  counts only when the next paragraph opens with a quote, as a long speech does.
  List the lines you weren't sure of.
- **Speakers:** count a paragraph only when a tag that names one speaker ("Hale
  said", "said Hale") stands next to every quote in it. "Hale's father said" and
  "said Hale the baker" name nobody. Never guess who "he" is.

Tell the author that the numbers are your own count and may be off, and that
the full plugin, which can replace this edition in claude.ai too, measures with
a tested script (<https://github.com/haowjy/creative-writing-skills>, "Claude.ai"
in its install guide). Where you can't run code, or the prose isn't English, read
rhythm and dialogue balance from the pages and say that you didn't count.

Save numbers marked as your own count, with the rules above, and compare them
only with numbers counted the same way.

A number says where to reread, not what is wrong. Never rewrite prose purely to
hit one, and never paste raw stat quotas into drafting rules.

## Calibrating Before Trusting the Guide

Never validate a voice guide with an LLM *"does this sound like X?"* verdict or
an LLM-generated trait checklist: both reward exaggerated, LLM-salient traits
and disagree with real authorship.

Instead, test before locking the guide:

1. **Draft 1–2 short test scenes on an unrelated neutral summary** (never
   continuing the author's opening lines, which inflates match through copying).
2. **Check surface drift** by measuring the scenes against the sample baseline
   (§ Measuring Prose) and comparing rhythm, punctuation, and register with the
   sample slices, catching both overshoot into caricature and flattening into
   generic prose.
3. **Run a blind comparison with the author** on two test scenes drafted from
   the same unrelated summary — one drafted without the guide, one with it —
   asking two separate questions: *"Sounds like me?"* and *"Would I keep it?"*
   Classify misses into **wrong move** (fix or delete the rule), **indistinct**
   (thin samples or missing anchor line), **overdone** (soften the rule), or
   **bland test** (try a sharper scene).
4. **Capture concrete misses** as `Drafted vs. Author-Edited + Lesson` triples
   (2–4 max in the voice file). Re-calibrate when switching writing models,
   since prompts tuned to one model's misses often misfire on another.

## Maintaining Styles as the Book Grows

Refresh `kb/styles/` whenever any of these occur:

- **First accepted chapters on a fresh project:** replace provisional voice
  goals with cited patterns, verbatim slices, and measured baselines.
- **Recurring author edits (≥2 scenes):** diff the AI draft against the author's
  accepted prose, **filtering out plot and canon edits** so only genuine voice
  and phrasing changes enter the guide (confirming changes you aren't sure are
  intentional, deleting superseded rules instead of piling them on).
- **Cast or tonal expansion:** a new POV character enters, a secondary speaker's
  voice settles across chapters or in-character simulation runs
  (`character-sim`), or the story shifts register after an arc turn.
- **Model change or review flag:** the project switches writing models,
  copyedit proposes style-sheet updates, or multi-speaker checks flag colliding
  voices.

After a revision pass, check what editing erodes even when told to preserve
voice: **contractions, first-person pronouns, sentence-length variance,
trailing `-ing` modifier phrases, and exact phrase copying from sample slices**.
When multi-speaker dialogue bleeds together, run a **cover-the-tags** check
(`resources/voices-and-style-sheet.md`) and rewrite only the colliding speaker's
lines instead of regenerating the whole scene.

## Resources

- `resources/style-mechanics.md`: concrete, nameable prose mechanics (syntax,
  cadence, cohesion, POV and psychic distance, speech/thought presentation,
  filtering, duration, lexis, metaphor source domains).
- `resources/voices-and-style-sheet.md`: Character Voice Sheet template,
  structural differentiation axes, living editorial style sheet checklist,
  cover-the-tags check, and comparing speakers by the numbers.
