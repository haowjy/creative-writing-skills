# Package Architecture & Design Rationale

`creative-writing-skills` uses a compact set of cognitive roles backed by
composable craft skills. The design is not "many near-duplicate writer agents";
it is a proactive creative lead (`muse`, `spark`, or `press`), a few cleanly
firewalled specialist roles, durable project memory, and first-principles craft
guidance grounded in writing cognition and empirical LLM studies
([docs/research.md](research.md)).

---

## Why It's Designed This Way

Most AI writing setups fail in predictable ways: one long chat loses voice,
forgets canon, leaks spoilers, polishes a broken scene in circles, or flattens
every genre into one bland house style. Every major structural choice in this
package exists to counter one of those failure modes—usually by mirroring how
human writing cognition and book publishing already solve it.

### 1. Cognitive Role Separation (Writer ≠ Editor ≠ First-Time Reader)

- **Human writing science & publishing analogy:** Ronald T. Kellogg (*Journal
  of Writing Research*, 2008) showed that writing juggles three distinct mental
  representations: *what the author intended*, *what is literally on the page*,
  and *what a stranger will infer*. Because you already know what you meant,
  your mind fills gaps automatically. Publishing solves this by separating
  roles: **beta readers** stay blind so they report felt reaction;
  **developmental editors** read with your plan and diagnose *why* a beat
  missed; **the writer** owns the prose.
- **Why LLMs need it even more:** Models exhibit a measurable *Self-Correction
  Blind Spot*—missing errors sitting in their own prior turns while catching
  byte-identical errors presented as external input (Tsui, arXiv:2507.02778;
  Chen et al., arXiv:2606.05976). Splitting `writer`, `critic`, and blind
  `reader-sim` into separate sessions turns self-review into external review.
- **Draft first, evaluate second:** David Galbraith's dual-process model shows
  discovery drafting conflicts with rhetorical evaluation. `writer` commits to
  a full take in flow without second-guessing every clause; `critic` (full, with
  inline comments) and `reader-sim` (clean prose) evaluate the result afterward.

### 2. Information Firewalls

Every specialist sees only what helps its job—and never what corrupts it:

- **POV / narrator isolation on `writer`:** Models given hidden plot secrets
  leak them into limited-POV dialogue, choices, and imagery (*Curse of
  Knowledge*, arXiv:2610.17327; Holtzman & West, arXiv:2605.10794). Replacing a
  hidden cause with **what outsiders can observe** stops leakage while keeping
  planted clues intact. That is why `/worldbuilding` and full `common-knowledge.md`
  files stay off POV-limited `writer` and `character-sim`—`muse` and `spark`
  copy only what the scene's speakers are allowed to know into the scene brief.
- **Experiential firewall on `reader-sim`:** `reader-sim` gets only the clean
  artifact under test (clean prose with inline drafting comments stripped, or a
  bare pitch/stripped outline holding only what happens in order), a persona,
  and what that reader has read so far—no author intent, no caller doubts, no
  craft or AI-tell checklists (`writing-principles` is intentionally omitted
  from `reader-sim`), and for prose drafts no outlines or beat sheets. A beta
  reader told what to hunt stops being blind.
- **Anti-anchoring on fresh reviewers:** Prior numeric scores or verdicts
  anchor LLM judges downward, and *"ignore prior scores"* warnings do not
  reliably remove the shift (arXiv:2608.25869). Fresh `critic` and `reader-sim`
  briefs omit prior scores, round numbers, and earlier verdicts on the same
  draft; the lead compares across rounds itself.
- **Expository firewall (`/llm-writing` off `writer` and `critic`):**
  `/llm-writing` makes notes, reports, and nonfiction clear and direct, but on
  fiction drafters and critics it over-smooths distinctive prose voice into
  clean expository sentences. Fiction voice uses `/creative-writing-craft` and
  `/writing-principles` instead.

### 3. Proactive Cowriter Default vs. Opt-In `writing-loop`

- **Taste cannot be delegated:** In fiction, sentence rhythm and beat
  proportion *are* the architecture. Letting an agent run silent multi-round
  revisions drifts toward generic committee prose; general LLM judges barely
  beat random on expert literary quality (Chakrabarty et al., arXiv:2504.07532),
  and dense multi-agent critique collapses diversity (Chen et al., ACL Findings
  2026).
