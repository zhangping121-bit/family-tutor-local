"""Run with test_recovery's disposable server. Never uses a family database."""
import json
import sys
from test_recovery import app_session


def run(url, ctx):
    ctx.set_default_timeout(8000)
    origin=url.split('/coach')[0].rstrip('/')
    headers={'Origin':origin,'X-Tutor':'local','X-Learner':'main'}
    res=ctx.request.post(origin+'/api/family47',headers=headers,data=dict(action='setup',
        record=dict(name='学生甲',grade='七年级',subject47='数学',edition='人教版'),term='上学期',consent=True))
    assert res.ok,res.status
    errors=[]
    def open_studio(tab):
        tab.evaluate('ledger()')
        menu = tab.locator('details').filter(has_text="练习包编审")
        menu.locator('summary').click()
        menu.get_by_role("button", name="练习包编审", exact=True).click()
        tab.wait_for_selector('#s59save')

    def enter():
        page=ctx.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)[:160]))
        page.on('dialog',lambda d:d.accept())
        page.goto(url+'#dashboard')
        page.wait_for_selector('#dash25')
        page.wait_for_timeout(400)
        if page.locator('dialog[open]').count():page.keyboard.press('Escape')
        page.evaluate('showUpdates()')
        assert '练习包编审' in page.locator('body').inner_text()
        open_studio(page)
        return page

    p=enter()
    def put(k,v):p.locator('#studio59 [data-k="'+k+'"]').fill(v)
    def click(k):p.locator('#s59'+k).click()
    def download(k):
        with p.expect_download() as d:click(k)
        return d.value.path().read_bytes()
    def tab(i,j):
        p.locator('#studio59 [data-idx="'+str(i)+'"]').click()
        p.locator('#studio59 [data-tab="'+str(j)+'"]').click()
    def approve():
        for k in ('rights','exportable','review'):p.locator('#studio59 [data-k="'+k+'"]').check()
    item=dict(source='自编',answer='4',explanation='把两个正数相加，结果仍然为正。',hint='先看正负号。',trap='把相加看成相减。',author='内部编写甲',
              origin='仅内部记录',reviewer='旧审核',feedback='隐私反馈',review=True,rights=True,exportable=True,fee='允许')
    draft=dict(subject='数学',title='有理数的加法',channel='试用课堂',groups=[
        dict(knowledge='正数相加',basis='拓展练习',cause='容易忽略符号',items=[
            dict(item,question='练习 '+str(3*i+j+1)+'　计算 2 + 2。') for j in range(3)]) for i in range(4)])
    draft['groups'][0]['items'][0]['source']='外购'
    p.locator('#s59file').set_input_files(dict(name='demo.json',mimeType='application/json',
        buffer=json.dumps(draft).encode()))
    p.wait_for_function("document.querySelectorAll('#studio59 [data-idx]').length===4")
    assert p.locator('#s59out').is_disabled()
    assert not p.locator('#studio59 [data-k=review]').is_checked()
    if '--shot' in sys.argv:
        p.set_viewport_size(dict(width=1440,height=1000))
        p.locator('#studio59').screenshot(path=sys.argv[sys.argv.index('--shot')+1])
    p.set_viewport_size(dict(width=360,height=780))
    assert p.locator('#studio59').evaluate('d=>d.scrollWidth<=d.clientWidth+2')
    p.set_viewport_size(dict(width=1280,height=900))
    assert p.locator('#s59bar').evaluate('el=>el.max===12&&el.value===0')
    click('next')
    assert p.locator('#studio59 [data-tab="1"]').evaluate("x=>x.classList.contains('sel59')")
    put('hint','刷新仍保留')
    p.evaluate("history.replaceState(null,'','#dashboard')")
    p.reload()
    p.wait_for_selector('#dash25')
    if p.locator('dialog[open]').count():p.keyboard.press('Escape')
    open_studio(p)
    assert p.locator('#studio59 [data-k=hint]').input_value()=='刷新仍保留'
    assert '已找回' in p.locator('#studio59').inner_text()
    click('save')
    p.wait_for_selector('#s59note:text("已保存")')
    assert p.evaluate("Object.keys(sessionStorage).every(k=>!k.startsWith('tutor:studio61:'))")
    other=enter()
    for i in range(4):
        for j in range(3):
            tab(i,j)
            put('reviewer','审校乙')
            p.locator('#studio59 [data-k=fee]').select_option('不允许')
            approve()
            if not i and not j:
                assert '授权批次' in p.locator('#s59one').inner_text()
                put('batch','批次甲')
                approve()
    assert p.locator('#s59out').is_enabled(), (p.locator('#s59why').inner_text(),p.locator('#s59stat').inner_text())
    out=download('out')
    text=out.decode()
    assert all(v not in text for v in ['内部','隐私反馈','学生甲','审校乙','批次甲'])
    pack=json.loads(text)
    assert [x['phase'] for x in pack['lessons']]==['先测']*2+['按错因练']*6+['复测']*4
    res=ctx.request.post(origin+'/api/packs/install',headers=headers,
        multipart={'file':dict(name='lesson.json',mimeType='application/json',buffer=out)})
    assert res.ok,res.text()[:120]
    other.locator('#s59save').click()
    other.wait_for_selector('#s59note:text("其他窗口")')
    put('question','新题干')
    assert p.locator('#s59out').is_disabled()
    assert '批次甲' in download('csv').decode('utf-8-sig')
    draft['groups'][0]['items'][0].pop('source')
    p.locator('#s59file').set_input_files(dict(name='nosource.json',mimeType='application/json',
        buffer=json.dumps(draft).encode()))
    p.wait_for_function("document.querySelector('#studio59 [data-k=source]').value==='待确认'")
    assert p.locator('#s59out').is_disabled()
    click('close')
    assert p.evaluate("Object.keys(sessionStorage).every(k=>!k.startsWith('tutor:studio61:'))")
    assert not errors,errors
    print('PASS studio, private fields, revision conflict, rights, new review, mobile and resource import',flush=True)


if __name__=='__main__':
    with app_session() as session:run(*session)
