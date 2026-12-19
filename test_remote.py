"""Push-to-talk tests with a real browser, synthetic audio and no hardware access."""
import sys
from playwright.sync_api import expect
from test_recovery import app_session
from test_wake import play


def check_page(p, shot=None):
    p.wait_for_selector('#mic23')
    if p.locator('#consent29[open]').count():
        p.click('#consent29 [data-save]')
    p.evaluate("()=>openPath13('hardware')")
    p.click('#openRemote73')
    p.wait_for_selector('#remote72')
    p.evaluate("""()=>{
        window.tracks72=[]
        const ctx=new AudioContext()
        const dest=ctx.createMediaStreamDestination()
        const src=ctx.createOscillator()
        src.connect(dest);src.start()
        window.audioTest67=ctx;window.input67=dest;window.generator72=src
        window.late=false;window.deny=false
        navigator.mediaDevices.getUserMedia=async()=>{
            if(deny)throw new DOMException('blocked','NotAllowedError')
            const s=dest.stream.clone()
            tracks72.push(s.getTracks()[0])
            if(late)await new Promise(resolve=>window.releaseMic=resolve)
            return s
        }
    }""")
    calls=[]
    def result(r):
        calls.append(len(r.request.post_data_buffer))
        r.fulfill(json={'text':'打开错题本。'})
    for url in ('**/api/listen40','**/api/speech'):
        p.route(url,result)
    if shot:
        for width in [1366,360]:
            p.set_viewport_size({'width':width,'height':900})
            p.wait_for_timeout(240)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            shot(p,width)
        p.set_viewport_size({'width':1366,'height':820})
    p.keyboard.press('F5')
    expect(p.locator('#info72')).to_contain_text('按下和松开')
    assert p.evaluate('tracks72.length')==0
    p.click('#power72')
    expect(p.locator('#power72')).to_have_attribute('aria-pressed','true')
    p.fill('#trial72','先。')
    p.locator('#trial72').evaluate('(f)=>f.setSelectionRange(1,1)')
    p.keyboard.down('F5')
    expect(p.locator('#speech23 p')).to_contain_text('正在听')
    p.keyboard.down('F5')
    p.wait_for_timeout(480)
    p.keyboard.up('F5')
    expect(p.locator('#speech23 textarea')).to_have_value('打开错题本。')
    assert len(calls)==1 and calls[0]>100 and p.evaluate('tracks72.length===1&&tracks72[0].readyState==="ended"')
    expect(p.locator('#trial72')).to_have_value('先。')
    p.click('#put23')
    expect(p.locator('#trial72')).to_have_value('先打开错题本。。')
    assert p.evaluate('location.hash')=='#remote72'
    p.keyboard.down('F5')
    expect(p.locator('#speech23 p')).to_contain_text('正在听')
    p.wait_for_timeout(310)
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    p.keyboard.up('F5')
    expect(p.locator('#speech23')).to_have_count(0)
    p.evaluate('window.late=true')
    p.keyboard.down('F5')
    p.wait_for_function('!!window.releaseMic')
    p.keyboard.up('F5')
    p.evaluate('window.late=false;releaseMic()')
    p.wait_for_function("tracks72.every(x=>x.readyState==='ended')")
    assert len(calls)==1
    p.evaluate('window.deny=true')
    p.keyboard.down('F5')
    expect(p.locator('#speech23 p')).to_contain_text('权限')
    p.keyboard.up('F5')
    p.keyboard.press('Escape')
    p.evaluate('window.deny=false')
    p.click('#learn72')
    p.keyboard.press('F8')
    expect(p.locator('#key72')).to_have_text('F8')
    expect(p.locator('#power72')).to_have_attribute('aria-pressed','false')
    p.click('#reset72')
    p.click('#power72')
    p.click('#back72')
    p.wait_for_function("location.hash==='#hardware'")
    p.wait_for_timeout(250)
    p.keyboard.down('F5')
    expect(p.locator('#speech23 p')).to_contain_text('正在听')
    p.wait_for_timeout(510)
    p.keyboard.up('F5')
    p.wait_for_function("location.hash==='#errors'")
    assert len(calls)==2
    if p.locator('#consent29[open]').count():
        p.click('#consent29 [data-save]')
    p.evaluate("()=>{generator72.stop();openPath13('apps')}")
    p.wait_for_function("location.hash==='#apps'")
    p.wait_for_timeout(250)
    p.keyboard.down('F5')
    expect(p.locator('#speech23 p')).to_contain_text('正在听')
    play(p,'command')
    p.wait_for_timeout(2450)
    p.keyboard.up('F5')
    p.wait_for_function("location.hash==='#errors'",timeout=9000)
    assert len(calls)==2, 'Short commands should bypass general dictation'
    p.evaluate("openPath13('remote72')")
    p.wait_for_selector('#power72')
    p.reload()
    expect(p.locator('#power72')).to_have_attribute('aria-pressed','false')


def run():
    with app_session() as (url,ctx):
        base=url.split('/coach')[0].rstrip('/')
        r=ctx.request.post(base+'/api/family47',headers={'Origin':base,'X-Tutor':'local','X-Learner':'main'},
            data=dict(action='setup',record=dict(name='同学甲',grade='七年级',subject47='地理'),term='上学期',consent=True))
        assert r.ok,r.status
        p=ctx.new_page()
        p.set_default_timeout(7500)
        issues=[]
        p.on('pageerror',lambda e:issues.append(str(e)[:140]))
        p.goto(url+'#apps')
        check_page(p)
        assert not issues,issues
        print('PASS push-to-talk','WorkBuddy' if '--wb' in sys.argv else 'local')


if __name__=='__main__':
    run()
