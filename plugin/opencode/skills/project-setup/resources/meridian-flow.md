# Meridian Flow

Meridian Flow runs this package inside a Space with built-in UI onboarding,
agent routing, auto-managed scratch space (`.meridian/scratch/`), margin
comments, automatic clean reads for `reader-sim` and `critic`, and no
auto-loaded `AGENTS.md` for `reader-sim` and `character-sim`.

## Adapting to a Flow-Onboarded Space

Flow's built-in onboarding already collects the five onboarding answers
(writing personal preferences to the user's Personal Space `AGENTS.md` and
project details to the Space's root `AGENTS.md`) and scaffolds the matching
template (`book`: `manuscript/` + `kb/`; `article`: `Draft.md` + `kb/research/`;
`world`: `kb/characters/`, `kb/places/`, `kb/factions/`, `kb/timeline/`, `kb/rules/`;
`script`: `episodes/` + `kb/`).

When `project-setup` is run inside an existing Flow Space:

- **Do not re-ask questions already answered** in Personal Space `AGENTS.md` or
  the Space's root `AGENTS.md`.
- **Keep the Space's template folders** (`manuscript/`, `kb/`, `kb/research/`,
  etc., or whatever the author renamed them to).
- **Focus on what Flow's initial scaffold did not settle yet:** intended
  audience(s) or demographic(s) (in the Space's `AGENTS.md`), optional author
  demographic or lived background (in `kb/styles/` or Personal Space `AGENTS.md`
  so blind `reader-sim` stays clean), voice samples and `kb/styles/` generation,
  spoiler-free project conventions, chapter-write permissions, and early
  `kb/vocab.md` terms. Merge updates into the starter `AGENTS.md` without
  overwriting Flow's structure.
- **Do not create `work/`, `scratch/`, or `drafts/` folders:** Flow auto-manages
  `.meridian/scratch/` and has its own drafts (`/creative-writing-skills:draft-separately`), and review reads leave inline comments out.

## First Creative Step

Once style files and conventions are settled, continue straight into the
author's first writing step with the Space's partner (`muse` default for
`book`, or `spark` if chosen during onboarding; `press` for `article`; suggest
`spark` or `muse` for `world` and `script`).
