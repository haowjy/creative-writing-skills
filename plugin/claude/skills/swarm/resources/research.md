# Research Swarms

Load `/creative-writing-skills:research-web` alongside this resource when lanes search outside sources.

## Breadth vs. Deep ("Down Every Path")

Choose the wave strategy before Wave 1:

- **Breadth sweep:** partition every independent front, item, community, or
  source type across 1–2 waves, then run one short wave to resolve conflicts
  and fill gaps before synthesizing.
- **Deep exploration:** treat Wave 1 as mapping the terrain. Require every
  worker's lane file to end with three sections:
  1. **Verified claims** — each tied to its primary source (URL, file/line, or
     exact record) and reading depth (`snippet`, `abstract`, `full`, `blocked`).
  2. **Dead ends ruled out** — what was checked and did not pan out, and where
     the worker looked, so later waves do not re-search it.
  3. **Ranked open leads** — concrete citations, terms, systems, or
     contradictions worth chasing next.
  Between waves, prune dead ends from the ledger and fan out the next wave down
  the highest-value live leads. Stop once a wave stops turning up load-bearing
  evidence or hits the wave/budget ceiling.

## Spread Angles and Avoid Rate Limits

Partition lanes across unlike angles — primary specs or records, literature,
real implementations, practitioner experience, and critics or counter-evidence
— rather than sending several workers to run the same queries.

Spread concurrent lanes across hosts and search backends so one wave does not
trigger throttles or bot walls on a single API or site. When a host
rate-limits, back off and mark that source `blocked` in the lane file instead
of retrying in a loop.

## Defend Against Echo-Chamber Synthesis

Require workers to save fetched primary pages or verbatim source excerpts
beside each lane file so later sessions can check or reuse them without
re-researching.

Several lanes repeating the same summary, blog post, or secondary citation are
one source, not independent corroboration. Deduplicate by primary origin during
synthesis, keep conflicting sources side by side with dates and authority, and
point the independent verification pass directly at the primary sources behind
the load-bearing claims.