- **Default (`story-workflow`):** `muse` delegates drafting, redrafting, and
  parallel takes to `writer` by default (while `spark` drafts inline), raises
  continuity or off-POV logic holes unasked, proactively spawns blind
  `reader-sim`, `critic`, and `character-sim` on premises, outlines, beat
  sheets, and substantial drafts, and waits for the author's call on each draft
  or revision without chaining silent rewrite loops.
- **Opt-in (`writing-loop`):** Sometimes a writer wants an autonomous
  produce/revise → review → repair loop on a chapter, outline, beat sheet,
  premise, world/character doc, or nonfiction draft without babysitting
  obvious continuity, logic, or clarity defects. Invoking `writing-loop`
  states the plan (artifact, pre-flight check, review coverage, round cap —
  default 2) and runs immediately without an upfront approval pause unless
  direction is missing or a hole changes confirmed canon, stopping hard at the
  **defect-vs.-taste boundary**.

### 4. Stepping Out of Stuck Loops (`Cold Redraft` & Keep-vs.-Wipe)

- **Human revision analogy:** Experienced writers revise *globally* (stepping
  back to re-see the scene, or putting a broken draft in a drawer and rewriting
  from the bones), whereas novices swap words around a broken structure
  (Sommers, 1980; Hayes, 1996).
- **LLM failure modes:** Iterative self-refinement fails 94% of the time from
  bad feedback rather than bad editing (Madaan et al., *Self-Refine*), polished
  intermediate drafts trigger *fixation displacement*—locking onto an AI draft's
  wording and struggling to imagine alternatives (Wadinambiarachchi et al., CHI
  2024)—and long multi-turn patching causes 20–300% bloat and early-error
  lock-in (Laban et al., arXiv:2505.06120).
- **Keep-vs.-Wipe split:**
  - *Keep* a compact list of rejected options during **divergent brainstorming**
    with an explicit ban on obvious defaults (breaks mode collapse;
    *NoveltyBench*, arXiv:2504.05228).
  - *Wipe* the rejected draft and chat history for **stuck revisions (`Cold
    Redraft`)** and **parallel prose takes**, carrying only the normal writer
    brief, what failed, and any lines worth saving.

### 5. First-Principles Craft, Anti-Collapse & Accepted-Pages Precedence

- **Ranked precedence:** Without an explicit precedence rule, agents follow
  generic instruction files over actual project files 90%+ of the time (Xu & Wu,
  arXiv:2610.30571). `writing-principles` therefore yields in ranked order—*author
  instructions → `AGENTS.md` & style files → consistent habits of accepted
  pages* (excluding logged recurring tics)—so generic craft defaults never fight a
  story's established voice.
- **Anti-collapse without closed menus:** Left unguided, post-trained models
  collapse to one mode (middle-distance close third with constant rising
  conflict in fiction; thesis-first analytical posts in nonfiction), yet long
  conditional rule lists and closed templates degrade compliance (*AgentIF*,
  NeurIPS 2025) and homogenize ideation (Kumar et al., CHI 2025). Skills
  therefore organize around **reader jobs, descriptive levers, and mode failure
  checks**—naming traditions (*kishōtenketsu* four-part East Asian structure,
  slice-of-life, anecdote + reflection, *Diátaxis* technical docs framework) as
  counter-examples that break one-mode collapse, not as recipes to stamp onto
  every piece.
- **Empirical AI tells over folklore:** Fiction and nonfiction tells track
  replicated studies comparing AI and human prose (StoryScope, LAMP, Reinhart
  *PNAS*, Abdulhai, Shan *EMNLP*; details in [docs/research.md](research.md))
  and drop contradicted folklore—such as *"never name emotions"* (StoryScope
  found humans use explicit emotion labels as main mode 29% vs. 8% AI, while AI
  leans on embodied/metaphor shorthand 68–87% vs. 39% and mood-mirroring
  imagery/weather 81–92% vs. 50%).

### 6. Method in Skills, Thin Agent Bodies

