# Creative Writing Skills

Write long fiction and nonfiction with Claude without losing your voice, your
canon, or your twist. These skills give Claude a working method for each part
of the job: brainstorming, outlining, drafting in your voice, critique, blind
first reads, keeping story notes, and research.

## What it helps with

- **Plan:** shape a premise, a world, a cast and an outline, with questions that
  test the idea before you write it.
- **Draft in your voice:** build a voice guide from a few chapters you've
  written, then draft and revise against it.
- **Get honest reads:** a reader who knows nothing but the chapter, a critic, and
  a character who knows only what they would know.
- **Keep the story straight:** notes on characters, places, timeline and who
  knows which secret, updated as chapters finish.
- **Research:** the real history, trades and places behind a scene, and how
  other stories handled it.

## Getting started

Turn on **creative-writing-muse** for fiction, or **press** for nonfiction,
and tell Claude about your project. In Cowork, you can also start the `muse`
agent in your project folder. Run **project-setup** once to set up notes for a
new project.

Things to try:

- "I have an idea for a heist story set in a floating city. Help me find what
  makes it worth writing before we outline."
- "Here are my first three chapters. Build a voice guide from them, then draft
  chapter four from this outline."
- "Read this chapter as a first-time reader of web serials and tell me where you
  got bored or confused. You haven't seen my notes."
- "Check chapter 12 against my notes: who knows the queen is alive at this
  point, and does anyone act on something they shouldn't know?"
- "What did a 1920s lighthouse keeper's day actually look like? I need details
  for a scene."

## Privacy and outside services

The plugin is text instructions for Claude. It has no server, account or
tracking, so its developer receives and keeps nothing: not your story, not your
prompts. Your notes and drafts stay in your conversation or project folder.

Some skills have Claude use another service when the task you ask for needs it:

| Skill | Service | What it receives |
|---|---|---|
| `research-web` and the research agents | Public websites, through Claude's web search and page reading | Search words and page addresses |
| `writing-sync` | Your own Google Drive, if you connected it | The chapters you choose, after you've seen the list |
| `media-production` | The image, video or audio generator you connected or run, such as Higgsfield, FLUX or ElevenLabs | Your prompts, and the reference images or audio you use. Paid work waits for your approval |
| `atlas` | The public code hosts [jsDelivr](https://www.jsdelivr.com) and [esm](https://esm.sh), when you open a page it made | An ordinary web request for the page's display code. Your text isn't sent |

`session-miner` can look through your earlier Claude sessions, where Claude has
access to them, to find what you said. What it finds stays in your conversation.

Each service follows its own privacy policy. Questions: open an issue at
<https://github.com/haowjy/creative-writing-skills/issues>.

## The full plugin

This edition has no scripts, because Claude's directory takes them only from
verified publishers. The full plugin adds them, among them one that measures
sentence length, dialogue, repetition and how your characters speak. In this
edition Claude counts for itself. Install the full plugin instead of this
edition, not beside it.

**In claude.ai:** open **Customize**, then **Plugins**, choose **Add**, and
either add `haowjy/creative-writing-skills` as a marketplace from a repository or
upload `creative-writing-skills-plugin.zip` from the
[latest release](https://github.com/haowjy/creative-writing-skills/releases/latest).

**In Claude Code**, it also syncs to Google Docs, checks prose for AI patterns,
and builds scene mockups:

```text
/plugin marketplace add haowjy/creative-writing-skills
/plugin install creative-writing-skills@creative-writing-skills
```

Source, issues and the full guide: <https://github.com/haowjy/creative-writing-skills>.
