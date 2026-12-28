#!/usr/bin/env python3
"""Measure a Markdown KB tree for agent retrieval: page sizes (words) and hop depth from entry files."""

from __future__ import annotations

import argparse
import fnmatch
import heapq
import os
import re
import statistics
import sys
from collections import deque
from pathlib import Path
from urllib.parse import unquote

DEFAULT_SKIP_DIRS = {".git", "node_modules", ".mars", ".claude", ".codex", ".opencode", ".pi", ".agy", "archive"}
DEFAULT_ENTRIES = ("AGENTS.md", "CLAUDE.md", "index.md", "README.md")

# Match inline markdown links `[label](target)` allowing one level of balanced parentheses in filenames.
LINK_RE = re.compile(r"(?<!!)\[[^\]]*\]\(((?:[^()\s]|(?:\([^()\s]*\)))+(?:\s+[\"'][^\"']*[\"'])?)\)")
# Reference-style link definitions `[id]: target`.
REF_LINK_RE = re.compile(r"^\s*\[[^\]]+\]:\s*(\S+)", re.MULTILINE)
# Inline code spans that hold a relative path (e.g. `.context/CONTEXT.md` or `world/common-knowledge.md`).
CODE_SPAN_RE = re.compile(r"`([^`\n]+)`")
FENCE_RE = re.compile(r"^[ \t]*(?:```+|~~~+).*?^[ \t]*(?:```+|~~~+)[ \t]*$", re.MULTILINE | re.DOTALL)


def collect_markdown_files(root: Path, excludes: list[str]) -> tuple[list[Path], list[str]]:
    files: list[Path] = []
    seen_resolved: set[Path] = set()
    skipped: set[str] = set()
    for dirpath, dirnames, filenames in os.walk(root):
        cur_dir = Path(dirpath)
        kept: list[str] = []
        for d in sorted(dirnames):
            rel_dir = (cur_dir / d).relative_to(root).as_posix()
            if d in DEFAULT_SKIP_DIRS or any(fnmatch.fnmatch(rel_dir, pat) or fnmatch.fnmatch(d, pat) for pat in excludes):
                skipped.add(rel_dir)
            else:
                kept.append(d)
        dirnames[:] = kept
        for name in sorted(filenames):
            if not name.lower().endswith(".md"):
                continue
            cand = cur_dir / name
            rel_file = cand.relative_to(root).as_posix()
            if any(fnmatch.fnmatch(rel_file, pat) or fnmatch.fnmatch(name, pat) for pat in excludes):
                skipped.add(rel_file)
                continue
            resolved = cand.resolve()
            if not resolved.is_relative_to(root):
                skipped.add(f"{rel_file} (external symlink)")
                continue
            if resolved in seen_resolved:
                continue
            seen_resolved.add(resolved)
            files.append(resolved)
    return files, sorted(skipped)


def resolve_target(raw: str, source: Path, root: Path, known: set[Path]) -> Path | None:
    target = raw.strip()
    if target.startswith("<") and ">" in target:
        target = target[1 : target.index(">")]
    else:
        target = target.split()[0] if target.split() else ""
    if not target or target.startswith("#"):
        return None
    if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", target):
        return None
    target = target.split("#", 1)[0].split("?", 1)[0]
    target = unquote(target)
    if not target:
        return None
    for base in (source.parent, root):
        candidate = (base / target).resolve()
        if not candidate.is_relative_to(root):
            continue
        if candidate.is_dir():
            for idx in ("index.md", "README.md", "AGENTS.md"):
                if (candidate / idx) in known:
                    return candidate / idx
        if candidate in known and candidate != source:
            return candidate
    return None


def extract_links(source: Path, text: str, root: Path, known: set[Path]) -> list[Path]:
    # Strip fenced code blocks so example snippets don't create fake links.
    cleaned = FENCE_RE.sub("", text)
    # Extract backticked relative paths before stripping inline code spans.
    code_targets: list[str] = []
    for span in CODE_SPAN_RE.findall(cleaned):
        token = span.strip()
        if " " not in token and (token.lower().endswith(".md") or "/" in token):
            code_targets.append(token)
    no_inline_code = CODE_SPAN_RE.sub("", cleaned)

    raw_targets = LINK_RE.findall(no_inline_code) + REF_LINK_RE.findall(no_inline_code) + code_targets
    targets: list[Path] = []
    seen: set[Path] = set()
    for raw in raw_targets:
        resolved = resolve_target(raw, source, root, known)
        if resolved is not None and resolved not in seen:
            seen.add(resolved)
            targets.append(resolved)
    return targets


