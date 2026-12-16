"""Run using the bundled kit interpreter. All data is temporary."""
from pathlib import Path
import tempfile,sys,json,socket,subprocess,time,urllib.request,urllib.error,sqlite3
from contextlib import closing

def server(db,port):
    import curriculum,uvicorn
    from fastapi import FastAPI
    class Core:
        app=FastAPI()
        ROOT=Path(__file__).parent
        ORIGIN='http://127.0.0.1:'+port
        @staticmethod
        def con():
            c=sqlite3.connect(db);c.row_factory=sqlite3.Row;return c
    with closing(Core.con()) as c:
        c.execute('create table wb_steps(id text primary key,title text,day text,task text,minutes integer,target text,state text)')
    curriculum.install(Core)
    from fastapi.responses import HTMLResponse
    @Core.app.get('/coach')
    def host():
        return HTMLResponse('<meta charset="utf-8"><style>body{margin:0}iframe{border:0;width:100%;height:100vh}</style><iframe id="wbFrame" src="/curriculum"></iframe>')
    uvicorn.run(Core.app,host="127.0.0.1",port=int(port),log_level="warning")

if __name__=='__main__':
    if len(sys.argv)==3:server(*sys.argv[1:]);sys.exit()
    with tempfile.TemporaryDirectory() as d:
        db=Path(d)/'test.db'
        with socket.socket() as s:
            s.bind(('127.0.0.1',0));port=str(s.getsockname()[1])
        p=subprocess.Popen([sys.executable,__file__,str(db),port])
        origin='http://127.0.0.1:'+port
        host=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        def call(name,expect=200,headers=True,**args):
            h={'content-type':'application/json'}
            if headers:h.update({'origin':origin,'X-Tutor':'local'})
            req=urllib.request.Request(origin+'/api/curriculum',data=json.dumps(dict(name=name,args=args)).encode(),headers=h)
            try:r=host.open(req)
            except urllib.error.HTTPError as exc:r=exc
            assert r.code==expect,(name,r.code,r.read())
            return json.load(r)
        try:
            for _ in range(60):
                try:
                    host.open(origin+'/curriculum').close()
                    break
                except OSError:time.sleep(.1)
            call('list_courses',headers=False,expect=403,subject='全部')
            data=dict(subject='数学',grade='七年级',title='数学七上',outline='# 有理数\n正数与负数\n数轴\n代数式|字母表示数')
            a=call('create_course',**data)
            assert a['total']==3 and call('create_course',**data)['cached']
            assert len(call('list_courses',subject='数学'))==1
            cid=a['course']
            uid=call('course_progress',course=cid)['next']['unit']
            call('open_unit',unit=uid,expect=422)
            t=dict(question='最小的是？',options=['1','0','-1','-3'],key='D',explain='负数比零小')
            q=dict(unit=uid,notes='数轴左侧的数更小',items=[t,dict(t,question='最大的是？',key='A')])
            call('prepare_unit',**q)
            for key,passed in [('B',False),('A',False),('D',True)]:
                x=call('open_unit',unit=uid)
                assert 'key' not in x and 'explain' not in x
                ticket=x['ticket']
                assert call('open_unit',unit=uid)['ticket']==ticket
                assert call('submit_unit',ticket=ticket,answer=key)['passed']==passed
                call('submit_unit',ticket=ticket,answer=key,expect=422)
            call('prepare_unit',expect=422,**q)
            assert call('course_progress',course=cid)['mastered']==1
            with closing(sqlite3.connect(db)) as c:
                assert c.execute('select count(*) from wb_unit_events').fetchone()[0]==3
                assert c.execute('select count(*) from wb_steps').fetchone()[0]==1
            browser=Path(sys.executable)
            if browser.exists():
                subprocess.run([browser,'-c',"""from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport=dict(width=390,height=840))
 page.set_default_timeout(4000)
 errors=[]
 page.on('pageerror',lambda err:errors.append(str(err)))
 page.goto(sys.argv[1]+'/curriculum')
 host=page
 page=host.frame_locator('#wbFrame')
 page.get_by_text('正数与负数',exact=False).first.wait_for()
 assert host.evaluate('document.documentElement.scrollWidth<=390')
 assert page.locator('body').evaluate('e=>e.scrollWidth<=390')
 page.get_by_text('复测',exact=True).first.click()
 page.locator('.option').first.click()
 page.get_by_text('提交答案',exact=True).click()
 page.get_by_text('回答正确',exact=True).wait_for()
 assert not errors,errors
 b.close()
""",origin],check=True)
            print('curriculum PASS')
        finally:p.terminate();p.wait()