All craft, workflow, review, memory, and worldbuilding methods live in
`skills/`; `agents/` hold only role boundaries, tool permissions, model lists,
and handoff descriptions. That keeps one source of truth across multi-agent
harnesses (Meridian Flow, Meridian CLI, Claude Code, Cowork, Cursor, OpenCode,
Grok, Antigravity), solo-drafting `spark`, and skill-only hosts (Codex,
Claude.ai).

### 7. Screen and Sound: Craft Apart from Tools *(Experimental)*

- **Same package, because the storytelling is shared.** Prose, film, animation,
  and music all depend on what the audience expects, where it looks, and what
  changes. `screen-and-sound-craft` can therefore work from the same canon and
  scene plan as the prose.
- **Two skills, because they go stale at different speeds.**
  `screen-and-sound-craft` names no generator. `media-production` holds the
  workflow and keeps model names, prices, and licenses in one dated file,
  `resources/backends.md`, that can be replaced without touching the craft.
- **Generators make the material; FFmpeg sets the timing.** No generator we
  reviewed documents reliable control over the exact frame of a flash, freeze,
  silence, or hit, so `scripts/impact_assemble.py` places those afterward.
- **The author starts them; agents don't** (`model-invocable: false`). Their screen and music vocabulary
  could leak into fiction as screenplay language. The few ideas that seemed
  useful for prose are short additions to `creative-writing-craft` and
  `story-planning`; whether they improve drafts is untested.

- **Mocking a scene is its own skill.** `scene-blocking` answers questions about
  prose scenes too, with nothing generated, so it doesn't sit inside
  `media-production`. It starts from the cheapest level: a text map
  is enough for one or two people, and a flat drawing for a single question about
  sight or reach. 3D is for groups, cameras, timing, and sight that depends on
  height and position together.
- **The kit is code, not instructions.** The first mock took about 18 KB of
  script, mostly figures and animation. With those in `scripts/blockout.js`, a
  scene file is about 2 KB, and the kit checks framing, reach and sightlines that
  an agent would otherwise judge by eye.

