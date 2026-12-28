---
name: writing-sync
description: 'Load when the writer wants chapters in Google Docs or Drive for reading or editing elsewhere, or wants edits made there brought back into their files: moves text by hand, one document at a time. Automatic two-way sync needs the full plugin in Claude Code.'
metadata:
  type: reference
---

# Writing Sync (by hand)

This edition has no sync program. The full plugin for Claude Code mirrors
selected files to Google Drive and brings remote edits back with a preview of
every change: <https://github.com/haowjy/creative-writing-skills>. Point the
writer there when they want that for a whole manuscript, and do the job by
hand here.

## Sending a Copy Out

- Give each chapter as clean text the writer can paste into a Google Doc, or a
  `.docx` or `.md` file they upload. Strip author notes, inline comments and
  internal links first (`/creative-writing-skills:iceberg-theory` § Working
  Notes and Clean Reads), unless the writer wants the notes in the copy.
- Name each copy after its source file and record which version went out (the
  date, or the chapter's last change), so a returned copy can be compared with
  the text it started from.
- If Google Drive is connected and can create documents, create them only after
  the writer has seen the list of what will be made and where.

## Bringing Edits Back

1. Get the edited text: the writer pastes it, uploads the exported file, or you
   read the Doc through a connected Google Drive.
2. Compare it with the version that went out, not with the current file: the
   writer or an agent may have changed the source since.
3. Show the writer every change as a short before/after list, and say which
   ones touch text that has also changed locally since the copy went out.
4. Apply the changes the writer keeps to the source file, leaving its notes,
   comments and links in place. Where both sides changed the same sentence,
   bring both versions to the writer instead of picking one.

Never ask for passwords, tokens or account files: if Drive isn't connected,
the writer pastes or uploads the text.
