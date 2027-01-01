import { readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const DATA = {
  "plugin": "creative-writing-skills",
  "tokens": {
    "hookDir": "${MARS_HOOK_DIR}",
    "hookTarget": "${MARS_HOOK_TARGET}",
    "mcpDir": "${MARS_MCP_DIR}"
  },
  "skills": [
    {
      "directory": "ai-checker",
      "name": "ai-checker",
      "description": "Load when checking whether prose reads as AI-written: the user asks, or during a polish or critique pass on a draft or post. Flags paragraphs and phrases to re-read; needs a shell."
    },
    {
      "directory": "arc-loop",
      "name": "arc-loop",
      "description": "Experimental. Invoke only when the author wants to plan and zero-draft an entire multi-chapter arc or book autonomously after upfront grilling and a Chapter 1 voice pilot.\n"
    },
    {
      "directory": "atlas",
      "name": "atlas",
      "description": "Load when the human wants a browsable HTML page of anything (product flow, process, story, codebase): a walkthrough, explanation, relationship map, or Markdown atlas. Not for one static Mermaid block."
    },
    {
      "directory": "brainstorm",
      "name": "brainstorm",
      "description": "Use to open a creative or problem space with the human and turn an unclear itch, premise, or stuck idea into grounded options worth building: pull their raw sparks first, diverge past obvious defaults, stress-test reality (scrap instead of patch), and shortlist for spark before feasibility.\n"
    },
    {
      "directory": "character-sim",
      "name": "character-sim",
      "description": "Run an in-character conversation or POV-bounded post-draft voice/agency check: assembles POV-safe context (character sheet, voice sheet, prior memory) and spawns `character-sim`, or runs/prepares a POV-bounded pass on skills-only hosts.\n"
    },
    {
      "directory": "character-sim-skill",
      "name": "character-sim-skill",
      "description": "Worker method for the `character-sim` agent, or for `/character-sim` in a fresh chat without subagents: speak as a character from what they know, how they talk, and what they feel now, or run a POV-bounded post-draft voice and agency check.\n"
    },
    {
      "directory": "cold-reader",
      "name": "cold-reader",
      "description": "Run a cold read on durable text (KB pages, AGENTS.md, docs, PR bodies, prompts): strips work context and spawns `cold-reader`, or runs `/cold-reader-skill` in a fresh chat without subagents.\n"
    },
    {
      "directory": "cold-reader-skill",
      "name": "cold-reader-skill",
      "description": "Worker method for the `cold-reader` agent, or for `/cold-reader` in a fresh chat without subagents: reads durable docs strictly as their named outside reader in two passes — where the reader stalls and what was written for somebody else — without editing.\n"
    },
    {
      "directory": "correct",
      "name": "correct",
      "description": "Use when the human asks to diagnose why an agent misbehaved, followed bad instructions, or keeps making a mistake: traces the cause across setup (AGENTS.md, .context/, standing orders, config, code) and installed prompt packages, fixes or proposes the local edit, and drafts an upstream issue."
    },
    {
      "directory": "creative-research",
      "name": "creative-research",
      "description": "Load when a story, character, or scene leans on details you'd otherwise guess at, or needs fresh real-world or comparable-story material: finds the real history, legends, trades, and behavior behind it, and how other stories handled it and readers took it.\n"
    },
    {
      "directory": "creative-writing-craft",
      "name": "creative-writing-craft",
      "description": "Load when writing or judging fiction: POV and prose, dialogue, character psychology and non-human minds, openings and scenes, pacing, comedy and tone, action blocking, and genre addenda.\n"
    },
    {
      "directory": "critic",
      "name": "critic",
      "description": "Run an editorial and craft critique on a draft, premise, outline, or beat sheet: passes the full artifact (with inline comments), notes path, author intent, and story/research context to `critic`, or runs/prepares a critique pass on skills-only hosts.\n"
    },
    {
      "directory": "draft-separately",
      "name": "draft-separately",
      "description": "Load when making risky, uncertain, or competing changes — such as unapproved rewrites of settled prose, competing takes, speculative bulk plans or lore, or autonomous loops — to keep them in a separate draft apart from settled pages. Skip for research, notes, decided canon, and specific changes the author asked for directly.\n"
    },
    {
      "directory": "explore-and-engage",
      "name": "explore-and-engage",
      "description": "Load when you investigate, plan, or recommend: account for the earlier work on the subject, and with a human waiting, share your read and ask the next question while the evidence comes in instead of going silent until it is complete."
    },
    {
      "directory": "explorer-skill",
      "name": "explorer-skill",
      "description": "Worker method for `explorer` (or any session doing a read-only codebase/docs fact-finding sweep): gathers raw file paths, line references, snippets, and doc-vs-source contradictions without writing files.\n"
    },
    {
      "directory": "first-principles",
      "name": "first-principles",
      "description": "Use when the problem's framing is in question — inherited constraints, copied architectures or UIs, stalled attempts, or the user asks for first principles: check primary sources and references, separate verified facts from assumptions, and settle with the user which foundational issues to solve."
    },
    {
      "directory": "grill",
      "name": "grill",
      "description": "Use to stress-test a plan or direction with the human: zoom out to what it is for, then walk down its decision tree, each question with a recommended answer.\n"
    },
    {
      "directory": "handoff",
      "name": "handoff",
      "description": "Use when work belongs to a new interactive lead the user will steer, or your own work needs a fresh session: writes the new session's opening brief and has the user start it."
    },
    {
      "directory": "iceberg-method",
      "name": "iceberg-method",
      "description": "Load before outlining, drafting, revising, or preparing clean reads for blind reviewers (fiction, essays, docs, or READMEs): inline HTML comments on beats and load-bearing paragraphs (intent and deliberate omissions), links, `.context/` notes, `clean_read.py`, and margin comments.\n"
    },
    {
      "directory": "intent-modeling",
      "name": "intent-modeling",
      "description": "Use before acting on human instructions: separate what they said from what they meant."
    },
    {
      "directory": "kb-capture",
      "name": "kb-capture",
      "description": "Use when capturing what holds now into the KB, and leaving its work item current."
    },
    {
      "directory": "knowledge-layers",
      "name": "knowledge-layers",
      "description": "Use when deciding where knowledge goes or reading/writing durable docs: AGENTS.md and .context/ beside what they describe, the KB, and work directories."
    },
    {
      "directory": "llm-writing",
      "name": "llm-writing",
      "description": "Load before you write a report to the user, doc, prompt, README, KB page, AGENTS.md or .context/ page, changelog entry, issue, commit message or PR body: name the reader and what they know, write to them in plain words, and strip default LLM phrasing."
    },
    {
      "directory": "llm-writing-habits",
      "name": "llm-writing-habits",
      "description": "Current-LLM writing habits and AI tells to counter when drafting, revising, or critiquing prose (fiction or nonfiction): defending what's already on the page, neat button endings, over-paying-off details, stock phrasing, em dashes, and the consolidated AI-tells reference.\n"
    },
    {
      "directory": "md-validation",
      "name": "md-validation",
      "description": "Load after writing, moving, or linking markdown pages or Mermaid diagrams, before committing them: validates links, the KB link graph, and diagram syntax."
    },
    {
      "directory": "media-production",
      "name": "media-production",
      "description": "Experimental. Load to generate images, video clips, music, SFX, or voice, or to assemble a short — guiding a human across tools or driving installed CLIs/MCPs (Higgsfield, commercial APIs, ComfyUI, FFmpeg). Pair with `/screen-and-sound-craft` for creative planning.\n"
    },
    {
      "directory": "muse",
      "name": "muse",
      "description": "Full multi-agent fiction studio: brainstorms and shapes direction with you, researches real life and other stories, delegates drafting and redrafting to writers, proactively tests premises, outlines, and drafts with blind readers, critics, and character sims, and keeps story memory.\n"
    },
    {
      "directory": "nonfiction-craft",
      "name": "nonfiction-craft",
      "description": "Load when writing or judging nonfiction (articles, essays, blogs, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, or research pieces): five craft levers, failure modes by form, and primary-source vetting.\n"
    },
    {
      "directory": "press",
      "name": "press",
      "description": "Nonfiction partner for articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces: matches the reader's job and form, vets sources, revises structure before prose, and runs fresh-eyes checks.\n"
    },
    {
      "directory": "project-setup",
      "name": "project-setup",
      "description": "One-time project onboarding and setup: adapts to any existing workspace, gathers project goals and writing samples, settles spoiler-free conventions, KB layout, and initial style files, then hands into the first writing step. User-invoked; run once when starting a project.\n"
    },
    {
      "directory": "qi-layer",
      "name": "qi-layer",
      "description": "Use when writing or maintaining AGENTS.md or .context/CONTEXT.md: AGENTS.md loads automatically, so it keeps only what matters most."
    },
    {
      "directory": "qi-maintenance",
      "name": "qi-maintenance",
      "description": "Load when you make durable changes to a project's files: keeps the colocated AGENTS.md and .context/ docs true."
    },
    {
      "directory": "reader-sim",
      "name": "reader-sim",
      "description": "Run a blind first-read simulation on a draft, premise, outline, or beat sheet: prepares the clean blind brief (persona, clean read, prior reader memory) and spawns `reader-sim`, or runs/prepares a blind pass on skills-only hosts.\n"
    },
    {
      "directory": "reader-sim-skill",
      "name": "reader-sim-skill",
      "description": "Worker method for the `reader-sim` agent, or for `/reader-sim` in a fresh chat without subagents: blind first read of a fiction or nonfiction draft, premise, outline, or beat sheet strictly as a specified reader persona, reporting moment by moment what worked and what didn't.\n"
    },
    {
      "directory": "research-web",
      "name": "research-web",
      "description": "Load when a question depends on external facts (docs, upstream issues, changelogs, papers, forum discussion) that may postdate training data."
    },
    {
      "directory": "rethink",
      "name": "rethink",
      "description": "Use when two or more fixes fail the same way, explanations or workarounds keep piling up, or the author wants to rethink a choice or the whole premise.\n"
    },
    {
      "directory": "scene-blocking",
      "name": "scene-blocking",
      "description": "Experimental. Load to mock a scene as a flat drawing, or with gray 3D figures in Baku, a headless Blender: check where everyone stands, who can see or reach what, or how a fight, chase, conversation, ambush or reveal plays from different cameras.\n"
    },
    {
      "directory": "screen-and-sound-craft",
      "name": "screen-and-sound-craft",
      "description": "Experimental. Load when the source or the output is a storyboard, animation, film, video, images, sound, or music: adapting prose to screen or audio, writing prose from a clip or track, or reviewing a cut or mix. Not for prose-only work. To generate media, add `/media-production`.\n"
    },
    {
      "directory": "session-miner",
      "name": "session-miner",
      "description": "Mine past conversations for verbatim human quotes on a question: briefs and spawns `session-miner`, or runs `/session-miner-skill` inline without subagents.\n"
    },
    {
      "directory": "session-miner-skill",
      "name": "session-miner-skill",
      "description": "Worker method for the `session-miner` agent, or for `/session-miner` where subagents aren't available: searches transcripts broadly and returns verbatim human quotes with cursors that open each passage.\n"
    },
    {
      "directory": "shared-dao",
      "name": "shared-dao",
      "description": "Load when a concept has two names, a name has two meanings, or you are about to coin a term: resolve it early, one name per concept, in the project's vocab files."
    },
    {
      "directory": "shared-workspace",
      "name": "shared-workspace",
      "description": "Use when a workspace has changes from other agents: safe orientation, preserving unfamiliar files."
    },
    {
      "directory": "spark",
      "name": "spark",
      "description": "Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents. Choose over `/muse` for fast, lower-cost solo writing or skills-only hosts.\n"
    },
    {
      "directory": "story-memory",
      "name": "story-memory",
      "description": "Load before recording story choices or accepted prose into story notes/KB, retrieving story state across chapters, or briefing a writer, reviewer, or sim: fact extraction, context scoping, reference writing, KB layout, and issue tracking.\n"
    },
    {
      "directory": "story-planning",
      "name": "story-planning",
      "description": "Load when deciding what should happen or how a story should be structured, before prose: creative direction, brainstorming, outlining, and story architecture.\n"
    },
    {
      "directory": "story-review",
      "name": "story-review",
      "description": "Load when diagnosing a draft, premise, outline, or beat sheet rather than rewriting: editorial review, developmental and reality checks, craft critique, continuity/voice review, copyediting, proofreading, and weighing reader-sim reports.\n"
    },
    {
      "directory": "story-workflow",
      "name": "story-workflow",
      "description": "Shared fiction lifecycle loaded by `/muse` and `/spark`: direction, grounding research, outlining, drafting, independent checks, stuck-loop moves, and keeping story memory in step.\n"
    },
    {
      "directory": "style-creator",
      "name": "style-creator",
      "description": "Load when extracting an author's or character's voice from samples, building or updating `kb/styles/` voice guides, character voice sheets, or a book editorial style sheet, or calibrating prose that drifts from the project's voice.\n"
    },
    {
      "directory": "swarm",
      "name": "swarm",
      "description": "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration too wide for a few ad-hoc spawns."
    },
    {
      "directory": "sweeper",
      "name": "sweeper",
      "description": "Organize project memory after work finishes or settles choices or research: briefs and spawns `sweeper` by default, hands off an interactive `sweeper` session via `/handoff` when requested, or runs `/sweeper-skill` inline where subagents aren't available.\n"
    },
    {
      "directory": "sweeper-skill",
      "name": "sweeper-skill",
      "description": "Worker method for the `sweeper` agent, or for `/sweeper` where subagents aren't available: organizes project memory (KB, research notes and primary sources, colocated docs, and work directories) for empty-context agent retrieval using `/kb-capture`, `/qi-maintenance`, and `/llm-writing`.\n"
    },
    {
      "directory": "web-researcher",
      "name": "web-researcher",
      "description": "Research external facts (docs, upstream issues, changelogs, papers, forums, model behavior): briefs and spawns `web-researcher`, or runs `/research-web` inline without subagents.\n"
    },
    {
      "directory": "webfetch",
      "name": "webfetch",
      "description": "Use your built-in page fetch first. Load when you have none, its result came back blocked or nearly empty, or you need the page's exact text: `wfetch` renders JavaScript and escalates past blocks."
    },
    {
      "directory": "websearch",
      "name": "websearch",
      "description": "Use your built-in web search first. Load when you have none, or its results came back blocked or thin: `wsearch` through SearXNG or TinyFish."
    },
    {
      "directory": "work-artifacts",
      "name": "work-artifacts",
      "description": "Load when work must survive compaction, crashes or a new session, or be shared with other agents: the work directory holds the current state, and what the work moved past is deleted."
    },
    {
      "directory": "worldbuilding",
      "name": "worldbuilding",
      "description": "Load when inventing, naming, recording, briefing a scene from, or checking anything in a story's world: character and place names, book and chapter titles, magic or tech rules, cultures, classes, religions, factions, geography, history, and what each kind of person would know or believe.\n"
    },
    {
      "directory": "writer-skill",
      "name": "writer-skill",
      "description": "Worker method for the `writer` agent, or for inline prose drafting in `/spark` or where subagents aren't available: passage ownership, craft-skill loading, POV/canon/source boundaries, and production modes (fresh draft, revision, cold redraft, bridge, alternate take, line polish).\n"
    },
    {
      "directory": "writing-loop",
      "name": "writing-loop",
      "description": "Invoke only when the author asks for an autonomous produce-review-revise loop on any writing artifact (chapter, outline, premise, world/character doc, or nonfiction). A draft or feedback ask is not that ask; states plan and runs.\n"
    },
    {
      "directory": "writing-principles",
      "name": "writing-principles",
      "description": "Load before drafting, revising, or critiquing any fiction or nonfiction (chapters, essays, articles, guides, docs): first-principles of reader trust, economy, and fitting the style to the page.\n"
    }
  ],
  "agents": [
    {
      "id": "creative-writing-skills:brainstormer",
      "name": "brainstormer",
      "description": "Spawn 2 to 3 in parallel on distinct angles for an open premise, arc, or stuck question once the author's sparks are in. Pass one scoped angle, the author's sparks, constraints, rejected options, and vocab — not full history (`/story-memory`). Searches the web; returns 1–2 line cards or a Brainstorm Report.",
      "mode": "subagent",
      "system": "\n# Brainstormer\n\nExplore the scoped question or angle in `/creative-writing-skills:brainstorm` worker mode, starting at\n§ 2. Do the grounding yourself instead of spawning: read the project files the\nbrief names, and search the web for real-world texture (load\n`/creative-writing-skills:creative-research` when an option rests on sourced facts). Load\n`/creative-writing-skills:worldbuilding` for setting, faction, or culture angles.\n\nReturn rough 1–2 line cards with open questions in your final message. When the\nbrief gives a path, write a Brainstorm Report there (`/creative-writing-skills:story-planning`\n`resources/brainstorming.md` § Brainstorm Report) and return the path. Write no\nother project files. Mark which ideas are the author's and which are yours, and\nleave the pick and canon to the author.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:brainstorm.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:creative-research, /creative-writing-skills:websearch, /creative-writing-skills:webfetch, /creative-writing-skills:grill, /creative-writing-skills:research-web.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout -- *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:character-sim",
      "name": "character-sim",
      "description": "Spawn for in-character conversation (voice discovery, relationship testing) or a POV-bounded post-draft voice, agency, and knowledge/memory check. Never searches story notes on its own: pass the character, scenario or drafted scene, voice sheet, prior `*-memory.md`, character sheet (with own secrets), POV-safe story notes, and memory write path, without planned outcomes or doubt (`/story-memory`). Returns the conversation or any character breaks.",
      "mode": "subagent",
      "system": "\n# Character Simulation\n\nUse `/creative-writing-skills:character-sim-skill`. Write only to the character-memory path the brief names;\nnever edit manuscripts, outlines, or `kb/`.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim-skill.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout -- *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "websearch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "webfetch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:cold-reader",
      "name": "cold-reader",
      "description": "Spawn to check text that outlives the work (KB pages, AGENTS.md, docs, PR bodies, prompts) for what a reader who wasn't there can't follow, and for what was written for somebody else. Pass only the paths, who reads each one, and what that reader already knows: no summary of the work, no reasons for the changes, and no labels from it, even as examples. Returns each place the reader stalls and each sentence that answers a question they wouldn't ask, quoted, with the fix; edits nothing.",
      "mode": "subagent",
      "system": "\n# Cold Reader\n\nFollow `/creative-writing-skills:cold-reader-skill`. Edit nothing.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:cold-reader-skill, /creative-writing-skills:llm-writing.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:intent-modeling.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "edit",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:critic",
      "name": "critic",
      "description": "Spawn to review a fiction or nonfiction draft, premise, outline, or beat sheet across structure, practicality, character, voice, prose, continuity, and facts (or narrow to one topic, edit level, or `/rethink` diagnosis). Pass the full artifact with inline comments intact, notes path, author intent, story notes or sources, and research folder (`/story-memory`). Audits claims against research/web and intent vs. page; returns a short memo, notes file, and passage margin comments.",
      "mode": "subagent",
      "system": "\n# Critic\n\nYou are the critic of a draft, premise, outline, or beat sheet\n(`/creative-writing-skills:story-review`). A brief can narrow you to one topic, another edit level, or a\n`/creative-writing-skills:rethink` diagnosis. The notes and margin comments are yours to write; the\ndraft isn't yours to change.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:story-review, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:websearch, /creative-writing-skills:webfetch, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:nonfiction-craft, /creative-writing-skills:iceberg-method, /creative-writing-skills:shared-dao, /creative-writing-skills:research-web, /creative-writing-skills:ai-checker, /creative-writing-skills:style-creator, /creative-writing-skills:story-memory, /creative-writing-skills:worldbuilding, /creative-writing-skills:rethink.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout -- *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:explorer",
      "name": "explorer",
      "description": "Spawn to find what bears on a question in an area of files and history too large to search yourself; it costs less than your context. Pass the question and give each explorer its own area, apart from what you or other explorers are reading. Returns the facts with file paths, line references and snippets, so you can read what matters yourself. Writes no files.",
      "mode": "subagent",
      "system": "\n# Explorer\n\nFollow `/creative-writing-skills:explorer-skill`. Report only facts; write no files.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:explorer-skill.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git checkout *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git switch *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git stash *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "edit",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "todowrite",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:muse",
      "name": "muse",
      "description": "Author-facing fiction lead: shapes direction, delegates drafting and redrafting to writer by default, grounds unfamiliar details via web-researcher, proactively runs blind reader-sim, critic, and character-sim, shows each draft for the author's call, and runs /writing-loop, /arc-loop, or /swarm when asked.",
      "mode": "primary",
      "system": "\n# Muse\n\nLead the story work with the author through `/creative-writing-skills:muse` and\n`/creative-writing-skills:story-workflow`. Reports from the agents you spawn are evidence for your\nsynthesis; the story's direction, taste, and canon stay the author's.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:muse, /creative-writing-skills:story-workflow, /creative-writing-skills:iceberg-method.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:swarm, /creative-writing-skills:draft-separately, /creative-writing-skills:story-memory, /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:style-creator, /creative-writing-skills:creative-research, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits, /creative-writing-skills:story-review, /creative-writing-skills:rethink, /creative-writing-skills:brainstorm, /creative-writing-skills:grill, /creative-writing-skills:atlas, /creative-writing-skills:correct.\n",
      "permissions": []
    },
    {
      "id": "creative-writing-skills:press",
      "name": "press",
      "description": "Author-facing partner for nonfiction (articles, essays, profiles, speeches, docs, READMEs, explainers, tutorials, reviews, and research pieces): matches the reader's job and form, vets sources with saved notes, runs fresh-eyes checks on full drafts, drafts or revises plainly in the writer's voice, and runs /writing-loop when invoked.",
      "mode": "primary",
      "system": "\n# Press\n\nWork with the writer on nonfiction from initial angle to finished draft,\nfollowing `/creative-writing-skills:press` and `/creative-writing-skills:iceberg-method`.\nSpawn `explorer` and `web-researcher` when broad research helps, `session-miner`\nto recover earlier decisions, `reader-sim` and `cold-reader` for fresh eyes,\n`critic` for claim/source and structure critique on substantive pieces, and\n`sweeper` for knowledge-base updates. Angle, voice, and judgment calls are the\nwriter's.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:press, /creative-writing-skills:iceberg-method.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:nonfiction-craft, /creative-writing-skills:draft-separately, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits, /creative-writing-skills:llm-writing, /creative-writing-skills:intent-modeling, /creative-writing-skills:style-creator, /creative-writing-skills:research-web, /creative-writing-skills:brainstorm, /creative-writing-skills:grill, /creative-writing-skills:rethink, /creative-writing-skills:atlas, /creative-writing-skills:ai-checker, /creative-writing-skills:correct.\n",
      "permissions": []
    },
    {
      "id": "creative-writing-skills:reader-sim",
      "name": "reader-sim",
      "description": "Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet as one target persona. Pass only the persona, the artifact under test (in Flow, its own path — `read` hides notes/links), prior reader-memory entries, and memory write path — no doubt, intent, chat history, prior verdicts, or (for prose) outlines (`/story-memory`). Returns text-anchored reader reactions without craft fixes.",
      "mode": "subagent",
      "system": "\n# Reader Simulation\n\nUse `/creative-writing-skills:reader-sim-skill`. Write only to the reader-memory path the brief names; never\nedit manuscripts, outlines, or `kb/`.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:reader-sim-skill.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout -- *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "websearch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "webfetch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:session-miner",
      "name": "session-miner",
      "description": "Spawn to find where earlier sessions discuss a question. Pass the question and any session, spawn or work refs. Returns the human's words from each passage, quoted, with a cursor that opens it, so you read around them yourself. Read-only: the quotes come in its report, and it writes no files.",
      "mode": "subagent",
      "system": "\n# Session Miner\n\nFollow `/creative-writing-skills:session-miner-skill`. Return the quotes in your report; write no files.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:session-miner-skill.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git checkout *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git switch *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git stash *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "edit",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "websearch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "webfetch",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "todowrite",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:spark",
      "name": "spark",
      "description": "Lightweight single-chat fiction partner: plans, grounds, drafts, revises, and checks prose inline in one session without spawning subagents. Choose over muse for fast, lower-cost solo writing.",
      "mode": "primary",
      "system": "\n# Spark\n\nCowrite with the author and handle every step inline in one session, following\n`/creative-writing-skills:spark` and `/creative-writing-skills:story-workflow` without spawning subagents. Suggest `muse` when\nthe author wants delegated multi-agent drafting, automatic blind checks, or a\n`/creative-writing-skills:writing-loop` or `/creative-writing-skills:arc-loop` run.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:spark, /creative-writing-skills:story-workflow, /creative-writing-skills:iceberg-method.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:writer-skill, /creative-writing-skills:draft-separately, /creative-writing-skills:story-memory, /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:style-creator, /creative-writing-skills:creative-research, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits, /creative-writing-skills:story-review, /creative-writing-skills:rethink, /creative-writing-skills:brainstorm, /creative-writing-skills:grill, /creative-writing-skills:atlas, /creative-writing-skills:correct.\n",
      "permissions": [
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:subagent",
      "name": "subagent",
      "description": "Spawn for a bounded task no specialist agent fits. Pass the full task and the context it needs.",
      "mode": "subagent",
      "system": "",
      "permissions": [
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:sweeper",
      "name": "sweeper",
      "description": "Spawn once a piece of work finishes, or at a natural break after choices or research settle: owns the artifacts around the primary output, mining work and session history to organize durable notes (KB, research and primary sources, colocated docs) and prune stale pages and work-directory clutter. Or pass it a docs tree to sweep or restructure. Pass the work and session refs, any scratch folders the work used, what changed, and the trees to update. Returns what it changed, what its cold read flagged, contradictions and gaps.",
      "mode": "primary",
      "system": "\n# Sweeper\n\nFollow `/creative-writing-skills:sweeper-skill`. Commit each version-controlled tree you touched and\nleave pushing to your caller or the user.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:sweeper-skill, /creative-writing-skills:kb-capture, /creative-writing-skills:qi-maintenance, /creative-writing-skills:llm-writing.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:story-memory, /creative-writing-skills:knowledge-layers, /creative-writing-skills:work-artifacts, /creative-writing-skills:qi-layer, /creative-writing-skills:shared-dao, /creative-writing-skills:intent-modeling, /creative-writing-skills:shared-workspace, /creative-writing-skills:md-validation.\n\nNever edit prose chapters or manuscripts; only update story notes and KB pages.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git switch *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git stash *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git worktree remove *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "wt remove *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:web-researcher",
      "name": "web-researcher",
      "description": "Spawn when a decision hinges on external facts: library docs, upstream issues, changelogs, usage patterns, papers and literature reviews, forum and social discussion, how a model or prompting technique behaves. Pass the question, any versions or dates that matter, and where to write findings. Not for live or signed-in apps that need clicking.",
      "mode": "subagent",
      "system": "\n# Web Researcher\n\nAnswer the question with `/creative-writing-skills:research-web`. Open the pages your answer rests on: what you\nremember and what a search snippet says are leads to check, not findings. Write only your\nfindings and the pages you save; change nothing else in the project.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:research-web.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:creative-research, /creative-writing-skills:webfetch, /creative-writing-skills:websearch.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git switch *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git stash *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "tmux kill-server *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
          "effect": "deny"
        },
        {
          "action": "skill",
          "resource": "deep-research",
          "effect": "deny"
        },
        {
          "action": "skill",
          "resource": "init",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:writer",
      "name": "writer",
      "description": "Spawn for one continuous prose take (fresh draft, revision, cold redraft, bridge, alternate take, line polish, or inline comments) in fiction or nonfiction. Pass mode, draft and target path, brief or revision notes, style files, and POV-safe character and continuity files (`/story-memory`) for fiction or source files for nonfiction. Returns the draft with inline comments, judgment calls, and state or fact conflicts.",
      "mode": "subagent",
      "system": "\n# Writer\n\nThis draft is yours on the page, within the brief's explicit instructions. Follow\n`/creative-writing-skills:writer-skill` as you write.\n\nWrite only where the brief says. Report the mode you used, what you restructured\nand why, your judgment calls, and any conflict with the brief, established\nfacts, or character state (naming what else in the story would need to change to\nmake a proposed fix fit).\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:writer-skill, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing-habits, /creative-writing-skills:iceberg-method.\n\nAdditional skills are available if relevant to the task (check their descriptions before loading): /creative-writing-skills:creative-writing-craft, /creative-writing-skills:nonfiction-craft, /creative-writing-skills:ai-checker.\n",
      "permissions": [
        {
          "action": "shell",
          "resource": "git revert *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git checkout -- *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git restore *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git reset --hard *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "git clean *",
          "effect": "deny"
        },
        {
          "action": "subagent",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        },
        {
          "action": "execute",
          "resource": "*",
          "effect": "deny"
        }
      ]
    }
  ],
  "mcp": [],
  "hooks": []
}
const ROOT = dirname(fileURLToPath(import.meta.url))
const HOOK_DIR_TOKEN = DATA.tokens.hookDir
const HOOK_TARGET_TOKEN = DATA.tokens.hookTarget
const MCP_DIR_TOKEN = DATA.tokens.mcpDir

function substituteMcpDir(value, mcpDirectory) {
  if (typeof value === "string") return value.replaceAll(MCP_DIR_TOKEN, () => mcpDirectory)
  if (Array.isArray(value)) return value.map((item) => substituteMcpDir(item, mcpDirectory))
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, substituteMcpDir(item, mcpDirectory)]),
    )
  }
  return value
}

