#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pyyaml>=6"]
# ///
"""Margin comments on chapters, stored the way Meridian Flow stores them, so
a Flow import picks them up.

Each comment is one Markdown file in a `.comments/` folder beside the chapter
(`chapters/.comments/<slug>.md`): YAML front matter (status, author, created,
the quoted passage with 32 characters of context each side, tags), an
`On [Chapter](../ch01.md):` line, the comment body, and replies as
`> **Name** · <date>` blockquotes.

Usage:
    uv run comment.py add chapters/ch01.md --quote "the gate had been open all night" --body "Too abrupt?"
    uv run comment.py add chapters/ch01.md --body "Whole-chapter note"   # no quote
    uv run comment.py list [PATH] [--status open|resolved|all] [--json]
    uv run comment.py show SLUG
    uv run comment.py reply SLUG --body "Fixed"
    uv run comment.py resolve SLUG      # or: reopen SLUG

--body - reads the body from stdin. --author defaults to git user.name.
Agents pass --author with their own name and --thread-id with their chat id.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path
from urllib.parse import quote as url_quote

import yaml

QUOTE_MAX = 400
QUOTE_EDGE = 200
QUOTE_SEP = " … "
CONTEXT = 32
REPLY_RE = re.compile(r"^> \*\*(.+?)\*\* · (\d{4}-\d{2}-\d{2}\S*)", re.M)
CHAPTER_LINK_RE = re.compile(r"^On \[(?P<label>(?:\\.|[^\]])*)\]\((?P<href>[^)]*)\):\s*$")


# ---------- file format (mirrors packages/markup/src/comments/index.ts) ----------

def split_front_matter(source: str) -> tuple[dict, str]:
    if not source.startswith("---\n"):
        return {}, source
    end = source.find("\n---\n", 4)
    if end == -1:
        return {}, source
    data = yaml.safe_load(source[4:end]) or {}
    return (data if isinstance(data, dict) else {}), source[end + 5:]


def dump_front_matter(data: dict) -> str:
    return "---\n" + yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=10**9) + "---\n"


def bound_quote(passage: str) -> dict:
    if len(passage) <= QUOTE_MAX:
        return {"quote": passage}
    return {"quote": passage[:QUOTE_EDGE] + QUOTE_SEP + passage[-QUOTE_EDGE:], "quoteLength": len(passage)}


def comment_slug(body: str, taken: set[str]) -> str:
    plain = re.sub(r"[*_`>#\[\]()]", " ", body)
    plain = "".join(c for c in unicodedata.normalize("NFKD", plain) if not unicodedata.combining(c)).lower()
    words = re.findall(r"[a-z0-9]+", plain)
    base = "-".join(words[:4])[:80].rstrip("-") or "comment"
    if base not in taken:
        return base
    for i in range(1, 36**4):
        candidate = f"{base}-{_base36(i).rjust(4, '0')}"
        if candidate not in taken:
            return candidate
    raise SystemExit(f"No free comment slug for {base}")


def _base36(n: int) -> str:
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while n:
        n, r = divmod(n, 36)
        out = digits[r] + out
    return out or "0"


def format_reply(author: str, created: str, body: str, user_id: str | None = None, thread_id: str | None = None) -> str:
    name = re.sub(r"[\\*_<>`\[\]{}~&]", lambda m: "\\" + m.group(0), " ".join(author.split()))
    attribution = user_id or (f"authorThreadId: {thread_id}" if thread_id else None)
    header = f"> **{name}** · {created}" + (f" · {attribution}" if attribution else "")
    lines = [f"> {line}" if line else ">" for line in body.strip("\n").split("\n")]
    return "\n".join([header, ">", *lines]) if body.strip() else header


def md_label(text: str) -> str:
    return re.sub(r"([\\\[\]])", r"\\\1", text)


# ---------- helpers ----------

def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def default_author() -> str:
    try:
        name = subprocess.run(["git", "config", "user.name"], capture_output=True, text=True).stdout.strip()
    except OSError:
        name = ""
    return name or os.environ.get("USER", "")


def read_body(value: str) -> str:
    body = sys.stdin.read() if value == "-" else value
    if not body.strip():
        raise SystemExit("Empty comment body")
    return body.strip("\n")


def chapter_label(chapter: Path, text: str) -> str:
    m = re.search(r"^#\s+(.+?)\s*#*\s*$", text, re.M)
    return m.group(1).strip() if m else chapter.stem


def locate(text: str, passage: str, occurrence: int | None) -> int:
    starts = [m.start() for m in re.finditer(re.escape(passage), text)]
    if not starts:
        raise SystemExit("Quote not found in the chapter. Copy it exactly (inline comments count as text).")
    if occurrence is None:
        if len(starts) > 1:
            raise SystemExit(f"Quote appears {len(starts)} times; pass --occurrence N (1-based) or quote more text.")
        return starts[0]
    if not 1 <= occurrence <= len(starts):
        raise SystemExit(f"--occurrence must be 1..{len(starts)}")
    return starts[occurrence - 1]


def comment_files(root: Path) -> list[Path]:
    if root.is_file():
        return [root]
    return sorted(p for p in root.rglob(".comments/*.md") if ".git" not in p.parts)


def find(slug: str, root: Path) -> Path:
    direct = Path(slug)
    if direct.is_file():
        return direct
    matches = [p for p in comment_files(root) if p.stem == slug]
    if not matches:
        raise SystemExit(f"No comment '{slug}' under {root}")
    if len(matches) > 1:
        raise SystemExit("Several comments share that slug; pass the file path:\n" + "\n".join(map(str, matches)))
    return matches[0]


def summary(path: Path) -> dict:
    meta, body = split_front_matter(path.read_text(encoding="utf-8"))
    lines = body.strip("\n").split("\n")
    chapter = None
    if lines and (m := CHAPTER_LINK_RE.match(lines[0])):
        chapter = {"label": m.group("label"), "href": m.group("href")}
        lines = lines[1:]
    rest = "\n".join(lines)
    opening = REPLY_RE.split(rest, maxsplit=1)[0] if REPLY_RE.search(rest) else rest
    return {
        "slug": path.stem,
        "path": str(path),
        "status": "resolved" if meta.get("status") == "resolved" else "open",
        "author": meta.get("author", ""),
        "created": str(meta.get("created", "")),
        "chapter": chapter,
        "quote": meta.get("quote"),
        "tags": meta.get("tags") or [],
        "preview": " ".join(opening.split())[:200],
        "replies": len(REPLY_RE.findall(rest)),
    }


# ---------- commands ----------

def cmd_add(args: argparse.Namespace) -> None:
    chapter: Path = args.chapter
    text = chapter.read_text(encoding="utf-8")
    body = read_body(args.body)
    meta: dict = {"status": "open", "author": args.author or default_author()}
    if args.user_id:
        meta["authorUserId"] = args.user_id
    if args.thread_id:
        meta["authorThreadId"] = args.thread_id
    meta["created"] = now()
    if args.quote:
        start = locate(text, args.quote, args.occurrence)
        end = start + len(args.quote)
        line_start = text.rfind("\n", 0, start) + 1
        line_end = text.find("\n", end)
        line_end = len(text) if line_end == -1 else line_end
        meta.update(bound_quote(args.quote))
        prefix = text[line_start:start][-CONTEXT:]
        suffix = text[end:line_end][:CONTEXT]
        if prefix:
            meta["prefix"] = prefix
        if suffix:
            meta["suffix"] = suffix
        if "quoteLength" in meta:  # keep Flow's key order: quote, prefix, suffix, quoteLength
            meta["quoteLength"] = meta.pop("quoteLength")
    meta["tags"] = args.tag or []

    folder = chapter.parent / ".comments"
    folder.mkdir(exist_ok=True)
    slug = comment_slug(body, {p.stem for p in folder.glob("*.md")})
    href = url_quote(os.path.relpath(chapter, folder).replace(os.sep, "/"))
    opening = f"On [{md_label(chapter_label(chapter, text))}]({href}):"
    path = folder / f"{slug}.md"
    path.write_text(dump_front_matter(meta) + f"\n{opening}\n\n{body}\n", encoding="utf-8")
    print(path)


def cmd_list(args: argparse.Namespace) -> None:
    rows = [summary(p) for p in comment_files(args.path)]
    if args.status != "all":
        rows = [r for r in rows if r["status"] == args.status]
    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return
    if not rows:
        print("(no comments)")
        return
    for r in rows:
        where = r["chapter"]["label"] if r["chapter"] else "-"
        quote = f' "{r["quote"][:60]}"' if r["quote"] else ""
        replies = f' [{r["replies"]} repl{"y" if r["replies"] == 1 else "ies"}]' if r["replies"] else ""
        print(f'{r["status"]:8s} {r["slug"]}  ({where}){quote}{replies}\n         {r["author"]}: {r["preview"][:100]}')


def cmd_show(args: argparse.Namespace) -> None:
    sys.stdout.write(find(args.slug, args.root).read_text(encoding="utf-8"))


def cmd_reply(args: argparse.Namespace) -> None:
    path = find(args.slug, args.root)
    source = path.read_text(encoding="utf-8").rstrip("\n")
    reply = format_reply(args.author or default_author(), now(), read_body(args.body), args.user_id, args.thread_id)
    path.write_text(f"{source}\n\n{reply}\n", encoding="utf-8")
    print(path)


def set_status(args: argparse.Namespace, status: str) -> None:
    path = find(args.slug, args.root)
    meta, body = split_front_matter(path.read_text(encoding="utf-8"))
    meta["status"] = status
    path.write_text(dump_front_matter(meta) + body, encoding="utf-8")
    print(f"{status}: {path}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    def who(p: argparse.ArgumentParser) -> None:
        p.add_argument("--author", help="display name (default: git user.name)")
        p.add_argument("--user-id", help="writer id, for Flow display")
        p.add_argument("--thread-id", help="agent chat id (authorThreadId)")

    p = sub.add_parser("add", help="comment on a chapter or a passage in it")
    p.add_argument("chapter", type=Path)
    p.add_argument("--body", required=True, help="comment text, or - for stdin")
    p.add_argument("--quote", help="exact passage to anchor to (omit for a whole-chapter comment)")
    p.add_argument("--occurrence", type=int, help="which match, when the quote appears more than once")
    p.add_argument("--tag", action="append", help="repeatable")
    who(p)
    p.set_defaults(func=cmd_add)

    p = sub.add_parser("list", help="list comments under a path")
    p.add_argument("path", type=Path, nargs="?", default=Path("."))
    p.add_argument("--status", choices=["open", "resolved", "all"], default="open")
    p.add_argument("--json", action="store_true")
    p.set_defaults(func=cmd_list)

    for name, func in (("show", cmd_show), ("reply", cmd_reply), ("resolve", None), ("reopen", None)):
        p = sub.add_parser(name)
        p.add_argument("slug", help="comment slug or file path")
        p.add_argument("--root", type=Path, default=Path("."), help="where to search for .comments/")
        if name == "reply":
            p.add_argument("--body", required=True, help="reply text, or - for stdin")
            who(p)
        if func:
            p.set_defaults(func=func)
        else:
            p.set_defaults(func=lambda a, s=("resolved" if name == "resolve" else "open"): set_status(a, s))

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