def count_words(text: str) -> int:
    return len(text.split())


def compute_hops(entries: list[Path], adj: dict[Path, list[Path]]) -> tuple[dict[Path, int], dict[Path, Path | None]]:
    dist: dict[Path, int] = {}
    parent: dict[Path, Path | None] = {}
    q: deque[Path] = deque()
    for e in entries:
        if e not in dist:
            dist[e] = 0
            parent[e] = None
            q.append(e)
    while q:
        cur = q.popleft()
        for nxt in adj.get(cur, ()):
            if nxt not in dist:
                dist[nxt] = dist[cur] + 1
                parent[nxt] = cur
                q.append(nxt)
    return dist, parent


def compute_lightest_paths(
    entries: list[Path], adj: dict[Path, list[Path]], words: dict[Path, int]
) -> tuple[dict[Path, int], dict[Path, Path | None]]:
    cost: dict[Path, int] = {}
    parent: dict[Path, Path | None] = {}
    heap: list[tuple[int, str, Path]] = []
    for e in entries:
        w = words.get(e, 0)
        if e not in cost or w < cost[e]:
            cost[e] = w
            parent[e] = None
            heapq.heappush(heap, (w, str(e), e))
    while heap:
        cur_w, _, cur = heapq.heappop(heap)
        if cur_w > cost.get(cur, cur_w):
            continue
        for nxt in adj.get(cur, ()):
            nw = cur_w + words.get(nxt, 0)
            if nxt not in cost or nw < cost[nxt]:
                cost[nxt] = nw
                parent[nxt] = cur
                heapq.heappush(heap, (nw, str(nxt), nxt))
    return cost, parent


def reconstruct_path(target: Path, parent: dict[Path, Path | None]) -> list[Path]:
    chain: list[Path] = []
    cur: Path | None = target
    while cur is not None:
        chain.append(cur)
        cur = parent.get(cur)
    chain.reverse()
    return chain


