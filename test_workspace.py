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


def check_attempts(page, client):
    page.evaluate("() => {book=all[0];list()}")
    page.click(".sharedEditor38 summary")
    page.select_option("#sharedEditor38 [name=last]", "2")
    sample = "两道题共用材料 <b>保留文字</b>"
    page.fill("#sharedEditor38 textarea", sample)
    page.click("#sharedEditor38 button")
    page.evaluate("()=>writes")
    book_id = page.evaluate("book.id")
    state = lambda: client.get("/api/state").json()
    progress = state()['progress'][book_id]
    assert progress['shared38_1'] == progress['shared38_2'] == sample
    page.locator("#item2").get_by_text("讲这道题",exact=True).click()
    assert page.locator('.sharedText38 p').inner_text() == sample
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_selector("#strip38 #fRightTabs")
    assert page.locator('#tools38 summary').is_visible()
    assert page.locator('#decision38').count() == 1
    page.locator('#fRightTabs').get_by_text('提示',exact=True).click()
    page.get_by_text("逐步提示",exact=True).click()
    assert "S2" in page.locator("#decision38").inner_text()
    assert not page.locator('#decision38').get_by_text("独立答对",exact=True).count()
    rows = lambda: [e[2] for e in state()['events'] if e[:2] == [book_id,2]]
    # Simulate losing the server response after a successful write.
    def lost(route):
        assert route.fetch().ok
        route.abort()
    page.route('**/api/event',lost,times=1)
    page.evaluate("evening.rate('ok')")
    assert rows() == ['hint']
    page.locator('#decision38').get_by_text("重试保存",exact=True).click()
    page.wait_for_selector('#decision38 .restart38')
    page.evaluate("()=>writes")
    assert rows() == ['hint']
    page.evaluate("evening.edit38(true)")
    page.evaluate("evening.rate('retry')")
    page.evaluate("()=>writes")
    assert rows() == ['retry']
    page.evaluate("evening.new38()")
    page.evaluate("evening.rate('ok')")
    page.evaluate("()=>writes")
    assert rows() == ['ok','retry']
    import uuid
    req = dict(book=book_id,n=2,kind='ok',attempt38=dict(id=str(uuid.uuid4()),previous='',source='lesson'))
    assert client.post('/api/event',json=req).status_code == 409
    req['n'] = 999
    assert client.post('/api/event',json=req).status_code == 404
    client.post('/api/progress',json={book_id:{'receipt38:lesson:2':{'kind':'retry'}}}).raise_for_status()
    assert state()['progress'][book_id]['receipt38:lesson:2']['kind']=='ok'
    page.set_viewport_size({"width":1480,"height":950})
    page.reload()
    page.wait_for_function("navReady13")
    assert page.evaluate("studyCount26(all[0])===2")
    page.evaluate("coach29.challenge38(10)")
    page.wait_for_selector('#challenge38')
    page.click('#challenge38 [data-close]')
    print("Shared material, mobile controls, grading retry, edit, retest and challenge OK")


def check_climate(page):
    page.click("#playMonth38")
    page.wait_for_function("document.querySelector('#month38').value==='2'")
    page.click("#playMonth38")
    assert "2 月" in page.inner_text("#monthText38")
    page.fill("#traits38","类型甲 特征甲\n类型乙 特征乙\n类型丙 特征丙")
    page.click("#recite38")
    cards=page.locator("#cards38 > section > details")
    assert cards.count()==2
    assert all(not item.locator("p").is_visible() for item in cards.all())
    # Both the older inline control and the grouped control must offer one check.
    recitation = page.locator("#cards38 details.recite68")
    assert recitation.count() == 1
    assert recitation.locator("summary").is_visible()
    if page.evaluate("Boolean(window.familyPractice73)"):
        group = page.locator("#cards38 > .entry73")
        assert group.locator("details.recite68").count() == 1
        assert group.get_by_role("button", name="开始录音背诵", exact=True).is_visible()
        # The lesson toolbar can host these commands instead of the controls
        # directly above the folded text check. Both must remain accessible.
        for name in ("添加背诵材料", "背诵记录"):
            commands = page.locator("#lesson11").get_by_role("button", name=name, exact=True)
            assert sum(button.is_visible() for button in commands.all()) == 1
    page.locator("#cards38 input").first.check()
    page.click("#nextGroup38")
    assert "类型丙" in page.inner_text("#cards38")
    page.evaluate("()=>writes")
    page.reload()
    page.wait_for_function("navReady13")
    page.evaluate("openPath13('climate')")
    assert page.locator("#cards38 input").first.is_checked()
    print("Climate playback and self-authored recall notes OK")


