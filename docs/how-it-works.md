← [Creative Writing Skills](../README.md)

# What the Agents and Skills Do Under the Hood

**Each agent is a wall around what it may read.**

Creative Writing Skills splits long-form writing across separate specialist sessions and stores settled story facts, voice rules, and vetted sources in a `kb/` folder of plain Markdown files.

- **Blind reading (`reader-sim`):** `muse` strips inline comments and internal links into a clean copy via [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) and starts a fresh `reader-sim` session given only the finished prose and earlier chapters — no outline, no working notes, no author intent. On Meridian CLI, `standing-context: false` also withholds project instructions and work goals at the harness level (on native plugins, isolation is prompt-enforced).
- **POV isolation (`character-sim`):** runs in a POV-bounded session (`standing-context: false` on Meridian CLI) that never searches story notes on its own, receiving only what that character knows so you can test voice and catch leaked secrets. (`writer` is also briefed with POV-safe notes for limited-POV scenes.)
- **Iceberg notes (`iceberg-method`):** what each beat is for, its setups, and links to story facts live in HTML comments inside the chapter and `.context/` notes beside it, stripped by [`clean_read.py`](../skills/iceberg-method/resources/clean_read.py) before blind reads.
- **Separate drafts on demand (`draft-separately`):** risky, uncertain, or competing changes (unapproved rewrites of settled prose, competing takes, loops) land in a separate draft (`work/drafts/` on local projects, or a Flow draft), while research, working notes, decided canon, and direct edits go straight in.
- **Autonomous review loops (`writing-loop`):** by default, `muse` stops after each draft and waits for your instruction. When you invoke `/writing-loop` on a chapter, outline, or essay, it runs `writer` → blind `reader-sim` → `critic` → `writer` repair in a separate draft, fixing objective defects (continuity breaks, leaked secrets, contradictions) and stopping as soon as only taste, voice, or direction calls remain.
- **Files as memory:** when you finish a chapter or settle a decision, `muse` (or `sweeper`) updates the `kb/` Markdown files (voice rules, character states, timeline, sources) so new sessions read current canon from disk.

```mermaid
flowchart TB
    You([You]) --> M["muse (or spark / press)"]

    M --> Explore
    M --> Draft
    M --> Maintain

    subgraph Explore ["Explore & Plan"]
        direction LR
        P[brainstormer] ~~~ CS[character-sim]
        CS ~~~ CRES[web-researcher]
    end

    subgraph Draft ["Draft & Revise"]
        direction TB
        W[writer] --> CR[critic]
        CR -->|findings or memo| W
        M -.->|clean prose only| RS[reader-sim]
    end

    subgraph Maintain ["Knowledge (kb/)"]
        direction LR
        KL[sweeper]
        SA["/style-creator"]
    end

    Explore -->|direction confirmed| Draft
    Draft -->|finished chapters & facts| Maintain
    Maintain -.->|context for next session| Explore
```

For technical specifications and the cognitive-science, publishing, and LLM research behind these workflows, see [docs/architecture.md](architecture.md) and [docs/research.md](research.md).
