"""Run with Python, httpx, playwright, python-docx, PyMuPDF and Edge.
Optional argument: path to an installed FamilyTutor.exe. Always uses a fresh profile.
"""
import io
import os
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import httpx
import pymupdf
from docx import Document
from playwright.sync_api import sync_playwright


def exercise(page, client):
    errors = []
    page.on("pageerror", lambda err: errors.append(err.stack))
    page.set_default_timeout(7500)
    page.goto(str(client.base_url))
    page.wait_for_function("navReady13")
    assert page.locator("#dash25").is_visible()
    assert page.evaluate("!library.length && !all.length && !poetry.poems.length")
    assert not client.get("/api/state").json()['books']
    keys = page.evaluate("Array.from(paths13.keys())")

    def visit(key):
        page.evaluate("k=>openPath13(k)", key)
        page.wait_for_timeout(55)
        page.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        assert not errors, (key, errors)
    assert page.evaluate("skills25.entries.every(x=>x.key.startsWith(\'@\') || paths13.has(x.key))")
    for key in keys:
        visit(key)
    visit("questions")
    page.fill("#stem14","1、解方程 3x+4=19\n2、计算 21+31")
    page.fill("#ans14","1、5\n2、52")
    page.click("#commit14")
    page.wait_for_selector("#item1")
    assert page.evaluate("all[0].items[1].answer") == "52"
    page.locator("#item1").get_by_text("讲这道题",exact=True).click()
    for tab in ("先问","提示","讲解","四步推断","变式","视频"):
        page.locator("#fRightTabs").get_by_text(tab,exact=True).click()
        assert not errors, errors
    page.click("#startSlides")
    assert page.locator("canvas").last.is_visible()
    page.evaluate("evening.rate('retry')")
    page.evaluate("()=>writes")
    page.reload()
    page.wait_for_function("navReady13")
    assert page.evaluate("studyCount26(all[0])===1 && errorRows().length>0")
    visit("today")
    assert page.locator(".meter14 progress").first.evaluate("el=>el.value") == 1
    visit("poems")
    page.fill("#textForm input[name=title]","测试材料")
    page.fill("#textForm textarea","甲乙丙丁。")
    page.click("#textForm button")
    page.click("#cueText")
    assert "甲乙丙丁" not in page.locator("#original").inner_text()
    page.evaluate("()=>writes")
    page.reload()
    page.wait_for_function("navReady13")
    assert page.evaluate("poetry.poems[0].body") == "甲乙丙丁。"
    visit("geometry")
    assert page.locator("#triangle circle").count() == 3
    visit("climate")
    page.fill("#temperatures","1 2 3 4 5 6 7 8 9 10 11 12")
    page.fill("#rainfall","1 2 3 4 5 6 7 8 9 10 11 12")
    page.click("#plot")
    assert page.locator("#plotArea rect").count() == 12
    for key in keys:
        visit(key)
    assert not errors, errors
    print(len(keys), "routes with empty and populated profiles, lesson, progress and study tools OK")


def check_files(client):
    for ext, data, expected in documents():
        res = client.post("/api/import", files={"papers":("test."+ext, data)})
        res.raise_for_status()
        book = client.get("/api/state").json()["books"][0]
        assert expected in book["items"][0]["text"]
    body = {"subject":"英语"}
    assert client.post("/api/library",files={"file":("a.html",b"test")},data=body).status_code == 422
    media = client.post("/api/library",files={"file":("text.txt",b"test")},data=body).json()
    url = "/api/video/"+media["id"]
    assert client.get(url,headers={"Range":"bytes=0-1"}).content==b"te"
    assert client.post("/api/library/remove",json={"id":media["id"]}).is_success
    assert client.get(url).status_code == 404
    assert client.get("/api/backup").content.startswith(b"SQLite")
    print("Rotated text PDF, DOCX, local materials and backup OK")


def documents():
    doc = Document()
    doc.add_paragraph("1. 15 + 4")
    buf = io.BytesIO()
    doc.save(buf)
    yield "docx", buf.getvalue(), "15"
    pdf = pymupdf.open()
    page = pdf.new_page()
    page.insert_text((40,40),"1. 27 + 3")
    page.set_rotation(90)
    yield "pdf", pdf.tobytes(), "27"


if __name__=="__main__":
    with tempfile.TemporaryDirectory() as data, socket.socket() as s:
        s.bind(("127.0.0.1",0))
        port = s.getsockname()[1]
        s.close()
        env = dict(os.environ,TUTOR_DATA=data,TUTOR_NO_BROWSER="1",TUTOR_EXTRAS="0",TUTOR_PORT=str(port))
        url = f"http://127.0.0.1:{port}"
        command = [sys.argv[1]] if len(sys.argv)>1 else [sys.executable,str(Path(__file__).with_name("portable.py"))]
        process = subprocess.Popen(command,env=env)
        try:
            with httpx.Client(base_url=url,headers={"Origin":url,"X-Tutor":"local"},trust_env=False,timeout=25) as client:
                for _ in range(200):
                    assert process.poll() is None
                    try:
                        if client.get("/api/health").is_success:
                            break
                    except httpx.HTTPError:
                        time.sleep(.12)
                with sync_playwright() as driver:
                    browser=driver.chromium.launch(channel="msedge")
                    exercise(browser.new_page(viewport={"width":1480,"height":950}),client)
                    browser.close()
                check_files(client)
                client.post("/api/quit").raise_for_status()
                process.wait(12)
        finally:
            if process.poll() is None:
                process.terminate()
                process.wait()