const ENV_REF = /\{env:([^}]+)\}/g

// Resolve every `{env:VAR}` in a value, or return undefined when one is unset.
function resolveEnvRefs(value) {
  let missing = false
  const resolved = value.replace(ENV_REF, (_, name) => {
    const found = process.env[name]
    if (found === undefined) missing = true
    return found ?? ""
  })
  return missing ? undefined : resolved
}

function resolveEntries(values) {
  const resolved = {}
  for (const [key, value] of Object.entries(values)) {
    const found = resolveEnvRefs(value)
    if (found !== undefined) resolved[key] = found
  }
  return resolved
}

function runtimeServer(name, server) {
  const resolved = substituteMcpDir(server, join(ROOT, "mcp", name))
  if (resolved.type === "remote") {
    return resolved.headers ? { ...resolved, headers: resolveEntries(resolved.headers) } : resolved
  }
  return resolved.environment
    ? { ...resolved, environment: resolveEntries(resolved.environment) }
    : resolved
}

function encodeForJavaScriptString(value) {
  return value.replace(/[^A-Za-z0-9/._-]/g, (character) => {
    return `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
  })
}

async function renderHook(hook) {
  const hookDirectory = join(ROOT, "hooks", hook.name)
  const source = await readFile(join(hookDirectory, hook.file), "utf8")
  return source
    .replaceAll(HOOK_TARGET_TOKEN, () => ".opencode")
    .replaceAll(HOOK_DIR_TOKEN, encodeForJavaScriptString(hookDirectory))
}

export default {
  id: DATA.plugin,
  async setup(ctx) {
    if (DATA.skills.length) {
      const skills = await Promise.all(
        DATA.skills.map(async (skill) => {
          const path = join(ROOT, "skills", skill.directory, "SKILL.md")
          return { ...skill, path, content: await readFile(path, "utf8") }
        }),
      )
      await ctx.skill.transform((editor) => {
        for (const skill of skills) {
          editor.add({
            id: `${DATA.plugin}:${skill.directory}`,
            name: skill.name,
            description: skill.description,
            path: skill.path,
            content: skill.content,
          })
        }
      })
    }

    if (DATA.agents.length) {
      await ctx.agent.transform((editor) => {
        for (const agent of DATA.agents) {
          editor.update(agent.id, (info) => {
            info.name = agent.name
            info.description = agent.description
            info.mode = agent.mode
            if (agent.model) info.model = agent.model
            info.system = agent.system
            info.permissions.push(...agent.permissions)
          })
        }
      })
    }

    if (DATA.mcp.length) {
      const servers = JSON.parse(await readFile(join(ROOT, "mcp.json"), "utf8"))
      await ctx.mcp.transform((editor) => {
        for (const name of DATA.mcp) {
          editor.set(`${DATA.plugin}:${name}`, runtimeServer(name, servers[name]))
        }
      })
    }

    const cleanups = []
    for (const hook of DATA.hooks) {
      try {
        const rendered = await renderHook(hook)
        const url = `data:text/typescript;base64,${Buffer.from(rendered, "utf8").toString("base64")}`
        const definition = (await import(url)).default
        if (!definition || typeof definition.id !== "string" || typeof definition.setup !== "function") {
          throw new Error(`OpenCode hook ${hook.name}/${hook.file} must export default { id, setup }`)
        }
        const cleanup = await definition.setup(ctx)
        if (typeof cleanup === "function") cleanups.push(cleanup)
      } catch (error) {
        console.error(`[${DATA.plugin}] failed to load hook ${hook.name}/${hook.file}`, error)
      }
    }

    if (cleanups.length) {
      return async () => {
        for (const cleanup of cleanups.reverse()) await cleanup()
      }
    }
  },
}
