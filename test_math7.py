"""End-to-end checks for the shared math map. Only uses a disposable family."""
from test_recovery import app_session
import sys,os
from pathlib import Path

KEY='d9f9c3d0c6f9dd038bcc597efe37fa2aaf667f2ce738bce762f742b2be066772'
def run(url,ctx):
    ctx.set_default_timeout(6800)
    base=url.split('/coach')[0].rstrip('/')
    def req(path,child='main',payload=None):
        r=ctx.request.fetch(base+'/api/'+path,method='POST' if payload is not None else 'GET',data=payload,headers={'Origin':base,'X-Tutor':'local','X-Learner':child})
        assert r.ok,(r.status,r.text()[:150])
        return r.json()
    def pupil(action,name):
        return req('family47',payload=dict(action=action,record={'name':name,'grade':'七年级','subject47':'数学','edition':'华东师大版'},term='上学期',consent=True))['active']
    pupil('setup','甲')
    errors=[]
    p=ctx.new_page()
    p.on('pageerror',lambda e:errors.append(str(e)[:230]))
    p.on('dialog',lambda d:d.accept())
    def visit(path):
        p.goto(url+'#'+path)
        p.wait_for_selector('#nav [aria-label="学科资料"]')
        p.wait_for_timeout(370)
        if p.locator('body dialog[open]').count():p.keyboard.press('Escape')
    def op(key):return p.locator('#mathTrail7 [data-op="'+key+'"]').first
    def click(key):op(key).click()
    def enter(hook):
        p.locator('[data-math7="'+hook+'"]').first.click()
        p.wait_for_timeout(170)
        if p.locator('#consent29').count():p.locator('#consent29 [data-save]').click()
        p.wait_for_selector('#mathTrail7 main h1')
    def answer(value):
        p.locator('#mathTrail7 #number').fill(value)
        p.locator('#mathTrail7 button[type=submit]').click()
    def count():return len(req('state?section=progress')['progress'].get(KEY,{}))
    def check():
        assert p.locator('#mathTrail7 main').evaluate('(e)=>e.scrollWidth <= e.clientWidth+2')
    try:
        visit('questions')
        p.fill('#stem14','1、解方程 2x+4=12\n2、计算 5+3')
        p.fill('#ans14','1、4\n2、8')
        p.reload()
        p.wait_for_selector('#stem14')
        assert p.input_value('#stem14')=='1、解方程 2x+4=12\n2、计算 5+3'
        assert p.input_value('#ans14')=='1、4\n2、8'
        p.click('#commit14')
        p.locator('#item1').get_by_text('讲这道题',exact=True).click()
        p.wait_for_selector('#decision38')
        p.locator('#decision38').get_by_text('再讲一次',exact=True).click()
        p.wait_for_function("document.querySelector('#decision38 .restart38')")
        p.wait_for_selector('[data-math7="question"]',state='attached')
        p.evaluate('allMistakes()')
        enter('row')
        assert p.locator('#mathTrail7 h1').first.inner_text()=='解一元一次方程'
        check()
        click('check')
        assert '3x − 6 = 15' in p.locator('#mathTrail7 .paper').inner_text()
        click('map')
        assert count()==0
        for width in [320,375,768,1240]:
            p.set_viewport_size({'width':width,'height':805})
            check()
        click('start')
        assert '等式的基本性质' in p.locator('#mathTrail7 .paper h2').first.inner_text()
        click('hint')
        p.locator('#mathTrail7 .options button',has_text='也减 4').click()
        p.locator('#mathTrail7 button[type=submit]').click()
        op('retry').wait_for()
        assert '提示' in p.locator('#mathTrail7 main').inner_text()
        assert count()==1
        click('continue')
        answer('1/0')
        assert count()==1 and '分母' in p.locator('#mathTrail7 form .warning').inner_text()
        answer('0')
        op('repair').wait_for()
        click('repair')
        assert '等号的含义' in p.locator('#mathTrail7 .paper h2').first.inner_text()
        answer('6')
        op('continue').wait_for()
        assert count()==3
        click('log')
        assert '提示后答对 1' in p.locator('#mathTrail7 main').inner_text()
        click('map')
        click('original')
        p.wait_for_selector('#decision38')
        assert p.locator('#decision38').get_by_text('独立答对',exact=True).count()==1
        print('PASS wrong question, guided branch, input, evidence, return to source',flush=True)
        p.reload()
        p.wait_for_selector('#nav')
        p.wait_for_timeout(400)
        if p.locator('body dialog[open]').count():p.keyboard.press('Escape')
        p.evaluate("openPath13('dashboard')")
        assert p.locator('#dash25 [data-math7="home"]').count()==0
        assert '小测 3 次' in p.locator('#dash25 .mapSummary65').inner_text()
        p.click('#nav [aria-label="应用中心"]')
        p.click('#root [data-tool=math7]')
        p.wait_for_selector('#mathTrail7 main h1')
        click('log')
        assert '3 次作答' in p.locator('#mathTrail7 main').inner_text()
        click('close')
        p.evaluate("openPath13('atlas29')")
        enter('atlas')
        click('map')
        click('select:abs')
        click('check')
        kid=pupil('new','乙')
        answer('8')
        p.wait_for_function("document.querySelector('#mathTrail7').shadowRoot.querySelector('form .warning')?.innerText.length>0")
        assert not req('state?section=progress',kid)['progress'].get(KEY)
        req('family47',kid,dict(action='switch',id='main'))
        assert count()==3
        assert '切换孩子' in p.locator('#mathTrail7 form .warning').inner_text()
        assert not p.locator('#mathTrail7 button[type=submit]').count()
        click('refresh')
        p.wait_for_selector('#nav')
        p.wait_for_timeout(500)
        p.evaluate("openPath13('atlas29')")
        enter('atlas')
        click('log')
        assert '4 次作答' in p.locator('#mathTrail7 main').inner_text()
        assert count()==4
        assert not errors,errors
        print('PASS refresh, atlas, two children, conflict and retry, console',flush=True)
    except Exception:
        print('browser errors',errors)
        print('page',p.locator('#root').inner_text()[:155],p.locator('#mathTrail7 main').all_inner_texts()[:1])
        raise

def check_w_shell():
    from types import SimpleNamespace
    from unittest.mock import patch
    root=Path(__file__).resolve().parent/'workbuddy/src'
    with patch.object(sys,'path',[str(root),*sys.path]):
        import native_ui as native
        core=SimpleNamespace(ROOT=root,ORIGIN='http://127.0.0.1:12345')
        before=b'<body><main id="root"></main></body>'
        after=b'<body><script src="/math7-core.js"></script><script src="/math7.js"></script></body>'
        for shell in [None,before,after]:
            with patch.object(native,'ROOT',bool(shell)),patch.object(native,'asset',return_value=shell):
                page=native.page(core).body.decode()
                assert page.count('/math7-core.js')==page.count('/math7.js')==1
                assert page.index('/math7-core.js')<page.index('/math7.js')<page.index('/buddy-nav.js')
    print('PASS standard, linked legacy and linked current W shells')

if __name__=='__main__':
    if '--wb' in sys.argv and '--exe' not in sys.argv:check_w_shell()
    with app_session() as session:run(*session)
