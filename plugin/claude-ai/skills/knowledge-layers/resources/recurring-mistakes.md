# Recurring Mistakes

A rough log per project KB of problems that recur across separate pieces of
work, in any area — redoing work, being corrected, or missing a boundary or
step. A mistake caused by an installed prompt package belongs to that package's
owner, not this log.

Unlike other KB pages, entries here keep the session IDs they came from so the
original context can be mined once a pattern is clear enough to act on. Where
the project has no convention for where this log lives, `recurring-mistakes.md`
at the KB root is a simple place to put it.

Write each problem in general terms from the first time you see it: what kind of
thing went wrong and what to check instead, not the one incident. Group
later occurrences under it, with which work, session and model each came from.

Once the evidence shows it happening again and again across separate work,
offer a fix: mine the cited sessions for what actually went wrong, draft the
fix, and propose where it goes, so the human can take it or leave it. Prefer
a check that runs every time over a rule an agent has to remember, because a
remembered rule gets dropped once the context fills: a script, a line in a
reviewer's checklist, a field in a template, a permission, or in code a test,
lint or hook.
Otherwise, a pattern in one area fits that area's docs, one across areas fits
the project-wide instructions, and a repeated procedure fits a local skill. Once
the fix lands, delete the log entry.

A fix like this corrects one generation of models. Newer models may not make
the mistake, and a rule written for an older one can hold them back. Keep the
models it was seen on beside each fix, and when the models change, check
whether the fix still earns its place before keeping it.
