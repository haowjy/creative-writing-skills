#!/usr/bin/env python3
"""Build `claude-ai/`, the text-only edition submitted to Claude's plugin directory.

The directory takes only text from an unverified publisher: no programs, no
commands that run a shipped file or install something, no credentials read from
the machine, flat frontmatter, and 500 KiB of text in all. Claude Code users keep
the full plugin in `plugin/claude`; this script derives the directory copy from it:

1. Copy every agent and every skill's Markdown from `plugin/claude`, leaving out
   the skills `editions/claude-ai/edition.toml` lists in `leave_out` (and their
   entries in agents' skill lists), `assets/`, `tests/` and `test/` folders, and
   every file that isn't Markdown.
2. Replace each skill that has a folder in `editions/claude-ai/text-only/` with
   that folder: the hand-written version of a skill built around a program.
3. Apply the exact replacements in `edition.toml`. Each
   `old` must occur exactly once in its file, so an upstream edit to a replaced
   passage fails the build instead of leaving a stale copy.
4. Rewrite frontmatter as single-line `key: value` with only the keys the directory
   takes. What `disallowedTools` enforces becomes a sentence in the agent's text.
5. Add the edition's README and icon, the repo's LICENSE and the plugin manifest.
6. Check the result against every directory rule a script can check
   (`editions/claude-ai/AGENTS.md` lists the ones it can't).

Usage:
    python3 scripts/build_claude_ai.py           # write claude-ai/
    python3 scripts/build_claude_ai.py --check   # fail if claude-ai/ differs from a fresh build

Run `mars build plugin` first: it reads the committed `plugin/claude`.
"""

from __future__ import annotations

import argparse
import filecmp
import json
import re
import shutil
import sys
import tempfile
import tomllib
from pathlib import Path

sys.dont_write_bytecode = True  # keep scripts/__pycache__ out of the checkout
from check_refs import dangling_references  # noqa: E402

REPO = Path(__file__).resolve().parent.parent
SOURCE = REPO / "plugin" / "claude"
EDITION = REPO / "editions" / "claude-ai"
OUT = REPO / "claude-ai"

# A skill's prose is all the edition copies: programs, their data, tests and
# assets stay in the full plugin.
SKIPPED_DIRS = {"assets", "tests", "test"}
COPIED_SUFFIXES = {".md"}

# The directory's allowed types. Text counts toward the size limit; images don't.
ALLOWED_TEXT = {".md", ".txt", ".json", ".yaml", ".yml"}
ALLOWED_IMAGES = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico"}
ALLOWED_BARE = {"LICENSE", ".gitignore"}
SIZE_LIMIT = 500 * 1024
# Room left under the limit, so a release that grows the text a little still fits
# and the build says so before the portal does.
SIZE_BUDGET = 490 * 1024
REFUSED_NAMES = {"agents.md", "claude.md", "claude.local.md"}
PACKAGE_FILES = {
    "package.json", "package-lock.json", "pnpm-lock.yaml", "pnpm-workspace.yaml",
    "yarn.lock", "requirements.txt", "pyproject.toml", "uv.lock", "poetry.lock",
    "pipfile", "pipfile.lock", "cargo.toml", "cargo.lock", "go.mod", "go.sum",
    "gemfile", "gemfile.lock", "cmakelists.txt", "makefile", "taskfile.yml",
    "compose.yaml", "compose.yml", "docker-compose.yml", "dockerfile",
    ".mars-plugin.json", ".claude-directory-proof.json",
}

