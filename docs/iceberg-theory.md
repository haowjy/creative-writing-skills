← [Creative Writing Skills](../README.md)

# Iceberg Theory (Inline Notes, `.context/`, and Clean Reads)

When you write with AI, everything you know about a scene — what a beat is for, which line plants a later payoff, which wording is fragile — disappears as soon as the chat ends. [`/iceberg-theory`](../skills/iceberg-theory/SKILL.md) stores that backstage knowledge right inside your files so later sessions and critics see it, while stripping it cleanly before any blind read or publication.

*(Loaded automatically by [`muse`](muse.md), [`spark`](spark.md), and [`press`](press.md), or invoke `/iceberg-theory` directly whenever you want to annotate a draft, prep a clean read, or manage margin comments. Haven't installed the package yet? See the [Install guide](install.md).)*

## How the split works

1. **Surface prose** holds only what the reader sees (plus first-mention relative links to `kb/` pages for characters, places, or concepts).
2. **Inline HTML comments (`<!-- ... -->`)** sit directly above the chapter, each beat, and any load-bearing paragraph:
   - **Chapter header:** what the chapter is for, linked to its `.context/` outline, style guide, and sources.
   - **Beat comment:** what that beat does (tempo, texture, planting, turn) — if you can't name a job for a beat, cut or merge it.
   - **Paragraph comment (only when load-bearing):** guards fragile wording, non-obvious setups/payoffs, or canon facts a later edit might break.
3. **`.context/` notes** beside the chapter hold pre-drafting outlines, beat plans, and **secrets/future twists** (secrets never go in chapter comments where a POV-limited `writer` would see them).

### Example from [`examples/we-killed-the-dragon/`](../examples/we-killed-the-dragon/chapters/01-the-crown.md)

```markdown
<!--
Making room for her is such a habit he does it even while he's sending her away. If she can get him laughing, they'll be on the same side again. Keep the lip and the cheek. They're small enough to pass between them in a crowd.

[Breakfast](.context/01-outline.md#breakfast) · [Kat](../kb/characters/kat.md)
-->

He told one of the riders to go with me. I started to squeeze onto the bench next to my father and he slid over to make room, lifting his arm so I could tuck myself under it. I got my nose an inch from his and stared.
```

## Clean reads (`clean_read.py`)

Before a blind `reader-sim` pass, a POV-scoped `character-sim` pass, `/ai-checker`, or publishing, [`clean_read.py`](../skills/iceberg-theory/resources/clean_read.py) produces a clean copy without touching your working file:

```bash
# Default (prose): strips HTML comments and unwraps internal kb/ links, keeping external URLs
python3 skills/iceberg-theory/resources/clean_read.py ch01.md -o review/ch01.md

# Focus mode (for public repo docs & READMEs): strips comments, keeps reader-facing relative links
python3 skills/iceberg-theory/resources/clean_read.py --mode focus README.md -o review/README.md
```

- On agent-capable hosts (Claude Code, Meridian CLI, Grok Build, OpenCode, Antigravity), `muse` and `press` run `clean_read.py` automatically before blind checks.
- In Meridian Flow, clean reads are built-in.
- On Claude.ai web chat or Codex's native plugin, ask the model to strip comments and internal links into a clean copy before pasting into a fresh chat.

## Margin comments

Open review questions and passage-level critique findings live in margin comments (managed via [`comment.py`](../skills/iceberg-theory/resources/comment.py) on local projects, or native comment threads in Meridian Flow) instead of cluttering inline beat notes. Whoever fixes a thread resolves it; author judgment calls stay open for you.

## When to invoke `/iceberg-theory` directly

- *"Run `/iceberg-theory` on chapters 1–3 to add beat comments and `.context/` outlines before we revise."*
- *"Run `/iceberg-theory` to strip a `prose` clean read of chapter 4 so I can paste it into a blind `/reader-sim` chat."*
- *"Run `/iceberg-theory` to check open margin comments on chapter 2 before we polish."*

See the full skill specification in [`skills/iceberg-theory/SKILL.md`](../skills/iceberg-theory/SKILL.md).
