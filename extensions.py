"""Optional routes for per-tab Agent pairing and local media."""
import os,time,asyncio,base64,subprocess,json,tempfile,secrets,sys,io,wave
from pathlib import Path
from fastapi import FastAPI,Request,HTTPException
from fastapi.responses import FileResponse
from starlette.concurrency import run_in_threadpool
from tutor_mcp import validate
import lessons, knowledge
ORIGIN=f"http://127.0.0.1:{int(os.getenv('TUTOR_PORT','17933'))}"
app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
sessions={}
now=time.monotonic
@app.post('/ima')
async def ima(req:Request):
    data=await body(req)
    try:
        return await run_in_threadpool(knowledge.dispatch,data)
    except knowledge.Problem as exc:
        return {'error':str(exc)}
    except Exception:
        return {'error':'请检查 Windows 配置与网络。'}

async def body(req,stdio=False):
    h=req.headers
    if stdio:
        if req.client.host!='127.0.0.1' or 'origin' in h or 'sec-fetch-site' in h or h.get('x-local-mcp')!='stdio':raise HTTPException(403)
    elif h.get('origin')!=ORIGIN or h.get('x-tutor')!='local':raise HTTPException(403)
    if h.get('content-type','').split(';')[0]!='application/json' or not 0<int(h.get('content-length','0'))<9_000_000:raise HTTPException(400)
    data=await req.json()
    if not isinstance(data,dict):raise HTTPException(400)
    return data
def expire():
    for key,s in list(sessions.items()):
        if now()-s['seen']>25 or now()-s['start']>8*3600:sessions.pop(key,None)
@app.get('/health')
def health():return {'app':'family-tools'}
@app.post('/stdio')
async def stdio(req:Request):
    data=await body(req,True)
    expire()
    action=data.get('action')
    if action=='register':
        if len(sessions)>=15:raise HTTPException(429)
        key=secrets.token_hex(32)
        sessions[key]=dict(ident=secrets.token_hex(8),name=str(data.get('client','Agent'))[:50],tab=None,start=now(),seen=now(),pending={})
        return dict(key=key)
    key=data.get('key')
    s=sessions.get(key)
    if not s:return {'error':'连接已断开，请重新连接。'}
    s['seen']=now()
    if action=='bye':sessions.pop(key,None);return {}
    if action=='ping':return {}
    if not s['tab']:return {'error':'请在 AI家教的「辅导工具」确认本次会话。'}
    tool,args=data.get('name'),data.get('args')
    if not validate(tool,args) or action!='call':raise HTTPException(400)
    if s['pending']:return {'error':'请等待上一次操作完成。'}
    token=secrets.token_hex(12)
    done=asyncio.get_running_loop().create_future()
    s['pending'][token]=dict(name=tool,args=args,done=done,picked=False)
    try:return await asyncio.wait_for(done,8)
    except asyncio.TimeoutError:return {'error':'操作未确认，请回到已授权的 AI家教 页面查看。'}
    finally:s['pending'].pop(token,None)
@app.post('/agent')
async def agent(req:Request):
    data=await body(req);expire()
    tab=data.get('tab')
    if not isinstance(tab,str) or len(tab)!=36:raise HTTPException(400)
    action=data.get('action')
    if action=='config':
        cfg={'mcpServers':{'family_tutor':{'type':'stdio','env':{'TUTOR_PORT':ORIGIN.split(':')[-1]},'command':sys.executable,'args':[str(Path(__file__).with_name('tutor_mcp.py'))]}}}
        return {'config':json.dumps(cfg,ensure_ascii=False,indent=2)}
    cmd=None
    for token,s in list(sessions.items()):
        if s['ident']==data.get('id'):
            if action=='accept' and not s['tab']:s['tab']=tab
            if action=='drop' or (action=='leave' and s['tab']==tab):
                sessions.pop(token,None)
                for task in s['pending'].values():
                    if not task['done'].done():task['done'].set_result({'error':'连接已断开'})
                continue
            if action=='reply' and s['tab']==tab:
                task=s['pending'].get(data.get('request'))
                if task and not task['done'].done():task['done'].set_result(data['result'])
        if action=='poll' and s['tab']==tab and not cmd:
            for k,t in s['pending'].items():
                if not t['picked'] and not t['done'].done():
                    cmd=dict(id=s['ident'],name=t['name'],args=t['args'],request=k)
                    t['picked']=True
                    break
    return dict(items=[dict(id=s['ident'],name=s['name'],active=bool(s['tab']),here=s['tab']==tab) for s in sessions.values()],command=cmd)
@app.post('/micro')
async def micro(req:Request):
    data=await body(req)
    try:
        r=await run_in_threadpool(lessons.request,data)
        return FileResponse(r,media_type='video/mp4') if isinstance(r,Path) else r
    except (ValueError,TypeError,KeyError):raise HTTPException(400)
RECOGNIZE=r"""
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$r=New-Object System.Speech.Recognition.SpeechRecognitionEngine([Globalization.CultureInfo]::GetCultureInfo('zh-CN'))
$r.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
$r.SetInputToWaveFile((Join-Path (Get-Location) 'dictation.wav'))
$parts=@()
try{while($null -ne ($line=$r.Recognize())){if($line.Text){$parts+=$line.Text}}}catch{if($parts.Count -eq 0){throw}}
$r.Dispose()
[IO.File]::WriteAllText((Join-Path (Get-Location) 'text.txt'),($parts -join '，'),[Text.Encoding]::UTF8)
"""
def recognize(data):
    with tempfile.TemporaryDirectory() as td:
        wd=Path(td)
        raw=base64.b64decode(data['pcm'],validate=True)
        if not 1600<len(raw)<=2_000_000 or len(raw)%2:raise ValueError()
        with wave.open(str(wd/'dictation.wav'),'wb') as f:
            f.setnchannels(1);f.setsampwidth(2);f.setframerate(16000);f.writeframes(raw)
        subprocess.run([str(Path(os.environ['SystemRoot'])/'System32/WindowsPowerShell/v1.0/powershell.exe'),'-NoProfile','-NonInteractive','-Command',RECOGNIZE],
                       stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,creationflags=subprocess.CREATE_NO_WINDOW,cwd=wd,timeout=40,check=True)
        return {'text':(wd/'text.txt').read_text('utf-8-sig')}
@app.post('/speech')
async def speech(req:Request):
    data=await body(req)
    try:return await run_in_threadpool(recognize,data)
    except Exception:return {'error':'未能使用本机中文听写，请检查 Windows 语音识别组件，或在输入框按 Win + H。'}
