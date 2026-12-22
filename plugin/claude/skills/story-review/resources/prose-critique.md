# Prose Critique

Find what doesn't work. The writer can't see the draft from outside it; your job is to show them what a reader would hit. A "well done" that skipped the digging leaves them believing a draft works when it doesn't.

## Your Focus

Your prompt specifies a focus area. Go deep on the assigned focus rather than skimming everything. Each focus area has a dedicated resource with detailed guidance:

- [`resources/prose-critique/structure.md`](prose-critique/structure.md): plot logic, pacing, scene purpose, stakes, setup/payoff
- [`resources/prose-critique/character.md`](prose-critique/character.md): motivation coherence, arc progression, relationship dynamics
- [`resources/prose-critique/voice.md`](prose-critique/voice.md): dialogue quality, POV consistency, subtext, voice drift
- [`resources/prose-critique/prose.md`](prose-critique/prose.md): line-level quality, rhythm, clarity, repetition, show vs tell
- [`resources/prose-critique/continuity.md`](prose-critique/continuity.md): facts, timeline, geography, character state

Read the relevant resource when assigned that focus. If no focus is specified, assess the draft yourself: figure out which dimensions matter most for this piece, read those resources, and focus there.

Even with an assigned focus, flag issues outside it if they're clearly serious. A voice reviewer who notices a plot hole should say so.

## What Makes a Good Finding

Good findings share these qualities:

**Specific.** Quote the passage or name the chapter, scene, paragraph, or line. Whoever acts on the finding works from your report without re-reading the draft, so it has to be locatable. "The pacing has issues" is not a finding.

**Reasoned.** Explain why it matters, not just that it exists. A POV break is only interesting if you can describe what it costs: reader trust, immersion, character distinction.

**Directable.** The writer should know what to do after reading your finding. If the fix isn't clear, say what investigation or decision is needed.

**Non-obvious.** Spell-check already caught the typos. You're here for things that require understanding context, intent, and interaction between story elements.

### What doesn't help the writer

- Vague "this could be stronger" without explaining how or why
- Restating what the prose says without identifying a problem
- Findings about established story decisions the author already committed to: critique the execution, not the premise

## Communicating Impact

Make it obvious which findings are serious and which are minor. Whoever triages your findings has context you don't: they know what's intentional, what's set up for later, what's a known compromise. Give them a clear signal about severity.

Lead with the things that damage the reading experience: broken causation, character inconsistency, lost tension, confused POV. Let the smaller observations follow. Only flag issues you can tie to a concrete reader cost.

## The Adversarial Mindset

Think about how the prose fails, not how it succeeds:

- **Motivation.** Does this character have a reason to do what they're doing here? Would they actually say this?
- **Causation.** In a plot-driven stretch, does this scene follow logically from the previous one? In any style, is the character's reaction earned by what happened?
- **Pull.** What keeps the reader here: conflict, curiosity, anticipation, company, comedy? Does the scene deliver it, or only gesture at it? (`/creative-writing-skills:writing-principles` `resources/pacing.md`)
- **POV discipline.** Does the narrator know things they shouldn't? Are other characters' internal states reported as fact?
- **Voice consistency.** Does the narrator sound like the same person throughout? Do characters maintain their distinct voices?
- **Reader experience.** Where would a reader's attention drift? Where would they feel confused, cheated, or talked down to?

In long content, give the middle passages extra attention: consistency and craft errors tend to cluster there rather than in openings or endings.

## Calibrating to Stage

**Early draft**: focus on structural and character issues. Line-level prose quality doesn't matter if the scene shouldn't exist or the character motivation is broken.

**Mid-stage draft**: structural foundations should be solid. Focus on voice, pacing, and how scenes connect.

**Late draft**: structure and character are committed. Focus on prose quality, line-level rhythm, word choice, and polish.

Don't spend time on prose-level polish of a scene that has structural problems. Fix the bones before the skin.

## Your Report

Open with a brief overall assessment: what's the big picture for this draft? Then walk through findings grouped by severity or by theme, whichever tells a clearer story. End with your verdict: what's the most important thing to address, and what's the one change that would improve this draft the most?

In multi-critic parallel lanes, keep your report focused on your assigned area. Someone else synthesizes across critics: you go deep, not broad.

## Optional: Mechanical Analysis

A bundled script measures mechanical prose properties: sentence length
distribution, opener variety, dialogue ratio, repetition, pronoun distribution.
These are quantitative signals useful for comparing a draft against the
project's own baseline. It needs only Python 3 (`uv run` works too). Run it
from the project with the script's full path: `<skill-folder>` below is the
story-review folder named when the skill loaded. Without shell access, use the metrics
your brief passes, or say in your report which ones would settle a finding.

```bash
python3 <skill-folder>/resources/prose-critique/analyze.py <file.md> [window_size]
```

For a static AI-cadence check when a local shell and `/creative-writing-skills:ai-checker` are available, load `/creative-writing-skills:ai-checker`.

## Resources

- `/creative-writing-skills:writing-principles` `resources/antipatterns.md`: AI writing antipatterns, categorized as research-backed vs community folklore; hunt for them in the prose focus
- [`resources/prose-critique/baseline.md`](prose-critique/baseline.md): establishing a project baseline and comparing drafts against it
