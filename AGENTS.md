# creative-writing-skills

Agents and skills for fiction and nonfiction writing: `muse` is the delegating
fiction lead, `spark` is the solo-drafting fiction partner, `press` is
the nonfiction partner, and specialist agents handle drafting, critique, blind
reader simulation, character simulation, research, and KB capture. The same
source ships via **Mars** (Meridian's package/build manager) to meridian-cli
and Meridian Flow, as plugins for Claude Code, Cowork, Codex, Cursor, OpenCode,
Grok, and Antigravity, and as Claude.ai `.skill` zips on each GitHub Release.
Codex, OpenCode, and Claude.ai chat get skills without agents.

## Rules

- **Write method into skills, not agent bodies.** `creative-writing-muse` and
  `story-workflow` hold how `muse` works; agent bodies hold only the job,
  boundaries, and handoff contract. Behavior trapped in an agent body never
  reaches skill-only hosts (Claude.ai, Codex, OpenCode).
- **Write how to brief an agent into its `description`,** which a lead reads
  when it spawns, in about three sentences: when to spawn it, what to pass, what
  comes back. The detail of what to pass, and what each agent may know, has one home, `skills/story-memory/resources/story-context.md`;
  descriptions point there. `kb-lead` belongs to `meridian-base`, so its fiction
  brief is in `/story-workflow` § Record Accepted Work and Present.
- **Meridian Flow overrides & model aliases.** Agent `models:` lists use
  Meridian model aliases (resolved via `meridian mars models aliases`).
  `reader-sim` declares `harness-overrides: { meridian-flow: { read: prose } }`
  (stripping inline comments and internal KB links for blind reads) and `critic`
  declares `harness-overrides: { meridian-flow: { read: focus } }` (stripping
  inline comments while keeping internal KB links visible for continuity
  reviews); Mars preserves this key without emitting it into CLI harness
  configs.
- **`plugin/` and the root catalogs are Mars output.** `meridian mars build plugin`
  writes `plugin/`, `.claude-plugin/`, `.cursor-plugin/` and `package.json` from the
  source and the published dependency graph; commit them with the source change that
  caused them. CI rebuilds with the `mars-agents` version pinned in
  `.github/workflows/ci.yml` and fails on any diff, so a hand edit, a stale tree, or a
  tree built by a different Mars version fails it.
- **Take all of meridian-base except its hooks.** `exclude` on `[dependencies.meridian-base]`
  in `mars.toml` names the hooks, which would act on a user's whole harness. When
  meridian-base adds a hook, add its name there; `scripts/check_refs.py` fails if the built
  plugin ships any hook.
- **Destination sync and AI checking come from their own dependencies (`writing-sync`, `ai-checker`).** Don't vendor their skills here.
- **Project setup runs one walkthrough per environment.** `skills/project-setup` is
  `model-invocable: false` (users start it, agents never do); its resources hold
  one walkthrough per environment and `SKILL.md` loads exactly one.
  `bootstrap/project-setup/BOOTSTRAP.md`, meridian-cli's first-run document,
  only names the skill and the meridian-cli walkthrough.
- **`/writing-principles` Economy ends on a question on purpose** ("What's the
  reader already doing for you?"). It is an untested hypothesis on whether a
  question triggers a better self-check than a statement; keep it until a
  side-by-side comparison settles it.
- **Chapter `.context/` notes first, per-beat inline comments, and entity/context cross-linking are intentionally prescriptive**
  (`skills/story-workflow/SKILL.md`, `skills/writing-loop/SKILL.md`,
  `skills/creative-writing-craft/resources/prose-modes.md`,
  `skills/story-memory/resources/chapter-notes.md`,
  `skills/story-planning/resources/outlining.md`). Do not loosen them back to
  "comment only when non-obvious": the point is that pacing drags get caught in
  the chapter's `.context/` beat note (or beat-comment skeleton) before prose is
  written, and both the author and later models always see the original intent
  behind every beat — which outline beat it serves, what it sets up or pays off,
  what entities and kb/canon it relies on, and what fragile wording it protects
  — instead of losing those reasons across sessions and revisions. Keep the
  boundary where it sits: chapter `.context/` beat note first (with
  `For [Chapter N]` in the first body paragraph below `# Title`), top-of-chapter
  header comment under `# Title`, one comment above each beat (letting prose
  discovery win within confirmed beats and updating comments + fragile-line
  guards afterward; an exploratory pass may add its beat comments right after
  drafting; never phrase-by-phrase on first drafts), higher-level entities
  always linked on first mention in prose (unless revealing an unrevealed
  identity) with structural/note links inside comments, and secret/future-twist
  links kept in `.context/` notes so POV-limited writers never see them.

## Commands

```bash
meridian mars build plugin                         # rebuild plugin/ and the catalogs
meridian mars check                                # package, frontmatter, stale plugin output
python3 scripts/check_refs.py                      # every skill reference in plugin/claude resolves
claude plugins validate plugin/claude              # plugin manifest and components
claude plugins validate .claude-plugin/marketplace.json
python3 scripts/create_skill_zips.py               # Claude.ai zips/*.skill (CI does this on release)
python3 scripts/create_plugin_zip.py               # single zips/creative-writing-skills-plugin.zip (CI does this on release)
meridian -C "$PWD" mars version patch --push --no-tag   # release: bump, rebuild, commit, push; CI tags
git config core.hooksPath .githooks                # once per clone: run these checks at commit
```

Rebuild, then run `check_refs.py`, after any edit that names a skill: it fails when a
shipped file names a skill the plugin does not ship. It can't see agent names, which are
plain backticked words, so check by hand that a new one exists here or in meridian-base. The pre-commit
hook skips its Mars checks when bare `mars` isn't on PATH.

## Releasing

Run `meridian -C "$PWD" mars version patch --push --no-tag` (or `minor` when
the scope warrants it; `-C "$PWD"` targets this package directory when running
from another workspace). It promotes `[Unreleased]`, rebuilds `plugin/` so the
marketplace `ref` names the new version, commits and pushes the branch, and
makes no tag. When bumping `meridian-base` across a minor version, release the
dev-tool dependency `meridian-prompter` (listed under `[local-dependencies]` in
`mars.toml`) first via its own `mars version` release if it pins an older
`meridian-base` range—otherwise `mars upgrade` hits a dependency conflict—then
run `meridian -C "$PWD" mars upgrade` before `mars version`, because `mars
version` validates against `mars.lock`. `.github/workflows/release.yml` runs on
that push: when `mars.toml`'s version has no GitHub Release yet (and any
existing tag points at the pushed commit), it runs `ci.yml`, then
`scripts/check_release.sh` (version parity and changelog section), tags the
commit if untagged, and creates the GitHub Release with `creative-writing-skills-plugin.zip`,
the `.skill` zips, and that changelog section.

Because idempotency is keyed on the GitHub Release, a failed run before or
after tagging retries on the next push or `workflow_dispatch`, and forgetting
`--no-tag` still publishes the GitHub Release instead of silently skipping it.

## Watching (Unverified Behavioral Checks)

Items below await real-task verification; remove an item once real sessions
confirm it holds reliably.

- **Projects with external KBs or custom layouts (`/creative-writing-muse`, `critic` continuity lane, `/project-setup`, `/story-planning`).** Verify that `muse` recognizes an external or custom-path KB as set up instead of suggesting `project-setup`, `critic` on continuity reads the project's KB and vocab pages, and outlines/brainstorms/issues land where the project keeps them.
- **Muse delegating-lead default & proactive specialist spawns (`agents/muse.md`, `/creative-writing-muse`, `/story-workflow`, `/writing-loop`).** Verify that `muse` delegates drafting, redrafting, and parallel takes to `writer` by default (writing inline only for short snippets), proactively spawns blind `reader-sim`, `critic`, `character-sim`, and `web-researcher` on premises, outlines, beat sheets, and substantial drafts without waiting for a separate ask, shows each draft or revision for the author's call (never chaining silent multi-round auto-rewrites), and records each ruling on its topic's page as it's made (not only in the work directory's state note or chat). Watch fast/literal models like `deepseek-flash` to confirm proactive spawns don't fire on trivial typo edits or silently loop.
- **Pacing and style-range rules (`skills/creative-writing-craft/resources/` and `skills/writing-principles/resources/ai-tells.md`).** Verify that `critic` establishes the story's established mode (POV, pacing, exposition, emotional volume, comedy) from its accepted pages before flagging issues—and doesn't ask a quiet chapter for plot or flag deliberate omniscience, retrospective hindsight, earned declarations, or explicit comic retorts (*tsukkomi*/footnotes). Verify it still faults generic quiet chapters, stalling plot chapters, and unattributable thoughts, that `writer` doesn't slip a threat into a quiet scene or swap a named emotion for stock body/weather shorthand, and that accepted chapters produce low false flags.
- **Worldbuilding & cultural/socioeconomic priors (`/worldbuilding`, `skills/worldbuilding/resources/common-knowledge.md`).** Verify that `muse`/`spark` confirm how much world mechanics to explain (explication contract) and whether attitudes stay period-true or modern (values contract), and record both in `AGENTS.md` or style files. Verify they keep established, decided-but-withheld (with observable clues on spoiler pages), and deliberately open states apart; populate `common-knowledge.md` with concrete beliefs and links rather than bare labels; copy only safe speaker limits into POV-limited writer briefs; and catch knowledge/diction leaks in `critic` without flagging articulate villagers or demanding a dissenter per scene.
- **KB capture discipline (`kb-lead`, `/story-memory`).** Verify that accepted prose and author rulings update the KB cleanly while brainstorms, drafts, and trial directions stay in the work directory (never hardening into canon).
- **`critic` editorial review & cross-chapter continuity.** Verify that editorial reviews read the full draft first, lead with an overall diagnosis ordered by reader cost without writing replacement prose, and full-story continuity passes walk KB links with `/shared-dao`.
- **`writer` and `critic` without `/llm-writing`.** `/llm-writing` was intentionally omitted from `writer` and `critic` to avoid over-smoothing fiction voice into expository prose; watch that negation pairs (`"It's not X, it's Y"`) and summary endings don't creep back in while readability stays strong.
- **Brief wording in agent descriptions (`"tell it to load"`, not `"attach"`).** Claude Code subagents have no Meridian `--skills` attach mechanism and act on plain-text `"tell it to load"` instructions instead; verify both Meridian spawns and Claude Code subagents load named skills from this wording.
- **`spark` primary runs (`agents/spark.md`, `/spark`).** Verify that `spark` drafts and revises prose inline itself (including running `/writing-loop` with itself drafting inline and spawning clean-context checks) while proactively spawning clean-context checks (`reader-sim`, `critic`, `character-sim`, `web-researcher`, `kb-lead`, and cold-redraft `writer` when fresh context is the point), prefers faster/less expensive listed models on those spawns until caller-scoped subagent model overrides ship, detects uninitialized projects, and suggests `muse` only when delegating chapter drafting to `writer` by default or multi-chapter `/arc-loop` production is wanted.
- **`press` primary runs.** Verify that `press` loads `/writing-principles` (`resources/nonfiction.md`) alongside `/nonfiction-writing` and `/llm-writing`, sets the five nonfiction levers in `/nonfiction-writing` from the reader's job rather than defaulting to thesis-first articles, never invents witnessed scenes or quotes, preserves the writer's stance/pronouns on edits, and chooses appropriately between `cold-reader` (comprehension) and blind `reader-sim` (target-audience experience) without passing prior scores or verdicts.
- **Restored optional `brainstormer` (`agents/brainstormer.md`, `/story-workflow`, `/story-planning`, `/arc-loop`).** Verify that `muse`/`spark` still pull the human's raw sparks directly on normal brainstorms and spawn 2–3 parallel `brainstormer`s optionally on distinct angles or model families when wide exploration or breaking same-axis spinning helps; verify `brainstormer` starts in `/brainstorm` worker mode (§ 2), uses web search for real-world texture instead of inventing placeholders, and returns rough cards / Brainstorm Reports without hardening trials into canon.
- **Stuck-loop detection, grounding & anti-anchoring (`/brainstorm`, `/story-workflow`, `/writing-loop`, `skills/creative-writing-craft/resources/psychology-and-minds.md`, `skills/story-memory/resources/story-context.md`, `reader-sim`, `critic`).** Verify that `muse`/`spark` load `/brainstorm` when opening an unclear space (pulling human raw sparks first, diverging past defaults, shortlisting for spark before feasibility), ground premises in both existing durable docs (`explorer`) and real-world mechanics/contradictions (`web-researcher` + `/creative-research`), run cross-family literal-snag `reader-sim`/`critic` checks on bare premises and stripped outlines before drafting, and propose dropping broken premises instead of patching them. Verify `writer`, `critic`, and `character-sim` open `psychology-and-minds.md` for behavioral grounding (face-work, wrong-object fights, justification search, no therapy-speak/pop-psych labels, non-human Umwelt/killjoy checks) and `critic` catches causal gaps, trait–behavior clashes, and ass-pull endings. Verify that on repeat rejection or a confirmed blind-reader misread after revision, they change mode instead of looping on nitpicks, keep prior scores/verdicts out of fresh `critic` and `reader-sim` briefs, and keep `reader-sim` purely experiential without `writing-principles`.
- **`/arc-loop` (experimental) multi-chapter runs.** Verify Phase 1 (author confirms contracts and pre-production lanes before `muse` explicitly loads `/swarm`, `kb-lead` records rulings at natural breaks, work-dir `/atlas` built at Blueprint sign-off) and Phase 2 (mandatory stop at the Chapter 1 voice pilot gate). Verify Phase 3–4 (Chapters 2 onward draft fast on the winning pilot model—1 `writer` pass per chapter, POV-clean briefs with pilot voice anchor + prior chapter, retcons logged forward without backtracking—followed by 3–5 chapter continuity checkpoints and a whole-arc audit + author decision map).
- **Higher-agency `writer` ownership (`agents/writer.md`, `skills/creative-writing-craft/resources/prose-modes.md`).** Verify that `writer` makes bold structural fixes inside open briefs, respects surgical/line-polish briefs when asked, keeps established facts intact, and uses inline TKs + "what else needs to change" proposals when a confirmed beat breaks on the page.
- **On-demand resources (`story-workflow`, `story-memory`).** Verify that `muse`/`spark` reliably open `skills/story-workflow/resources/review-and-stuck.md` before reviews or when stuck, `skills/story-workflow/resources/swarm-strategies.md` when swarming, and `skills/story-memory/resources/chapter-notes.md` before running the bundled `clean_read.py` / `comment.py` scripts in `skills/story-memory/resources/`.
- **`/ai-checker` usage.** Verify agents treat `/ai-checker` hits as passages to inspect—not scores to chase until warmth and voice collapse into stiff, clipped prose—and skip cleanly when no local shell or detector is installed.
- **Cross-medium prose craft transfers (`skills/creative-writing-craft/resources/`, `skills/story-planning/resources/story-architecture.md`).** Verify that spacing jumps, listener-first dialogue, mundane-tension guidance, motivated scene endings, and motif fragmentation improve prose drafts without introducing screenplayese or sneaking threats into quiet scenes.
- **`/scene-blocking` (experimental).** Verify that it stops at a text map or a flat drawing when that answers the question, clears the kit's reported problems before rendering video, keeps mock problems apart from problems in the text, and says what it invented. Verify `scripts/blockout.js` still runs after a Baku update. The Astra preference rests on user reports (December 2026), not on a comparison with this kit; recheck it when models change.
- **Experimental cross-medium & media skills (`skills/screen-and-sound-craft/`, `skills/media-production/`).** Both are `model-invocable: false`. Verify on real requests that, once the author starts one, it can bring in the other or asks the author to start it. Also try a single book cover/image (no sequence audio step), and a clip/track turned into prose (no screenplay jargon, honest perception disclosure). Verify `/media-production` enforces its spending cap across retries, queries live backend catalogs, and runs `scripts/impact_assemble.py` cleanly.
- **Chapter `.context/` notes first, prescriptive inline comments, and linking (`skills/story-workflow/SKILL.md`, `skills/writing-loop/SKILL.md`, `skills/arc-loop/SKILL.md`, `skills/creative-writing-craft/resources/prose-modes.md`, `skills/story-memory/resources/chapter-notes.md`, `skills/story-memory/resources/story-context.md`, `skills/story-planning/resources/outlining.md`, `agents/writer.md`).** Verify that `muse`, `spark`, `/writing-loop`, and `/arc-loop` ensure a planned chapter's `.context/` beat/outline note exists before drafting (using an existing outline rather than duplicating it, with `For [Chapter N]` in the first body paragraph below `# Title` and linkable `##` beat headings, updating the outline afterward to match what was kept, and rewriting relative links when moving accepted chapters + `.context/` notes); that `writer` and `spark` place a top-of-chapter header comment under `# Title` (linking outline, chapter notes, POV/setting/style) plus one comment **above** each beat (laying down a 1–2 line beat-comment skeleton first when structure matters without a chapter note, or adding beat comments right after drafting an exploratory pass, respecting confirmed beats while letting trial/execution discovery win, and updating comments + fragile-line guards afterward without slipping into phrase-by-phrase bloat on first drafts); that they always link higher-level entities on first mention in prose (unless revealing an unrevealed identity, and never placing bare `[Notes](.context/...)` links outside comments) and link all relied-on beats, entities, kb/canon pages, and non-secret plans inside comments; that revisions stay in scope and POV-limited writers never open unpassed linked pages from header or beat comments; and that phrase-by-phrase `phrase → job` audits fire only on explicit polish/justification passes. Watch in Meridian Flow whether an ahead `For [Chapter N]` link written before the chapter exists attaches automatically once the chapter is created, and whether `#fragment` jumping into both Markdown headings and `/atlas` `.html` cards works on a real run.
- **Generic, execute-immediately `/writing-loop` (`skills/writing-loop/SKILL.md`, `/story-workflow`).** Verify that invoking `/writing-loop` on chapters, outlines, beat sheets, premises, world/character docs, or nonfiction pieces states its plan concisely and launches immediately without pausing for an `"OK to start?"` confirmation (pausing beforehand only when direction is missing or a pre-flight check catches a hole requiring a confirmed canon/direction change), revises a work-directory copy when targeting a `kb/` page or accepted chapter, treats the author's own ideas as fixed unless marked open, preps the right clean copy and reviewers per artifact (stripped beats for outline `reader-sim`, bare pitch for premises, `critic` + `/worldbuilding` for world/character docs, `cold-reader` + `reader-sim` per `/nonfiction-writing` on `press`, `prose`/`focus` copies for chapters), surfaces story choices made on handback, and stops cleanly at the defect-vs.-taste boundary or round cap. Watch especially on the first live runs for a `kb/` page, a premise, and a `press` nonfiction draft.
- **First-principles structural cleanup (`agents/critic.md`, `agents/muse.md`, `agents/spark.md`, `agents/press.md`, `agents/brainstormer.md`, `agents/writer.md`, `/story-workflow`, `review-and-stuck.md`, `/worldbuilding`, `/writing-loop`, `prose-modes.md`, `chapter-notes.md`).** Verify that `critic` in Meridian Flow (`read: focus`) can follow KB links during continuity reviews while still seeing no inline comments; that `muse` (3 always-loaded skills) loads `/writing-principles` and `/creative-writing-craft` before inline line edits and doesn't sweep untouched lines on surgical edits; whether `brainstormer` (1 always-loaded skill) still loads `/intent-modeling` via `meridian-base`'s `/brainstorm` opening line; that `muse` and `spark` can load `/atlas` on demand; that `spark` runs `/writing-loop` directly (drafting inline + spawning clean-context checks) without deflecting to `muse`; that `muse` shows draft 1 with check synthesis instead of silently running an extra fix pass outside `/writing-loop`; and that working-name placeholders stay out of `kb/` until settled or accepted (and get linked in accepted chapters once stubbed).
- **`/creative-research` grounding & inspiration mode-shift (`skills/creative-research/SKILL.md`, `skills/story-memory/resources/kb-layout.md`, `skills/story-memory/resources/story-context.md`, `/story-workflow`, `/story-planning`).** Verify that invoking `/creative-research` checks prior project/attached research first (`explorer` when wide, `session-miner` only for transcript-only memories), gives each independent territory its own `web-researcher` on broad questions (and researches directly on narrow questions or when solo), keeps spawned workers out of shared indexes/`AGENTS.md` while respecting caller-supplied paths, doesn't trigger web research on quiet beat sheets without a real-world/comparable-work/inspiration trigger, matches output shape to the kind of find (inspiration vs. factual) using `/research-web` source labels, and saves durable topic notes inside the project's story-notes `research/` folder (`kb/research/` in the default layout) clearly marked non-canon.
- **`/rethink-spine` whole-stack story teardown (`skills/rethink-spine/SKILL.md`, `agents/muse.md`, `agents/spark.md`, `agents/critic.md`, `review-and-stuck.md`, `story-context.md`).** Verify that invoking `/rethink-spine` does not over-trigger on ordinary first-draft flatness, confirms the author's gut read before briefing spawns, pairs a fresh high-level `critic` (reading the full stack with `/rethink-spine`, challenging settled premises without line edits or the lead's own diagnosis) with a blind `reader-sim` (clean draft, or bare pitch / stripped outline before there is a draft), separates author bedrock from inherited scaffolding, returns 2–3 genuinely distinct foundations (including simplify-in-place and destroy-to-create) rather than cosmetic tweaks, and waits for the author's call before rewriting or touching canon.
