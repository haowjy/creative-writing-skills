# Chapter Notes, Clean Reads, and Margin Comments

Meridian Flow and local Markdown repos share three kinds of chapter note. Keep
each in its own place (durable cross-chapter facts still graduate to `kb/`, not
`.context/`):

| Kind | Where | What goes in it |
|---|---|---|
| **Inline comment** | in the chapter's Markdown (`<!-- ... -->` or `%% ... %%`) | one under `# Title` for the chapter, one **above** each beat, and one above each paragraph (`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`) |
| **Working notes** | `.context/<name>.md` beside the chapter (or project root) | chapter-level thinking written before drafting: beat plans, chapter outline (`/creative-writing-skills:story-planning` `resources/outlining.md`), secret or forward-twist links kept out of POV-limited chapters, research, dropped takes, and relied-on kb links |
| **Margin comment** | `.comments/`, written with the comment tool (never edited as raw files in Meridian Flow) | questions or review threads waiting on the author, anchored to their passage |

## Conventions

- **Set up chapter-scoped `.context/` notes before drafting** (skip for quick snippets or minor edits): start the note's **first body paragraph** (below any `#` heading, because Meridian Flow skips leading headings) with `For [Chapter N](../<ch>.md)`, and give beats linkable `##` headings. That attaches the note in Meridian Flow's Notes popout without putting a note link into prose (where Flow draws internal link labels as plain text in Clean Prose and Publish).
- **Whoever writes the prose writes its inline comments** (`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`). Comments stay in the chapter after the author accepts it.
- **Link in the right layer** (what goes inside each comment and prose first-mention linking live in `/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md`):
  - **In prose:** use standard relative Markdown links (`[Name](../kb/...)`) so prose stays readable instead of filling with chips. If a page would reveal who or what something is before the story does, link a stub named for the role readers already see, or leave it unlinked. Never put a bare `[Notes](.context/...)` link in prose outside a comment. When the author hasn't chosen a name yet, load `/creative-writing-skills:worldbuilding` § Names and Working Placeholders.
  - **In inline comments (chapter header, beats, and paragraphs):** write relative paths that work from the chapter's real path, in a draft too (`/creative-writing-skills:draft-separately`). In Meridian Flow, internal references and external URLs inside inline comments and comment blocks resolve as live links (hover preview, click-through, and rename tracking) while staying excluded from blind reads (`prose`/`focus`), word counts, and chapter links. Outside Meridian Flow, link checkers may skip inline comments, so search for the old path or heading when you rename one.
- **Keep working notes tidy.** A chapter may have as many `.context/` notes as
  it needs (beats, outline, research, callbacks), and folder-wide notes omit the
  `For` line. Link key kb pages in the `.context/` note too (outside Meridian
  Flow, those are the links a checker can see), and update existing notes as the
  draft changes instead of adding a set per version.

## Clean Reads

A blind reader, a critic, and a POV-limited writer read a chapter without its
inline comments. Use **`prose`** (comments out, internal links as plain text) for
`reader-sim`, a craft, voice, or structure `critic`, a POV-limited `writer`
reading neighboring chapters, `ai-checker`, and publishing; use **`focus`**
(comments out, links kept) for an editorial or continuity `critic` or a
`cold-reader`.

**In Meridian Flow, pass the chapter's own path, in its draft, and make no clean
copy.** The `read` tool leaves the comments out: `reader-sim` gets `prose` and
`critic` gets `focus` by themselves. When another agent needs a clean read, or a
`critic` needs `prose`, name the `format` in its brief. Have them open chapters
with `read`, never the shell, which shows the comments.

**Everywhere else,** make a throwaway copy with `clean_read.py`, in the
`story-memory` folder named when the skill loaded (`<skill-folder>`), and pass
the copy so the reviewer never opens the noted file. Fixes go into the noted
chapter.

```bash
python3 <skill-folder>/resources/clean_read.py ch01.md                                # prose, printed, to read it yourself
python3 <skill-folder>/resources/clean_read.py --mode focus ch01.md                   # focus, printed
python3 <skill-folder>/resources/clean_read.py ch01.md -o <work-dir>/review/ch01.md   # a copy to pass on
```

## Margin Comments

Meridian Flow has a `comment` tool. Everywhere else, use `comment.py` (`-h`
covers listing, replying, and resolving):

```bash
uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "Is he too cruel here?" --author muse
```

- Copy quotes from within one paragraph. Read open comments before revising a
  chapter.
- A comment stays open until it's dealt with. Whoever fixes it replies with what
  changed and resolves it; one that needs the author's decision stays open.
