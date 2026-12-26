# Working Notes, Clean Reads, and Margin Comments

Meridian Flow and local Markdown repos share three kinds of document note. Keep
each in its own place (durable cross-chapter or cross-piece facts still go to
`kb/` or `research/`, not `.context/`):

| Kind | Where | What goes in it |
|---|---|---|
| **Inline comment** | in the document's Markdown (`<!-- ... -->` or `%% ... %%`) | one below the top `#` heading, one **above** each beat or section, and one above each paragraph (`resources/inline-comments.md`) |
| **Working notes** | `.context/<name>.md` beside the document (or project root) | pre-drafting thinking: beat plans, outline (fiction: `/creative-writing-skills:story-planning` `resources/outlining.md`), secret or forward-twist links kept out of POV-limited chapters, research, blocking maps, dropped takes, and relied-on project links |
| **Margin comment** | in Meridian Flow, via the `comment` tool (never edit `.comments/` raw); in local repos, `.comments/` via `comment.py` | questions or review threads waiting on the author, anchored to their passage |

## Working Notes and Link Behavior

- **Set up document-scoped `.context/` notes before drafting** (skip for quick
  snippets or minor edits): start the note's **first body paragraph** (below any
  leading `#` heading, because Meridian Flow skips leading headings) with
  `For [Chapter N](../<ch>.md)` (or the piece's title and path), and give beats
  or sections linkable `##` headings. That attaches the note in Meridian Flow's
  Notes popout without putting a note link into prose. Folder-wide notes omit
  the `For` line.
- **Live links inside inline comments:** in Meridian Flow, internal references
  and external URLs inside inline comments and comment blocks resolve as live
  links (including rename tracking) while staying excluded from blind reads
  (`prose`/`focus`), word counts, and chapter links. Outside Meridian Flow, link
  checkers may skip inline comments, so search for the old path or heading when
  you rename one.
- **Link and update notes in place:** link key project pages in the `.context/`
  note too (outside Meridian Flow, those are the links a checker can see), and
  update existing notes as the draft changes instead of adding a set per
  version.

## Clean Reads

`reader-sim`, `critic`, `cold-reader`, and a POV-limited `writer` reading
neighboring chapters read without inline comments. Use **`prose`** (comments
out, internal links as plain text) for `reader-sim`, a craft, voice, or
structure `critic`, a POV-limited `writer` reading neighboring chapters,
`ai-checker`, and publishing; use **`focus`** (comments out, links kept) for an
editorial or continuity `critic` or a `cold-reader`.

**In Meridian Flow, give the reviewer the document's own path, in its draft, and
make no clean copy.** `read` hides inline comments from `reader-sim` (`prose`)
and `critic` (`focus`) automatically. When another agent needs a clean read, or
a `critic` needs `prose`, name the `format` in its brief. Have them open
documents with `read`, never the shell or `full` on `read`, which show the
comments.

**Everywhere else,** make a throwaway copy with `clean_read.py` in the folder
holding this skill's `SKILL.md` (`<skill-folder>`), into any temporary review
folder, and pass the copy so the reviewer never opens the noted file. Fixes go
into the noted document.

```bash
python3 <skill-folder>/resources/clean_read.py ch01.md                                # prose, printed, to read it yourself
python3 <skill-folder>/resources/clean_read.py --mode focus ch01.md                   # focus, printed
python3 <skill-folder>/resources/clean_read.py ch01.md -o <review-dir>/ch01.md        # a copy to pass on
```

## Margin Comments

Meridian Flow has a `comment` tool. Everywhere else, use `comment.py` (`-h`
covers listing, replying, and resolving):

```bash
uv run <skill-folder>/resources/comment.py add ch01.md --quote "exact words" --body "Is he too cruel here?" --author <your-name>
```

- Quote a few words from within one paragraph that contain no link. Read open
  comments before revising a document.
- A comment stays open until it's dealt with. Whoever fixes it replies with what
  changed and resolves it; one that needs the author's decision stays open.
