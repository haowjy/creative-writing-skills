# How a chapter gets made

Each chapter has a note in `.context/`, called `NN-outline.md`. Work in this order:

1. **The outline first.** Its first paragraph is `For [Chapter N](../NN-name.md)`, which is how Meridian Flow attaches it to the chapter. Give each beat its own `## Beat name` heading, so comments can link to it. Say what the beat is for and what the reader wants next. Cut a beat that has no job. The author reads this before any prose gets written.
2. **Then the inline comments.** Lay the chapter out as `<!-- ... -->` comments, one for each beat, linking to its beat in the outline and to the `kb/` pages it uses. Do this before drafting, even if a writing skill says to draft first.
3. **Then the prose, under each comment.** When a beat changes, change its comment too.

**Secrets and later twists stay in the outline,** under "Secrets, never in a comment". Anybody who opens the chapter can read the comments.

Test readers and critics read the chapter without its comments. One or two of them is enough for each version.

When a chapter's done, update its outline and every page in [`kb/`](../kb/AGENTS.md) that it changes, [who knows what](../kb/world/who-knows-what.md) and the [timeline](../kb/timeline/story.md) most of all.