def check_scores26(page, client):
    import zipfile
    from io import BytesIO
    xlsx = BytesIO()
    with zipfile.ZipFile(xlsx, 'w') as output:
        xml = '<worksheet><sheetData><row><c r="A1"><v>2025-01-02</v></c><c r="B1" t="inlineStr"><is><t>数学</t></is></c><c r="C1"><v>85</v></c><c r="D1"><v>100</v></c></row></sheetData></worksheet>'
        output.writestr('xl/worksheets/sheet1.xml', xml)
    resp=client.post('/api/scores45', data={'table':'true'}, files={'file':('sample.xlsx',xlsx.getvalue())})
    assert resp.json()['text']=='2025-01-02\t数学\t85\t100'
    assert client.post('/api/scores45',data={'table':'true'}, files={'file':('bad.xlsx',b'bad')}).status_code==422
    with pymupdf.open() as doc:
        doc.new_page().insert_text((40,40),'数学 得分：86 满分：100',fontname='china-s')
        resp=client.post('/api/scores45', files={'file':('score.pdf',doc.tobytes())})
        assert resp.json()['rows'][0]['score']=='86',resp.text
    page.evaluate("openPath13('dashboard')")
    assert page.locator('#dash25 .unit46').count()==3
    page.locator('.unit46').nth(1).click()
    page.wait_for_function("current13==='errors'")
    page.evaluate("openPath13('scores')")
    page.locator('details.more64:has(#goal45) > summary').click()
    page.click('#goal45')
    page.fill('#targetBox45 [name=t0]','80')
    page.click('#targetBox45 form button')
    page.locator('details.more64:has(#import45) > summary').click()
    page.click('#import45')
    page.set_input_files('#scoreFile32',{'name':'sample.xlsx', 'mimeType':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'buffer':xlsx.getvalue()})
    page.wait_for_function("document.querySelector('#importScore23 textarea').value.includes('数学')")
    page.fill('#importScore23 textarea','2025-01-01,数学,70,100\n2025-01-02,数学,85,100')
    page.once('dialog',lambda dialog:dialog.accept())
    page.click('#loadScore23')
    page.wait_for_selector('#scoreList23 .item45')
    assert page.locator('#scoreList23 .item45').count()==2
    assert '高于目标 5 个百分点' in page.locator('#target46').inner_text()
    assert page.locator('#insight45 svg').count()==4
    assert 0 < page.locator('#insight45 svg').first.bounding_box()['width'] < 60
    assert page.locator('#chart45').bounding_box()['y'] < 700
    page.set_viewport_size(dict(width=390,height=850))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.set_viewport_size(dict(width=1480,height=950))
    page.click('#trail45')
    with page.expect_download() as get:
        page.click('#saveTrail45')
    assert get.value.path().read_bytes().startswith(b'\x89PNG')
    page.keyboard.press('Escape')
    page.select_option('#year45','八年级')
    assert page.locator('#scoreList23 .item45').count()==0
    page.select_option('#year45','七年级')
    assert page.locator('#scoreList23 .item45').count()==2
    page.evaluate('()=>writes')
    page.reload()
    page.wait_for_function('navReady13')
    page.evaluate("openPath13('dashboard')")
    page.wait_for_selector('#notice45')
    page.keyboard.press('Escape')
    page.evaluate("openPath13('scores')")
    assert page.locator('#scoreList23 .item45').count()==2
    print('Study dashboard, grade separation, XLSX, scores, targets, honours and PNG recap OK')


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
    check_attempts(page, client)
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
    assert page.evaluate('''() => !mathCheck43("30毫米", "3 cm") &&
        !!mathCheck43("60cm", "60度") && !mathCheck43("3/4", "0.75") &&
        !mathCheck43("0.02m²","200平方厘米") && !!mathCheck43("1/0","3") &&
        !mathCheck43("先设未知数", "3度")''')
    visit("settings")
    assert page.locator('#sub11 .group43').all_text_contents() == ['家庭与学习','服务与设备','关于系统']
    assert page.locator('#settingsPicker43 option').count() == 9
    assert page.locator('#settingsPicker43').is_hidden() and page.locator('#sub11 .group43').first.is_visible()
    page.set_viewport_size(dict(width=390,height=850))
    assert page.locator('#sub11 [data-page=settings]').is_hidden()
    page.select_option('#settingsPicker43 select','updates')
    page.wait_for_function("current13==='updates'")
    page.set_viewport_size(dict(width=1480,height=950))
    visit("civic")
    page.fill("#textForm input[name=title]", "随堂笔记")
    page.fill("#textForm textarea", "遇到分歧，先听对方讲完。")
    page.click("#textForm button")
    page.fill("#repeatLine input", "遇到分歧，先听对方完。")
    page.click("#repeatLine button")
    assert page.locator('#repeatLine mark').inner_text()=='讲'
    page.fill("#repeatLine input", "<img>遇到分歧，先听对方讲完。")
    page.click("#repeatLine button")
    assert page.locator('#repeatLine img').count()==0
    page.fill("#repeatLine input", "遇到分歧先听对方讲完")
    page.click("#repeatLine button")
    assert "答对了" in page.locator('#repeatLine span').inner_text()
    health=client.get("/api/health").json()
    assert health['daily']=='ok' and health['backup']
    print('Grouped settings, units, recitation and daily snapshot OK')
    visit("geometry")
    assert page.locator("#triangle circle").count() == 3
    visit("climate")
    page.fill("#temperatures","1 2 3 4 5 6 7 8 9 10 11 12")
    page.fill("#rainfall","1 2 3 4 5 6 7 8 9 10 11 12")
    page.click("#plot")
    assert page.locator("#plotArea rect").count() == 12
    check_climate(page)
    for key in keys:
        visit(key)
    assert not errors, errors
    check_charts(page)
    check_player(page)
    check_medals(page)
    check_scores26(page,client)
    assert not errors, errors
    assert not errors, errors
    print(len(keys), "routes with empty and populated profiles, lesson, progress and study tools OK")



