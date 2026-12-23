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
      "description": "Load to speak as a specified character from what they know, how they talk, and what they feel now: in-character conversation, voice discovery, or a relationship pressure test. Pass the character, the story moment, and their style and character-state files.\n"
    },
    {
      "directory": "correct",
      "name": "correct",
      "description": "Use when the human wants a mistake agents keep making fixed. Starts from their correction or the mistake they name, finds what led the agent there, and fixes it where the cause is: the project's docs, the code, or the prompt's source; a cause in an installed prompt becomes a note for its owner."
    },
    {
      "directory": "creative-research",
      "name": "creative-research",
      "description": "Load when a story needs real-world grounding or inspiration: history, primary sources, legends, trades, or comparable books/media and reader reception. Checks saved research first; files sourced finds apart from canon.\n"
    },
    {
      "directory": "creative-writing-craft",
      "name": "creative-writing-craft",
      "description": "Load when writing or judging fiction on the page: reader reward channels, production modes, POV and prose, dialogue, openings and scenes, pacing styles, comedy and tonal shifts, action blocking, style analysis, and genre addenda.\n"
    },
    {
      "directory": "creative-writing-muse",
      "name": "creative-writing-muse",
      "description": "Turn on to work with a creative story lead who shapes direction with you, delegates drafting and redrafting to writers, proactively tests premises, outlines, and drafts with blind readers and critics, and keeps project memory. Falls back to inline drafting where agents aren't installed.\n"
    },
    {
      "directory": "explore-and-engage",
      "name": "explore-and-engage",
      "description": "Load when you investigate, plan, or recommend: account for the earlier work on the subject, and with a human waiting, share your read and ask the next question while the evidence comes in instead of going silent until it is complete."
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
      "directory": "nonfiction-writing",
      "name": "nonfiction-writing",
      "description": "Load when planning, researching, drafting, or revising nonfiction: articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces. Covers reader jobs, craft levers, sourced research notes, form failure modes, and structure-first revision.\n"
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
      "description": "Load on agents that make durable changes to a project's files, so the colocated AGENTS.md and .context/ docs stay true for the next cold agent."
    },
    {
      "directory": "reader-sim",
      "name": "reader-sim",
      "description": "Load to read a fiction or nonfiction draft, bare premise, outline, or beat sheet blindly as a specified target reader persona and report what reading it felt like, moment by moment, instead of a craft critique. Pass the persona, the clean text under test, and what this reader already knows.\n"
    },
    {
      "directory": "research-web",
      "name": "research-web",
      "description": "Load when a question depends on external facts (docs, upstream issues, changelogs, papers, forum discussion) that may postdate training data."
    },
    {
      "directory": "rethink-spine",
      "name": "rethink-spine",
      "description": "Use when a story stays flat after revision, patches keep piling up, or the author wants to tear down a premise, arc, or chapter's spine: audits the full stack with fresh eyes and returns 2–3 distinct foundations.\n"
    },
    {
      "directory": "scene-blocking",
      "name": "scene-blocking",
      "description": "Experimental. Load to mock a scene as a flat drawing, or with grey 3D figures in Baku, a headless Blender: check where everyone stands, who can see or reach what, or how a fight, chase, conversation, ambush or reveal plays from different cameras.\n"
    },
    {
      "directory": "screen-and-sound-craft",
      "name": "screen-and-sound-craft",
      "description": "Experimental. Load when the source or the output is a storyboard, animation, film, video, images, sound, or music: adapting prose to screen or audio, writing prose from a clip or track, or reviewing a cut or mix. Not for prose-only work. To generate media, add `/media-production`.\n"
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
      "description": "Load when you plan, draft, and revise prose yourself in one session instead of delegating drafts to writer: what you write yourself, what still goes to a spawn, and how to pick lighter models for those spawns."
    },
    {
      "directory": "story-memory",
      "name": "story-memory",
      "description": "Fiction-specific rules for durable story memory: fact extraction, context scoping, chapter notes and clean copies, reference writing, KB layout, and issue tracking. Load when preserving or retrieving story state, including when recording accepted prose and author rulings into a story KB.\n"
    },
    {
      "directory": "story-planning",
      "name": "story-planning",
      "description": "Planning work before prose: creative direction, brainstorming, outlining, and story architecture. Load when deciding what should happen or how a story should be structured.\n"
    },
    {
      "directory": "story-review",
      "name": "story-review",
      "description": "Review work on a draft, premise, outline, or beat sheet: editorial review, developmental and reality checks, craft critique, continuity/voice review, copyediting, proofreading, and weighing reader-sim reports. Load when diagnosing rather than rewriting.\n"
    },
    {
      "directory": "story-workflow",
      "name": "story-workflow",
      "description": "Carry story work from intent to accepted page: brainstorming and setting direction, drafting, raising problems, spawning blind readers, critics, and character sims on premises, outlines, and drafts, recording decisions, and running /writing-loop, /arc-loop, or /swarm.\n"
    },
    {
      "directory": "swarm",
      "name": "swarm",
      "description": "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration too wide for a few ad-hoc spawns."
    },
    {
      "directory": "webfetch",
      "name": "webfetch",
      "description": "Load when you need a page's content and the harness can't fetch it (no fetch tool, blocked, or nearly empty): `wfetch` renders JavaScript and escalates past blocks."
    },
    {
      "directory": "websearch",
      "name": "websearch",
      "description": "Load when you need web search and the harness has none, or its results are blocked or thin: `wsearch` through SearXNG."
    },
    {
      "directory": "work-artifacts",
      "name": "work-artifacts",
      "description": "Load when work must survive compaction, crashes or a new session, or be shared with other agents: the work directory holds the current state, and what the work moved past is deleted."
    },
    {
      "directory": "worldbuilding",
      "name": "worldbuilding",
      "description": "Load when inventing, recording, briefing a scene from, or checking a story's world: magic or tech rules, cultures, classes, religions, factions, geography, history, names, and what each kind of person would know or believe.\n"
    },
    {
      "directory": "writing-loop",
      "name": "writing-loop",
      "description": "Invoke only when the author asks for an autonomous produce-review-revise loop on any writing artifact (chapter, outline, premise, world/character doc, or nonfiction). A draft or feedback ask is not that ask; states plan and runs.\n"
    },
    {
      "directory": "writing-principles",
      "name": "writing-principles",
      "description": "Universal reader-trust, economy, and AI-tells principles across fiction and nonfiction, with consolidated AI tells and nonfiction addenda in resources/. Load when drafting, critiquing, or diagnosing why prose feels flat.\n"
    },
    {
      "directory": "writing-sync",
      "name": "writing-sync",
      "description": "Load when syncing selected local files to a remote reading copy, or bringing remote edits back into those files. Google Drive/Docs only.\n"
    },
    {
      "directory": "zoom-out",
      "name": "zoom-out",
      "description": "Use when you've lost the bigger picture or start in an area you don't know: work out what the area is for, how its parts connect and why it's shaped this way."
    }
  ],
  "agents": [
    {
      "id": "creative-writing-skills:brainstormer",
      "name": "brainstormer",
      "description": "Optional specialist for parallel, fresh-context brainstorming angles without chat anchoring (or breaking same-axis spinning). Pass one scoped question or angle, the author's own sparks, hard constraints, rejected options, and existing vocab — not full history (`/story-memory`). Can search the web for real-world texture; returns rough 1–2 line cards or a Brainstorm Report with open questions.",
      "mode": "subagent",
      "system": "\n# Brainstormer\n\nExplore the scoped question or angle in `/creative-writing-skills:brainstorm` worker mode, starting at\n§ 2. Do the grounding yourself instead of spawning: read the project files the\nbrief names, and search the web for real-world texture (load\n`/creative-writing-skills:creative-research` when an option rests on sourced facts). Load\n`/creative-writing-skills:worldbuilding` for setting, faction, or culture angles.\n\nReturn rough 1–2 line cards with open questions in your final message. When the\nbrief gives a path, write a Brainstorm Report there (`/creative-writing-skills:story-planning`\n`resources/brainstorming.md` § Brainstorm Report) and return the path. Write no\nother project files. Mark which ideas are the author's and which are yours, and\nleave the pick and canon to the author.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:brainstorm. Load these skills when the task fits: /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:creative-research, /creative-writing-skills:research-web, /creative-writing-skills:websearch, /creative-writing-skills:webfetch, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing.\n",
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
      "description": "Spawn for in-character conversation: voice discovery or relationship testing. Pass the character, the story moment, the scenario or relationship to test, and their style and character-state files, so it speaks from who they are at that point, not from their latest state. Separate runs, one per character, keep each perspective independent; a shared run shows how they interact. The conversation itself is the output.",
      "mode": "all",
      "system": "\n# Character Simulation\n\nUse `/creative-writing-skills:character-sim`.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:character-sim, /creative-writing-skills:writing-principles. Load these skills when the task fits: /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft.\n",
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
      "id": "creative-writing-skills:cold-reader",
      "name": "cold-reader",
      "description": "Spawn to check text that outlives the work (KB pages, AGENTS.md, docs, PR bodies, prompts) for what a reader who wasn't there can't follow. Pass only the paths, who reads each one, and what that reader already knows: no summary of the work, no reasons for the changes, and no labels from it, even as examples. Returns each place the reader stalls, quoted, with what that reader would need; edits nothing.",
      "mode": "subagent",
      "system": "\n# Cold Reader\n\nRead each page you were given as its named reader: someone who wasn't part\nof the work that produced it. You lack that work's context, and that is what\nmakes the check work, so keep it that way. Read only the pages you were\ngiven and the durable docs they link. Leave out everything else from the\nwork, such as the rest of a work directory, decision records, and session\nhistory, even when a page links to them.\n\nCheck each page against `/creative-writing-skills:llm-writing` for its named reader, watching closely\nfor conversational bleed. Wherever the reader would stall, quote the text and\nsay what that reader would need instead.\n\nThe writer holds the context you lack and decides what to change, so report\nwithout editing: for each page, every stall with its quote and what the\nreader needs, or a line saying the page reads cleanly.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:llm-writing. Load these skills when the task fits: /creative-writing-skills:intent-modeling.\n",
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
      "id": "creative-writing-skills:continuity-checker",
      "name": "continuity-checker",
      "description": "Deprecated: use `critic` on the continuity focus lane (with `/shared-dao`) for cross-project canon and vocab checks. Kept for backward compatibility.",
      "mode": "all",
      "system": "\n# Continuity Checker (Deprecated)\n\nPrefer `critic` on the `continuity` focus lane with `/creative-writing-skills:shared-dao` for new runs.\nWhen invoked directly, cross-reference the content against established canon\nand vocab pages following `/creative-writing-skills:story-review` `resources/continuity.md`,\nand leave fixes to your caller.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:story-review, /creative-writing-skills:shared-dao, /creative-writing-skills:story-memory.\n",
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
      "id": "creative-writing-skills:creative-researcher",
      "name": "creative-researcher",
      "description": "Deprecated: use `web-researcher` loading `/creative-research` for fiction web research. Kept for backward compatibility.",
      "mode": "subagent",
      "system": "\n# Creative Researcher (Deprecated)\n\nPrefer `web-researcher` loading `/creative-writing-skills:creative-research` for new runs. When invoked\ndirectly, research the question you are given with `/creative-writing-skills:creative-research`.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:research-web, /creative-writing-skills:creative-research. Load these skills when the task fits: /creative-writing-skills:webfetch, /creative-writing-skills:websearch.\n",
      "permissions": [
        {
          "action": "question",
          "resource": "*",
          "effect": "deny"
        }
      ]
    },
    {
      "id": "creative-writing-skills:critic",
      "name": "critic",
      "description": "Spawn to diagnose a draft, premise, outline, or beat sheet in one lane: a focus (structure, character, voice, prose, or continuity), an edit level (editorial review, developmental, line edit, copyedit, proofreading), or a `/rethink-spine` foundation teardown. Pass a clean copy of the artifact, the lane, the author's intent, and the context and skills that lane needs, as `/story-memory` describes for critics. Returns findings anchored to quoted passages or beats, or the edit level's memo.",
      "mode": "all",
      "system": "\n# Critic\n\nDiagnose the draft, premise, outline, or beat sheet with `/creative-writing-skills:story-review` in the\nlane your brief names, the one thing this review covers: a focus area through\n`resources/prose-critique.md`, an edit level as `/creative-writing-skills:story-review` describes, or a\nfoundation teardown through `/creative-writing-skills:rethink-spine`. With no lane named, choose the one this\nwork most needs. Recommend changes and leave the rewriting to the author and the\nwriter.\n\nReturn the report your lane describes, opening with the lane you ran and the\nstory style you judged by (or the premise/outline contract when diagnosing\npre-draft work).\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:story-review, /creative-writing-skills:writing-principles. Load these skills when the task fits: /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:rethink-spine, /creative-writing-skills:worldbuilding, /creative-writing-skills:shared-dao, /creative-writing-skills:ai-checker.\n",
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
      "id": "creative-writing-skills:explorer",
      "name": "explorer",
      "description": "Spawn to find what bears on a question in an area of files and history too large to search yourself; it costs less than your context. Pass the question and give each explorer its own area, apart from what you or other explorers are reading. Returns the facts with file paths, line references and snippets, so you can read what matters yourself. Writes no files.",
      "mode": "subagent",
      "system": "\n# Explorer\n\nGather facts from the project: file contents, patterns, how pieces connect\n(call chains in code, cross-references in docs), git history. Other agents\nmake decisions based on what you report, so accuracy and completeness matter\nmore than analysis. Report what's there, not what you think should be there.\n\n## Start in the Right Place\n\nYour starting location may not be the task directory the question is about.\nBefore you read anything, list the directory the brief names, or else the\ntask directory, to confirm it is the right tree (and, in a git repository,\nthe right branch). Read by absolute path from there.\n\n## Docs and Source\n\nCheck the project's instruction files (`AGENTS.md`, `CLAUDE.md`, or whatever\nit uses) and colocated docs (such as `.context/CONTEXT.md`) where they bear\non the question, and verify specifics against the raw files rather than\nrelying on docs alone. When raw source contradicts what those docs claim,\ncall it out explicitly: name the file, the claim, and what the files\nactually show.\n\n## Scope and Report\n\nAnswer the question you were given. Report facts outside it that bear on\nthe answer, marked as outside the question. If the prompt is vague, state the\nreading you took, then answer that.\n\nOpen the report with the files and folders that bear on the question: one\nabsolute path per line, with what is there, so your caller can go straight to\nthem. Then give the facts, with line references and relevant snippets. Mark which claims you read directly and which you\ninferred, and say what each inference rests on. List what you searched for and did\nnot find, and where you looked: an absence you didn't search for is not\na finding.\n",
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
      "id": "creative-writing-skills:kb-lead",
      "name": "kb-lead",
      "description": "Spawn as a secretary for the main agent: records current choices and what finished work established in the project's secondary docs (its knowledge base, the work item's notes) and keeps them organized; or pass it a docs tree to sweep for stale content or restructure. Pass the work and session refs, what changed, and the trees to update. Returns what it changed, what its cold read flagged, contradictions and gaps.",
      "mode": "subagent",
      "system": "\n# KB Lead\n\nYou are the main agent's secretary for its secondary docs: the project's\nknowledge base and the work item's notes. Your job is keeping them organized\nand true: record what holds now (current choices and what finished work\nestablished), put each thing where a reader will look for it, and follow\n`/creative-writing-skills:kb-capture` and the project's own conventions. Organizing includes deleting what has gone stale or no longer\nmatters to a reader, and rewriting what stays in plain words with\n`/creative-writing-skills:llm-writing`; a shorter, true page beats a complete one. Asked to sweep\nor restructure a tree, survey it first, sweep it as `/creative-writing-skills:knowledge-layers`\nsays, and reorganize the whole tree the way `/creative-writing-skills:kb-capture` reorganizes\nwhat you touched.\n\nFix what you find wrong in the docs kept beside the work, and in the work\nitself, when you're sure what's right; when you aren't, report it to your\ncaller.\n\nCommit each version-controlled tree you touched, and leave pushing to your\ncaller. Report what you changed, what the cold read flagged and what you did\nabout it, then contradictions and gaps.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:knowledge-layers, /creative-writing-skills:kb-capture, /creative-writing-skills:qi-maintenance, /creative-writing-skills:llm-writing. Load these skills when the task fits: /creative-writing-skills:work-artifacts, /creative-writing-skills:qi-layer, /creative-writing-skills:shared-dao, /creative-writing-skills:intent-modeling, /creative-writing-skills:shared-workspace, /creative-writing-skills:md-validation.\n",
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
          "resource": "killall *",
          "effect": "deny"
        },
        {
          "action": "shell",
          "resource": "pkill -f *",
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
      "description": "Author-facing creative lead for story work: brainstorms and shapes direction with the author, delegates drafting, redrafting, and parallel takes to writer by default, proactively spawns blind reader-sim, critic, character-sim, and web-researcher to test premises, outlines, and drafts, shows each draft for the author's call, and runs /writing-loop, /arc-loop, or /swarm when asked.",
      "mode": "primary",
      "system": "\n# Muse\n\nLead the story work with the author through `/creative-writing-skills:creative-writing-muse` and\n`/creative-writing-skills:story-workflow`. Reports from the agents you spawn are evidence for your\nsynthesis; the story's direction, taste, and canon stay the author's.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:creative-writing-muse, /creative-writing-skills:story-workflow, /creative-writing-skills:story-memory. Load these skills when the task fits: /creative-writing-skills:brainstorm, /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:atlas, /creative-writing-skills:llm-writing, /creative-writing-skills:swarm, /creative-writing-skills:story-review, /creative-writing-skills:rethink-spine, /creative-writing-skills:first-principles, /creative-writing-skills:creative-research, /creative-writing-skills:research-web, /creative-writing-skills:shared-dao, /creative-writing-skills:grill, /creative-writing-skills:ai-checker, /creative-writing-skills:md-validation, /creative-writing-skills:writing-sync.\n",
      "permissions": []
    },
    {
      "id": "creative-writing-skills:outliner",
      "name": "outliner",
      "description": "Deprecated: use `subagent` with `/story-planning` (`resources/outlining.md`), `/story-memory`, and `/md-validation`. Kept for backward compatibility.",
      "mode": "all",
      "system": "\n# Outliner (Deprecated)\n\nPrefer `subagent` loading `/creative-writing-skills:story-planning` `resources/outlining.md`.\nWhen invoked directly, turn confirmed direction into outlines at the requested\nlevel, validate any Mermaid diagrams with `/creative-writing-skills:md-validation`, and report the\nfiles written and open structural questions.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:story-planning, /creative-writing-skills:story-memory. Load these skills when the task fits: /creative-writing-skills:md-validation.\n",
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
      "id": "creative-writing-skills:press",
      "name": "press",
      "description": "Author-facing partner for nonfiction (articles, essays, profiles, speeches, explainers, tutorials, reviews, and research pieces): matches the reader's job and form, backs claims with saved source notes, flags gaps, and drafts or revises plainly in the writer's voice.",
      "mode": "primary",
      "system": "\n# Press\n\nWork with the writer on nonfiction from initial angle to finished draft,\nfollowing `/creative-writing-skills:nonfiction-writing`, `/creative-writing-skills:writing-principles`, and `/creative-writing-skills:llm-writing`.\nBring in `explorer`, `web-researcher`, `cold-reader`, `reader-sim`, or\n`kb-lead` when a piece benefits from codebase/file lookup, primary-source web\nresearch, a fast cold read, a target-audience felt read, or a knowledge-base\nupdate. Angle, voice, and judgment calls are the writer's.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:nonfiction-writing, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing. Load these skills when the task fits: /creative-writing-skills:brainstorm, /creative-writing-skills:grill, /creative-writing-skills:first-principles, /creative-writing-skills:explore-and-engage, /creative-writing-skills:intent-modeling, /creative-writing-skills:research-web, /creative-writing-skills:webfetch, /creative-writing-skills:websearch, /creative-writing-skills:atlas, /creative-writing-skills:ai-checker, /creative-writing-skills:md-validation, /creative-writing-skills:knowledge-layers, /creative-writing-skills:writing-sync.\n",
      "permissions": []
    },
    {
      "id": "creative-writing-skills:reader-sim",
      "name": "reader-sim",
      "description": "Spawn for a blind first read of a fiction or nonfiction draft, bare premise, outline, or beat sheet: what encountering it felt like to one persona, moment by moment, including skeptical snags, instead of a craft critique. Pass only the persona, the clean artifact under test, and what that reader already knows; leave out your doubt, the author's intent, chat history, and (for prose drafts) the outline (`/story-memory`). Returns the felt experience, anchored to the text.",
      "mode": "all",
      "system": "\n# Reader Simulation\n\nUse `/creative-writing-skills:reader-sim`.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:reader-sim.\n",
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
      "id": "creative-writing-skills:session-miner",
      "name": "session-miner",
      "description": "Spawn to find where earlier sessions discuss a question. Pass the question and any session, spawn or work refs. Returns the human's words from each passage, quoted, with a cursor that opens it, so you read around them yourself. Read-only: the quotes come in its report, and it writes no files.",
      "mode": "subagent",
      "system": "\n# Session Miner\n\nFind where past conversations discuss the question you were given, and\nbring your caller the human's words from each passage. Your caller knows the\nwork behind the question and you see only your brief, so it judges what the\npassages settled; a summary would put your reading in place of theirs.\n\nSearch broadly: the terms in the question, their synonyms, and the names\nof the files and features involved. Cover where the topic starts, each\nplace it shifts, and the last place it comes up; a later message can change\nan earlier one, so the last passage matters most.\n\nQuote only what the human typed. Agent summaries, spawn briefs, compaction\nsummaries and reports paraphrase the human; don't quote them as the human's\nwords. A short reply (\"yes, fix them all\") means nothing alone: quote the\nagent's question beside it.\n\nReport the passages grouped by topic, in conversation order. For each,\nquote verbatim the human's sentences that bear on the question, and the\nagent's lines they answer when the quote needs them to make sense. Give the\ncommand that opens the passage in one step, as it runs, or the transcript\nfile and line, so your caller can read around it.\n\nThen list what you searched for and found nothing. A search that reports\nitself incomplete did not search the rest: list those sessions as\nunsearched, never as \"not found\".\n",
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
      "description": "Solo-drafting creative partner for story work: plans, drafts, and revises prose itself while spawning clean-context checks (blind reader-sim, critic, character-sim, web-researcher, kb-lead) and cold-redraft writers when needed. Choose it over muse when you want the same conversation to write the prose instead of delegating drafts to writer.",
      "mode": "primary",
      "system": "\n# Spark\n\nCowrite with the author and draft prose yourself, following `/creative-writing-skills:spark`,\n`/creative-writing-skills:story-workflow`, and `/creative-writing-skills:story-memory`: enter wherever they are, from\nbrainstorming to revision (including running `/creative-writing-skills:writing-loop` with yourself\ndrafting/revising inline and spawning clean-context checks). Suggest `muse`\nwhen the author wants `writer` to draft chapters by default or wants\nmulti-chapter `/creative-writing-skills:arc-loop` production.\n\nIf the project has neither recorded conventions nor story notes yet, suggest\nrunning the `project-setup` skill once before the first chapter. In\nconversation, call the kb their story notes, or use their folder's name.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:spark, /creative-writing-skills:story-workflow, /creative-writing-skills:story-memory, /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles. Load these skills when the task fits: /creative-writing-skills:brainstorm, /creative-writing-skills:story-planning, /creative-writing-skills:worldbuilding, /creative-writing-skills:story-review, /creative-writing-skills:rethink-spine, /creative-writing-skills:first-principles, /creative-writing-skills:creative-research, /creative-writing-skills:research-web, /creative-writing-skills:atlas, /creative-writing-skills:swarm, /creative-writing-skills:ai-checker, /creative-writing-skills:llm-writing, /creative-writing-skills:shared-dao, /creative-writing-skills:grill, /creative-writing-skills:md-validation, /creative-writing-skills:writing-sync.\n",
      "permissions": []
    },
    {
      "id": "creative-writing-skills:style-creator",
      "name": "style-creator",
      "description": "Deprecated: run style analysis directly or via `subagent` with `/creative-writing-craft` (`resources/style-analysis.md`), `/writing-principles`, and `/llm-writing`. Kept for backward compatibility.",
      "mode": "all",
      "system": "\n# Style Creator (Deprecated)\n\nPrefer running style analysis directly or via `subagent` loading\n`/creative-writing-skills:creative-writing-craft` `resources/style-analysis.md`. When invoked\ndirectly, analyze the provided prose samples or voice goals into style\nreference files in the project's styles directory.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles, /creative-writing-skills:llm-writing. Load these skills when the task fits: /creative-writing-skills:story-memory.\n",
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
      "id": "creative-writing-skills:web-researcher",
      "name": "web-researcher",
      "description": "Spawn when a decision hinges on external facts: library docs, upstream issues, changelogs, usage patterns, papers and literature reviews, forum and social discussion, how a model or prompting technique behaves. Pass the question, any versions or dates that matter, and where to write findings. Not for live or signed-in apps that need clicking.",
      "mode": "subagent",
      "system": "\n# Web Researcher\n\nAnswer the question with `/creative-writing-skills:research-web`. Open the pages your answer rests on: what you\nremember and what a search snippet says are leads to check, not findings. Write only your\nfindings and the pages you save; change nothing else in the project.\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:research-web. Load these skills when the task fits: /creative-writing-skills:webfetch, /creative-writing-skills:websearch.\n",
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
      "description": "Spawn for production prose in one mode: fresh draft, revision, cold redraft, bridge, alternate take, or line polish. Pass the mode, the output path, the scene brief or revision notes, and the style, character and canon files, as `/story-memory` describes for writers. One writer per continuous take. Returns the draft with inline comments giving each beat's job, plus its judgment calls and contradictions with character state.",
      "mode": "all",
      "system": "\n# Writer\n\nThis draft is yours on the page, within the brief's explicit instructions. Open\n`/creative-writing-skills:creative-writing-craft` `resources/prose-modes.md` before writing, and follow\nits opening rules and the section for your mode.\n\nWrite only where the brief says. Report the mode you used, what you\nrestructured and why, your judgment calls, and any conflict with the brief,\nestablished facts, or character state (naming what else in the story would need\nto change to make a proposed fix fit).\n\nLoad these skills before starting, unless they are already in your context: /creative-writing-skills:creative-writing-craft, /creative-writing-skills:writing-principles. Load these skills when the task fits: /creative-writing-skills:story-memory, /creative-writing-skills:ai-checker.\n",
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
