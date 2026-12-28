# Megaswarm (High Fan-Out and Multi-Branch Trees)

Use when the decomposed work exceeds ~12 lanes, splits into deep multi-branch
trees, or the user explicitly asks for a megaswarm or exhaustive sweep.

## Cluster Fan-Out and Compression

One orchestrator saturates if it briefs and synthesizes dozens of raw lanes
directly. Group the work into disjoint clusters, each writing a compressed
cluster report (for example, `swarm/<topic>/clusters/<cluster>.md`, or where
the request names) before root synthesis:

- **When your environment offers a spawn-capable sub-lead for the domain:**
  assign one sub-lead per cluster. Paste the sub-lead rules into each
  sub-lead's brief (sub-leads do not load this file): fan out leaf workers only
  (never nested sub-leads), gate leaf outputs against the evidence rule, stop on
  the exit conditions you give it for its cluster, deduplicate overlapping
  findings, and write a compressed cluster report holding verified claims with
  primary citations, what was ruled out, open leads worth chasing, and explicit
  gaps rather than a raw dump.
- **When no suitable worker can spawn (or subagents cannot nest):** run the
  clusters yourself as successive waves, compressing each finished
  cluster into its own cluster report on disk before starting the next so the
  root context stays bounded.

## Root Integration and Verification

Update the top-level ledger from cluster reports, resolve cross-cluster
contradictions (or dispatch one targeted follow-up wave for live leads that
span clusters), and run one fresh independent verifier across the top-level
synthesis before declaring done.
