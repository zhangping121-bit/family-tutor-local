"""Exercise a disposable pair of source trees. Never run sync on this checkout."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

if __package__:
    from . import check_shared as shared
else:
    import check_shared as shared


class SharedTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.work = self.root / "workbuddy"
        self.wb = self.work / "src"
        self.wb.mkdir(parents=True)
        self.manifest = self.work / shared.MANIFEST
        self.script = self.work / "check_shared.py"
        shutil.copyfile(shared.__file__, self.script)
        self.hashes = {}
        for name in shared.SHARED:
            value = (name + "\n").encode()
            (self.root / name).write_bytes(value)
            if name == "learning_text.py":
                continue
            (self.wb / name).write_bytes(value.replace(b"\n", b"\r\n"))
            self.hashes[name] = shared.digest(value)
        self.save()
        for name in ("wb_scope.py", "tutor_server.py", "classroom.html", "releases.json"):
            (self.root / name).write_bytes(b"local")
            (self.wb / name).write_bytes(b"independent W")

    def save(self):
        self.manifest.write_text(json.dumps(self.hashes), encoding="utf-8")

    def snapshot(self):
        return {p.relative_to(self.root): p.read_bytes() if p.is_file() else None
                for p in self.root.rglob("*")}

    def cli(self, *flags):
        return subprocess.run([sys.executable, "-B", str(self.script), *flags],
                              cwd=self.wb, capture_output=True, text=True)

    def test_default_and_preview_never_write(self):
        before = self.snapshot()
        self.assertEqual(self.cli().returncode, 1)
        preview = self.cli("--plan")
        self.assertEqual(preview.returncode, 0, preview.stderr)
        self.assertIn("CREATE", preview.stdout)
        self.assertIn("learning_text.py", preview.stdout)
        self.assertEqual(self.cli("--sync", "--plan").returncode, 2)
        self.assertEqual(self.cli("--s").returncode, 2)
        self.assertEqual(self.snapshot(), before)

    def test_safe_first_sync_then_noop(self):
        (self.root / "knowledge.py").write_bytes(b"new\n")
        before = self.snapshot()
        proc = self.cli("--sync")
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertEqual((self.wb / "knowledge.py").read_bytes(), b"new\n")
        self.assertEqual((self.wb / "learning_text.py").read_bytes(), b"learning_text.py\n")
        after = self.snapshot()
        self.assertEqual({p for p in after if before.get(p) != after[p]},
                         {p.relative_to(self.root) for p in (self.wb / "knowledge.py",
                                                           self.wb / "learning_text.py", self.manifest)})
        self.assertEqual(self.cli().returncode, 0)
        self.assertEqual(shared.sync(self.root), [])
        self.assertEqual(self.snapshot(), after)

    def test_conflict_last_file_blocks_all_earlier_changes(self):
        (self.root / shared.SHARED[0]).write_bytes(b"source changed")
        (self.wb / shared.SHARED[-1]).write_bytes(b"W changed")
        before = self.snapshot()
        with self.assertRaisesRegex(ValueError, "independent W"):
            shared.sync(self.root)
        self.assertEqual(self.snapshot(), before)

    def test_no_overwrite_of_untracked_new_file(self):
        (self.wb / "learning_text.py").write_bytes(b"W changed")
        before = self.snapshot()
        with self.assertRaisesRegex(ValueError, "independent W"):
            shared.sync(self.root)
        self.assertEqual(self.snapshot(), before)

    def test_missing_tracked_file_blocks_sync_in_both_directions(self):
        for folder in (self.root, self.wb):
            with self.subTest(folder=folder):
                p = folder / "review.py"
                old = p.read_bytes()
                p.unlink()
                before = self.snapshot()
                with self.assertRaisesRegex(ValueError, "missing"):
                    shared.sync(self.root)
                self.assertEqual(self.snapshot(), before)
                p.write_bytes(old)

    def test_invalid_or_missing_manifest(self):
        contents = self.manifest.read_bytes()
        for data in (b"{", b"{}", b'{"a":1,"a":2}', None,
                     json.dumps(dict(self.hashes, **{"../outside": "0"*64})).encode()):
            with self.subTest(data=bool(data)):
                if data is None:
                    self.manifest.unlink()
                else:
                    self.manifest.write_bytes(data)
                before = self.snapshot()
                with self.assertRaises(ValueError):
                    shared.sync(self.root)
                self.assertEqual(self.snapshot(), before)
                self.manifest.write_bytes(contents)

    def test_manifest_failure_restores_all_modified_and_created_files(self):
        (self.root / "review.js").write_bytes(b"update")
        replace = os.replace

        def fail_last(source, dest):
            if dest == self.manifest:
                raise PermissionError("simulated locked manifest")
            replace(source, dest)

        before = self.snapshot()
        with patch.object(shared.os, "replace", fail_last):
            with self.assertRaisesRegex(PermissionError, "locked manifest"):
                shared.sync(self.root)
        self.assertEqual(self.snapshot(), before)

    def test_changed_during_install_retains_other_editor_change(self):
        a, b = (self.root / k for k in (shared.SHARED[0], shared.SHARED[-1]))
        for p in [a, b]:
            p.write_bytes(b"update")
        replace = os.replace
        other = self.wb / b.name

        def edit_later_file(source, dest):
            replace(source, dest)
            if dest == self.wb / a.name:
                other.write_bytes(b"in progress")

        before = self.snapshot()
        with patch.object(shared.os, "replace", edit_later_file):
            with self.assertRaisesRegex(ValueError, "Concurrent change"):
                shared.sync(self.root)
        before[other.relative_to(self.root)] = b"in progress"
        self.assertEqual(self.snapshot(), before)

    def test_lock_is_respected(self):
        (self.work / shared.LOCK).write_bytes(b"another process")
        before = self.snapshot()
        with self.assertRaises(FileExistsError):
            shared.sync(self.root)
        self.assertEqual(self.snapshot(), before)

    def test_same_change_in_both_only_updates_manifest(self):
        for parent in (self.root, self.wb):
            (parent / "learning_text.py").write_bytes(b"same")
        self.assertEqual([x.target for x in shared.plan(self.root)], [self.manifest])
        shared.sync(self.root)
        shared.check(self.root)


if __name__ == "__main__":
    unittest.main()