def check_charts(page):
    page.evaluate("openPath13('dashboard')")
    page.locator('[data-span35="30"]').click()
    assert page.locator('[data-day35]').count() == 30
    page.locator('[data-day35]').first.click()
    assert page.locator('#history23').is_visible()
    page.evaluate("openPath13('subjects')")
    page.locator('#resources35 button').last.click()
    assert page.locator('[data-kind35="3"]').is_visible()
    page.evaluate("openPath13('library34')")
    page.locator('.pick34 [data-value34^="library34/"]').first.click()
    assert page.locator('#fig34').is_visible()
    page.evaluate("openPath13('topics34')")
    routes = page.locator('.tile34').evaluate_all("els=>els.map(el=>el.dataset.value34)")
    assert len(set(routes)) == 20
    for route in routes:
        page.evaluate("s=>coach29.library34.go(s)", route)
        assert page.locator("#graph34 svg").count() == 1, route
        page.evaluate("""()=>{const v=document.querySelector('#val34')
        for(const end of [v.min,v.max]){
          v.value=end
          v.dispatchEvent(new Event('input'))
          if(/NaN|undefined|Infinity/.test(document.querySelector('#graph34').innerHTML)) throw Error(location.hash)
        }}""")
        page.locator('[data-act34="verify"]').click()
        page.locator('.quiz34 input').fill('100000')
        page.locator('.quiz34 button.green').click()
        assert '再看看' in page.locator('#reply34').inner_text()
    page.evaluate('findPages13()')
    page.fill('#navQuery13','中点')
    page.locator('#navResults13 button.cmd25').filter(has_text='线段中点').first.click()
    assert page.url.endswith("#topics34/mid")
    page.locator('#val34').evaluate("el=>{el.value=4;el.dispatchEvent(new Event('input'))}")
    assert "MC = 2" in page.locator('#line34').inner_text()
    page.locator('[data-act34="verify"]').click()
    page.locator('.quiz34 input').fill(str(float(page.input_value('#val34'))/2))
    page.locator('.quiz34 button.green').click()
    assert '答对' in page.locator('#reply34').inner_text()
    page.locator('[data-act34="star"]').click()
    page.locator('#consent29 button[data-save]').click()
    page.evaluate("()=>writes")
    page.reload()
    page.wait_for_function("navReady13")
    assert '取消收藏' in page.locator('[data-act34="star"]').inner_text()
    assert page.locator('#graph34 svg').count() == 1
    page.evaluate("openPath13('papers34')")
    assert page.locator('#lib34 [data-act34="ask"]').count() == 2
    page.fill('#search34','第2题')
    assert page.locator('#lib34 [data-act34="ask"]').count() == 1
    print("Charts, 20 adjustable diagrams, search, quiz and favorites OK",flush=True)


