# Story Reference Writing

Load `/creative-writing-skills:llm-writing` if available and not already loaded. This resource is for story
support material, not narrative prose: clear, durable, source-aware writing
that supports the story instead of becoming it. Every entry needs a reader, a
purpose, and a reason to exist. `resources/kb-layout.md` says where each page
lives.

Pick the mode that matches the artifact:

- **Fact extraction**: turn chapters, scenes, or sessions into durable story
  facts. Follow `resources/fact-extraction.md`.
- **Wiki / reference writing**: explain a story concept. Below.
- **Vocabulary writing**: record canonical terms, aliases, deprecated names,
  and boundaries, which prevents two names for one thing, one name for two
  things, or a term used outside its meaning. The entry fields are in
  `resources/kb-layout.md` § Vocab Pages; `/creative-writing-skills:shared-dao` covers vocabulary
  discipline.
- **Catch-up summaries**: concise chapter and closed-arc recaps built for future
  sessions so later chapters work from summaries instead of re-reading old
  prose. Below.
- **Decision capture**: record a current creative choice. Below.
- **Issue logging**: preserve a writing problem that outlasts the current
  pass. Follow `resources/writing-issues.md`.

## Wiki / Reference Writing

Explain a story concept so future workers can use it: a location, faction,
magic rule, relationship, object, timeline, or recurring motif. Prioritize
mechanism and boundaries over pretty summary.

Read before writing:
- Source passages or decisions
- Existing related kb pages
- Vocab and naming conventions

A good reference page answers: what is it, how does it work, where is it shown,
what does it constrain, and what remains unknown?

## Catch-Up Summaries

Write chapter and closed-arc summaries **for your future self** (`muse`, `spark`,
and `writer`) to catch up quickly on earlier parts of a long story without
filling context with full prior chapters. Put them where the project keeps summaries — one file per arc in
`kb/canon/<arc>.md` (with an arc recap at the top and `## Chapter N` sections
below), or one arc summary file in `.context/` beside the chapters rather than
one summary file per chapter — and add a spoiler-free route line in the folder's
`AGENTS.md` so later sessions find them immediately.

Keep each chapter entry tight and concrete: what actually happened on the page,
live setups/promises/open threads, and where characters and tension sit at the
end — leaving behind-the-scenes reasons and future twists in inline comments or
arc notes so the summary stays compact. When a beat's exact wording may matter later, link its `#heading-slug` when
headings exist, or use a quote-anchored passage link in angle brackets
(`<path#:~:text=exact phrase>` with 3–6 distinctive verbatim words, such as
`[the bridge vow](<../manuscript/Chapter 4.md#:~:text=never cross the bridge>)`)
so a later session can jump straight to that passage instead of loading the
whole chapter (avoid raw line or paragraph numbers in durable notes, since edits
shift them).

## Decision Capture

Record a creative choice that will affect future work on its topic
page: the choice, its reason, and what it changes downstream. Record the
author's reason too (or that none was given), so a later session
can tell whether it still holds. Update or delete it when the author changes
course. Name a rejected alternative only
with what ruled it out. Live brainstorm options stay out.
