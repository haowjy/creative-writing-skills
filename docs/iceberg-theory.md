← [Creative Writing Skills](../README.md)

# Iceberg Theory (Inline Notes, `.context/`, and Clean Reads)

When you write with AI, everything you know about a scene — why a beat is shaped this way, what you deliberately left off the page and why, and which canon pages it leans on — disappears as soon as the chat ends. Without that invisible layer, the next session spells out unspoken subtext, resolves intentional ambiguity, cuts quiet setup as filler, or pads back in background or side-cases you cut to stay on point. [`/iceberg-theory`](../skills/iceberg-theory/SKILL.md) stores that backstage layer inside the document as standard **HTML comments (`<!-- ... -->`)**, so it travels beside each beat across sessions and edits without sidecar drift, stays invisible in rendered Markdown, and strips cleanly for blind reads and publishing.

*(Loaded automatically by [`muse`](muse.md) (multi-agent fiction), [`spark`](spark.md) (single-chat fiction), and [`press`](press.md) (nonfiction), or invoke `/iceberg-theory` directly whenever you want to annotate a draft, prep a clean read, or manage margin comments. Haven't installed the package yet? See the [Install guide](install.md).)*

## How the split works

1. **Surface prose** holds only what the reader sees (plus optional first-mention relative links to your `kb/` knowledge-base pages for characters, places, or concepts; `kb/` is created by [`/project-setup`](../skills/project-setup/SKILL.md)).
2. **Inline HTML comments (`<!-- ... -->`)** sit directly above the chapter, each beat, and any load-bearing paragraph:
   - **Chapter header:** what the chapter is for and any chapter-wide restraint, linked to its `.context/` outline, style guide, and sources.
   - **Beat comment:** why the beat is shaped this way (tempo, texture, planting, turn), anything it deliberately leaves out, unexplained, or ambiguous and why, and its outline, KB, or source-note links — if you can't name a job for a beat, cut or merge it.
   - **Paragraph comment (only when load-bearing):** guards an omission or ambiguity the beat comment doesn't cover, fragile wording, non-obvious setups/payoffs, or canon facts a later edit might break.
3. **`.context/` notes** beside the chapter hold its outline, plus one working note only when it needs diagrams, setup/payoff lists, blocking maps, or dropped takes (folder-wide notes hold arc-wide twist maps or background too big for an inline comment). Inline comments, outlines, and margin comments state the real reason — future twists and out-of-POV secrets included — while POV-limited writers and blind readers get `prose` clean reads and scoped briefs.

### Example from [`examples/we-killed-the-dragon/`](../examples/we-killed-the-dragon/chapters/01-the-crown.md)

```markdown
<!--
Making room for her is such a habit he does it even while he's sending her away. If she can get him laughing, they'll be on the same side again. Keep the lip and the cheek. They're small enough to pass between them in a crowd.

[Breakfast](.context/01-outline.md#breakfast) · [Kat](../kb/characters/kat.md)
-->

He told one of the riders to go with me. I started to squeeze onto the bench next to my father and he slid over to make room, lifting his arm so I could tuck myself under it. I got my nose an inch from his and stared.

First one to laugh loses. You can do anything you want with your face as long as you don't use your hands. My father could get to two if he bit the inside of his cheek. That's when I'd suck my top lip up against my nose. He never made it to three.
```

## Clean reads (`clean_read.py`)

Before a blind [`reader-sim`](../skills/reader-sim/SKILL.md) pass, a POV-scoped [`character-sim`](../skills/character-sim/SKILL.md) pass, a POV-limited `writer` read, [`/ai-checker`](../plugin/claude/skills/ai-checker/SKILL.md), or publishing, [`clean_read.py`](../skills/iceberg-theory/resources/clean_read.py) produces a clean copy without touching your working file:

```bash
# Default (prose): strips HTML comments and unwraps internal kb/ links, keeping external URLs
python3 <skill-folder>/resources/clean_read.py ch01.md -o review/ch01.md

# Focus mode (for public repo docs & READMEs): strips comments, keeps reader-facing relative links
python3 <skill-folder>/resources/clean_read.py --mode focus README.md -o review/README.md
```

- On agent-capable hosts (Claude Code, Meridian CLI, Grok Build, OpenCode, Antigravity), `muse` and `press` run `clean_read.py` automatically before blind checks (in `spark`, ask it to run `clean_read.py` when prepping a manual blind read).
- In [Meridian Flow](https://www.meridian-flow.com), clean reads are built-in.
- On Claude.ai web chat or Codex's native plugin, ask the model to strip comments and internal links into a clean copy before pasting into a fresh chat.

## Margin comments

Open review questions and passage-level critique findings live in separate `.comments/` sidecar files beside the chapter (managed via [`comment.py`](../skills/iceberg-theory/resources/comment.py) on local projects, or native comment threads in Meridian Flow), so they never clutter your prose or leak into clean reads. Whoever fixes a thread resolves it; author judgment calls stay open for you.

## When to invoke `/iceberg-theory` directly

- *"Run `/iceberg-theory` on chapters 1–3 to add beat comments and `.context/` outlines before we revise."*
- *"Run `/iceberg-theory` to strip a `prose` clean read of chapter 4 so I can paste it into a blind [`/reader-sim`](../skills/reader-sim/SKILL.md) chat."*
- *"Run `/iceberg-theory` to check open margin comments on chapter 2 before we polish."*

**Next steps:** [Install guide](install.md) · [Creative Writing Skills overview](../README.md) · [Full skill spec (`SKILL.md`)](../skills/iceberg-theory/SKILL.md)