def check_player(page):
    # Make a tiny moving test pattern entirely inside this temporary browser profile.
    page.evaluate("openPath13('videos')")
    page.evaluate("""async()=>{
      const c=document.createElement('canvas'),ctx=c.getContext('2d')
      c.width=160;c.height=90
      const stream=c.captureStream(12), recorder=new MediaRecorder(stream,{mimeType:'video/webm'})
      const chunks=[]
      recorder.ondataavailable=e=>chunks.push(e.data)
      const end=new Promise(resolve=>recorder.onstop=resolve)
      recorder.start()
      for(let i=0;i<36;i++){
        ctx.fillStyle='rgb('+i*5+',50,70)'
        ctx.fillRect(0,0,160,90)
        await new Promise(r=>setTimeout(r,95))
      }
      recorder.stop(); await end; stream.getTracks().forEach(t=>t.stop())
      await addFile(new File(chunks,'中点.webm',{type:'video/webm'}),'数学','own')
      await refreshLocal()
      openPath13('videos')
    }""")
    page.locator('#mediaItems button').first.click()
    player = page.locator('#watch36 video')
    player.evaluate("v=>v.play()")
    page.wait_for_function("document.querySelector('#watch36 video')?.currentTime>1.1")
    player.evaluate("v=>v.pause()")
    page.locator('#watch36 [data-star]').click()
    page.locator('#watch36 [data-add]').click()
    page.fill('#editor36 input','移动轨迹')
    page.fill('#editor36 textarea','先找两个端点')
    page.click('#editor36 button.green')
    assert page.locator('.note36').count() == 1
    page.click('#watch36 [data-practice]')
    assert page.locator('#watch36 [data-fig]').count() > 0
    page.click('#watch36 [data-close]')
    page.evaluate("()=>writes")
    page.reload()
    page.wait_for_function("navReady13")
    page.locator('#tabs36 [data-tab="star"]').click()
    assert page.locator('.srow36').count() == 1
    page.locator('#tabs36 [data-tab="notes"]').click()
    page.fill('#mediaQuery','端点')
    assert '移动轨迹' in page.locator('#mediaItems').inner_text()
    page.click('.jump36')
    page.wait_for_function("document.querySelector('#watch36 video')?.currentTime>=1")
    page.click('#watch36 [data-close]')
    page.locator('#tabs36 [data-tab="history"]').click()
    assert page.locator('.srow36').count() == 1
    print('Self-imported video, position, notes, chapters and favorites OK',flush=True)

