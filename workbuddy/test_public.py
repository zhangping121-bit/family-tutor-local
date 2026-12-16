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
                assert not json.load(c.getresponse()).get('personal')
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
        page.locator('.count11 .paper11').first.wait_for()
        assert page.locator('.count11 .paper11').count()==8
        assert page.locator('.nums11 button').count()==24
        assert page.evaluate("getComputedStyle(document.body).getPropertyValue('--brand').trim()")=='#245fe4'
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
        br.close()
        assert not errors,errors
        print('PASS desktop/mobile + extras, independent public account')
    finally:
        if proc.poll() is None:
            proc.terminate();proc.wait(timeout=10)
