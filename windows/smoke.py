import subprocess as sp,os,sys,time,json,tempfile,urllib.request as u,sqlite3
from pathlib import Path
base=Path(sys.argv[1]).resolve()
out=Path(tempfile.mkdtemp(dir=base.parent))
print(out,flush=True)
port='19764'
origin='http://127.0.0.1:'+port
def req(path,post=None):
    r=u.Request(origin+path,data=json.dumps({} if post is True else post).encode() if post is not None else None,headers={'Origin':origin,'X-Tutor':'local','Content-Type':'application/json'})
    with u.build_opener(u.ProxyHandler({})).open(r,timeout=8) as response:
        return response.read() if response.headers.get_content_type()=='image/jpeg' else json.load(response)
env=dict(os.environ,USERPROFILE=str(out),HOME=str(out),LOCALAPPDATA=str(out),APPDATA=str(out),TUTOR_PORT=port,TUTOR_DATA=str(out/'data'),TUTOR_NO_BROWSER='1',JT_BUILD='test',FD_PHONE_TEST='1')
p=sp.Popen([base/'engine/FamilyTutor.exe'],env=env,cwd=base/'engine',creationflags=sp.CREATE_NO_WINDOW)
try:
    for _ in range(100):
        try:health=req('/api/health');break
        except OSError:time.sleep(.3)
    assert health['desktopBuild']=='test',health
    for mode in ['local','workbuddy']:
        profile=out/mode
        win=sp.Popen([base/'Desk.exe','--smoke',profile,port,'--'+mode],env=env,cwd=base,creationflags=sp.CREATE_NO_WINDOW)
        try:
            time.sleep(2)
            assert req('/api/quit',True)==False,'busy window was not protected'
            assert win.wait(25)==0
            print(mode,(profile/'result.txt').read_text('utf8'),flush=True)
            assert (profile/'screen.png').stat().st_size>15000
        finally:
            if win.poll() is None:win.kill()
    import base64,cv2,numpy as np
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='msedge',headless=True)
        a,b=[browser.new_page() for i in range(2)]
        a.goto(origin+'/');b.goto(origin+'/coach')
        for page,other,name,grade in [(a,b,'测试甲','七年级'),(b,a,'测试乙','高二')]:
            page.evaluate("""async data=>{let r=await fetch('/api/family47',{method:'POST',headers:{'X-Tutor':'local','Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error(await r.text())}""",dict(action='setup',consent=True,record=dict(name=name,grade=grade)))
            assert name in other.evaluate("async()=>await (await fetch('/api/family47')).text()")
        for size in [320,390,820,1440]:
            a.set_viewport_size(dict(width=size,height=850))
            a.wait_for_timeout(320)
            a.screenshot(path=str(out/(str(size)+'.png')))
            print(size,a.evaluate('document.documentElement.scrollWidth'))
        assert req('/api/quit',True)==False
        browser.close()
    time.sleep(1)
    req('/api/phone53/start',dict(ip='127.0.0.1',trusted=True))
    assert req('/api/quit',True)==False
    st=req('/api/phone53/state')
    qr=cv2.imdecode(np.frombuffer(base64.b64decode(st['qr'].split(',')[1]),np.uint8),0)
    link=cv2.QRCodeDetector().detectAndDecode(qr)[0]
    url,ticket=link.split('/#')
    assert url==st['url']
    def mobile(route,key,data=b'{}'):
        r=u.Request(url+route,data=data,headers={'Origin':url,'X-Session':key,'Content-Type':'image/png' if route=='/photo' else 'application/json'})
        return json.load(u.build_opener(u.ProxyHandler({})).open(r,timeout=5))
    token=mobile('/join',ticket)['token']
    mobile('/photo',token,(out/'320.png').read_bytes())
    photo=req('/api/phone53/state')['photos'][0]
    assert req('/api/phone53/photo',dict(id=photo)).startswith(b'\xff\xd8')
    req('/api/phone53/stop',{})
    print('cross-entry write/read + browser guard + QR upload OK')
    print('quit',req('/api/quit',True))
    p.wait(12)
finally:
    if p.poll() is None:p.kill()
