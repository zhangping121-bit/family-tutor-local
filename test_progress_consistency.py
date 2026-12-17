"""Repeated mistakes through public learning endpoints. Only disposable demo data."""
import os
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path


def exercise():
    from fastapi.testclient import TestClient
    import tutor_server as app

    with TestClient(app.app, base_url=app.ORIGIN,
                    headers={"Origin": app.ORIGIN, "X-Tutor": "local"}) as client:
        assert client.get("/api/state").raise_for_status().json()["books"] == []
        test = Path(__file__).with_name("demo.pdf")
        book = client.post("/api/import", files={
            "papers": ("demo.pdf", test.read_bytes())}).raise_for_status().json()["id"]

        def change(**data):
            client.post("/api/progress", json={book: {"1": data}}).raise_for_status()
            return client.get("/api/state").raise_for_status().json()["progress"][book]["1"]

        def answer(result, rev):
            return client.post("/api/study/answer", json={
                "book": book, "n": 1, "revision": rev, "result": result})

        change(wrong=True)
        for rev, action in enumerate(("independent", "retell", "independent")):
            answer(action, rev).raise_for_status()
        done = change(verified17="保留备注")
        assert not done["wrong"] and done["review"]["status"] == "corrected"
        assert done["review"]["rev"] == 3
        for prior, expected in [("corrected", 4), ("removed", 6)]:
            if prior == "removed":
                answer("remove", 4).raise_for_status()
                assert change(verified17="保留备注")["review"]["status"] == prior
            again = change(wrong=True, removed=True)
            review = again["review"]
            assert again["wrong"] and review["status"] == "pending", (prior, review)
            assert review["rev"] == expected and review["due"] == date.today().isoformat()
            assert review["streak"] == 0 and review["retold"] is False and review["level"] == 0
            replay = change(wrong=True, removed=True, review=done["review"], wbMark="invalid", wbOverride=1)
            assert replay["review"] == review and replay["verified17"] == "保留备注"
            assert not replay["removed"]
            malformed = client.post("/api/progress", json={book: {"1": None}})
            assert malformed.status_code == 422
            assert change(verified17="保留备注")["review"] == review
            assert "wbMark" not in replay and "wbOverride" not in replay
            assert answer("hint", expected-1).status_code == 409
        print("PASS", Path.cwd().name, "reopened, repeat, revision, note")


if __name__ == "__main__":
    project = Path(__file__).resolve().parent
    for folder in (project, project/"workbuddy/src"):
        with tempfile.TemporaryDirectory() as home:
            env = dict(os.environ, USERPROFILE=home, HOME=home, TUTOR_DATA=home,
                       LOCALAPPDATA=home, APPDATA=home, TUTOR_CONTAINER="0",
                       TUTOR_PORT="17937", TUTOR_NO_BROWSER="1", TUTOR_EXTRAS="0")
            subprocess.run([sys.executable, "-B", "-c",
                            "import sys;sys.path.append(sys.argv[1]);from test_progress_consistency import exercise;exercise()",
                            str(project)], cwd=folder, env=env, check=True)
