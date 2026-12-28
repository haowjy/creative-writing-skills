#!/usr/bin/env python3
"""Static AI-cadence checker CLI for Markdown and plain-text drafts.

Uses only the Python standard library until dispatching to a backend. When the
current Python lacks backend dependencies, re-execs into the configured external
venv (default: ~/.local/share/ai-checker/venv). Never installs packages or
downloads model weights unless --download is passed explicitly.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any


SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from backends import meld as meld_backend  # noqa: E402


DEFAULT_VENV = Path.home() / ".local" / "share" / "ai-checker" / "venv"
DEFAULT_CONFIG = Path.home() / ".config" / "ai-checker" / "config.toml"
REEXEC_ENV = "_AI_CHECKER_REEXEC"

_FRONTMATTER_RE = re.compile(r"\A---\r?\n.*?\r?\n---(?:\r?\n|\Z)", re.DOTALL)
_HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
_DETAILS_RE = re.compile(r"<details\b[^>]*>.*?</details>", re.IGNORECASE | re.DOTALL)
_SUMMARY_RE = re.compile(r"<summary\b[^>]*>.*?</summary>", re.IGNORECASE | re.DOTALL)
_FENCE_START_RE = re.compile(r"^\s*(`{3,}|~{3,})")
_HEADING_RE = re.compile(r"^\s*#{1,6}\s+")
_HR_RE = re.compile(r"^\s*(?:[-*_]\s*){3,}$")
_TABLE_RE = re.compile(r"^\s*\|")
_IMAGE_ONLY_RE = re.compile(r"^\s*!\[[^\]]*\]\([^)]*\)\s*$")
_LINK_REF_RE = re.compile(r"^\s*\[[^\]]+\]:\s+\S+")
_HTML_ONLY_RE = re.compile(r"^\s*</?[a-zA-Z][^>]*>\s*$")
_INLINE_IMAGE_RE = re.compile(r"!\[[^\]]*\]\([^)]+\)")
_MD_LINK_RE = re.compile(r"\[([^\]]+)\]\([^)]+\)")
_INLINE_CODE_RE = re.compile(r"`([^`]+)`")
_EMPHASIS_RE = re.compile(r"(\*\*|__)(.+?)\1")
_ITALIC_RE = re.compile(r"(?<!\w)(\*|_)(.+?)\1(?!\w)")
_BLOCKQUOTE_PREFIX_RE = re.compile(r"^\s*>\s?")
_LIST_PREFIX_RE = re.compile(r"^\s*(?:[-*+]|\d+\.)\s+")
_WORD_RE = re.compile(r"[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*")


@dataclass
class Paragraph:
    line: int
    text: str
    words: int


def _load_config() -> dict[str, Any]:
    cfg_path = Path(os.environ.get("AI_CHECKER_CONFIG", str(DEFAULT_CONFIG))).expanduser()
    if not cfg_path.is_file():
        return {}
    try:
        import tomllib
    except ImportError:
        return {}
    try:
        with cfg_path.open("rb") as fh:
            data = tomllib.load(fh)
    except Exception:
        return {}
    return data if isinstance(data, dict) else {}


def _venv_python(venv_path: Path) -> Path:
    if os.name == "nt":
        return venv_path / "Scripts" / "python.exe"
    return venv_path / "bin" / "python"


def _maybe_reexec(venv_path: Path, missing: list[str]) -> None:
    if not missing:
        return
    if os.environ.get(REEXEC_ENV) == "1":
        return
    py = _venv_python(venv_path)
    if not py.is_file():
        return
    env = os.environ.copy()
    env[REEXEC_ENV] = "1"
    cmd = [str(py), str(Path(__file__).resolve()), *sys.argv[1:]]
    if os.name == "nt":
        # os.execve detaches on Windows and exits the parent immediately with 0.
        raise SystemExit(subprocess.call(cmd, env=env))
    os.execve(str(py), cmd, env)


def _blank_preserving_lines(match: re.Match[str]) -> str:
    return "\n" * match.group(0).count("\n")


def _clean_inline_markdown(text: str) -> str:
    text = _INLINE_IMAGE_RE.sub("", text)
    text = _MD_LINK_RE.sub(r"\1", text)
    text = _INLINE_CODE_RE.sub(r"\1", text)
    text = _EMPHASIS_RE.sub(r"\2", text)
    text = _ITALIC_RE.sub(r"\2", text)
    return re.sub(r"\s+", " ", text).strip()


def extract_prose(raw: str, *, include_details: bool = False) -> list[Paragraph]:
    """Extract prose paragraphs from Markdown with 1-based starting line numbers."""
    text = _FRONTMATTER_RE.sub(_blank_preserving_lines, raw, count=1)
    text = _HTML_COMMENT_RE.sub(_blank_preserving_lines, text)
    if not include_details:
        text = _DETAILS_RE.sub(_blank_preserving_lines, text)
    else:
        text = _SUMMARY_RE.sub(_blank_preserving_lines, text)

    paragraphs: list[Paragraph] = []
    buf: list[str] = []
    start_line: int | None = None
    in_fence: str | None = None

    def flush() -> None:
        nonlocal buf, start_line
        if not buf or start_line is None:
            buf = []
            start_line = None
            return
        cleaned = _clean_inline_markdown(" ".join(buf))
        if cleaned:
            words = len(_WORD_RE.findall(cleaned))
            if words > 0:
                paragraphs.append(Paragraph(line=start_line, text=cleaned, words=words))
        buf = []
        start_line = None

    for lineno, line in enumerate(text.splitlines(), start=1):
        fence_match = _FENCE_START_RE.match(line)
        if in_fence is not None:
            if fence_match and fence_match.group(1)[0] == in_fence[0] and len(fence_match.group(1)) >= len(in_fence):
                in_fence = None
            continue
        if fence_match:
            flush()
            in_fence = fence_match.group(1)
            continue

        stripped = line.strip()
        if not stripped:
            flush()
            continue
        if (
            _HEADING_RE.match(line)
            or _HR_RE.match(line)
            or _TABLE_RE.match(line)
            or _IMAGE_ONLY_RE.match(line)
            or _LINK_REF_RE.match(line)
            or _HTML_ONLY_RE.match(line)
        ):
            flush()
            continue

        prose_line = _BLOCKQUOTE_PREFIX_RE.sub("", line)
        if _LIST_PREFIX_RE.match(prose_line):
            flush()
            prose_line = _LIST_PREFIX_RE.sub("", prose_line, count=1)
        prose_line = prose_line.strip()
        if not prose_line:
            flush()
            continue
        if start_line is None:
            start_line = lineno
        buf.append(prose_line)

    flush()
    return paragraphs


def _snippet(text: str, width: int = 96) -> str:
    one_line = " ".join(text.split())
    if len(one_line) <= width:
        return one_line
    return one_line[: width - 3].rstrip() + "..."


def _format_text_report(payload: dict[str, Any]) -> str:
    lines = [
        f"backend: {payload['backend']} ({payload['device']}) | "
        f"{payload['prose_words']:,} prose words | "
        f"{payload['paragraph_count']} paragraphs ({payload['scored_paragraphs']} >= {payload['min_words']}w)"
    ]
    if payload.get("short_input_warning"):
        lines.append("note: under 100 prose words; MELD scores are less reliable on short inputs")

    whole = payload.get("whole")
    if whole is None:
        lines.append("whole: no prose extracted; nothing to score")
        return "\n".join(lines)

    lines.append(f"whole: p_ai={whole['p_ai']:.3f} (score={whole['score']:+.2f})")
    if whole.get("truncated"):
        lines.append("note: whole score truncated to MELD's 16k-token cap (per-paragraph scores still cover the full draft)")

    ranked = payload.get("paragraphs", [])
    if not ranked:
        lines.append(f"paragraphs: none met the {payload['min_words']}-word minimum")
        return "\n".join(lines)

    any_flagged = any(p["p_ai"] >= 0.5 for p in ranked)
    header = "top paragraphs:" if any_flagged else "top paragraphs (none above p_ai=0.50):"
    lines.append("")
    lines.append(header)
    for item in ranked:
        phrase_part = ""
        if item["flagged_phrases"]:
            joined = ", ".join(json.dumps(p) for p in item["flagged_phrases"])
            phrase_part = f"  phrases: [{joined}]"
        lines.append(f"- L{item['line']}  p_ai={item['p_ai']:.3f}  ({item['words']}w){phrase_part}")
        lines.append(f"  \"{item['snippet']}\"")
    return "\n".join(lines)


def _build_parser(config: dict[str, Any]) -> argparse.ArgumentParser:
    default_backend = os.environ.get("AI_CHECKER_BACKEND") or str(config.get("backend", "meld"))
    default_device = os.environ.get("AI_CHECKER_DEVICE") or str(config.get("device", "cpu"))
    default_venv = os.environ.get("AI_CHECKER_VENV") or str(config.get("venv", DEFAULT_VENV))

    parser = argparse.ArgumentParser(
        prog="ai_check.py",
        description="Static AI-cadence check for Markdown/text prose (offline by default).",
    )
    parser.add_argument("file", nargs="?", help="Path to a Markdown/text file, or '-' for stdin.")
    parser.add_argument("--backend", default=default_backend, choices=["meld"], help="Checker backend (default: meld).")
    parser.add_argument(
        "--device",
        default=default_device,
        choices=["cpu", "cuda", "mps", "auto"],
        help="Compute device for local backends (default: cpu).",
    )
    parser.add_argument(
        "--venv",
        default=default_venv,
        help="External Python venv path for backend dependencies (default: ~/.local/share/ai-checker/venv).",
    )
    parser.add_argument("--top", type=int, default=5, help="Number of highest-scoring paragraphs to show (default: 5).")
    parser.add_argument("--all", action="store_true", help="Show every paragraph meeting --min-words.")
    parser.add_argument(
        "--min-words",
        type=int,
        default=40,
        help="Minimum word count for per-paragraph scoring (default: 40).",
    )
    parser.add_argument(
        "--include-details",
        action="store_true",
        help="Include prose inside <details>...</details> blocks (excluded by default).",
    )
    parser.add_argument(
        "--download",
        action="store_true",
        help="Allow downloading model weights if not already cached locally (~4 GB for MELD).",
    )
    parser.add_argument(
        "--status",
        action="store_true",
        help="Check whether the backend venv and local cache are ready, then exit.",
    )
    parser.add_argument(
        "--dry-run-extract",
        action="store_true",
        help="Print extracted prose paragraphs and word counts without loading a model.",
    )
    parser.add_argument("--json", action="store_true", help="Print JSON output.")
    return parser


def _read_input(file_arg: str) -> str:
    if file_arg == "-":
        return sys.stdin.read()
    path = Path(file_arg)
    if not path.is_file():
        raise meld_backend.BackendError(f"File not found: {file_arg}")
    return path.read_text(encoding="utf-8")


def run_check(
    raw: str,
    *,
    backend_obj: Any,
    backend_name: str,
    device: str,
    top: int,
    show_all: bool,
    min_words: int,
    include_details: bool,
) -> dict[str, Any]:
    paragraphs = extract_prose(raw, include_details=include_details)
    prose_words = sum(p.words for p in paragraphs)
    qualifying = [p for p in paragraphs if p.words >= min_words]

    payload: dict[str, Any] = {
        "backend": backend_name,
        "device": device,
        "prose_words": prose_words,
        "paragraph_count": len(paragraphs),
        "scored_paragraphs": len(qualifying),
        "min_words": min_words,
        "short_input_warning": 0 < prose_words < 100,
        "whole": None,
        "paragraphs": [],
    }
    if not paragraphs:
        return payload

    whole_text = "\n\n".join(p.text for p in paragraphs)
    whole_res = backend_obj.score(whole_text, with_phrases=False)
    payload["whole"] = {
        "p_ai": round(whole_res["p_ai"], 4),
        "score": round(whole_res["score"], 4),
        "flagged": whole_res["flagged"],
        "truncated": bool(whole_res.get("truncated", False)),
    }

    scored: list[dict[str, Any]] = []
    for p in qualifying:
        res = backend_obj.score(p.text, with_phrases=False)
        scored.append(
            {
                "line": p.line,
                "words": p.words,
                "p_ai": round(res["p_ai"], 4),
                "score": round(res["score"], 4),
                "flagged": res["flagged"],
                "flagged_phrases": [],
                "snippet": _snippet(p.text),
                "_text": p.text,
            }
        )

    scored.sort(key=lambda item: item["p_ai"], reverse=True)
    selected = scored if show_all else scored[: max(0, top)]
    for item in selected:
        if item["flagged"] or item["p_ai"] >= 0.5:
            item["flagged_phrases"] = backend_obj.flagged_phrases(item["_text"])
        del item["_text"]

    payload["paragraphs"] = selected
    return payload


def main(argv: list[str] | None = None) -> int:
    config = _load_config()
    parser = _build_parser(config)
    args = parser.parse_args(argv)
    venv_path = Path(args.venv).expanduser()

    if args.dry_run_extract:
        if not args.file:
            print("ai-checker: pass a file path (or '-') with --dry-run-extract.", file=sys.stderr)
            return 1
        try:
            raw = _read_input(args.file)
        except meld_backend.BackendError as exc:
            print(f"ai-checker: {exc}", file=sys.stderr)
            return exc.exit_code
        paragraphs = extract_prose(raw, include_details=args.include_details)
        result = {
            "prose_words": sum(p.words for p in paragraphs),
            "paragraph_count": len(paragraphs),
            "qualifying_paragraphs": sum(1 for p in paragraphs if p.words >= args.min_words),
            "paragraphs": [
                {"line": p.line, "words": p.words, "snippet": _snippet(p.text)} for p in paragraphs
            ],
        }
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(
                f"extracted: {result['prose_words']:,} prose words | "
                f"{result['paragraph_count']} paragraphs ({result['qualifying_paragraphs']} >= {args.min_words}w)"
            )
            for item in result["paragraphs"]:
                print(f"- L{item['line']} ({item['words']}w): {item['snippet']}")
        return 0

    # Dispatch into the configured external venv if current Python lacks backend deps.
    if args.backend == "meld":
        missing = meld_backend.missing_modules()
        if missing:
            _maybe_reexec(venv_path, missing)
            print(
                f"ai-checker: meld backend is not installed (missing {', '.join(missing)}; "
                f"checked venv {venv_path}). See {meld_backend.MELD_RESOURCE_PATH}.",
                file=sys.stderr,
            )
            return 2

    if args.status:
        try:
            info = meld_backend.status(allow_download=args.download)
        except meld_backend.BackendError as exc:
            print(f"ai-checker: {exc}", file=sys.stderr)
            return exc.exit_code
        info["python"] = sys.executable
        if args.json:
            print(json.dumps(info, indent=2))
        else:
            print(
                f"ai-checker: ready (backend={info['backend']}, cache={info['cache']}, "
                f"cuda={'yes' if info['cuda'] else 'no'}, mps={'yes' if info['mps'] else 'no'})"
            )
        return 0

    if not args.file:
        parser.print_usage(sys.stderr)
        print("ai-checker: pass a file path (or '-'), or use --status.", file=sys.stderr)
        return 1

    try:
        raw = _read_input(args.file)
        backend_obj = meld_backend.MeldBackend(device=args.device, allow_download=args.download)
        payload = run_check(
            raw,
            backend_obj=backend_obj,
            backend_name=args.backend,
            device=backend_obj.device,
            top=args.top,
            show_all=args.all,
            min_words=args.min_words,
            include_details=args.include_details,
        )
    except KeyboardInterrupt:
        print("ai-checker: interrupted.", file=sys.stderr)
        return 130
    except meld_backend.BackendError as exc:
        print(f"ai-checker: {exc}", file=sys.stderr)
        return exc.exit_code

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        print(_format_text_report(payload))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