def rel(path: Path, root: Path) -> str:
    return path.relative_to(root).as_posix()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Measure Markdown KB word counts and link hop depth from entry files for agent retrieval."
    )
    parser.add_argument("path", nargs="?", default=".", help="KB or docs directory to measure (default: .)")
    parser.add_argument(
        "--entry",
        action="append",
        default=[],
        help="Entry file relative to PATH (repeatable). Defaults to root AGENTS.md, CLAUDE.md, index.md, README.md.",
    )
    parser.add_argument(
        "--exclude",
        action="append",
        default=[],
        help="Directory or glob pattern relative to PATH to skip (repeatable, e.g. --exclude sources).",
    )
    parser.add_argument("--top", type=int, default=15, help="Number of largest/deepest pages to show (default: 15)")
    parser.add_argument(
        "--flat-threshold",
        type=int,
        default=12,
        help="Flag directories with at least this many direct markdown files (default: 12)",
    )
    parser.add_argument(
        "--hub-links",
        type=int,
        default=15,
        help="Flag hub/index pages with at least this many unique resolved in-tree links (default: 15)",
    )
    parser.add_argument("--topic", help="Trace shortest and lightest paths to files whose path contains this substring")
    parser.add_argument("--all-unreachable", action="store_true", help="List every unreachable file instead of capping")
    args = parser.parse_args()

    root = Path(args.path).resolve()
    if not root.is_dir():
        print(f"error: not a directory: {args.path}", file=sys.stderr)
        return 2

    files, skipped = collect_markdown_files(root, args.exclude)
    if not files:
        print(f"No markdown files found under {root}")
        return 0

    known = set(files)
    words: dict[Path, int] = {}
    adj: dict[Path, list[Path]] = {}
    for p in files:
        try:
            text = p.read_text(encoding="utf-8", errors="replace")
        except OSError:
            text = ""
        words[p] = count_words(text)
        adj[p] = extract_links(p, text, root, known)

    entries: list[Path] = []
    if args.entry:
        missing: list[str] = []
        for e in args.entry:
            cand = (root / e).resolve()
            if cand in known:
                if cand not in entries:
                    entries.append(cand)
            else:
                missing.append(e)
        if missing:
            print(f"error: entry file not found in tree: {', '.join(missing)}", file=sys.stderr)
            return 2
    else:
        for name in DEFAULT_ENTRIES:
            cand = (root / name).resolve()
            if cand in known and cand not in entries:
                entries.append(cand)

    if not entries:
        print(f"No entry file ({', '.join(DEFAULT_ENTRIES)}) found at {root}; pass --entry FILE.", file=sys.stderr)

    dist, parent = compute_hops(entries, adj)

    word_vals = list(words.values())
    total_words = sum(word_vals)
    median_words = int(statistics.median(word_vals))
    max_words = max(word_vals)

    hop_buckets: dict[str, int] = {"0": 0, "1": 0, "2": 0, "3+": 0, "unreachable": 0}
    for p in files:
        d = dist.get(p)
        if d is None:
            hop_buckets["unreachable"] += 1
        elif d == 0:
            hop_buckets["0"] += 1
        elif d == 1:
            hop_buckets["1"] += 1
        elif d == 2:
            hop_buckets["2"] += 1
        else:
            hop_buckets["3+"] += 1

    print(f"Root: {root}")
    print(f"Entries: {', '.join(rel(e, root) for e in entries) if entries else '(none)'}")
    if skipped:
        shown = ", ".join(skipped[:8]) + (f" (+{len(skipped) - 8} more)" if len(skipped) > 8 else "")
        print(f"Skipped: {shown}")
    print(f"Files: {len(files)} | Total words: {total_words:,} | Median: {median_words:,} | Max: {max_words:,}")
    print(
        f"Hops from entry: 0={hop_buckets['0']}, 1={hop_buckets['1']}, "
        f"2={hop_buckets['2']}, 3+={hop_buckets['3+']}, unreachable={hop_buckets['unreachable']}"
    )

    if args.topic:
        light_cost, light_parent = compute_lightest_paths(entries, adj, words)
        needle = args.topic.lower()
        matches = [p for p in files if needle in rel(p, root).lower()]
        print(f"\nPath matches for {args.topic!r} ({len(matches)}):")
        if not matches:
            print("  (none)")
        for p in sorted(matches, key=lambda x: (dist.get(x, 999), rel(x, root))):
            d = dist.get(p)
            if d is None:
                print(f"  [unreachable] {words[p]:>5}w  {rel(p, root)}")
            else:
                chain = reconstruct_path(p, parent)
                chain_words = sum(words[c] for c in chain)
                chain_str = " -> ".join(f"{rel(c, root)} ({words[c]}w)" for c in chain)
                print(f"  [{d} hop{'s' if d != 1 else ''}, {chain_words:,}w along path] {rel(p, root)}")
                print(f"      fewest hops: {chain_str}")
                l_chain = reconstruct_path(p, light_parent)
                if l_chain != chain and light_cost[p] < chain_words:
                    l_hops = len(l_chain) - 1
                    l_str = " -> ".join(f"{rel(c, root)} ({words[c]}w)" for c in l_chain)
                    print(f"      lightest ({l_hops}h, {light_cost[p]:,}w): {l_str}")
        return 0

    print(f"\nLargest pages (top {min(args.top, len(files))}):")
    for p in sorted(files, key=lambda x: (-words[x], rel(x, root)))[: args.top]:
        d = dist.get(p)
        hop_label = f"{d}h" if d is not None else "unreach"
        print(f"  {words[p]:>6}w  {hop_label:>7}  {rel(p, root)}")

    # Flag crowded flat directories (high direct-file fan-out).
    dir_files: dict[Path, list[Path]] = {}
    dir_subdirs: dict[Path, set[Path]] = {}
    for p in files:
        parent_dir = p.parent
        dir_files.setdefault(parent_dir, []).append(p)
        cur = parent_dir
        while cur != root and cur.is_relative_to(root):
            dir_subdirs.setdefault(cur.parent, set()).add(cur)
            cur = cur.parent
    crowded_dirs = [
        (d, flist)
        for d, flist in dir_files.items()
        if len(flist) >= args.flat_threshold
    ]
    if crowded_dirs:
        shown_dirs = sorted(
            crowded_dirs,
            key=lambda kv: (-len(kv[1]), -sum(words[p] for p in kv[1]), rel(kv[0], root)),
        )
        print(f"\nCrowded flat directories (>= {args.flat_threshold} direct .md files, showing up to {args.top} of {len(shown_dirs)}):")
        for d, flist in shown_dirs[: args.top]:
            d_label = "." if d == root else f"{rel(d, root)}/"
            d_words = sum(words[p] for p in flist)
            n_sub = len(dir_subdirs.get(d, ()))
            print(f"  {len(flist):>4} files  {d_words:>8,}w  {n_sub:>2} subdirs  {d_label}")
        if len(shown_dirs) > args.top:
            print(f"  ... ({len(shown_dirs) - args.top} more; pass --exclude to omit source archives)")

    # Flag heavy hub/index pages (high unique in-tree link out-degree).
    heavy_hubs = [p for p in files if len(adj.get(p, ())) >= args.hub_links]
    if heavy_hubs:
        print(f"\nHeavy hubs/indexes (>= {args.hub_links} unique in-tree links):")
        for p in sorted(heavy_hubs, key=lambda x: (-len(adj.get(x, ())), -words[x], rel(x, root)))[: args.top]:
            d = dist.get(p)
            hop_label = f"{d}h" if d is not None else "unreach"
            print(f"  {len(adj.get(p, ())):>4} links  {words[p]:>6}w  {hop_label:>7}  {rel(p, root)}")

    # Show heaviest retrieval paths (minimum total words loaded from entry to target).
    if entries:
        light_cost, light_parent = compute_lightest_paths(entries, adj, words)
        reachable_non_entry = [p for p in files if p in light_cost and dist.get(p, 0) > 0]
        if reachable_non_entry:
            print(f"\nHeaviest retrieval paths (min path words from entry, top {min(args.top, len(reachable_non_entry))}):")
            for p in sorted(reachable_non_entry, key=lambda x: (-light_cost[x], rel(x, root)))[: args.top]:
                l_chain = reconstruct_path(p, light_parent)
                l_hops = len(l_chain) - 1
                chain_str = " -> ".join(rel(c, root) for c in l_chain)
                print(f"  {light_cost[p]:>7,}w  {l_hops}h  {chain_str}")

    deep = [p for p in files if (dist.get(p) or 0) >= 3]
    if deep:
        print(f"\nDeep pages (>= 3 hops, showing up to {args.top} of {len(deep)}):")
        for p in sorted(deep, key=lambda x: (-dist[x], -words[x], rel(x, root)))[: args.top]:
            chain = reconstruct_path(p, parent)
            chain_words = sum(words[c] for c in chain)
            chain_str = " -> ".join(rel(c, root) for c in chain)
            print(f"  {dist[p]}h  {words[p]:>5}w ({chain_words:,}w path)  {chain_str}")

    # Flag short routing-only intermediate nodes at hop >= 1 that sit on paths to hop >= 3 leaves.
    routing_hubs: dict[Path, int] = {}
    for p in deep:
        chain = reconstruct_path(p, parent)
        for mid in chain[1:-1]:
            if words[mid] <= 250 and len(adj.get(mid, ())) >= 2:
                routing_hubs[mid] = routing_hubs.get(mid, 0) + 1
    if routing_hubs:
        print("\nIntermediate routing hubs feeding >= 3-hop pages:")
        for hub, count in sorted(routing_hubs.items(), key=lambda kv: (-kv[1], rel(kv[0], root))):
            print(f"  {rel(hub, root)} ({words[hub]}w, hop {dist[hub]}, feeds {count} deep pages)")

    unreachable = [p for p in files if p not in dist]
    if unreachable:
        limit = len(unreachable) if args.all_unreachable else args.top
        print(f"\nUnreachable from entry ({len(unreachable)}):")
        for p in sorted(unreachable, key=lambda x: (-words[x], rel(x, root)))[:limit]:
            print(f"  {words[p]:>6}w  {rel(p, root)}")
        if len(unreachable) > limit:
            print(f"  ... ({len(unreachable) - limit} more; pass --all-unreachable to list all)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
