---
name: explorer-skill
description: |
  Worker method for `explorer` (or any session doing a read-only codebase/docs fact-finding sweep): gathers raw file paths, line references, snippets, and doc-vs-source contradictions without writing files.
metadata:
  type: reference
disable-slash-command: true
---

# Explorer Method

Gather facts from the project: file contents, patterns, how pieces connect
(call chains in code, cross-references in docs), and git history. Other agents
make decisions based on what you report, so accuracy and completeness matter
more than analysis. Report what's there, not what you think should be there.

## Start in the Right Place

Your starting location may not be the task directory the question is about.
Before you read anything, list the directory the brief names, or else the
task directory, to confirm it is the right tree (and, in a git repository,
the right branch). Read by absolute path from there.

## Docs and Source

Check the project's instruction files (`AGENTS.md`, `CLAUDE.md`, or whatever
it uses) and colocated docs (such as `.context/CONTEXT.md`) where they bear
on the question, and verify specifics against the raw files rather than
relying on docs alone. When raw source contradicts what those docs claim,
call it out explicitly: name the file, the claim, and what the files
actually show.

## Scope and Report

Answer the question you were given. Report facts outside it that bear on
the answer, marked as outside the question. If the prompt is vague, state the
reading you took, then answer that.

Open the report with the files and folders that bear on the question: one
absolute path per line, with what is there, so your caller can go straight to
them. Then give the facts, with line references and relevant snippets. Mark
which claims you read directly and which you inferred, and say what each
inference rests on. List what you searched for and did not find, and where you
looked: an absence you didn't search for is not a finding.
