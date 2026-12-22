# Chapter Notes, Clean Copies, and Margin Comments

Meridian Flow and local Markdown repos share three kinds of chapter note. Keep
each in its own place (durable cross-chapter facts still graduate to `kb/`, not
`.context/`):

| Kind | Where | What goes in it |
|---|---|---|
| **Inline comment** | in the chapter's Markdown (`<!-- ... -->` or `%% ... %%`) | TKs, cut prose, guards on fragile lines, or craft reasoning for a non-obvious beat, setup, or wording choice |
| **Working notes** | `.context/<name>.md` beside the chapter (or project root); start chapter-scoped notes with `For [Chapter 1](../ch01.md)` | chapter-level thinking: beat plans, scene jobs, setups for later, research, dropped takes, and links to the kb pages the chapter relies on |
| **Margin comment** | `.comments/`, written with the comment tool (never edited as raw files in Meridian Flow) | questions or review threads waiting on the author, anchored to their passage |

## Conventions

- **Whoever writes the prose writes its inline notes** (load
  `/creative-writing-skills:creative-writing-craft` for inline drafting notes). They stay in the chapter
  after the author accepts it.
- **Keep working notes tidy.** A chapter may have as many `.context/` notes as
  it needs (beats, research, callbacks), and folder-wide notes omit the `For`
  line. Update existing notes as drafts iterate and point their `For` link at
  the current draft instead of duplicating them per draft version.
- **Link what you name.** Use standard relative Markdown links
  (`[Name](../kb/...)`) the first time a chapter or note names a character,
  place, object, or rule that has a page. In Meridian Flow only links in prose
  and `.context/` notes resolve as references (not links inside `<!-- ... -->`),
  so link every page the chapter relies on in its `.context/` notes too. When
  the author hasn't chosen a name yet, load `/creative-writing-skills:worldbuilding` § Names and Working
  Placeholders.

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
- `comment.py -h` covers listing, replying, and resolving. Read open comments
  before revising a chapter.
- Meridian Flow needs neither script: it has a built-in `comment` tool and reads
  `critic` and `reader-sim` in `prose` mode automatically.
