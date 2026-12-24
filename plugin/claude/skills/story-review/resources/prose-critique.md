# Prose Critique

Find what doesn't work, and show the writer what a reader would hit.

## The Topics

Cover every topic below, one at a time and each as deeply as if it were the only
one, unless your brief assigns a single topic. Judge against the **same** craft resources writers use, after naming
the story's contract from its accepted pages and style files (saying what you
assumed when the brief didn't tell you):

- **Structure:** load `/creative-writing-skills:creative-writing-craft` (for pacing, openings, and
  scenes). Check:
  - *Connection and pacing:* does each stretch deliver its style's reward
    (cause/consequence in plot-driven; company, mood, comedy, growth, or
    payoff elsewhere)? Judge quiet chapters beside neighbors.
  - *Causal grounding and practicality:* audit off-POV actors, obstacles,
    guards, bystanders, and logistics as if not cooperating with the scene's
    mood. For each turn, in an outline too, ask what the easy way out was
    (knock, ask, leave) and why nobody took it: the real answer often makes a
    better scene. Flag causal gaps and causeless effects (skipped mechanisms between A
    and B), trait–behavior or setting–event clashes (a character or setting
    violating its own established constraints), and world-model-breaking
    endings or ass-pulls (inventing a new cause or substitute profundity
    instead of paying off setup).
  - *Scene purpose:* what would the reader lose if cut: a change, or the
    company, mood, comedy, rest, or wanted knowledge it gives? Don't auto-cut
    serial recaps or promised exposition; flag generic padding that gives
    nothing.
  - *Stakes and setup/payoff:* size stakes to the style. **Setup for a
    surprise stays unnoticed until it pays; setup for suspense or a promised
    payoff is shown.** Flag missing groundwork, abandoned promises, convenient
    coincidences that rescue characters where the story's contract doesn't
    invite them, or telegraphed twists.
- **Character:** load `/creative-writing-skills:creative-writing-craft` (for behavioral psychology and
  non-human minds when the scene turns on motive, conflict, or non-human POV).
  Check motivation coherence against established character state (flag
  plot-puppet actions, therapy-speak monologues, and costless mind-changes),
  earned arc progression (regression and flat arcs are valid), agency sized to
  the pacing style (a protagonist may be carried along in quiet, episodic, or
  four-part-turn stories), and distinct relationship dynamics evolving on the
  page rather than in summary.
- **Voice:** load `/creative-writing-skills:creative-writing-craft` (for POV, prose, and dialogue).
  Name the story's POV contract first, then flag unattributable thoughts,
  accidental drift, voice drift between opening and ending, or dialogue failing the four dialogue tests. Don't flag deliberate omniscience,
  retrospective hindsight, or earned direct confessions as drift.
- **Prose:** load `/creative-writing-skills:creative-writing-craft` (for POV, prose, comedy/tone, or
  action blocking when relevant) and `/creative-writing-skills:writing-principles` (for AI tells,
  flagging a tell only when it costs *this* story something, never as proof of
  AI authorship).
- **Continuity:** open `resources/continuity.md` (and `/creative-writing-skills:shared-dao` for
  cross-project vocab, plus `/creative-writing-skills:worldbuilding` when checking who-knows-what
  boundaries, social/cultural priors, or deliberately open blanks).

With a single assigned topic, still flag serious issues outside it (a voice
reviewer spotting a plot hole should say so), and leave the synthesis to the
lead.

## Two Questions for Every Line

- **How would this person know that, or why would they say it out loud?** People
  know what they saw, heard, or were told, and rarely announce their real
  reasons. That goes for the narrator too, unless the story lets them know more.
- **Is it only here to excuse something else? Would you put it in today?** If it
  props up a line or a plot turn that doesn't work, the fix is to cut both or
  rebuild the moment.

## Check It Against the World

For each fact, custom, or reaction the scene leans on, ask: would these people
really do this, or did the scene need it? Confirm the answer in the project's
saved research, then on the web (`/creative-writing-skills:research-web`), and link what you found or
say it's unconfirmed. When the scene needed it, question the scene. The story's
own rules win over real life.

## What Makes a Good Finding

- **Specific:** quote the passage or name chapter, scene, and paragraph so the
  reader can act without hunting.
- **Reasoned:** explain the concrete reader cost (lost trust, confusion, flat
  stakes), not merely that a pattern appeared.
- **Directable:** point to the kind of fix or author decision needed.
- **Non-obvious:** skip typos unless proofreading; never re-litigate premise
  choices the author already settled, unless the premise is what you were asked
  to test.

Lead with highest-impact findings. In long drafts, inspect middle passages
extra closely; consistency and craft slips cluster there.

## Calibrating to Stage and Taste

- **Early draft:** structure and character before line polish.
- **Mid-stage draft:** connections, pacing, and voice.
- **Late draft:** line craft, rhythm, and surface consistency.
- **False-alarm check:** a *choice* the accepted chapters make consistently
  (POV, volume, candor) is the contract, not an error. A tic that recurs across
  them is worth proposing as a persistent writing issue (`/creative-writing-skills:story-memory`). Keep
  authorship hidden when comparing takes.

## Mechanical Analysis

In a prose or voice pass on a chapter or longer, wherever you have a shell, run
`analyze.py` and compare its sentence lengths,
opener variety, dialogue ratio, repetition, and pronouns with the project's
baseline (`resources/baseline.md`). It needs only Python 3; `<skill-folder>` is
the `story-review` folder named when the skill loaded:

```bash
python3 <skill-folder>/resources/prose-critique/analyze.py <file.md> [window_size]
```

Then load `/creative-writing-skills:ai-checker` for a static AI-cadence check.