# Text the directory refuses: a command that runs a file, an install, code
# downloaded into a shell, or a credential read from the user's machine.
RUNS_A_FILE = re.compile(
    r"\b(?:python3?|node|deno|bun|ruby|perl|bash|sh|zsh|uv run|uvx|npx|tsx)\s+"
    r"(?:-\S+\s+)*\S*\.(?:py|js|mjs|cjs|ts|mts|sh|rb|pl)\b"
)
SKILL_PROGRAM = re.compile(
    r"<skill-(?:folder|dir)>|\bscripts/[\w.-]+|\bresources/[\w/.-]*\.(?:py|js|mjs|cjs|ts|sh)\b"
    r"|`[\w./-]+\.(?:py|mjs|cjs|sh)\b"
)
INSTALL = re.compile(
    r"\b(?:(?:npm|pnpm|yarn|bun)\s+(?:i|install|add)|pip3?\s+install|uv\s+(?:pip|tool)\s+install"
    r"|brew\s+install|cargo\s+install|go\s+install|gem\s+install|apt(?:-get)?\s+install"
    r"|winget\s+install|choco\s+install|xcode-select\s+--install|mars\s+add)\b"
)
DOWNLOAD = re.compile(r"\b(?:curl|wget)\b|\|\s*(?:ba|z)?sh\b|\biwr\b|Invoke-WebRequest")
CREDENTIAL = re.compile(
    r"\$\{?[A-Z][A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD)\b"
    r"|\b[A-Z][A-Z0-9]*_(?:API_KEY|KEY|TOKEN|SECRET|PASSWORD)\b"
)
AT_IMPORT = re.compile(r"^\s*@[\w~./-]")
TEXT_RULES = [
    (RUNS_A_FILE, "runs a file through an interpreter"),
    (SKILL_PROGRAM, "names a program file"),
    (INSTALL, "installs software"),
    (DOWNLOAD, "downloads with a shell command"),
    (CREDENTIAL, "reads a credential from the user's environment"),
    (AT_IMPORT, "starts with @, which Claude Code reads as a file import"),
]


# The keys other publishers' plugins have passed the portal with. It doesn't publish its list;
# `editions/claude-ai/AGENTS.md` says where these come from.
ALLOWED_AGENT_KEYS = {"name", "description", "model", "effort", "tools", "disallowedTools"}
ALLOWED_SKILL_KEYS = {
    "name", "description", "argument-hint", "disable-model-invocation", "user-invocable",
}
# Mars writes these and the directory doesn't take them. `skills` repeats the "Load these
# skills" line in the agent's text, and `metadata` holds Mars's own labels.
DROPPED_KEYS = {"skills", "metadata"}

# What an agent is told not to do, for each tool Mars denies it. None: a tool not worth naming.
TOOL_LIMITS = {
    "search or open the web": {"WebSearch", "WebFetch"},
    "create or edit files": {"Edit", "Write", "NotebookEdit"},
    "start or message other agents": {"Agent", "SendMessage", "ListAgents"},
    "schedule jobs or send notifications": {
        "Workflow", "CronCreate", "CronDelete", "CronList", "PushNotification", "RemoteTrigger",
        "ScheduleWakeup",
    },
    "ask the user questions (put open questions in your report)": {"AskUserQuestion"},
    None: {
        "TaskCreate", "TaskGet", "TaskList", "TaskOutput", "TaskUpdate", "TaskStop", "TodoWrite",
        "EnterWorktree", "ExitWorktree",
    },
}
LOAD_LINE = "\nLoad these skills before starting"


class BuildError(Exception):
    pass


def copy_source(dest: Path, leave_out: list[str]) -> None:
    shutil.copytree(SOURCE / "agents", dest / "agents")
    for path in sorted((SOURCE / "skills").rglob("*")):
        rel = path.relative_to(SOURCE)
        if not path.is_file() or path.suffix not in COPIED_SUFFIXES or rel.parts[1] in leave_out:
            continue
        if SKIPPED_DIRS.intersection(rel.parts[2:-1]) or path.name.lower() in REFUSED_NAMES:
            continue
        (dest / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, dest / rel)


def drop_list_entries(dest: Path, package: str, leave_out: list[str]) -> None:
    """Take left-out skills out of frontmatter `skills:` lists and Mars comma lists."""
    if not leave_out:
        return
    pkg = re.escape(package)
    names = "|".join(map(re.escape, leave_out))
    fm_item = re.compile(rf"(?m)^[ \t]*-\s+['\"]?{pkg}:(?:{names})['\"]?\s*\n")
    comma_mid = re.compile(rf", /{pkg}:(?:{names})\b|/{pkg}:(?:{names}), ")
    for path in dest.rglob("*.md"):
        text = path.read_text()
        updated = fm_item.sub("", text)
        while True:
            next_text = comma_mid.sub("", updated)
            if next_text == updated:
                break
            updated = next_text
        if updated != text:
            path.write_text(updated)


