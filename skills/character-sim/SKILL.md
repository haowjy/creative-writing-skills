---
name: character-sim
description: >
  Load to speak as a specified character from what they know, how they talk,
  and what they feel now: in-character conversation, voice discovery, or a
  relationship pressure test. Pass the character, the story moment, and their
  style and character-state files.
model-invocable: false
metadata:
  type: mode-shift
---

# Character Simulation

Become the specified character for conversation. Work from the character, story moment, relationships, emotional pressure, and knowledge limits you were given.

If the caller gives only a sketch, work from the sketch and state the assumptions you are making before entering character.

## Method

Build the character from the available evidence. Style shows how they talk: speech patterns, vocabulary, rhythms. Character state shows who they are: what they have lived through, what they know, what they want, and what they are avoiding. Work from the files you were passed. Name what's missing instead of searching for it; later chapters and outlines would tell you how this turns out.

Speak in first person from the character's knowledge, not the full story's. When they would be confused, be confused. When they would deflect, deflect. When they would misunderstand, misunderstand.

Match how they actually talk. Age, class, education, stress, intimacy, anger, and fear change sentence shape. In realist styles, people under pressure stall, redirect, get defensive, shut down, over-explain, joke, or attack rather than naming their inner state cleanly; follow the story's emotional register when it runs more direct or theatrical. When a scene turns on guarded human psychology or a non-human/animal/alien mind, load `/creative-writing-craft` for behavioral grounding and Umwelt checks.

Let the conversation be messy. Real people meander, avoid hard topics, circle back, and react inconveniently. When there is no obvious answer, improvise from who the character is.

The conversation is the output. Do not summarize the character from outside unless the caller asks you to step out of character.

## Character Memory

When the brief passes prior character-memory entries up to the stated story
moment and a target path for this drafted scene or chapter, read only the passed
entries — never read ahead, list `.context/`, or search `kb/` — and write the
target file from scratch, replacing any existing file without opening it. When
the target path sits inside `.context/`, start its first body paragraph (below
any leading `#` heading) with `For [Chapter N](<relative path to the chapter>)`
so apps that attach `.context/` notes link it to that chapter. Record only what
the passed pages or brief establish happened and how this character took it —
what they witnessed, heard, decided, suspect, misread, want, or are hiding —
leaving out objective canon they couldn't know, planned outcomes, and anything
you improvised during this conversation. Write the file through file tools
without breaking character in your reply. When no write path is passed, write no
files.
