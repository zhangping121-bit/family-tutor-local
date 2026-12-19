"""Run directly. All paper data and fake camera frames stay in a temporary profile."""
import os
import socket
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from fastapi.testclient import TestClient
from playwright.sync_api import sync_playwright


def check_awards(server):
    client = TestClient(server.app, base_url=server.ORIGIN)
    headers = {"Origin": server.ORIGIN, "X-Tutor": "local"}

    def post(path, data):
        return client.post("/api/study/" + path, headers=headers, json=data)

    def points():
        return client.get("/api/study").json()

    assert client.post("/api/study/checkin").status_code == 403
    assert post("answer", dict(book="a"*64, n=1, result="mastered")).status_code == 404
    assert points()["available"] == 0
    book = client.post("/api/import", headers=headers, files={
        "papers": ("demo.pdf", Path("demo.pdf").read_bytes())
    }).json()["id"]

    def answer(result):
        progress = client.get("/api/state").json()["progress"][book].get("1", {})
        revision = progress.get("review", {}).get("rev", 0)
        return post("answer", dict(book=book, n=1, result=result, revision=revision))

    assert answer("independent").status_code == 409
    assert points()["days"] == 0
    client.post("/api/progress", headers=headers, json={book: {"1": {"verified17": "test"}}})
    assert answer("mistake").json()["added"] == 1
    assert post("checkin", {}).json()["added"] == 0
    assert answer("retry").json()["added"] == 0
    assert answer("independent").json()["added"] == 2
    assert answer("retell").json()["record"]["wrong"]
    assert answer("independent").json()["added"] == 0
    assert answer("independent").status_code == 409
    assert answer("mistake").json()["added"] == 0
    assert answer("independent").json()["added"] == 0
    assert answer("independent").json()["record"]["wrong"]
    assert not answer("retell").json()["record"]["wrong"]
    assert points()["available"] == 3 and points()["reviews"] == 1
    record = client.get("/api/state").json()["progress"][book]["1"]
    assert record["verified17"] == "test" and not record["wrong"]
    assert post("wishes", dict(title=" ", cost=1)).status_code == 400
    assert post("wishes", dict(title="test", cost=-1)).status_code == 422
    ids = [post("wishes", dict(title="散步", cost=3)).json()["id"] for _ in range(2)]

    def redeem(wid):
        return post(f"wishes/{wid}/redeem", {}).status_code

    with ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(redeem, ids)) == [200, 409]
    assert points()["available"] == 0 and points()["earned"] == 3
    assert all(redeem(wid) == 409 for wid in ids)
    assert sum(bool(w["redeemed"]) for w in points()["wishes"]) == 1


def browser(url):
    with sync_playwright() as p:
        edge = p.chromium.launch(channel="msedge", args=[
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"
        ])
        page = edge.new_page(viewport={"width": 1100, "height": 930})
        page.set_default_timeout(7000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("dialog", lambda dialog: dialog.accept())
        page.goto(url.rstrip('/')+'/simple')
        page.locator("article").first.wait_for()

        def click(name):
            page.get_by_role("button", name=name, exact=True).first.click()

        def open_app(name):
            page.locator("#hub").click()
            click(name)
            page.get_by_role("dialog", name=name, exact=True).wait_for()

        page.locator("article").nth(1).get_by_text("加入错题", exact=True).click()
        page.locator("#studyProgress").get_by_text("待复练 1").wait_for()
        page.locator("#drill").click()
        click("独立答对")
        page.locator("#round").get_by_text("本轮 +2 分").wait_for()
        page.reload()
        page.wait_for_function("document.querySelector('progress')?.value === 2")
        page.locator("#miss").check()
        assert page.locator("progress").evaluate("e => e.value") == 2
        open_app("积分与心愿")
        page.get_by_text("可用 2 分", exact=False).wait_for()
        with page.expect_download() as result:
            click("生成海报")
        assert result.value.path().read_bytes().startswith(b"\x89PNG")
        page.get_by_label("心愿", exact=True).fill("周末去公园")
        page.locator("dialog input[type=number]").fill("2")
        click("添加心愿")
        click("兑换")
        page.get_by_text("可用 0 分", exact=False).wait_for()
        assert page.get_by_text("生成海报").count() >= 1
        click("关闭")
        page.set_viewport_size({"width": 390, "height": 800})
        open_app("课文背诵")
        recitation = page.get_by_role("dialog", name="课文背诵", exact=True)
        passage = recitation.get_by_label("课文原文", exact=True)
        # Only a local voice may be selected; never send the passage to an online voice.
        page.evaluate("""() => {
            const synth = window.speechSynthesis
            const local = {lang:'en-US',localService:true}
            synth.getVoices = () => [{lang:'en-US',localService:false}, local]
            window.speechTest = []
            window.SpeechSynthesisUtterance = class { constructor(text){this.text=text} }
            synth.speak = u => { speechTest.push([u.voice===local,u.rate]); u.onend() }
        }""")
        passage.fill("A B.\nB C.\nC D.")
        click("慢速 0.8×")
        assert page.evaluate("speechTest") == [[True, 0.8]] * 3
        click("提示背诵")
        assert page.locator(".reciteHint button").count() > 0
        click("显示提示")
        page.get_by_label("课文类型").select_option("zh")
        passage.fill("甲乙丙丁。")
        click("朗读")
        page.get_by_text("暂未找到本机对应语音", exact=False).wait_for()
        click("提示背诵")
        assert "甲" in page.locator(".reciteHint").inner_text()
        click("完全遮住")
        assert passage.count() == 1 and not passage.is_visible()
        assert not page.locator(".reciteHint").inner_text()
        click("核对原文")
        assert passage.is_visible() and passage.input_value() == "甲乙丙丁。"
        assert page.locator(".studyApp").evaluate("e => e.scrollWidth <= e.clientWidth + 1")
        click("背诵录像")
        page.wait_for_function("document.querySelector('dialog video').currentTime > 0.25")
        page.evaluate("window.tracks = document.querySelector('dialog video').srcObject.getTracks()")
        click("停止录像")
        page.get_by_text("下载录像").wait_for()
        page.wait_for_function("document.querySelector('dialog video').readyState >= 1")
        assert page.evaluate("tracks.length === 2 && tracks.every(t => t.readyState === 'ended')")
        with page.expect_download() as result:
            page.get_by_text("下载录像").click()
        assert result.value.path().stat().st_size > 100
        click("背诵录像")
        page.wait_for_function("document.querySelector('dialog video').srcObject !== null")
        page.evaluate("window.tracks = document.querySelector('dialog video').srcObject.getTracks()")
        click("关闭")
        page.wait_for_function("tracks.every(t => t.readyState === 'ended')")
        assert not errors, errors
        edge.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as td:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = str(sock.getsockname()[1])
        os.environ.update(TUTOR_PORT=port, TUTOR_DATA=td, TUTOR_EXTRAS="0")
        import tutor_server as server
        check_awards(server)
        proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "tutor_server:app",
                                 "--port", port, "--log-level", "error"])
        try:
            for _ in range(100):
                try:
                    socket.create_connection(("127.0.0.1", int(port)), .2).close()
                    break
                except OSError:
                    time.sleep(.1)
            browser(server.ORIGIN)
        finally:
            proc.terminate()
            proc.wait()
    print("Study ledger, progress, wishes, poster and recitation OK")
