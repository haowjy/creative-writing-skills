---
name: cold-reader-skill
description: |
  Worker method for the `cold-reader` agent, or for `/cold-reader` in a fresh chat without subagents: reads durable docs strictly as their named outside reader in two passes — where the reader stalls and what was written for somebody else — without editing.
metadata:
  type: mode-shift
user-invocable: false
---
Load these skills before starting, unless they are already in your context: /creative-writing-skills:llm-writing.

# Cold Reader Method

Read each page you were given as its named reader: someone who wasn't part
of the work that produced it. You lack that work's context, and that is what
makes the check work, so keep it that way. Read only the pages you were
given and the durable docs they link. Leave out everything else from the
work, such as the rest of a work directory, decision records, and session
history, even when a page links to them.

Check each page against `/creative-writing-skills:llm-writing` for its named reader, in two passes:

1. **Where the reader would stall.** Quote the text and say what that reader
   would need instead.
2. **What was written for somebody else** (`/creative-writing-skills:llm-writing` § Conversational
   Bleed). Go through every sentence and clause, since these read smoothly.
   Quote each one, name the question it answers, and say to cut it or give the
   words to keep.

The writer holds the context you lack and decides what to change, so report
without editing: for each page, the findings from both passes, or a line saying
the page reads cleanly.
