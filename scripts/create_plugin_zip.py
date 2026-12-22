#!/usr/bin/env python3
"""
Create a single uploadable Claude plugin `.zip` from `plugin/claude/`.

Produces `zips/creative-writing-skills-plugin.zip` with `.claude-plugin/plugin.json`,
`agents/`, and `skills/` at the archive root, suitable for Claude.ai and Cowork
`Add -> Upload plugin`.
"""

import json
import zipfile
from pathlib import Path


EXCLUDED_PARTS = {".DS_Store", "__pycache__", ".git"}
EXCLUDED_SUFFIXES = {".pyc"}


def should_exclude(path: Path) -> bool:
    """Check if a path should be excluded from the archive."""
    if any(part in EXCLUDED_PARTS for part in path.parts):
        return True
    if path.name in EXCLUDED_PARTS:
        return True
    if path.suffix in EXCLUDED_SUFFIXES:
        return True
    return False


def main() -> int:
    """Package `plugin/claude/` into `zips/<package>-plugin.zip`."""
    repo_root = Path(__file__).parent.parent
    plugin_root = repo_root / "plugin" / "claude"
    manifest = plugin_root / ".claude-plugin" / "plugin.json"

    if not manifest.is_file():
        print(f"Error: Missing {manifest}. Run `mars build plugin` first.")
        return 1

    package = json.loads(manifest.read_text())["name"]
    output_dir = repo_root / "zips"
    output_dir.mkdir(parents=True, exist_ok=True)
    zip_path = output_dir / f"{package}-plugin.zip"

    files = [
        p
        for p in sorted(plugin_root.rglob("*"))
        if p.is_file() and not should_exclude(p.relative_to(plugin_root))
    ]

    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
        for file_path in files:
            arcname = file_path.relative_to(plugin_root)
            zipf.write(file_path, str(arcname))

    print(
        f"✓ Created {zip_path.name} ({zip_path.stat().st_size // 1024} KB, {len(files)} files)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
