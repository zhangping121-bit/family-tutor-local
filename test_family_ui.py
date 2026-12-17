"""Browser regression with a new, disposable family library. Pass a built exe with --exe."""
import argparse, os, socket, subprocess, sys, tempfile, time
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

PROJECT = 'https://github.com/zhangping121-bit/family-tutor-local'
def exercise(p, url, output):
    p.set_default_timeout(10500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url+'#dashboard')
    p.locator('#dash25').wait_for()
    if p.locator('dialog[open]').count(): p.keyboard.press('Escape')
    def snapshot(tag):
        if output: p.screenshot(path=output/(tag+'.png'))
    def ready(name):
        p.wait_for_function("name=>!!document.getElementById('dash25') && pupil27.read().name===name",arg=name)
    def mic(f):
        f.scroll_into_view_if_needed(); p.wait_for_timeout(280)
        assert f.evaluate("""f=>{const r=f.getBoundingClientRect();return !!document.elementFromPoint(
            r.right-17,r.top+(f.type==='textarea'?18:r.height/2))?.closest('button.fdMic56')}""")
    def speak(f, value):
        mic(f);f.press('F2')
        p.fill('#speech23 textarea', value)
        p.click('#put23')
    def setup(name,grade,edition,goal):
        d=p.locator('dialog[open]:has(input[name=edition])')
        d.locator('[name=name]').fill(name)
        d.locator('[name=grade]').select_option(grade)
        d.locator('[name=term]').select_option('下学期')
        d.locator('[name=subject47]').select_option('英语')
        d.locator('[name=edition]').fill(edition)
        speak(d.locator('[name=goal]'),goal)
        d.locator('[name=consent]').check()
        assert d.evaluate('d=>d.scrollWidth<=d.clientWidth+2')
        snapshot('setup')
        with p.expect_navigation(): d.locator('form button.green').click()
        ready(name)
    p.set_viewport_size(dict(width=360,height=800))
    p.locator('[data-scope50]').first.click()
    setup('小树','九年级','外研版','每周复习两次')
    print('OK onboarding')
    p.set_viewport_size(dict(width=1280,height=850))
    p.click('#family25')
    p.click('#pop25 [data-project=invite]')
    p.wait_for_selector('#invite56')
    assert p.locator('#invite56 a.qrLink56').get_attribute('href')==PROJECT
    assert '小树' not in p.locator('#invite56').inner_text()
    with p.expect_download() as dl:p.click('#invite56 [data-save]')
    assert dl.value.path().stat().st_size>16000
    if output:dl.value.save_as(output/'share.png')
    p.keyboard.press('Escape')
    p.click('.project57 [data-project=about]')
    for key in ('privacy','terms','site'):p.click('#info57 [data-project='+key+']')
    frame=p.frame_locator('#official56 iframe')
    frame.locator('h1').wait_for()
    p.click('#info57 [data-project=invite]')
    p.locator('#invite56').wait_for()
    assert p.locator('dialog[open]').count()==1
    p.click('#info57 [data-project=help]')
    p.click('#info57 [data-project=site]')
    assert p.locator('#info57 [aria-selected=true]').inner_text()=='官方网站'
    frame.locator('#back').click()
    p.locator('#official56').wait_for(state='hidden')
    p.keyboard.press('Escape')
    p.evaluate('findPages13()')
    field=p.locator('#navQuery13')
    speak(field,'推荐给朋友')
    p.locator('#navResults13 .cmd25').filter(has_text='推荐给朋友').first.click()
    p.locator('#invite56').wait_for()
    p.keyboard.press('Escape')
    print('OK website, invitation, search')
    p.evaluate("openPath13('memory')")
    area=p.locator('#memForm23 textarea')
    area.fill('请先说条件')
    area.evaluate('f=>f.setSelectionRange(3,5)')
    speak(area,'已知条件')
    assert area.input_value()=='请先说已知条件'
    assert not p.locator('#memoryList57 [data-edit]').count()
    p.select_option('#memForm23 select','数学')
    p.click('#memForm23 [type=submit]')
    p.evaluate('()=>writes')
    assert '请先说已知条件' in p.evaluate("reminder23('数学')") and not p.evaluate("reminder23('英语')")
    p.reload();p.locator('#memoryList57 [data-edit]').first.click()
    assert area.input_value()=='请先说已知条件'
    area.fill('先画数轴');p.click('#memForm23 [type=submit]');p.evaluate('()=>writes')
    assert p.locator('#memoryList57 [data-edit]').count()==1
    snapshot('memo')
    p.click('#family25');p.click('#studentFile27');p.click('#pupil27 [data-edit]')
    p.fill('#pupil27 [name=school]','示例学校');p.click('#pupil27 [type=submit]')
    p.wait_for_selector('#pupil27 [data-edit]');p.keyboard.press('Escape')
    p.evaluate("openPath13('dashboard')")
    p.click('#nav [aria-label="学科资料"]')
    p.click('#openPacks50')
    assert [p.input_value('#'+x) for x in ('grade50','ed50')]==['九年级','外研版']
    p.click('#exit50')
    p.click('#family25');p.click('#familySwitch57')
    p.click('button[data-setup]')
    d=p.locator('dialog[open]:has(input[name=edition])')
    d.locator('[name=edition]').fill('学校自编')
    d.locator('[name=consent]').check()
    with p.expect_navigation():d.locator('form button.green').click()
    ready('小树')
    p.click('#nav [aria-label="学科资料"]')
    p.click('#openPacks50')
    assert p.input_value('#ed50')=='学校自编'
    p.click('#exit50')
    assert p.evaluate('pupil27.read().school')=='示例学校'
    print('OK memory, profile and edition change')
    p.click('#family25');p.click('#familySwitch57');p.click('#addChild47')
    setup('星星','高一','人教版','复习课文')
    assert not p.evaluate("reminder23('数学')")
    assert p.evaluate('pupil27.read().goal')=='复习课文'
    p.click('#family25');p.click('#familySwitch57')
    p.click('[data-kid=main]')
    with p.expect_navigation(): p.locator('dialog[open] form button.green').last.click()
    ready('小树')
    assert '先画数轴' in p.evaluate("reminder23('数学')")
    assert p.evaluate('pupil27.read().goal')=='每周复习两次'
    p.evaluate("openPath13('memory')")
    p.once('dialog',lambda d:d.accept())
    p.click('#memoryList57 [data-remove]');p.evaluate('()=>writes')
    p.reload();area.wait_for()
    assert not p.locator('#memoryList57 [data-edit]').count()
    area.fill('在讲题时提醒我从等式两边开始')
    p.select_option('#memForm23 select','数学')
    p.click('#memForm23 [type=submit]'); p.evaluate('()=>writes')
    # A real imported sheet generates separate topics and flashcards; no grading on reveal.
    p.evaluate("openPath13('scores')")
    p.click('#add45')
    score = p.locator('#scoreForm23 input[name=score]').first
    speak(score,'九十五点五分')
    assert score.input_value() == '95.5'
    speak(p.locator('#scoreForm23 input[name=max]').first,'一百二十分')
    assert p.input_value('#scoreForm23 input[name=max]') == '120'
    score.press('F2');p.fill('#speech23 textarea','一百二');p.click('#put23')
    assert p.is_visible('#speech23') and score.input_value() == '95.5'
    p.keyboard.press('Escape');p.keyboard.press('Escape')
    p.evaluate("openPath13('questions')")
    p.select_option('#subjectnew','数学')
    assert [p.input_value('#'+k+'new') for k in ('grade','term')]==['九年级','下学期']
    p.fill('#stem14','1、解方程 3x+4=19\n2、计算 21+31')
    p.fill('#ans14','1、5\n2、52')
    p.click('#commit14');p.wait_for_selector('#item1')
    p.evaluate('subjectsPage()')
    p.locator('[onclick="subjectCards57(0)"]').first.click()
    card = p.locator('#recall57')
    assert '3x+4=19' in card.inner_text()
    card.locator('summary').click()
    assert '移项' in card.inner_text()
    p.set_viewport_size(dict(width=360,height=800))
    assert card.evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    snapshot('card')
    card.locator('[data-repeat]').click()
    assert '21+31' in card.inner_text()
    card.locator('[data-next]').click()
    card.get_by_text('只练标记的卡',exact=True).click()
    assert '3x+4=19' in card.inner_text() and '21+31' not in card.inner_text()
    assert p.evaluate("studyCount26(all[0])") == 0
    card.locator('[data-original]').click()
    p.wait_for_selector('#fRightTabs')
    p.locator('#fRightTabs').get_by_text('先问',exact=True).click()
    p.locator('details.memory23 > summary').click()
    assert '在讲题时提醒我从等式两边开始' in p.locator('details.memory23').inner_text()
    p.set_viewport_size(dict(width=1280,height=850))
    p.evaluate("subjectsPage()")
    p.locator('button[onclick^="videos11"]').filter(has_text='视频').first.click()
    assert p.input_value('#videoSubject57') == '数学'
    p.select_option('#videoSubject57','英语')
    assert p.input_value('#mediaSub') == '英语'
    print('OK score input, imported cards, repeat round, original question and videos')
    assert not errors,errors
    print('OK isolated learners, delete and reload')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--exe',type=Path)
    parser.add_argument('--wb',action='store_true')
    parser.add_argument('--out',type=Path)
    opt=parser.parse_args()
    root=Path(__file__).resolve().parent
    if opt.wb: root=root/'workbuddy/src'
    if opt.out:opt.out.mkdir(exist_ok=True,parents=True)
    cmd=[opt.exe.resolve()] if opt.exe else [sys.executable,root/'portable.py']
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
        origin='http://127.0.0.1:'+str(port)
        env=dict(os.environ,USERPROFILE=tmp,HOME=tmp,LOCALAPPDATA=tmp,APPDATA=tmp,TUTOR_DATA=tmp,
                 TUTOR_PORT=str(port),TUTOR_NO_BROWSER='1',TUTOR_EXTRAS='1' if opt.wb else '0')
        proc=subprocess.Popen(cmd,cwd=root,env=env)
        try:
            for _ in range(160):
                if proc.poll()!=None:raise RuntimeError('Server did not start')
                try:
                    with urlopen(origin+'/api/health',timeout=2):break
                except OSError:time.sleep(.16)
            else:raise RuntimeError('Health timeout')
            browser=pw.chromium.launch(channel='msedge',headless=True)
            p=browser.new_page(viewport={'width':1280,'height':850},locale='zh-CN')
            try:exercise(p,origin+('/coach' if opt.wb else '/'),opt.out)
            except Exception:
                if opt.out:p.screenshot(path=opt.out/'error.png')
                raise
            finally:browser.close()
        finally:
            if proc.poll() is None:proc.terminate()
            proc.wait(timeout=12)