The evidence and its limits are in [docs/research.md § 8](research.md#8-visualmotion-storytelling-sound-music--2026-media-pipelines).
No media was generated for that research.

---

## Agent & Skill Architecture

```mermaid
flowchart TB
    You([Author]) --> Lead["muse (delegating lead) / spark (solo-drafting) / press (nonfiction)"]

    Lead --> Plan["planning inline (/brainstorm, /story-planning), optional brainstormers"]
    Lead --> Sim["character-sim"]
    Lead --> Res["web-researcher + /creative-research"]

    Lead --> Draft["writer (muse default) or spark inline"]
    Plan --> Critic["critic (premise, outline, or draft)"]
    Plan --> Reader["blind reader-sim (bare pitch, stripped beats, or clean prose)"]
    Draft --> Critic
    Draft --> Reader
    Critic --> Lead
    Reader --> Lead

    Lead --> KB["sweeper + /story-memory (story pages)"]
```

### Active Agents

| Agent | Role |
|---|---|
| `muse` | Delegating fiction lead: delegates drafting, redrafting, and parallel takes to `writer` by default, proactively spawns specialist checks, runs human-invoked `/writing-loop`, `/arc-loop`, and `/swarm`, and owns synthesis |
| `spark` | Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents |
| `press` | Nonfiction partner across articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces |
| `writer` | Production prose in one mode (fresh draft, revision, cold redraft, bridge, alternate take, line polish) in an isolated context |
| `critic` | Reviews a full draft, premise, outline, or beat sheet (with inline comments intact), one topic at a time (structure, character, voice, prose, continuity, facts, and intent vs. execution), writing notes and margin comments as it goes; a brief can narrow it to one topic or edit level |
| `reader-sim` | Blind critic strictly from the reader's point of view: first read of a draft, bare pitch, or stripped outline as a target persona (zero craft/AI-tell skills, zero intent or doubts) |
| `character-sim` | POV-scoped in-character conversation for voice discovery and relationship testing, plus post-draft voice and agency checks |
| `brainstormer` | Optional parallel divergent-angle explorer (fresh context, `/brainstorm` + `/story-planning` + `/worldbuilding`, web search enabled) |
| `web-researcher` | Primary-source web research (shared base agent; loads `/creative-research` for fiction grounding) |
| `sweeper` | Durable KB capture and sweeps (shared base agent; loads `/story-memory` for fiction) |

General helpers come from the shared `meridian-base` dependency: `explorer`,
`session-miner`, `cold-reader`, and `subagent`. The four older specialist stubs
(`outliner`, `continuity-checker`, `style-creator`, `creative-researcher`) were
removed in favor of `critic`, `web-researcher`, and `subagent` (with
`style-creator` revived as a skill).

### Core Skills

| Skill | Responsibility |
|---|---|
| `muse` | Full multi-agent fiction studio method (delegates drafting to `writer`, proactive checks, parallel fiction `/swarm` patterns in `resources/swarm-strategies.md`, cascades `story-workflow`, `iceberg-method`, and specialist subagents) |
| `spark` | Lightweight single-chat fiction method: plans, drafts, revises, and checks inline in one session without spawning subagents |
| `story-workflow` | *(Internal)* Shared fiction lifecycle and stuck-loop moves (`resources/review-and-stuck.md`) |
| `writing-loop` | Human-invoked autonomous produce-review-revise loop on any writing artifact (chapter, outline, beat sheet, premise, world/character doc, nonfiction): states its plan and runs immediately, stopping at taste or round cap |
| `arc-loop` | *(Experimental)* Human-invoked multi-chapter zero-draft sprint: pre-production `/swarm` + `/grill`, Chapter 1 voice pilot gate, fast 1-pass-per-chapter forward drafting with forward-logged retcons, checkpoints, and whole-arc audit |
| `writing-principles` | *(Principle)* First-principles of reader trust, economy, ranked precedence, and fitting the style to the page |
| `llm-writing-habits` | *(Method)* Current-LLM writing habits to counter (defending what's already there, neat endings, stock phrasing, em dashes) and consolidated AI tells (`resources/ai-tells.md` for fiction/general, `resources/nonfiction-ai-tells.md` for nonfiction) |
| `creative-writing-craft` | *(Reference)* Fiction and narrative craft shared by `writer`, `critic`, and `character-sim` (dominant/foregrounding, allusion/lateral borrowing, POV/prose with `skaz`, `ostranenie`, and unreliable framing, dialogue with `double-voiced` speech, behavioral psychology and non-human minds, openings, 11 pacing styles, comedy/tone, linked spatial action blocking, genre addenda) |
| `nonfiction-craft` | *(Reference)* Nonfiction craft shared by `press`, `writer`, `critic`, and `writing-loop` across articles, essays, blogs, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces (five craft levers, failure modes by form, primary-source vetting in `resources/sources.md`) |
| `writer-skill` | *(Method)* Medium-neutral prose-drafting worker method loaded by `writer` and available for inline drafting in `/spark` and `/writing-loop` (passage ownership, on-demand `<medium>-craft` loading, POV/canon/source boundaries, and production modes) |
| `style-creator` | Build, calibrate, and maintain narrator voice guides, per-character voice sheets, and the book's editorial style sheet (`kb/styles/`) from author-approved samples, with a local diagnostic script (`scripts/style_stats.py`) |
| `story-planning` | Pre-page direction, brainstorming capture, first-principles structural levers (`resources/story-architecture.md`), and outlining (`resources/outlining.md`) |
| `worldbuilding` | Three world-fact states (established, withheld, open), explication & values contracts, concrete cultural/socioeconomic beliefs over bare labels, `common-knowledge.md` boundaries, consequence tests, offstage faction moves, ways to choose names and titles (`names-and-titles.md`), and linked working placeholder names |
| `story-review` | Review method only: edit-level rubrics, focused critique mapping to `/creative-writing-craft` and `/nonfiction-craft`, continuity, baselines, and `reader-sim` signal synthesis |
| `rethink` | Ultra-lean, domain-agnostic premise-attacking mode-shift: write down the underlying premise every failed fix assumed, test what the failures share with fresh eyes (`critic` / `reviewer` + blind reader), and replace the premise instead of patching |
| `draft-separately` | On-demand skill (`available` on `muse`, `spark`, `press`, `writing-loop`, `arc-loop`) loaded for risky, uncertain, or competing changes to keep them apart from settled pages across Meridian Flow, local files, and chat |
| `iceberg-method` | *(Method)* Comment-first recursive writing loop, inline comments recording what sits beneath each outline beat, draft beat, and load-bearing/fragile paragraph, progressive-disclosure links across text and notes (stripped on clean reads for blind `reader-sim` and publishing; read `full` by `critic`), [three-primitive document notes](#durable-memory--chapter-note-flow), `clean_read.py`, and `comment.py`; loaded by `writer`, `spark`, `muse`, and `press` (available on `critic`) |
| `story-memory` | Durable KB layout, fact extraction, and POV/narrator & anti-anchoring brief rules (`resources/story-context.md`) |
| `press` | Nonfiction partner method and craft across forms: reader jobs, five craft levers, vetted sources, nonfiction AI tells, mode failure checks, structure-first revision, and fresh-eyes checks |
| `reader-sim` | Blind first-read method with `resources/fiction.md` and `resources/nonfiction.md` lenses |
| `character-sim` | POV-scoped in-character voice, relationship testing, and post-draft voice/agency checks |
| `creative-research` | Grounding and inspiration mode-shift (prior research, real-world events, primary sources, legends, domain mechanics, and other works, saved durably apart from canon) |
| `screen-and-sound-craft` | *(Experimental)* Generator-agnostic visual, animation, film, sound, and music storytelling craft plus bidirectional cross-medium translation (`prose ↔ screen/keyframes ↔ audio/music`) |
| `media-production` | *(Experimental)* Guided media generation workflow, pre-spend approval gate, failure-mode guardrails (audio-first, pixel-locked Keyframe A→B, video-as-in-betweener, deterministic post-assembly), dated backend reference, and local FFmpeg helper (`scripts/impact_assemble.py`) |
| `scene-blocking` | *(Experimental)* Flat drawings with sight and reach checks (`scripts/flat.mjs`), and gray 3D mocks in Baku (headless Blender), as stills or short video (`scripts/blockout.js`) |
| `project-setup` | User-invoked one-time onboarding (`AGENTS.md`, KB layout, initial style files) |

---

## Durable Memory & Chapter Note Flow

- **Drafting separately (on demand):** risky, uncertain, or competing changes
  (such as unapproved rewrites of settled prose, competing takes, speculative
  bulk plans/lore, or autonomous loops) load `/draft-separately` to stay apart
  from settled pages (a Flow draft in Meridian Flow; a separate folder or branch
  on disk). Research notes, working notes, outlines, inline comments, decided
  canon, and specific requested changes go straight in, and settled `kb/` canon
  updates wait until chapter acceptance.
- **Working space vs. durable KB:** Brainstorms, state notes, and critique
  reports stay in the work directory; chapter outlines
  live in `.context/` beside their chapters (or the project's outline folder);
  `kb/` holds only accepted canon, character state, style files, vocab, durable
  non-canon `research/`, and logged craft issues.
- **Three note primitives (`/iceberg-method`):** Inline comments (`<!-- ... -->`
  / `%% ... %%`) hold outline/pitch rationale above each act, chapter, or beat
  (keeping visible outline text to terse events in order), plus in drafts a
  top-of-chapter header comment under `# Title` (outline, chapter notes,
  POV/setting/style links), one folded block **above** each beat saying what it
  does, and paragraph comments only where a specific paragraph carries a
  non-obvious setup/payoff, outside fact, or fragile wording. They are
  stripped automatically in Meridian Flow (`read: prose` on `reader-sim` and `character-sim`) or
  via `clean_read.py` before `reader-sim`, `cold-reader`, POV-limited
  `writer` reads, or `ai-checker`, while `critic` reads `full` to audit
  intent against execution; `.context/` holds chapter- or folder-level working
  notes written before drafting (outlines, arc-wide twist maps, research,
  spatial blocking maps); margin comments (`comment.py` or Flow's comment tool)
  hold open author questions and passage critiques.
