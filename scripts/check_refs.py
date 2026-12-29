#!/usr/bin/env python3
"""Fail when the built plugin points at a skill it does not ship, or ships a hook.

`mars build plugin` drops prose references to items a dependency's filter
leaves out, and neither `mars check` nor `claude plugins validate`
reads them: a skill can ship telling an agent to load `/grill` while it isn't in
the tree. This scans the lowered Claude tree for those references and lists the
ones that do not resolve. Agents are named as plain backticked words, which
nothing tells apart from any other code span, so a prose mention of an agent the
plugin leaves out is not caught here: check by hand when a shipped file names a
new agent.

meridian-base's hooks act on a user's whole harness, so `mars.toml` excludes each
by name; one added upstream would ship until it is excluded, and fails here.

Usage:
    python3 scripts/check_refs.py

It reads the committed `plugin/claude` tree, so run `mars build plugin` first.
A skill's `assets/` are files it carries for copying elsewhere (an engine, a
template), not text an agent follows, so the scan skips them.

Reference forms recognized:

    <pkg>:<skill>    namespaced skill, backticked or bare. Mars rewrites every
                     skill reference it lowers to this form, including the
                     `skills:` entries at the top of an agent file.
    `/skill`         backticked bare skill

A bare `/name` is only read as a skill when it is backticked: an unbackticked
slash in this tree is a file path (`/external/drive.yaml`) far more often than
it is a skill. `<pkg>` must be this plugin's name, which is what Mars rewrites
references to; other `word:word` text (DOI prefixes, CSS values) is not a
skill reference.

Exit status is 0 when every reference resolves and no hook ships, 1 with the
problems listed.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PLUGIN = REPO / "plugin"
TREE = PLUGIN / "claude"

NAMESPACED = re.compile(
    r"(?<![A-Za-z0-9_-])([a-z][a-z0-9-]*):([a-z0-9][a-z0-9-]*)(?![A-Za-z0-9_-])"
)
BARE_SKILL = re.compile(r"`/([a-z][a-z0-9-]*)`")


def dangling_references(tree: Path) -> list[str]:
    """List each reference in a built Claude plugin tree that names no shipped item."""
    package = json.loads((tree / ".claude-plugin" / "plugin.json").read_text())["name"]
    agents = {path.stem for path in (tree / "agents").glob("*.md")}
    skills = {path.parent.name for path in (tree / "skills").glob("*/SKILL.md")}

    dangling: list[str] = []
    for path in sorted(tree.rglob("*.md")):
        where = str(path.relative_to(tree))
        parts = path.relative_to(tree).parts
        if parts[0] == "skills" and parts[2:3] == ("assets",):
            continue
        for lineno, line in enumerate(path.read_text().splitlines(), 1):
            at = f"{where}:{lineno}"

            for match in NAMESPACED.finditer(line):
                # Agents and skills share the plugin namespace, so a
                # namespaced name resolves against either.
                if match.group(1) == package and not (
                    match.group(2) in skills or match.group(2) in agents
                ):
                    dangling.append(f"{at}: {match.group(0)} is not a shipped item")

            for match in BARE_SKILL.finditer(line):
                if match.group(1) not in skills:
                    dangling.append(f"{at}: `{match.group(0)[1:-1]}` is not a shipped skill")
    return dangling


def main() -> int:
    hooks = sorted(path.parent.name for path in PLUGIN.glob("*/hooks/*/hook.toml"))
    if hooks:
        print(
            f"check_refs: the plugin ships hooks ({', '.join(dict.fromkeys(hooks))}). "
            "Add them to `exclude` on meridian-base in mars.toml.",
            file=sys.stderr,
        )
        return 1

    dangling = dangling_references(TREE)
    if dangling:
        for entry in dangling:
            print(entry)
        print(
            f"\ncheck_refs: {len(dangling)} dangling reference(s) in {TREE.relative_to(REPO)}. "
            "Ship the skill, or delete the reference.",
            file=sys.stderr,
        )
        return 1

    agents = len(list((TREE / "agents").glob("*.md")))
    skills = len(list((TREE / "skills").glob("*/SKILL.md")))
    print(f"check_refs: every reference resolves ({agents} agents, {skills} skills).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
