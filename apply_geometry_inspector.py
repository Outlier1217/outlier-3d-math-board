#!/usr/bin/env python3
"""Apply the Outlier 3D Math Board geometry inspector patch.

Run from the repository root:
    python apply_geometry_inspector.py geometry-inspector.patch

The script checks every expected source fragment before writing any files.
"""
from __future__ import annotations

from pathlib import Path
import sys


def parse_patch(path: Path):
    lines = path.read_text(encoding="utf-8").splitlines(keepends=True)
    if not lines or lines[0].strip() != "*** Begin Patch":
        raise ValueError("Patch file has an invalid header.")

    operations = []
    i = 1
    while i < len(lines):
        marker = lines[i].rstrip("\n")
        if marker == "*** End Patch":
            break

        if marker.startswith("*** Update File: "):
            target = marker.removeprefix("*** Update File: ").strip()
            i += 1
            hunks = []
            while i < len(lines) and not lines[i].startswith("*** "):
                if lines[i].rstrip("\n") != "@@":
                    raise ValueError(f"Expected @@ in update section for {target} at patch line {i + 1}.")
                i += 1
                body = []
                while i < len(lines) and not lines[i].rstrip("\n") == "@@" and not lines[i].startswith("*** "):
                    body.append(lines[i])
                    i += 1
                old = "".join(line[1:] for line in body if line.startswith((" ", "-")))
                new = "".join(line[1:] for line in body if line.startswith((" ", "+")))
                if not old:
                    raise ValueError(f"An update hunk for {target} has no matching source context.")
                hunks.append((old, new))
            operations.append(("update", target, hunks))
            continue

        if marker.startswith("*** Add File: "):
            target = marker.removeprefix("*** Add File: ").strip()
            i += 1
            content_lines = []
            while i < len(lines) and not lines[i].startswith("*** "):
                line = lines[i]
                if not line.startswith("+"):
                    raise ValueError(f"Expected + in new file {target} at patch line {i + 1}.")
                content_lines.append(line[1:])
                i += 1
            operations.append(("add", target, "".join(content_lines)))
            continue

        raise ValueError(f"Unsupported patch directive on line {i + 1}: {marker}")

    return operations


def main() -> int:
    patch_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("geometry-inspector.patch")
    if not patch_path.is_file():
        print(f"Patch not found: {patch_path}", file=sys.stderr)
        return 2

    root = Path.cwd().resolve()
    operations = parse_patch(patch_path)
    staged: dict[Path, str] = {}

    # Prepare all edits in memory first, so a mismatch never leaves a half-patched repo.
    for operation, relative_name, payload in operations:
        relative = Path(relative_name)
        target = (root / relative).resolve()
        if root not in target.parents:
            raise ValueError(f"Unsafe target path: {relative_name}")

        if operation == "add":
            if target.exists():
                raise FileExistsError(f"Refusing to overwrite existing file: {relative_name}")
            staged[target] = payload
            continue

        source = staged.get(target)
        if source is None:
            if not target.is_file():
                raise FileNotFoundError(f"Required repository file is missing: {relative_name}")
            source = target.read_text(encoding="utf-8")

        for old, new in payload:
            count = source.count(old)
            if count != 1:
                excerpt = old[:180].replace("\n", "\\n")
                raise RuntimeError(
                    f"Could not safely patch {relative_name}: expected one exact match, found {count}.\n"
                    f"Source fragment: {excerpt}"
                )
            source = source.replace(old, new, 1)
        staged[target] = source

    for target, content in staged.items():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        print(f"Updated: {target.relative_to(root)}")

    print("Patch applied. Review with `git diff` before building or deploying.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Patch not applied: {exc}", file=sys.stderr)
        raise SystemExit(1)
