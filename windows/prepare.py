"""Build from the reviewed public export only. Keep developer data out of the package."""
import sys,shutil
from pathlib import Path
src,out=map(Path,sys.argv[1:])
w=src/'workbuddy'
engine=out/'source/workbuddy/src'
shutil.copytree(w/'src',engine,ignore=shutil.ignore_patterns('build','dist','__pycache__'),dirs_exist_ok=True)
def edit(name,old,new):
    f=engine/name
    t=f.read_text('utf-8-sig')
    assert t.count(old)==1,old
    f.write_text(t.replace(old,new),'utf-8')
edit('phone53.py','    sessions={}','    sessions={}\n    core.phone_sessions=sessions')
edit('portable.py',"    @app.app.post('/api/quit')",'''    import extensions
    from fastapi import WebSocket
    clients=set()
    active=set()
    @app.app.websocket('/desktop/session')
    async def session(ws:WebSocket):
        if ws.headers.get("origin")!=app.ORIGIN or server.should_exit:
            return await ws.close()
        await ws.accept()
        clients.add(ws)
        try:
            while True: await ws.receive_text()
        except Exception: pass
        finally: clients.discard(ws)
    @app.app.middleware("http")
    async def track(req,nxt):
        if server.should_exit:return app.Response(status_code=503)
        active.add(req)
        try:return await nxt(req)
        finally:active.discard(req)
    @app.app.post('/api/quit')''')
edit('portable.py','        server.should_exit = True','''        extensions.expire()
        if (clients or len(active)>1 or getattr(app,"phone_sessions",{})
            or any(s.get("tab") or s.get("pending") for s in extensions.sessions.values())
            or app.worker_status not in ("off","idle")):return False
        server.should_exit = True''')
edit('native_ui.py',"    return Response(html,media_type='text/html',headers=",'''    html=html.replace("</body>", """<script>
    (()=>{let ws; function connect(){ws=new WebSocket("ws://"+location.host+"/desktop/session");ws.onclose=()=>setTimeout(connect,3000)} connect()})();
    </script></body>""")
    return Response(html,media_type='text/html',headers=''')
edit('tutor_server.py',"'expert':'1.3.9'", "'desktopBuild':os.getenv('JT_BUILD'),'expert':'1.3.9'")
shutil.copy2(src/'SEGNO-LICENSE.txt',out/'source')
edit('portable.py','    def stop():','    async def stop():')
edit('tutor_server.py',"VERSION=RELEASES[0]['version']", 'VERSION='+repr(__import__('os').environ['JT_VERSION']))
plugin=(w/'setupwb.py').read_text('utf-8-sig').split("if __name__==")[0]
i=plugin.index(' with zipfile.ZipFile(')
j=plugin.index(" expert=dest/'expert'",i)
plugin=plugin[:i]+""" source=Path(sys.executable).parent
 dest.mkdir(parents=True,exist_ok=True)
 shutil.copytree(source/'expert',dest/'expert',dirs_exist_ok=True)
 (dest/'app').mkdir(exist_ok=True)
 shutil.copy2(source/'engine/TutorBridge.exe',dest/'app/TutorBridge.exe')
"""+plugin[j:]
plugin=plugin.split(' if not test:')[0]+' return full\n'
(out/'register_wb.py').write_text(plugin,'utf8')
# bundle.py includes only the files declared in the published expert manifest.
shutil.copy2(w/'bundle.py',engine.parent)
shutil.copytree(w/'family-tutor-wb',engine.parent/'family-tutor-wb')
