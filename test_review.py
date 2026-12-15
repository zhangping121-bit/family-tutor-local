"""Verify the guided review workflow with demo data only, never the user's library."""
import os
import socket
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from pathlib import Path

import httpx
import pymupdf
from playwright.sync_api import sync_playwright


def review_checks(url, capture=None):
    headers = {"Origin": url, "X-Tutor": "local"}
    with httpx.Client(base_url=url, headers=headers, trust_env=False, timeout=20) as c:
        assert not c.get("/api/state").json()["books"]
        files = {field: (name, Path(name).read_bytes())
                 for field, name in [("papers", "demo.pdf"), ("answers", "answers.pdf")]}
        book = c.post("/api/import", files=files).raise_for_status().json()["id"]

        def attempt(action, rev, **kw):
            return c.post("/api/study/answer", json={
                "book": book, "n": 1, "revision": rev, "result": action, **kw})

        def state():
            return c.get("/api/state").json()["progress"][book]["1"]

        # A rating from an older version has no review metadata.
        c.post("/api/progress", json={book: {"1": {"wrong": True, "verified17": "demo"}}}).raise_for_status()
        assert attempt("note", 0, reason="unknown").status_code == 422
        assert attempt("note", 0, note="x" * 181).status_code == 422
        assert attempt("retell", 0).status_code == 409
        assert attempt("mastered", 0).status_code == 409
        assert attempt("hint", 0).json()["record"]["review"]["level"] == 1
        assert attempt("independent", 1).status_code == 409
        assert c.get("/api/study").json()["earned"] == 0
        assert attempt("assisted", 1).json()["added"] == 1
        with ThreadPoolExecutor(2) as pool:
            codes = list(pool.map(lambda _: attempt("independent", 2).status_code, range(2)))
        assert sorted(codes) == [200, 409]
        assert state()["review"]["streak"] == 1
        assert attempt("retell", 3).is_success
        assert attempt("hint", 4).is_success
        assert attempt("retry", 5).is_success
        rec = state()["review"]
        assert rec["due"] == (date.today() + timedelta(days=1)).isoformat()
        assert rec["streak"] == 0 and not rec["retold"] and rec["lastLevel"] == 1
        assert attempt("independent", 6).json()["added"] == 0
        assert attempt("unclear", 7).is_success
        assert state()["review"]["streak"] == 0
        assert attempt("remove", 8).json()["record"]["review"]["status"] == "removed"
        assert attempt("mistake", 9).is_success
        assert state()["verified17"] == "demo"
        assert c.get("/api/study/report?days=3").status_code == 422
        rows = c.get("/api/study/report?days=30").json()["counts"]
        assert not any(x["kind"] == "corrected" for x in rows)
        assert c.get("/api/study").json()["earned"] == 3

        with sync_playwright() as pw:
            edge = pw.chromium.launch(channel="msedge")
            page = edge.new_page(viewport={"width": 1100, "height": 950})
            page.set_default_timeout(7000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(url.rstrip('/')+'/simple')
            card = page.locator("article").first
            dialog = page.locator("dialog[open]").last
            drill = page.locator("#round")

            def click(name, scope=page):
                scope.get_by_role("button", name=name, exact=True).first.click()

            def photo(name, target):
                if capture:
                    capture(name, target)

            click("记错因", card)
            dialog.get_by_label("错因", exact=True).select_option("符号记错")
            note = dialog.locator("textarea")
            note.fill("粗心")
            dialog.get_by_text("试着记下", exact=False).wait_for()
            note.fill("等式两边同时减去 5，右边写成了加 5。")
            photo("reason", dialog)
            click("保存错因", dialog)
            card.get_by_text("等式两边", exact=False).wait_for()
            page.reload()
            card.get_by_text("等式两边", exact=False).wait_for()
            click("复练这道题", card)
            click("给个提示", drill)
            drill.get_by_text("第 1 / 5", exact=False).wait_for()
            page.reload()
            click("复练这道题", card)
            assert not drill.get_by_text("独立答对", exact=True).count()
            click("下一条提示", drill)
            drill.get_by_text("变号前后", exact=False).wait_for()
            photo("hints", drill)
            for level in (3, 4, 5):
                click("下一条提示" if level < 5 else "查看最后提示与答案", drill)
                drill.get_by_text(f"第 {level} / 5", exact=False).wait_for()
            click("提示后完成", drill)
            drill.get_by_text("本轮 +0 分", exact=False).wait_for()
            assert state()["review"]["lastLevel"] == 5
            click("复练这道题", card)
            click("独立答对", drill)
            card.get_by_text("独立答对 1 / 2", exact=False).wait_for()
            click("现在检查复述", drill)
            photo("retell", drill)
            click("复述通过", drill)
            card.get_by_text("复述通过", exact=False).wait_for()
            click("加入错题", page.locator("article").nth(1))
            page.locator("#studyProgress").get_by_text("已学习 2 / 2 · 待复练 2", exact=False).wait_for()
            click("结束复练", drill)
            click("复习计划")
            dialog.get_by_label("复习范围").select_option("all")
            dialog.get_by_label("可用时间").select_option("1")
            assert dialog.locator(".reviewLine").count() == 1
            dialog.get_by_label("可用时间").select_option("3")
            assert dialog.locator(".reviewLine").count() == 2
            photo("plan", dialog)
            dialog.get_by_label("筛选错因").select_option("符号记错")
            assert dialog.locator(".reviewLine").count() == 1
            click("打印练习单", dialog)
            assert dialog.locator(".sheetKey").is_hidden()
            with pymupdf.open(stream=page.pdf(), filetype="pdf") as doc:
                assert len(doc) == 1 and "3x" in doc[0].get_text()
                assert "等式两边" not in doc[0].get_text()
            dialog.get_by_label("附参考答案").check()
            with pymupdf.open(stream=page.pdf(), filetype="pdf") as doc:
                assert len(doc) == 2 and "参考答案" in doc[1].get_text()
            click("关闭", dialog)
            click("开始复练 1 题", dialog)
            click("独立答对", drill)
            drill.get_by_text("订正 1 题", exact=False).wait_for()
            assert state()["review"]["status"] == "corrected" and not state()["wrong"]
            click("结束复练", drill)
            page.reload()
            card.get_by_text("已订正", exact=False).wait_for()
            page.locator("#studyProgress").get_by_text("已学习 2 / 2 · 待复练 1", exact=False).wait_for()
            assert c.get("/api/study").json()["earned"] == 3
            photo("home", page)
            click("学情报告")
            dialog.get_by_text("完成订正 1 次", exact=False).wait_for()
            photo("report", dialog)
            page.set_viewport_size({"width": 390, "height": 840})
            dialog.get_by_label("报告周期").select_option("1")
            dialog.get_by_text("完成订正 1 次", exact=False).wait_for()
            assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth")
            click("练这组", dialog)
            drill.get_by_text("给个提示", exact=True).wait_for()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors, errors
            edge.close()
    print("Guided review, stale submissions, progress, reports and practice sheets OK")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as data:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = str(sock.getsockname()[1])
        child = subprocess.Popen([sys.executable, "-m", "uvicorn", "tutor_server:app",
                                  "--port", port, "--log-level", "error"],
                                 env=dict(os.environ, TUTOR_PORT=port, TUTOR_DATA=data, TUTOR_EXTRAS="0"))
        try:
            for _ in range(120):
                try:
                    socket.create_connection(("127.0.0.1", int(port)), .2).close()
                    break
                except OSError:
                    time.sleep(.1)
            review_checks("http://127.0.0.1:" + port)
        finally:
            child.terminate()
            child.wait()
