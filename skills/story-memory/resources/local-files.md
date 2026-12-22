# Local Files (Outside Meridian Flow)

Use this guide only when working directly on raw Markdown files on disk in an
environment without a built-in prose-stripping reader or margin-comment tool.

## Clean Copies for Blind Reads and Review

Drafts written locally often carry inline craft or drafting comments in HTML
(`<!-- ... -->`) or Obsidian/Markdown (`%% ... %%`) syntax.

- Before handing a draft on disk to `reader-sim` or a cold `critic` pass,
  produce a clean copy with all `<!-- ... -->` and `%% ... %%` inline comments
  stripped (using the project's split or clean-copy script if one exists, or
  writing a stripped copy to the work directory).
- Keep the stripped drafting notes in a separate companion file (such as
  `.context/` or the work directory) and never attach that notes file to blind
  reader passes.
- Keep `reader-sim` and `critic` read-only on story files; record their
  returned feedback in the work directory or whatever comment file or tool the
  project's `AGENTS.md` configures.
