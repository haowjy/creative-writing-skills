# KB Layout

Follow the KB's own conventions when it has them; the layout below is a
starting suggestion for a story KB that has none.

`kb/` here means whatever folder the project already keeps its story notes in.

## Layers

**Canon & Catch-Up Summaries**: established facts the story has committed to, plus chapter and closed-arc catch-up summaries written for future `muse`, `spark`, and `writer` sessions so later chapters don't require re-reading whole earlier stretches (`canon/<arc>.md` with `## Chapter N` headings, or one arc summary file in `.context/` beside the chapters — whichever fits the project). Once a chapter is accepted, the facts it establishes are canon. Contradicting canon breaks reader trust.

**Wiki**: synthesized reference pages. How the magic system works, character
relationships, faction politics. Living documents that evolve as the story
develops.

**Styles**: two separate stores maintained with `/creative-writing-skills:style-creator` — generative
voice guides (`styles/<voice>.md`, `styles/characters/<name>.md`, plus
author-approved prose excerpts in `samples/`) and a defensive editorial style
sheet (`styles/style-sheet.md` holding book conventions, measured baselines,
and deliberate voice exceptions so copyediting never normalizes character
voice).

**Vocab**: canonical story terms, aliases, and exclusions. Project-wide terms
live in a vocab page at the KB root (for example `vocab.md`); domain terms live
beside the domain they govern, such as `world/vocab.md`.

**Issues**: tracked writing problems that span multiple chapters (recurring
tics, pacing patterns, continuity errors). See `resources/writing-issues.md`.

**Research**: durable external grounding and inspiration — real-world history,
primary sources, legends, domain mechanics, and other books/media (`/creative-writing-skills:creative-research`).
Raw material, **never canon** until the author adopts a detail into the story.

**Reader and character memory (`.context/` beside the chapters, never in `kb/`)**:
what a simulated reader or character believes after each chapter, mistakes
included. It isn't canon. Only `reader-sim` and `character-sim` write it; the
lead never edits these files and only deletes them to rebuild after an accepted
edit. Unaccepted-draft updates stay inside the draft (`/creative-writing-skills:draft-separately`).
Default names: `ch01.reader-memory.md`, `ch01.<persona>-reader-memory.md`,
`ch01.<character>-memory.md`, and `<arc>.reader-memory.md` /
`<arc>.<character>-memory.md` for a closed arc's recap. If the project keeps
them elsewhere outside `kb/`, follow that and record it in root `AGENTS.md`.

## Page Conventions

### One Concept Per Document

Each doc covers one coherent topic: one character, one location, one system.
When a doc covers two unrelated topics, split it. When two docs explain the
same thing from different angles, merge or cross-reference.

Name files by what they describe (`fire-magic.md`, `protagonist.md`), not
when they were written (`session-3-notes.md`).

### Organization

Starting layout for a new KB:

```text
kb/
  AGENTS.md                # agent routing & KB rules (what counts, non-obvious paths)
  README.md                # author's browsable index of every page
  characters/
    <name>.md              # one file per character
  vocab.md                 # project-wide canonical terms
  world/
    vocab.md               # worldbuilding terms when needed
    common-knowledge.md    # what each group/role knows or assumes (/worldbuilding)
    <topic>.md             # locations, factions, systems
    <domain>/
      vocab.md             # subdomain terms when needed
      <topic>.md           # nest when a domain has many pages
  timeline/
    <arc-or-period>.md     # chronological entries
  canon/
    <arc>.md               # hard facts & catch-up summaries per arc
  styles/
    <voice-name>.md        # narrator/POV voice guides (/style-creator)
    style-sheet.md         # book conventions, baselines & deliberate voice exceptions
    characters/
      <name>.md            # compact per-speaker voice sheets + off-plot anchor lines
  samples/
    <sample-name>.md       # author-approved prose samples (never unapproved AI drafts)
  issues/
    <issue-name>.md        # tracked writing problems
  research/
    <topic>.md             # durable external grounding & inspiration (not canon)
    sources/               # saved source snapshots/excerpts linked from topic notes
  atlas/
    <map-name>.html        # browsable story maps (/atlas), linking by relative path (e.g. ../characters/<name>.md)
```

### Linking

Link to related pages with relative paths. Prefer linking (or reorganizing,
then linking) to copying: one source of truth per concept, with a line of
context beside a link where the page needs it to read on its own. A character page links to
the location page for their home, the timeline entry for their arc, etc.
The kb has two front pages, one per reader:

