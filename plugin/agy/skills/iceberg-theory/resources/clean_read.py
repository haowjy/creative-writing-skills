#!/usr/bin/env python3
"""Print a chapter or outline with its inline comments removed: the copy to give
blind readers, AI-prose checkers, cold readers, POV-limited neighbor-chapter
reads, and publishing.

Matches Meridian Flow's clean read modes:
- prose (default): removes HTML `<!-- ... -->` and Obsidian `%% ... %%` inline
  comments, drops a leading `[Notes](...)` line, and unwraps internal relative
  Markdown links (`[Mo Chi](../kb/characters/mo-chi.md)` -> `Mo Chi`) while
  keeping external URLs (`http://`, `https://`, `mailto:`) and images intact.
- focus: removes inline comments only and keeps internal links intact.

Text inside fenced code blocks is left alone. Read-only by default: prints to
stdout. Use -o to write a file.

Usage:
    python3 clean_read.py drafts/ch01.md
    python3 clean_read.py drafts/ch01.md -o review/ch01.md
    python3 clean_read.py --mode focus drafts/ch01.md -o review/ch01-focus.md
    python3 clean_read.py --check review/ch01.md   # exit 1 if comments remain
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

COMMENT_RE = re.compile(r"<!--.*?-->|%%.*?%%", re.DOTALL)
STRAY_HTML_COMMENT_RE = re.compile(r"<!--|-->")
FENCE_RE = re.compile(r"^[ \t]{0,3}(`{3,}|~{3,})")
NOTES_LINK_RE = re.compile(r"^\s*\[Notes\]\([^)]*\)\s*$")
# Markdown link [label](target) not preceded by '!' (images), unwrapping
# internal/relative links while preserving external schemes (http/https/mailto).
INTERNAL_LINK_RE = re.compile(r"(?<!!)\[([^\]]+)\]\((?!https?://|mailto:)([^)]+)\)")
MARK = "\x00"


def _split_fences(text: str) -> list[tuple[bool, str]]:
    """Split text into (is_code, chunk) pieces on fenced code blocks."""
    pieces: list[tuple[bool, str]] = []
    buf: list[str] = []
    fence: str | None = None
    for line in text.splitlines(keepends=True):
        m = FENCE_RE.match(line)
        if fence is None and m:
            if buf:
                pieces.append((False, "".join(buf)))
            buf = [line]
            fence = m.group(1)[0] * len(m.group(1))
        elif fence is not None and m and m.group(1).startswith(fence):
            buf.append(line)
            pieces.append((True, "".join(buf)))
            buf = []
            fence = None
        else:
            buf.append(line)
    if buf:
        pieces.append((fence is not None, "".join(buf)))
    return pieces


def _strip_comments(chunk: str) -> str:
    marked = COMMENT_RE.sub(MARK, chunk)
    out: list[str] = []
    for line in marked.split("\n"):
        if MARK not in line:
            out.append(line)
            continue
        if not line.replace(MARK, "").strip():
            continue  # the line held only comments
        starts_with_comment = line.lstrip().startswith(MARK)
        line = re.sub(r"[ \t]*" + MARK, "", line)
        if starts_with_comment:
            line = line.lstrip()
        out.append(line)
    return "\n".join(out)


def _unwrap_links(chunk: str) -> str:
    return INTERNAL_LINK_RE.sub(r"\1", chunk)


def clean(text: str, keep_notes_link: bool = False, mode: str = "prose") -> str:
    parts = [
        (is_code, chunk if is_code else _strip_comments(chunk))
        for is_code, chunk in _split_fences(text)
    ]
    if not keep_notes_link and mode == "prose":
        dropped = False
        new_parts: list[tuple[bool, str]] = []
        for is_code, chunk in parts:
            if not dropped and not is_code:
                lines = chunk.split("\n")
                for i, line in enumerate(lines):
                    if line.strip():
                        if NOTES_LINK_RE.match(line):
                            del lines[i]
                        dropped = True
                        break
                chunk = "\n".join(lines)
            elif not dropped and is_code and chunk.strip():
                dropped = True
            new_parts.append((is_code, chunk))
        parts = new_parts
    if mode == "prose":
        parts = [(is_code, chunk if is_code else _unwrap_links(chunk)) for is_code, chunk in parts]
    result = "".join(chunk for _, chunk in parts)
    result = re.sub(r"\n{3,}", "\n\n", result).strip("\n")
    return result + "\n"


def has_comments(text: str) -> bool:
    return any(
        not is_code and (COMMENT_RE.search(chunk) or STRAY_HTML_COMMENT_RE.search(chunk))
        for is_code, chunk in _split_fences(text)
    )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("draft", type=Path)
    ap.add_argument("-o", "--out", type=Path, help="write the clean copy here instead of stdout")
    ap.add_argument(
        "--mode",
        choices=("prose", "focus"),
        default="prose",
        help="prose (default): strip notes and unwrap internal links; focus: strip notes, keep links",
    )
    ap.add_argument("--keep-notes-link", action="store_true")
    ap.add_argument("--check", action="store_true", help="exit 1 if the file still holds comments")
    args = ap.parse_args()

    text = args.draft.read_text(encoding="utf-8")
    if args.check:
        if has_comments(text):
            print(f"{args.draft}: inline comments remain", file=sys.stderr)
            return 1
        return 0
    cleaned = clean(text, keep_notes_link=args.keep_notes_link, mode=args.mode)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(cleaned, encoding="utf-8")
    else:
        sys.stdout.write(cleaned)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
