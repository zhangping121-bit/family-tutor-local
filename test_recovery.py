"""Playwright tests with throwaway family data and two devices."""
import os,sys,socket,subprocess,time,tempfile
from pathlib import Path
from contextlib import contextmanager
from playwright.sync_api import expect
from urllib.request import urlopen
from playwright.sync_api import sync_playwright
@contextmanager
def app_session():
    wb='--wb' in sys.argv
    here=Path.cwd()
    root=here/'workbuddy/src' if wb else here
    cmd=[sys.argv[sys.argv.index('--exe')+1]] if '--exe' in sys.argv else [sys.executable,str(root/'portable.py')]
    with tempfile.TemporaryDirectory() as home,sync_playwright() as pw:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            port=sock.getsockname()[1]
        base='http://127.0.0.1:'+str(port)
        env=dict(os.environ,USERPROFILE=home,HOME=home,LOCALAPPDATA=home,APPDATA=home,
            TUTOR_PORT=str(port),TUTOR_NO_BROWSER='1',TUTOR_DATA=home,TUTOR_EXTRAS='1' if wb else '0')
        proc=subprocess.Popen(cmd,cwd=root,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:
            for _ in range(105):
                if proc.poll() is not None:raise RuntimeError('启动失败')
                try:
                    with urlopen(base+'/api/health',timeout=2):break
                except OSError:time.sleep(.15)
            else:raise RuntimeError('启动超时')
            browser=pw.chromium.launch(channel='msedge',headless=True)
            context=browser.new_context(locale='zh-CN')
            try:yield base+('/coach' if wb else '/'),context
            finally:browser.close()
        finally:
            if proc.poll() is None:proc.terminate()
            proc.wait(timeout=12)

def ensure(cond,msg):
    if not cond:raise AssertionError(msg)

def run(url,ctx):
    errors=[]
    ctx.on('page',lambda tab:tab.on('pageerror',lambda e:errors.append(str(e)[:120])))
    ctx.set_default_timeout(6000)
    api=ctx.request
    origin=url.split('/coach')[0].rstrip('/')
    headers=lambda kid:{'Origin':origin,'X-Tutor':'local','X-Learner':kid}
    def family(kid='main',**data):
        resp=api.post(origin+'/api/family47',headers=headers(kid),data=data)
        assert resp.ok,resp.status
        return resp.json()['active']
    def state(kid='main'):
        resp=api.get(origin+'/api/state',headers=headers(kid))
        assert resp.ok,resp.status
        return resp.json()
    def page(view):
        p=ctx.new_page()
        p.goto(url+'#'+view)
        p.wait_for_selector('#nav [aria-label="学科资料"]')
        p.wait_for_timeout(280)
        if p.locator('dialog[open]').count():p.keyboard.press('Escape')
        return p
    family(action='setup',record=dict(name='学生甲',grade='七年级',subject47='数学',edition='人教版'),term='上学期',consent=True)
    def questions():
        p=page('questions')
        p.fill('#stem14','1、解方程 3x+4=19\n2、计算 21+31')
        p.fill('#ans14','1、5\n2、52')
        p.click('#commit14')
        p.locator('#item1').get_by_text('讲这道题',exact=True).click()
        p.wait_for_selector('#decision38')
        return p
    def fail_attempt(p):
        p.route('**/api/event',lambda r:r.abort())
        p.locator('#decision38').get_by_text('独立答对',exact=True).click()
        p.locator('#decision38').get_by_text('重试保存',exact=True).wait_for()
        assert not state()['events']
    def wait_rows(p,n=1):
        for _ in range(28):
            rows=state()['events']
            if len(rows)>=n:return rows
            p.wait_for_timeout(90)
        return rows
    def switch_offline():
        p=questions()
        fail_attempt(p)
        b=family(action='new',record=dict(name='学生乙',grade='高一'),consent=True)
        p.unroute('**/api/event')
        with p.expect_response(lambda r:r.url.endswith('/api/event')) as res:
            p.evaluate("window.dispatchEvent(new Event('online'))")
        assert res.value.status==409
        p.wait_for_timeout(160)
        assert not state(b)['events']
        family(b,action='switch',id='main')
        p.goto(url+'#dashboard')
        p.reload()
        p.wait_for_selector('#dash25')
        rows=wait_rows(p)
        ensure([x[2] for x in rows]==['ok'],f'甲断线答题后切换孩子再回来，应自动补存 1 条，实际 {len(rows)} 条')
        p.reload();p.wait_for_selector('#dash25')
        assert len(state()['events'])==1
        p.close()
        print('PASS switch_offline')
    def voice():
        p=page('plan')
        note=p.get_by_placeholder('记下明天还要问的一句话')
        def dictate(f,text):
            f.focus()
            p.keyboard.press('F2')
            p.fill('#speech23 textarea',text)
            p.click('#put23')
            p.keyboard.press('Tab')
        dictate(note,'记得复习有理数')
        for _ in range(45):
            if '记得复习有理数' in str(state()['progress']):break
            p.wait_for_timeout(80)
        p.reload()
        ensure(note.input_value()=='记得复习有理数','语音输入的笔记刷新后丢失')
        p.close()
        print('PASS voice')
    def scores():
        p=page('scores')
        p.click('#add45')
        def save(t,value,ok=False):
            t.fill('#scoreForm23 [name=score]',str(value))
            t.wait_for_selector('#scoreForm23 [name=score].fdField56',state='attached')
            t.click('#scoreForm23 button.green')
            if ok:
                t.wait_for_selector('#editScore45',state='hidden')
            else:
                status=t.locator('#editScore45 > [role=status]')
                expect(status).not_to_be_empty()
                msg=status.inner_text()
                ensure(msg and msg not in t.locator('#editScore45 .fdMic56').all_text_contents(),'成绩错误未进入状态栏')
                return msg
        save(p,115)
        save(p,75,True)
        for action in ['修改','删除']:
            old=page('scores')
            old.click('#scoreList23 [data-fix]')
            if action=='修改':
                p.click('#scoreList23 [data-fix]')
                save(p,71,True)
            else:
                p.once('dialog',lambda d:d.accept())
                p.click('#scoreList23 [data-remove]')
                p.wait_for_selector('#scoreList23 [data-fix]',state='hidden')
            msg=save(old,96)
            ensure(action in msg,msg)
            old.reload()
            old.wait_for_selector('#scoreList23',state='attached')
            txt=old.inner_text('#scoreList23')
            ensure('96' not in txt and ('71' in txt)==(action=='修改'),txt)
            old.close()
        p.close()
        print('PASS scores')
    def setup_validation():
        p=page('dashboard')
        p.click('#family25');p.click('#familySwitch57');p.click('button[data-setup]')
        d=p.locator('dialog[open]:has([name=edition])')
        d.locator('[name=edition]').fill('  ')
        d.locator('[name=consent]').check()
        d.locator('[name=edition].fdField56').wait_for(state='attached')
        d.locator('form button.green').click()
        ensure('教材版本' in d.locator(':scope > [role=alert]').inner_text(),'教材错误未进入提示栏')
        p.close()
        print('PASS setup_validation')
    def setup(grade='七年级',subject='数学',version='人教版',term='上学期',goal=''):
        family(action='setup',record=dict(name='学生甲',grade=grade,subject47=subject,edition=version,goal=goal),term=term,consent=True)
    def grade():
        setup('八年级','英语','外研版','下学期')
        setup()
        p=page('dashboard')
        p.click('#family25');p.click('#studentFile27');p.click('#pupil27 [data-edit]')
        p.select_option('#pupil27 [name=grade]','八年级')
        p.click('#pupil27 [type=submit]');p.wait_for_selector('#pupil27 [data-edit]')
        p.keyboard.press('Escape')
        p.evaluate("openPath13('questions')")
        chosen=[p.input_value('#'+i+'new') for i in ['grade','subject','term']]
        ensure(chosen==['八年级','英语','下学期'],chosen)
        p.click('#family25');p.click('#familySwitch57');p.click('button[data-setup]')
        d=p.locator('dialog[open]:has([name=edition])')
        assert d.locator('[name=edition]').input_value()=='外研版'
        d.locator('[name=grade]').select_option('七年级')
        assert d.locator('[name=subject47]').input_value()=='数学'
        assert d.locator('[name=edition]').input_value()=='人教版'
        p.close()
        setup()
        print('PASS grade')
    def optional_subjects():
        for sub in ('信息技术','其他'):
            setup(subject=sub,version='通用')
            p=page('questions')
            ensure(p.input_value('#subjectnew')==sub,sub+' 未用于导题')
            p.close()
        setup()
        print('PASS optional_subjects')
    def coverage():
        p=page('dashboard')
        p.evaluate("student24.open('setup')")
        p.wait_for_selector('#login24 input[name=student].fdField56',state='attached')
        assert p.locator('#login24 [type=password].fdField56').count()==0
        p.focus('#login24 [name=student]')
        p.keyboard.press('F2')
        p.wait_for_selector('#speech23 textarea')
        p.close()
        if '--wb' not in sys.argv:
            p=ctx.new_page()
            p.goto(origin+'/simple')
            p.focus('#query')
            p.keyboard.press('F2')
            p.fill('#speech23 textarea','有理数')
            p.click('#put23')
            assert p.input_value('#query')=='有理数'
            p.close()
        p=page('subjects')
        p.select_option('select[aria-label=全部考试]','周测')
        field=p.locator('.facets input[type=number]')
        field.focus()
        p.keyboard.press('F2')
        p.fill('#speech23 textarea','三')
        p.click('#put23')
        ensure(field.input_value()=='3' and p.evaluate('filters.week')=='3','周次未生效')
        p.close()
        print('PASS coverage')
    def resource_filter():
        setup()
        res=api.post(origin+'/api/move53/scope',headers=headers('main'),
            data=dict(grade='七年级',term='上学期',subject='数学',edition='通用'))
        assert res.ok
        def scope():
            data=state()['progress'].values()
            return next(v['packs50']['七年级'] for v in data if isinstance(v,dict) and 'packs50' in v)
        assert scope()['versions']['数学']=='通用'
        setup(goal='读完一本书')
        ensure(scope()['versions']['数学']=='通用','改目标时覆盖了通用资源筛选')
        setup(version='华东师大版')
        assert scope()['versions']['数学']=='华东师大版'
        setup()
        print('PASS resource_filter')
    def dashboard():
        p=page('dashboard')
        for result,expected in [(False,'未配置'),(True,'已配置'),(None,'未连接')]:
            p.route('**/api/ima',lambda route:route.fulfill(json={'configured':result}))
            p.goto(url+'#dashboard')
            p.reload()
            status=p.locator('#pre29 summary')
            expect(status).to_contain_text('IMA 知识库 · '+expected)
            status.click()
            p.locator('#pre29 button').click()
            row=p.locator('#results25 article').filter(has_text='IMA 知识库')
            expect(row.locator('em')).to_have_text(expected)
            p.unroute('**/api/ima')
        p.goto(url+'#dashboard')
        p.reload()
        p.wait_for_selector('#pre29 summary')
        for width in (375,360,320):
            p.set_viewport_size(dict(width=width,height=788))
            nav=p.locator('#sub11')
            link=nav.locator('[data-page=links]')
            hint=p.locator('#scrollHint47')
            # A two-digit task count can push the last tab outside this viewport.
            nav.locator('[data-page=todo]').evaluate("b=>b.textContent='学习待办  99+'")
            p.wait_for_timeout(130)
            def right_visible():
                return link.evaluate("el=>el.getBoundingClientRect().right<=el.parentElement.getBoundingClientRect().right+1")
            if not right_visible():
                expect(hint).to_be_visible()
                hint.click()
                expect(hint).to_have_text('‹ 滑动')
                assert right_visible()
                hint.click()
                expect(hint).to_have_text('滑动 ›')
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        p.set_viewport_size(dict(width=1280,height=800))
        expect(hint).to_be_hidden()
        p.close()
        print('PASS dashboard')

    for case in [dashboard,resource_filter,coverage,scores,voice,setup_validation,grade,optional_subjects,switch_offline]:
        if '--case' not in sys.argv or sys.argv[sys.argv.index('--case')+1]==case.__name__:case()

    assert not errors,errors

if __name__=='__main__':
    with app_session() as args:run(*args)