- **`AGENTS.md`, for agents to navigate:** what counts as settled, which
  folder wins when two disagree, where proposals go, and a route line whenever a
  page answers a question its filename doesn't show ("what a villager would know:
  `world/common-knowledge.md`") (`/creative-writing-skills:qi-layer`). Harnesses load it at the start or
  when an agent begins work in the folder, so an agent has it without searching;
  it loads every time, so it carries routes, not a list of every page.
- **`README.md`, for the author:** the full browsable index, each page linked
  with a line on what it covers. Create it when the first note lands, and update
  it (and any route in `AGENTS.md`) when you add, rename, or remove a page.
Browsable story maps built with `/creative-writing-skills:atlas` live at `kb/atlas/*.html` (unless the
project keeps atlases elsewhere) and link to story docs by relative path (for
example `../characters/<name>.md`).

### Starting Front Pages

Don't pre-fill empty sections or copy skill rules into `AGENTS.md`. A prose
folder (`manuscript/`, `chapters/`) only needs its own `AGENTS.md` when the
project has rules specific to that folder.

Root `AGENTS.md`:

```markdown
# <Project Title>

Chapters live in `manuscript/`, grouped by story unit (parts, acts, arcs, volumes, or contained stretches) when the work is long, or flat for shorter pieces. Story notes live in `kb/` (see `kb/AGENTS.md`).

Keep story canon, character/world facts, and plot twists in `kb/`, not here: most agents load this file, including ones that draft or critique. Add one route line here (or in the chapters folder's `AGENTS.md`) pointing to where catch-up summaries (`kb/canon/` or `.context/`) and `.context/*-memory.md` files live — paths only, never plot recaps — so later sessions work from summaries first instead of re-reading earlier chapters.
```

`kb/AGENTS.md`:

```markdown
# Story notes (for agents)

These pages hold spoilers. Give an agent drafting in a limited POV or reading blind only the facts it may know, not the pages.

Accepted chapters and the author's decisions are canon. `research/` is reference material, never canon.

`README.md` is the author's index: update it when you add, rename, or remove a page.
```

`kb/README.md`:

```markdown
# Story notes

Every page in the notes and what it covers.
```

### Readability

Write pages that work in isolation:

- **Self-contained**: enough context that a reader doesn't need three
  other pages first
- **Scannable**: headers, bullets, tables. Bold key terms on first use.
- **Concrete**: specific story quotes, chapter references, scene citations
- **Current**: update when the story invalidates or extends what's here

## Vocab Pages

Use vocab pages when terms matter across agents: magic names, faction labels,
place names, titles, relationship labels, invented words, recurring in-world
phrases, and genre terms with project-specific meanings.

Each entry should include:

- **Canonical name**: the form agents should use
- **Definition**: one to three sentences, including what the term is not when ambiguity is likely
- **Aliases**: names the author, characters, drafts, or older kb pages actually use, and deprecated forms to retire
- **Source**: where the usage was established or decided
- **Related pages**: the wiki or canon pages the term governs

Resolve conflicts early. If two terms seem to name the same thing, pick the
canonical form with the author or flag it in your reply instead of carrying
both forward silently.

## When to Create vs Update

**Create** a topic page for its first settled fact. Topics with nothing
settled yet stay in planning notes.

**Update** an existing page when new chapters establish facts about it,
when the author makes decisions that change it, or when a page has become
stale.

**Split** a page when a reader looking for one fact on it has to read
through another topic to find it; **merge** two pages that answer the same
question.

## What Belongs in KB vs Work

The kb records accepted prose and what the author has decided: what holds now,
updated or removed whenever the author changes course. Durable external
grounding and inspiration research lives in `kb/research/` (or the project's
research folder), marked clearly as non-canon reference material so later
chapters and sessions can reuse it. Story pages built on ideas nobody has said
yes to go in a draft (`/creative-writing-skills:draft-separately`), critique reports stay
in the work directory, and brainstorm options and proposals go where the project
keeps planning notes, or in the work directory when it has none. Extract the
facts an accepted chapter establishes with `resources/fact-extraction.md`.

The work directory is the project's own work location if it has one, else the
session's work directory if your runtime provides one, else `work/` in the
project root. Follow the project's conventions when they set a layout;
otherwise this is a starting layout (including a single current-state note,
under whatever name fits the project):

```text
work/
  status.md              # current-state note: chapters, critique rounds, open questions, trials
  outline/               # arc- or book-level outlines; chapter outlines go in .context/ beside the chapter
  drafts/<name>/         # one folder per draft, laid out like the project (not in Meridian Flow)
  critique-reports/      # critic output for each round
  brainstorm/            # brainstorm captures and synthesis
```

The author's direct edits are authoritative: when yours would conflict with
theirs, say so instead of overwriting. On hosts without file tools
(claude.ai chat), return KB updates and the current-state note as text for the
author to save.
