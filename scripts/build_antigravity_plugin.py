#!/usr/bin/env python3
"""Build the committed Antigravity plugin tree from `plugin/claude/`.

Mars owns `plugin/`, `.claude-plugin/`, `.cursor-plugin/`, and `package.json`,
and CI fails if those paths differ from `mars build plugin`. This script reads
the committed `plugin/claude/` build and emits a native Antigravity plugin at
`antigravity-plugin/`:

- `.antigravity-plugin/plugin.json` manifest
- `skills/` copied from `plugin/claude/skills/` with `creative-writing-skills:`
  prefixes stripped from skill references (Antigravity registers plugin skills
  by their SKILL.md `name`, not `<plugin>:<skill>`)
- `agents/` copied from `plugin/claude/agents/` with Claude model tiers mapped
  to Antigravity tiers (`opus` -> `pro`, `sonnet` -> `flash`,
  `haiku` -> `flash_lite`) and skill prefixes stripped

Usage:
    python3 scripts/build_antigravity_plugin.py
    python3 scripts/build_antigravity_plugin.py --zip
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SOURCE_TREE = REPO / "plugin" / "claude"
OUTPUT_TREE = REPO / "antigravity-plugin"
ZIP_OUTPUT = REPO / "zips" / "creative-writing-skills-antigravity.zip"

MODEL_MAP = {
    "opus": "pro",
    "sonnet": "flash",
    "haiku": "flash_lite",
}

EXCLUDED_PARTS = {".DS_Store", "__pycache__", ".git"}
EXCLUDED_SUFFIXES = {".pyc"}

FRONTMATTER_RE = re.compile(r"\A(---\n)(.*?)(\n---\n)(.*)\Z", re.DOTALL)
MODEL_LINE_RE = re.compile(r"^(model:\s*)(\S+)(\s*)$", re.MULTILINE)


def should_exclude(rel_path: Path) -> bool:
    return (
        any(part in EXCLUDED_PARTS for part in rel_path.parts)
        or rel_path.name in EXCLUDED_PARTS
        or rel_path.suffix in EXCLUDED_SUFFIXES
    )


def strip_plugin_prefix(text: str, package: str, shipped: set[str]) -> str:
    pattern = re.compile(
        rf"(?<![A-Za-z0-9_-]){re.escape(package)}:([a-z0-9][a-z0-9-]*)(?![A-Za-z0-9_-])"
    )
    return pattern.sub(lambda m: m.group(1) if m.group(1) in shipped else m.group(0), text)


def convert_agent(content: str, package: str, shipped: set[str], path: Path) -> str:
    match = FRONTMATTER_RE.match(content)
    if not match:
        raise ValueError(f"{path}: missing YAML frontmatter")

    open_delim, frontmatter, close_delim, body = match.groups()

    def replace_model(m: re.Match[str]) -> str:
        claude_model = m.group(2)
        if claude_model not in MODEL_MAP:
            raise ValueError(
                f"{path}: unmapped model tier {claude_model!r} "
                f"(expected one of {', '.join(sorted(MODEL_MAP))})"
            )
        return f"{m.group(1)}{MODEL_MAP[claude_model]}{m.group(3)}"

    frontmatter = MODEL_LINE_RE.sub(replace_model, frontmatter, count=1)
    frontmatter = strip_plugin_prefix(frontmatter, package, shipped)
    body = strip_plugin_prefix(body, package, shipped)
    return f"{open_delim}{frontmatter}{close_delim}{body}"


def build_manifest(claude_manifest: dict) -> dict:
    homepage = claude_manifest.get(
        "homepage", "https://github.com/haowjy/creative-writing-skills"
    )
    return {
        "$schema": "https://antigravity.google/schemas/v1/plugin.json",
        "name": claude_manifest["name"],
        "displayName": "Creative Writing Skills",
        "version": claude_manifest["version"],
        "description": claude_manifest["description"],
        "category": "Writing",
        "keywords": [
            "creative-writing",
            "fiction",
            "novels",
            "storytelling",
            "editing",
            "worldbuilding",
        ],
        "suggestedPrompts": [
            "Run project-setup to set up my creative writing project",
            "Brainstorm a story premise and main character arc with muse",
        ],
        "author": claude_manifest["author"],
        "homepage": homepage,
        "repository": homepage,
        "license": claude_manifest["license"],
    }


def build_tree() -> tuple[int, int]:
    manifest_path = SOURCE_TREE / ".claude-plugin" / "plugin.json"
    if not manifest_path.is_file():
        raise FileNotFoundError(
            f"Missing {manifest_path}. Run `mars build plugin` first."
        )

    claude_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    package = claude_manifest["name"]

    agents = {p.stem for p in (SOURCE_TREE / "agents").glob("*.md")}
    skills = {p.parent.name for p in (SOURCE_TREE / "skills").glob("*/SKILL.md")}
    shipped = agents | skills

    if OUTPUT_TREE.exists():
        shutil.rmtree(OUTPUT_TREE)
    (OUTPUT_TREE / ".antigravity-plugin").mkdir(parents=True)
    (OUTPUT_TREE / "agents").mkdir()
    (OUTPUT_TREE / "skills").mkdir()

    agy_manifest = build_manifest(claude_manifest)
    (OUTPUT_TREE / ".antigravity-plugin" / "plugin.json").write_text(
        json.dumps(agy_manifest, indent=2) + "\n",
        encoding="utf-8",
    )

    for src in sorted((SOURCE_TREE / "agents").glob("*.md")):
        dst = OUTPUT_TREE / "agents" / src.name
        converted = convert_agent(src.read_text(encoding="utf-8"), package, shipped, src)
        dst.write_text(converted, encoding="utf-8")

    skills_src = SOURCE_TREE / "skills"
    for src in sorted(skills_src.rglob("*")):
        rel = src.relative_to(skills_src)
        if should_exclude(rel):
            continue
        dst = OUTPUT_TREE / "skills" / rel
        if src.is_dir():
            dst.mkdir(parents=True, exist_ok=True)
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        in_assets = len(rel.parts) >= 2 and rel.parts[1] == "assets"
        if src.suffix == ".md" and not in_assets:
            text = strip_plugin_prefix(src.read_text(encoding="utf-8"), package, shipped)
            dst.write_text(text, encoding="utf-8")
        else:
            shutil.copy2(src, dst)

    return len(agents), len(skills)


def build_zip() -> Path:
    ZIP_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(ZIP_OUTPUT, "w", zipfile.ZIP_DEFLATED) as zipf:
        for path in sorted(OUTPUT_TREE.rglob("*")):
            if path.is_dir():
                continue
            rel = path.relative_to(OUTPUT_TREE)
            if should_exclude(rel):
                continue
            zipf.write(path, str(rel))
    return ZIP_OUTPUT


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--zip",
        action="store_true",
        help="Also package antigravity-plugin/ into zips/creative-writing-skills-antigravity.zip",
    )
    args = parser.parse_args()

    agent_count, skill_count = build_tree()
    print(
        f"Built {OUTPUT_TREE.relative_to(REPO)} "
        f"({agent_count} agents, {skill_count} skills)."
    )
    if args.zip:
        zip_path = build_zip()
        print(f"Created {zip_path.relative_to(REPO)} ({zip_path.stat().st_size // 1024} KB).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
