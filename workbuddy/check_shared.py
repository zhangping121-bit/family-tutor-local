"""Verify shared sources. Only --sync can write, from the project root to W."""
import argparse
from dataclasses import dataclass
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import stat
import sys
from tempfile import TemporaryDirectory
from typing import Optional

SHARED = """
market68.py catalog68.py seed68.py coach60.js coach60.py family-ui.js family47.py hub.css hub.js knowledge.py
learning-packs.js learning_packs.py learning_text.py lessons.py materials.js wake-engine.js study-notes.js math7-core.js math7.js
official.html phone53.html phone53.py practice-studio.js review.css review.js
review.py scores_io.py speech_windows.py study.js study.py windows_ocr.py
workbench.js workspace.py
""".split()

MANIFEST = "shared-sha256.json"
# A missing hash is otherwise a damaged manifest, never permission to overwrite W.
NEW = {"learning_text.py"}
LOCK = ".shared-sync.lock"


def digest(data):
    return sha256(data.replace(b"\r\n", b"\n")).hexdigest()


def _plain(path, directory=False):
    info = path.lstat()
    expected = stat.S_ISDIR if directory else stat.S_ISREG
    if not expected(info.st_mode) or getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
        raise ValueError("Expected an ordinary local path: " + str(path))


def _read(path):
    try:
        _plain(path)
    except FileNotFoundError:
        return None
    return path.read_bytes()


def _unique(pairs):
    values = dict(pairs)
    if len(values) != len(pairs):
        raise ValueError("Duplicate names in " + MANIFEST)
    return values


@dataclass(frozen=True)
class Change:
    target: Path
    before: Optional[bytes]
    after: bytes


def plan(root):
    """Preflight every path and hash. Nothing is staged before this succeeds."""
    root = Path(root)
    work = root / "workbuddy"
    buddy = work / "src"
    _plain(work, directory=True)
    _plain(buddy, directory=True)
    manifest = work / MANIFEST
    old = _read(manifest)
    base = json.loads(old or b"null", object_pairs_hook=_unique)
    if (not isinstance(base, dict) or set(base) - set(SHARED)
            or set(SHARED) - set(base) - NEW
            or any(not isinstance(v, str) or not re.fullmatch("[a-f0-9]{64}", v) for v in base.values())):
        raise ValueError("Missing or invalid " + MANIFEST + ". Restore the reviewed manifest.")
    changes, blocked, current = [], [], {}
    for name in SHARED:
        target = buddy / name
        source, dest = _read(root / name), _read(target)
        if source is None:
            blocked.append(name + " (missing source)")
            continue
        current[name] = digest(source)
        if dest is None:
            if name in base:
                blocked.append(name + " (missing W file)")
                continue
        else:
            actual = digest(dest)
            if actual == current[name]:
                continue
            if actual != base.get(name):
                blocked.append(name + " (independent W change)")
                continue
        changes.append(Change(target, dest, source))
    if blocked:
        raise ValueError("Shared files differ: " + ", ".join(blocked) + ". Review before syncing.")
    if current != base:
        encoded = (json.dumps(current, sort_keys=True, indent=2) + "\n").encode("utf-8")
        changes.append(Change(manifest, old, encoded))
    return changes


def check(root):
    changes = plan(root)
    if changes:
        names = ", ".join(c.target.name for c in changes)
        raise ValueError("Shared files differ: " + names + ". Preview with --plan.")
    print("PASS shared source files:", len(SHARED))


def _apply(root, changes, temp):
    """Stage all writes, replace the manifest last, undo on ordinary errors."""
    installed = []
    for c in changes:
        staged = temp / c.target.name
        staged.write_bytes(c.after)
        if c.before is not None:
            staged.chmod(stat.S_IMODE(c.target.stat().st_mode))
    if plan(root) != changes:
        raise ValueError("Sources changed during staging. Check again.")
    try:
        for c in changes:
            _plain(c.target.parent, directory=True)
            if _read(c.target) != c.before:
                raise ValueError("Concurrent change: " + str(c.target))
            staged = temp / c.target.name
            if c.before is None:
                # Never replace a new file created by another process.
                if os.name == "nt":
                    os.rename(staged, c.target)
                else:
                    os.link(staged, c.target)
            else:
                os.replace(staged, c.target)
            installed.append(c)
        check(root)
    except BaseException as error:
        failed = []
        for c in reversed(installed):
            try:
                _plain(c.target.parent, directory=True)
                if _read(c.target) != c.after:
                    failed.append(str(c.target))
                elif c.before is None:
                    c.target.unlink()
                else:
                    backup = temp / c.target.name
                    backup.write_bytes(c.before)
                    backup.chmod(stat.S_IMODE(c.target.stat().st_mode))
                    os.replace(backup, c.target)
            except (OSError, ValueError):
                failed.append(str(c.target))
        if failed:
            raise ValueError("Manual rollback needed for " + ", ".join(failed)) from error
        raise


def sync(root):
    work = Path(root) / "workbuddy"
    _plain(work, directory=True)
    lock = work / LOCK
    with lock.open("x", encoding="ascii") as f:
        f.write(str(os.getpid()))
    try:
        changes = plan(root)
        if changes:
            with TemporaryDirectory(prefix=".shared-", dir=work) as tmp:
                _apply(root, changes, Path(tmp))
        else:
            check(root)
        return changes
    finally:
        lock.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--plan", action="store_true", help="preview without writing")
    mode.add_argument("--sync", action="store_true", help="apply reviewed root changes to W")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    try:
        if not (args.plan or args.sync):
            check(root)
            return 0
        changes = sync(root) if args.sync else plan(root)
        for c in changes:
            print("CREATE" if c.before is None else "UPDATE", c.target.relative_to(root))
        if not changes:
            print("No changes.")
        return 0
    except (OSError, ValueError) as error:
        print("STOP:", error, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
