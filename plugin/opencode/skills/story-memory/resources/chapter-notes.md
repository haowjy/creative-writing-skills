# Chapter Notes, Clean Copies, and Margin Comments

Meridian Flow and local Markdown repos share three kinds of chapter note. Keep
each in its own place (durable cross-chapter facts still graduate to `kb/`, not
`.context/`):

| Kind | Where | What goes in it |
|---|---|---|
| **Inline comment** | in the chapter's Markdown (`<!-- ... -->` or `%% ... %%`) | one folded block per beat: its job, links, fragile-line guards, TKs, cut prose (`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`) |
| **Working notes** | `.context/<name>.md` beside the chapter (or project root); start chapter-scoped notes with `For [Chapter 1](../ch01.md)` | chapter-level thinking: beat plans, chapter outline (`/creative-writing-skills:story-planning` `resources/outlining.md`), secret or forward-twist links kept out of POV-limited chapters, research, dropped takes, and relied-on kb links |
| **Margin comment** | `.comments/`, written with the comment tool (never edited as raw files in Meridian Flow) | questions or review threads waiting on the author, anchored to their passage |

## Conventions

- **Whoever writes the prose writes its inline comments** (`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`). Comments stay in the chapter after the author accepts it. Keep secret and future-twist links in the chapter's `.context/` working note, never in its inline comments, because later POV-limited writers receive the noted chapter on revision.
- **Link to everything, in the right layer:**
  - **In prose:** link an entity's page with a standard relative Markdown link (`[Name](../kb/...)`) on its first mention so prose stays readable instead of filling with chips. When the author hasn't chosen a name yet, load `/creative-writing-skills:worldbuilding` § Names and Working Placeholders.
  - **In inline comments:** link everything the beat touches or serves — its outline beat, setups and payoffs, kb/canon pages, style rules, prior chapters, and non-secret plans, written as relative paths from the chapter's final folder. In Meridian Flow, internal references and external URLs inside inline comments and comment blocks resolve as live links (hover preview, click-through, and rename tracking) while staying excluded from blind reads (`prose`/`focus`), word counts, and chapter links. Outside Meridian Flow, link checkers may skip inline comments, so search for the old path or heading when you rename one.
- **Keep working notes tidy.** A chapter may have as many `.context/` notes as
  it needs (beats, outline, research, callbacks), and folder-wide notes omit the
  `For` line. Link key kb pages in the `.context/` note too (outside Meridian
  Flow, those are the links a checker can see), update existing notes as drafts
  iterate, and point their `For` link at the current draft instead of
  duplicating them per draft version.

## Reading Clean Copies and Adding Margin Comments

Run these from the `story-memory` folder named when the skill loaded
(`<skill-folder>`):

```bash
python3 <skill-folder>/resources/clean_read.py ch01.md                                             # print prose view to stdout (default: strips notes, unwraps internal .md links)
python3 <skill-folder>/resources/clean_read.py --mode focus ch01.md                                # print focus view to stdout (strips notes, keeps internal links)
python3 <skill-folder>/resources/clean_read.py ch01.md -o <work-dir>/review/ch01.md                # write a throwaway clean copy (-o) for reader-sim, critic, or ai-checker
uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "Is he too cruel here?" --author muse
```

- Print to stdout to read a noted chapter clean yourself; use **`-o`** to write
  a throwaway clean file when passing a chapter to blind `reader-sim` (so it
  never opens the raw noted file), `ai-checker`, or a parallel review council.
- Use **`prose` mode** (default) for `reader-sim`, craft/voice/structure
  `critic`, `ai-checker`, and publishing; use **`focus` mode** when a continuity
  `critic` or `cold-reader` needs clean text while still seeing where links
  point.
- The clean copy is thrown away after the review; fixes go into the noted
  chapter.
- `comment.py -h` covers listing, replying, and resolving. Copy quotes from the
  noted chapter, within one paragraph. Read open comments before revising a
  chapter.
- Meridian Flow needs neither script: it has a built-in `comment` tool and reads
  `critic` and `reader-sim` in `prose` mode automatically.