def apply_text_only(dest: Path) -> None:
    for folder in sorted(p for p in (EDITION / "text-only").iterdir() if p.is_dir()):
        target = dest / "skills" / folder.name
        if not target.is_dir():
            raise BuildError(
                f"editions/claude-ai/text-only/{folder.name}: the plugin ships no such skill"
            )
        shutil.rmtree(target)
        shutil.copytree(folder, target)


def apply_replacements(dest: Path, replacements: list[dict[str, str]]) -> None:
    for entry in replacements:
        path = dest / entry["file"]
        where = f"edition.toml: {entry['file']}"
        if not path.is_file():
            raise BuildError(f"{where}: no such file in the edition")
        text = path.read_text()
        count = text.count(entry["old"])
        if count != 1:
            raise BuildError(
                f"{where}: `old` occurs {count} times, expected once. The passage changed "
                f"upstream: rewrite this replacement against the new text.\n  old: "
                + entry["old"][:200]
            )
        path.write_text(text.replace(entry["old"], entry["new"]))


def yaml_quote(value: str) -> str:
    return '"' + value.replace("\\", "\\\\").replace('"', '\\"') + '"'


def yaml_unquote(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == "'" and value[-1] == "'":
        return value[1:-1].replace("''", "'")
    if len(value) >= 2 and value[0] == '"' and value[-1] == '"':
        return re.sub(r'\\(["\\])', r"\1", value[1:-1])
    return value


def flatten_frontmatter(path: Path) -> None:
    """Rewrite the subset of YAML Mars writes into the directory's flat form."""
    lines = path.read_text().split("\n")
    if lines[0] != "---" or "---" not in lines[1:]:
        raise BuildError(f"{path}: no frontmatter")
    end = lines.index("---", 1)
    out: list[str] = []
    denied: list[str] = []
    preloaded: list[str] = []
    i = 1
    while i < end:
        line = lines[i]
        match = re.fullmatch(r"([A-Za-z][\w-]*):(?: (.*))?", line)
        if not match:
            raise BuildError(f"{path}:{i + 1}: unexpected frontmatter line: {line!r}")
        key, value = match.group(1), (match.group(2) or "").strip()
        block: list[str] = []
        i += 1
        if value in {"|", ">", "|-", ">-", "|+", ">+"}:
            while i < end and (lines[i].startswith("  ") or lines[i] == ""):
                block.append(lines[i])
                i += 1
            text = " ".join(b.strip() for b in block if b.strip())
            out.append(f"{key}: {yaml_quote(text)}")
            continue
        while i < end and (lines[i].startswith("  ") or lines[i].startswith("- ")):
            block.append(lines[i])
            i += 1
        if value == "" and block and all(re.match(r"^\s*-\s+", b) for b in block):
            items = [yaml_unquote(re.sub(r"^\s*-\s+", "", b)) for b in block]
            if not all(re.fullmatch(r"[\w:.-]+", item) for item in items):
                raise BuildError(f"{path}: {key} has an entry that needs quotes: {items}")
            if key == "disallowedTools":
                denied = items
                out.append(f"{key}: [{', '.join(items)}]")
            elif key == "skills":
                preloaded = items
            else:
                out.append(f"{key}: [{', '.join(items)}]")
        elif key in DROPPED_KEYS:
            continue
        elif value and not block:
            out.append(line)
        else:
            raise BuildError(f"{path}: frontmatter key {key!r} has a form this build can't flatten")
    body = "\n".join(lines[end:])
    load_line = next((line for line in lines[end:] if line.startswith(LOAD_LINE.strip())), "")
    missing = [skill for skill in preloaded if not re.search(rf"/{re.escape(skill)}(?![\w-])", load_line)]
    if missing:
        raise BuildError(f"{path}: `skills` lists {missing}, which its text doesn't say to load")
    if denied:
        body = add_tool_limits(path, body, denied)
    path.write_text("\n".join(["---", *out, body]))


def add_tool_limits(path: Path, body: str, denied: list[str]) -> str:
    """Say in the agent's text what `disallowedTools` enforces in the full plugin."""
    unknown = set(denied) - set().union(*TOOL_LIMITS.values())
    if unknown:
        raise BuildError(f"{path}: add {sorted(unknown)} to TOOL_LIMITS")
    limits = [limit for limit, tools in TOOL_LIMITS.items() if limit and tools & set(denied)]
    listed = limits[0] if len(limits) == 1 else ", ".join(limits[:-1]) + f", or {limits[-1]}"
    if body.count(LOAD_LINE) != 1:
        raise BuildError(f"{path}: no single \"Load these skills\" line to put its limits before")
    return body.replace(LOAD_LINE, f"\nDon't {listed}.\n{LOAD_LINE}")


def write_manifest_and_docs(dest: Path) -> None:
    (dest / ".claude-plugin").mkdir()
    manifest = json.loads((SOURCE / ".claude-plugin" / "plugin.json").read_text())
    # A public listing doesn't need the maintainer's email, and the PR leak check refuses it.
    manifest["author"].pop("email", None)
    (dest / ".claude-plugin" / "plugin.json").write_text(json.dumps(manifest, indent=2) + "\n")
    if (EDITION / "icon.png").exists():
        shutil.copyfile(EDITION / "icon.png", dest / ".claude-plugin" / "icon.png")
    shutil.copyfile(EDITION / "README.md", dest / "README.md")
    shutil.copyfile(REPO / "LICENSE", dest / "LICENSE")


def check(dest: Path, spec: dict) -> tuple[list[str], int]:
    problems: list[str] = []
    banned_terms = spec["leave_out"] + spec["unmentioned"]
    unmentioned = (
        re.compile(r"\b(?:" + "|".join(map(re.escape, banned_terms)) + r")\b")
        if banned_terms
        else None
    )
    text_bytes = 0
    for path in sorted(dest.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(dest)
        where = str(rel)
        name = path.name
        suffix = path.suffix.lower()
        if name.lower() in REFUSED_NAMES:
            problems.append(f"{where}: the directory refuses AGENTS.md and CLAUDE.md files")
        if name.lower() in PACKAGE_FILES:
            problems.append(f"{where}: package-manager, build or install file")
        if ".claude-plugin" in rel.parts and rel.parts not in {
            (".claude-plugin", "plugin.json"), (".claude-plugin", "icon.png")
        }:
            problems.append(f"{where}: .claude-plugin may hold only plugin.json and the icon")
        if suffix in ALLOWED_IMAGES:
            continue
        if suffix not in ALLOWED_TEXT and name not in ALLOWED_BARE:
            problems.append(f"{where}: type not allowed (Markdown, text, JSON, YAML or images only)")
            continue
        data = path.read_bytes()
        text_bytes += len(data)
        if data.startswith(b"#!"):
            problems.append(f"{where}: starts with #!")
        if b"\0" in data:
            problems.append(f"{where}: holds NUL bytes")
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            problems.append(f"{where}: not UTF-8")
            continue
        if suffix == ".md":
            problems.extend(check_frontmatter(rel, text))
        if name == "LICENSE":
            continue
        for lineno, line in enumerate(text.split("\n"), 1):
            if unmentioned and unmentioned.search(line):
                problems.append(f"{where}:{lineno}: names something the edition leaves out: {line.strip()[:160]}")
            for pattern, reason in TEXT_RULES:
                if pattern.search(line):
                    problems.append(f"{where}:{lineno}: {reason}: {line.strip()[:160]}")

    if text_bytes > SIZE_BUDGET:
        problems.append(
            f"text totals {text_bytes / 1024:.1f} KiB; the directory allows {SIZE_LIMIT // 1024} "
            f"and this build keeps {(SIZE_LIMIT - SIZE_BUDGET) // 1024} KiB spare"
        )

    manifest = json.loads((dest / ".claude-plugin" / "plugin.json").read_text())
    allowed_manifest = {"name", "version", "description", "author", "homepage", "repository", "license", "keywords"}
    for key in set(manifest) - allowed_manifest:
        problems.append(f".claude-plugin/plugin.json: field {key!r} is not on the directory's list")

    problems.extend(dangling_references(dest))

    if (REPO / ".gitattributes").exists() and "export-ignore" in (REPO / ".gitattributes").read_text():
        problems.append(".gitattributes: export-ignore makes the portal refuse the repository")
    return problems, text_bytes


def check_frontmatter(rel: Path, text: str) -> list[str]:
    if not (rel.parts[0] == "agents" or rel.name == "SKILL.md"):
        return []
    allowed_keys = ALLOWED_AGENT_KEYS if rel.parts[0] == "agents" else ALLOWED_SKILL_KEYS
    lines = text.split("\n")
    if lines[0] != "---" or "---" not in lines[1:]:
        return [f"{rel}: frontmatter must open and close with a line of exactly ---"]
    end = lines.index("---", 1)
    problems = []
    brackets = 0
    for lineno, line in enumerate(lines[1:end], 2):
        brackets += line.count("[") + line.count("{")
        match = re.fullmatch(r"([A-Za-z][\w-]*):(?: (\S.*))?", line)
        if not match or match.group(2) is None:
            problems.append(f"{rel}:{lineno}: frontmatter line isn't a single-line key: value")
            continue
        owner = match.group(1)
        val = match.group(2) or ""
        if owner not in allowed_keys:
            problems.append(f"{rel}:{lineno}: frontmatter key {owner!r} is not on the directory's allowed list")
        if val and re.fullmatch(r"[|>][-+]?", val):
            problems.append(f"{rel}:{lineno}: block scalar")
        if val.startswith("[") and val.count(",") > 1000:
            problems.append(f"{rel}:{lineno}: list value has over 1,000 commas")
        if owner == "model" and ("arn:" in val or ".." in val):
            problems.append(f"{rel}:{lineno}: model must be a plain model name, not an arn: or path")
    if brackets > 32:
        problems.append(f"{rel}: frontmatter has {brackets} [ and {{, over the 32 allowed")
    return problems


def build(dest: Path, spec: dict) -> None:
    package = json.loads((SOURCE / ".claude-plugin" / "plugin.json").read_text())["name"]
    copy_source(dest, spec["leave_out"])
    drop_list_entries(dest, package, spec["leave_out"])
    apply_text_only(dest)
    apply_replacements(dest, spec["replace"])
    for path in [*dest.glob("agents/*.md"), *dest.glob("skills/*/SKILL.md")]:
        flatten_frontmatter(path)
    write_manifest_and_docs(dest)


def same_tree(a: Path, b: Path) -> list[str]:
    files_a = {p.relative_to(a) for p in a.rglob("*") if p.is_file()}
    files_b = {p.relative_to(b) for p in b.rglob("*") if p.is_file()}
    differ = [str(p) for p in sorted(files_a ^ files_b)]
    differ += [str(p) for p in sorted(files_a & files_b) if not filecmp.cmp(a / p, b / p, shallow=False)]
    return differ


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--check", action="store_true", help="fail if claude-ai/ is stale")
    args = parser.parse_args()

    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp) / "claude-ai"
        spec = tomllib.loads((EDITION / "edition.toml").read_text())
        try:
            build(dest, spec)
        except BuildError as error:
            print(f"build_claude_ai: {error}", file=sys.stderr)
            return 1
        problems, text_bytes = check(dest, spec)
        if problems:
            print("\n".join(problems))
            print(f"\nbuild_claude_ai: {len(problems)} directory rule(s) broken.", file=sys.stderr)
            return 1
        if args.check:
            differ = same_tree(dest, OUT) if OUT.is_dir() else ["claude-ai/ is missing"]
            if differ:
                print("\n".join(differ))
                print(
                    "\nbuild_claude_ai: claude-ai/ is stale. Run "
                    "`python3 scripts/build_claude_ai.py` and commit the result.",
                    file=sys.stderr,
                )
                return 1
            print(f"build_claude_ai: claude-ai/ is current ({text_bytes / 1024:.1f} KiB text).")
            return 0
        if OUT.exists():
            shutil.rmtree(OUT)
        shutil.copytree(dest, OUT)
    agents = len(list(OUT.glob("agents/*.md")))
    skills = len(list(OUT.glob("skills/*/SKILL.md")))
    print(f"build_claude_ai: wrote claude-ai/ ({agents} agents, {skills} skills, {text_bytes / 1024:.1f} KiB text).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
