"""Check the shared files of both distributions without copying over local work."""
from pathlib import Path
import sys

SHARED = """
coach60.js coach60.py family-ui.js family47.py hub.css hub.js knowledge.py
learning-packs.js learning_packs.py lessons.py materials.js math7-core.js math7.js
official.html phone53.html phone53.py practice-studio.js review.css review.js
review.py scores_io.py speech_windows.py study.js study.py windows_ocr.py
workbench.js workspace.py
""".split()


def check(root):
    buddy = root / "workbuddy" / "src"
    differences = []
    for name in SHARED:
        sources = (root / name, buddy / name)
        if not all(f.is_file() for f in sources):
            differences.append(name + " (missing)")
        elif sources[0].read_bytes().replace(b"\r\n", b"\n") != sources[1].read_bytes().replace(b"\r\n", b"\n"):
            differences.append(name)
    if differences:
        raise ValueError("Shared files differ: " + ", ".join(differences))
    print("PASS shared source files:", len(SHARED))


if __name__ == "__main__":
    check(Path(__file__).resolve().parents[1])
