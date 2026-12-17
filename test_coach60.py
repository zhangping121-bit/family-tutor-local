from test_recovery import app_session
import sys
with app_session() as (url,ctx):
    base=url.split('/coach')[0].rstrip('/')
    h={'Origin':base,'X-Tutor':'local','X-Learner':'main'}
    assert ctx.request.post(base+'/api/family47',data=dict(action='setup',record={'name':'甲','grade':'七年级','subject47':'数学','edition':'华东师大版'},term='上学期',consent=True),headers=h).ok
    p=ctx.new_page()
    p.on('pageerror',lambda e: print(str(e)[:240],flush=True))
    p.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None)
    p.set_default_timeout(5500)
    p.goto(url+'#dashboard')
    p.wait_for_selector('#nav [aria-label="学科资料"]')
    p.wait_for_timeout(600)
    p.keyboard.press('Escape')
    assert not p.locator('#home60,#launch60').count()
    p.click('#nav [aria-label="应用中心"]')
    p.locator('#root [data-tool=coach60]').wait_for()
    p.evaluate("openCoach60('base')")
    if p.locator('#consent29 [data-save]').is_visible():p.click('#consent29 [data-save]')
    p.wait_for_selector('#ans60')
    p.fill('#ans60','9')
    p.click('#check60')
    p.wait_for_selector('#reply60:not(:empty)')
    assert '剩 8' not in p.inner_text('#lesson60')
    for i in range(5):
        assert not p.is_visible('#show60')
        p.click('#hint60')
    p.click('#show60')
    assert '剩 8' in p.inner_text('#lesson60')
    p.fill('#tell60','因为已知两数的和，所以用减法求另一个数')
    p.click('#teach60')
    p.click('#next60')
    p.fill('#ans60','15')
    p.click('#check60')
    p.wait_for_selector('#next60')
    p.set_viewport_size(dict(width=390,height=844))
    p.screenshot(path='build/phone60.png')
    assert p.eval_on_selector('#coach60','e=>e.scrollWidth<=e.clientWidth+1')
    if '--photo' in sys.argv:
        from PIL import Image, ImageDraw
        import io,time
        pic=Image.new('RGB',(360,100),'white')
        ImageDraw.Draw(pic).text((12,15),'3x + 5 = 17',font_size=44,fill='black')
        buf=io.BytesIO()
        pic.save(buf,'JPEG')
        p.click('#ai60 summary')
        p.set_input_files('#file60',dict(name='test.jpg',mimeType='image/jpeg',buffer=buf.getvalue()))
        p.wait_for_selector('#photo60')
        p.fill('#custom60','请复述图中方程，然后只问第一步。')
        p.click('#ask60')
        p.wait_for_selector('#chat60:not(:empty)',timeout=120000)
        print(p.inner_text('#chat60'),flush=True)
        assert '17' in p.inner_text('#chat60')
    p.click('#parent60')
    p.wait_for_selector('#compare60')
    print('PASS hint, transfer, parent, phone')
    if '--models' in sys.argv:
        p.click('#compare60')
        p.wait_for_function("document.querySelector('#scores60').innerText.split('需复核').length===3",timeout=170000)
        print(p.inner_text('#scores60'))
    if '--photo' in sys.argv or '--models' in sys.argv:
        import time
        ctx.request.post(base+'/api/quit',data={},headers=h)
        time.sleep(2)
