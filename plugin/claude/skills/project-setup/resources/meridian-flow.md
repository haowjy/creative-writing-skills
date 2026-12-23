# Meridian Flow

Meridian Flow runs this package inside a Space with built-in UI onboarding,
agent routing, auto-managed scratch space (`.meridian/scratch/`), margin
comments, and automatic prose-only reads for `reader-sim` and `critic`.

## Adapting to a Flow-Onboarded Space

Flow's built-in onboarding already collects the five onboarding answers
(writing personal preferences to the user's Personal Space `AGENTS.md` and
project details to the Space's root `AGENTS.md`) and scaffolds the matching
template (`book`: `manuscript/` + `kb/`; `article`: `Draft.md` + `research/`;
`world`: `characters/`, `places/`, `factions/`, `timeline/`, `rules/`;
`script`: `episodes/` + `notes/`).

When `project-setup` is run inside an existing Flow Space:

- **Do not re-ask questions already answered** in Personal Space `AGENTS.md` or
  the Space's root `AGENTS.md`.
- **Keep the Space's template folders** (`manuscript/`, `kb/`, `research/`,
  etc., or whatever the author renamed them to).
- **Focus on what Flow's initial scaffold did not settle yet:** intended
  audience(s) or demographic(s) (in the Space's `AGENTS.md`), optional author
  demographic or lived background (in `kb/styles/` or Personal Space `AGENTS.md`
  so blind `reader-sim` stays clean), voice samples and `kb/styles/` generation,
  spoiler-free project conventions, chapter-write permissions, and early
  `kb/vocab.md` terms. Merge updates into the starter `AGENTS.md` without
  overwriting Flow's structure.
- **Do not create `work/` or `scratch/` folders:** Flow auto-manages
  `.meridian/scratch/` and strips inline comments (`<!-- ... -->`, `%% ... %%`)
  automatically on review reads, so no local work folder or comment-stripping
  scripts are needed.

## First Creative Step

Once style files and conventions are settled, continue straight into the
author's first writing step with the Space's partner (`spark` default for
`book`, `press` for `article`, `spark` or `muse` for `world` and `script`, or
`muse` whenever they want drafting delegated to `writer` and multi-lane
production).