def check_medals(page):
    from PIL import Image

    # Synthetic records only. Repeating a question must not upgrade its medal twice.
    page.evaluate("""() => {
        const data = get11('coach29')
        get11('medal23').earned0 = Date.now() - 10 * 86400000
        let ts = Date.now() - 9 * 86400000
        function hit(i, seq, type, help = false) {
            const uid = 'demo' + i
            data['ev:' + uid + ':' + seq] = {
                uid, seq, ts: ts++, id: 'item' + (i % 10), subject: '数学', title: '模拟练习',
                mode: 'parent', grade: help ? 'hint' : 'ok', level29: 0, type, help,
                q: 'private-question-' + type, answer: 'private-answer'
            }
        }
        for (let i=0; i<11; i++) {
            if (i === 0) hit(i, 0, 'test', true)
            hit(i, 1, 'tell')
            if (i < 6) hit(i, 2, 'test')
            if (i < 3) hit(i, 3, 'transfer')
        }
        ts += 8 * 86400000
        hit(0, 4, 'review')
        save()
    }""")
    page.evaluate("()=>writes")
    levels = page.evaluate("medals37.list().filter(r=>r.i>=10).map(r=>[r.count,r.level])")
    assert levels == [[10,4], [6,3], [1,1], [3,2], [1,1], [1,1]], levels
    balance = page.evaluate("reward23.account().balance")
    assert balance > 0
    page.evaluate("badge23.open()")
    page.click('#medals23 [data-select37="10"]')
    page.click('[data-rank37="2"]')
    assert not page.locator("[data-primary37]").is_visible()
    page.click('[data-do="restore"]')
    page.click('[data-do="wear"]')
    page.evaluate("()=>writes")
    page.evaluate("openPath13('dashboard')")
    page.reload()
    page.wait_for_function("navReady13")
    page.click("#pin37")
    assert page.locator('#medals23 [data-select37="0"]').is_visible()
    assert page.evaluate("reward23.account().balance") == balance

    def check_download(button, size, transparent=False):
        with page.expect_download() as dl:
            page.click(button)
        with Image.open(dl.value.path()) as im:
            assert im.format == "PNG" and im.size == size, im.size
            if transparent:
                assert im.getchannel("A").getextrema() == (0, 255)
            im.load()

    check_download('[data-do="icon"]', (1200, 1200), True)
    page.click('[data-do="poster"]')
    page.click('#poster23 [data-theme="1"]')
    page.click('#poster23 [data-shape="1"]')
    page.check('#poster23 [data-pure] input')
    check_download('#png23', (1080, 1920))
    page.click('#poster23 [data-close]')
    page.click('[data-do="collection"]')
    page.click('#poster23 [data-theme="2"]')
    page.click('#poster23 [data-shape="2"]')
    page.check('#poster23 [data-hd]')
    check_download('#png23', (2160, 2160))
    page.click('#poster23 [data-close]')

    # Check the actual text painted into the image, including after changing themes.
    page.evaluate("""() => {
        window.trace37 = []
        const proto = CanvasRenderingContext2D.prototype
        window.original37 = proto.fillText
        proto.fillText = function(text, ...args) {
            trace37.push(String(text))
            return original37.call(this, text, ...args)
        }
        medals37.report({row:{score:92, max:100, subject:'数学', date:'2026-10-16'},
            delta:{same:true, mark:'+5 分', prev:{score:87, max:100, date:'2026-10-09'}}})
    }""")
    page.click('#report23 [data-theme="0"]')
    assert not page.is_checked("#reveal23")
    text = page.evaluate("trace37.join('')")
    assert '+5 分' in text and '87 /' not in text and '92 /' not in text, text
    page.check("#reveal23")
    assert page.evaluate("trace37.join('').includes('87 / 100') && trace37.join('').includes('92 / 100')")
    page.click('#report23 [data-close]')
    page.evaluate("""() => {
        trace37.length = 0
        medals37.learn(get11('coach29')['ev:demo0:4'], 1, '2026-10-16')
    }""")
    text = page.evaluate("trace37.join('')")
    assert '家长核对' in text and 'private-' not in text, text
    page.click('#gain37 [data-close]')
    page.evaluate("() => { CanvasRenderingContext2D.prototype.fillText = original37 }")
    print("Medal tiers, unique items, persistence, PNG downloads and poster privacy OK")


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
        backup_dir=Path(data)/"备份"
        backup_dir.mkdir()
        for i in range(1,9):
            (backup_dir/f"2001010{i}-auto.sqlite3").write_bytes(b"test")
        manual=backup_dir/"20010101-020304-123456.sqlite3"
        manual.write_bytes(b"manual")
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
                snapshots=sorted(backup_dir.glob("*-auto.sqlite3"))
                assert manual.read_bytes()==b"manual" and len(snapshots)==7
                assert snapshots[0].name=="20010103-auto.sqlite3"
                import sqlite3
                from contextlib import closing
                with closing(sqlite3.connect(snapshots[-1])) as copy:
                    assert copy.execute("PRAGMA quick_check").fetchall()==[("ok",)]
                    assert copy.execute("SELECT count(*) FROM books").fetchone()==(0,)
                print("Daily backup retention, integrity and manual copies OK")
                client.post("/api/quit").raise_for_status()
                process.wait(12)
        finally:
            if process.poll() is None:
                process.terminate()
                process.wait()
