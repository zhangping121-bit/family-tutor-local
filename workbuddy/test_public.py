"""Clean account, no WorkBuddy login or student data needed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,tempfile,socket,os,time,json
from http.client import HTTPConnection

with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
    with socket.socket() as s:
        s.bind(('127.0.0.1',0))
        port=s.getsockname()[1]
    base=Path('src/dist/FamilyTutor').resolve()
    env=dict(os.environ,TUTOR_PORT=str(port),TUTOR_NO_BROWSER='1',TUTOR_DATA=d,LOCALAPPDATA=d)
    proc=subprocess.Popen([base/'FamilyTutor.exe'],cwd=base,env=env)
    try:
        br=pw.chromium.launch(channel='msedge',headless=True)
        for i in range(60):
            try:
                c=HTTPConnection('127.0.0.1',port,timeout=1);c.request('GET','/api/health')
                health=json.load(c.getresponse())
                assert not health.get('personal') and health['expert']=='1.3.9'
                break
            except OSError:time.sleep(.2)
            finally:c.close()
        errors=[]
        page=br.new_page(viewport={'width':1280,'height':840})
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(6200)
        origin='http://127.0.0.1:'+str(port)
        page.goto(origin+'/coach#subjects')
        page.locator('#nav [aria-label="学科资料"]').first.wait_for()
        page.wait_for_timeout(700)
        cards=page.get_by_role('group',name='各科资源，同一视频跨版本只计一次').locator('article')
        cards.first.wait_for()
        assert page.locator('#root h1').first.inner_text() == '七年级学科'
        subjects = '数学 英语 语文 生物 地理 历史 道法 科学 物理 化学 政治 信息技术 其他'.split()
        labels = cards.locator('h2 button').all_text_contents()
        assert [name.strip().removesuffix('›').strip() for name in labels] == subjects, labels
        for card in cards.all():
            actions = card.locator('button.flex').all_text_contents()
            assert [text.lstrip('0123456789').strip() for text in actions] == ['知识点','知识卡','视频'], actions
        # A blank profile follows the dashboard theme. Both the frame and
        # the active page must use it, even if a parent previously chose green.
        assert page.evaluate("""() => [document.body, document.querySelector('#root')]
            .map(node => getComputedStyle(node).getPropertyValue('--brand').trim())""") == ['#3952d1'] * 2
        page.screenshot(path='qa/empty-subjects.png')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=393')
        page.screenshot(path='qa/empty-390.png')
        page.set_viewport_size({'width':1280,'height':840})
        print('public subjects',page.locator('#root h1').first.inner_text(),'errors',errors)
        page.locator('#nav [aria-label="应用中心"]').click()
        page.locator('#sub11 [data-page=wb]').click()
        page.locator('#wbConnect').click()
        page.get_by_text('授权本页',exact=True).first.wait_for()
        assert '0 份试卷' in page.locator('#wbPortal').inner_text()
        page.locator('#wbPortal .wbClose').click()
        page.set_viewport_size({'width':390,'height':844})
        page.wait_for_timeout(1300)
        assert page.locator('#wbConnect:visible').count()==1
        page.locator('#wbConnect:visible').click()
        page.get_by_text('授权本页',exact=True).first.wait_for()
        assert page.evaluate("document.documentElement.scrollWidth<=393")
        for target in ['/assistant#photo','/assistant#report','/worksheet','/curriculum']:
            page.goto(origin+target)
            page.frame_locator('#wbFrame').locator('main').wait_for()
            assert page.locator('#nav [aria-label="应用中心"]').is_visible()
            page.wait_for_timeout(480)
            assert page.evaluate('document.documentElement.scrollWidth<=393')
            dims=page.frame_locator('#wbFrame').locator('body').evaluate('b=>[b.scrollHeight,b.clientHeight,b.ownerDocument.documentElement.clientHeight,b.ownerDocument.documentElement.scrollWidth,b.ownerDocument.documentElement.clientWidth]')
            assert dims[0]<=dims[2]+4 and dims[3]<=dims[4]+1,(target,dims)
            assert len(page.locator('body').inner_text())>22
        page.goto(origin+'/coach#dashboard')
        page.locator('#dash25 .unit46').first.wait_for()
        assert page.locator('#dash25 .unit46').count()==3
        page.evaluate("openPath13('scores')")
        page.locator('details.more64:has(#import45) > summary').click()
        page.click('#import45')
        page.fill('#importScore23 textarea','2026-11-20,数学,78,100\n2026-12-15,数学,96,120')
        page.once('dialog',lambda dialog:dialog.accept())
        page.click('#loadScore23')
        page.wait_for_selector('#scoreList23 .item45')
        assert page.locator('#scoreList23 .item45').count()==2
        assert '80%' in page.locator('#target46').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth<=393')
        page.set_viewport_size({'width':1440,'height':920})
        assert 0 < page.locator('#insight45 svg').first.bounding_box()['width'] < 60
        page.evaluate('()=>writes')
        print('PASS WB dashboard, scores and percentages')
        br.close()
        assert not errors,errors
        print('PASS desktop/mobile + extras, independent public account')
    finally:
        if proc.poll() is None:
            proc.terminate();proc.wait(timeout=10)
