"""Bind a local FamilyTutor installation to the WorkBuddy workbench on this PC only."""
from pathlib import Path
from http.client import HTTPConnection,HTTPException as HTTPError
from fastapi import Request,HTTPException
from fastapi.responses import Response,FileResponse,StreamingResponse
from starlette.concurrency import run_in_threadpool
from starlette.background import BackgroundTask
import json,hashlib,re,subprocess,threading,os,time,io,sys
import native_paper,shutil
ROOT=None
PAPER=None
SHARED=False
NATIVE_DB=None
MODEL=''
ASSETS={}
PROFILE={}
def verified_db(db):
    """Only the installed app's default library may start its services. Never import its server."""
    if not SHARED or not ROOT:return False
    try:
        source=(ROOT/'tutor_server.py').read_text('utf-8-sig')
        directory=re.search(r"""(?m)^DATA\s*=\s*Path\(os\.getenv\(['"]TUTOR_DATA['"],\s*['"]([^'"\r\n]+)['"]\)\)\s*$""",source)
        name=re.search(r"""(?m)^DB\s*=\s*DATA\s*/\s*['"]([^/'"\\\r\n]+)['"]\s*$""",source)
        if not directory or not name:return False
        expected=Path(directory[1])/name[1]
        return expected.is_absolute() and expected==db.resolve(strict=True)==Path(PROFILE['shared']).resolve(strict=True)
    except (OSError,ValueError,KeyError,RuntimeError):return False

def standard_pair(home, db):
    """Only the two default Windows directories participate in automatic pairing."""
    home, db = Path(home), Path(db)
    root = Path.home()
    if home != root/'.family-tutor-wb' or db != root/'.family-tutor-local'/'家庭辅导.sqlite3':
        return False
    if (home/db.name).exists() or (home/'native-profile.json').exists():
        return False
    return (not db.is_symlink() and db.parent.resolve() == root.resolve()/'.family-tutor-local'
            and home.resolve() == root.resolve()/'.family-tutor-wb')


def configure(home):
    global ROOT,PAPER,PROFILE,SHARED,MODEL,NATIVE_DB
    ROOT=PAPER=NATIVE_DB=None
    PROFILE={};SHARED=False;MODEL='';ASSETS.clear()
    cfg=home/'native-profile.json'
    if not cfg.exists():
        # New standard Windows installs use one SQLite library. Never redirect an
        # existing expert library, a custom data path or an explicit pairing.
        legacy=home/'家庭辅导.sqlite3'
        shared = Path.home()/'.family-tutor-local'/legacy.name
        if standard_pair(home, shared):
            shared.parent.mkdir(parents=True,exist_ok=True)
            return home,shared
        return home,legacy
    PROFILE=json.loads(cfg.read_text('utf-8-sig'))
    ROOT=Path(PROFILE['root']).resolve()
    direct=PROFILE.get('shared')
    SHARED=bool(direct)
    data=home/('原版共用' if SHARED else '个人课程库')
    db=Path(direct) if SHARED else data/'家庭辅导.sqlite3'
    if not db.is_file():raise RuntimeError('未找到个人课程库，请检查磁盘与接入配置。')
    if verified_db(db):NATIVE_DB=db.resolve(strict=True)
    data.mkdir(exist_ok=True)
    PAPER=native_paper.load(ROOT)
    if not PAPER:raise RuntimeError('自用版教材不可用，请检查个人安装目录。')
    if not SHARED:
        import native_model
        MODEL=native_model.available(ROOT)
    return data,db

def paired(db):
    return bool(SHARED and ROOT and NATIVE_DB and db==NATIVE_DB and Path(PROFILE.get('shared',''))==db)

def builtin_id(files,keys):
    if not PAPER or len(files)!=1 or hashlib.sha256(files[0][1]).hexdigest()!=PAPER['id']:return
    if keys:
        key=ROOT/'1.pdf'
        if len(keys)!=1 or not key.is_file() or hashlib.sha256(keys[0][1]).digest()!=hashlib.sha256(key.read_bytes()).digest():return
    return PAPER['id']

def profiles():
    p=ROOT/'course-profiles.json'
    if not p.exists():return {}
    try:
        cfg=json.loads(p.read_text('utf-8-sig'))
        kinds={'客观','简答','证明','口述','写作','翻译','实验','编程'}
        if not isinstance(cfg,dict):raise ValueError
        for item in cfg.values():
            if not isinstance(item,dict) or not item or not set(item)<=kinds:raise ValueError
            if any(type(x)!=int or x<0 for x in item.values()) or not 1<=sum(item.values())<=100:raise ValueError
        return cfg
    except (OSError,ValueError) as e:
        raise HTTPException(400,'请检查 course-profiles.json，每科题量须为 1 到 100 的整数，单项可为 0。') from e

_OCR=r'''
import sys, io, json
sys.path.insert(0,sys.argv[1])
from PIL import Image
from rapidocr import RapidOCR
im=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
engine=RapidOCR(params={'EngineConfig.onnxruntime.intra_op_num_threads':3,'EngineConfig.onnxruntime.inter_op_num_threads':1})
r=engine(im,use_cls=False)
rows=[] if not r.txts else [(float(min(box[:,1])/im.height),float(min(box[:,0])/im.width),s) for box,s in zip(r.boxes,r.txts)]
print(json.dumps(rows,allow_nan=False))
'''
_spawn_lock=threading.Lock()
def _spawn(args,**kwargs):
    env={k:v for k,v in os.environ.items() if not k.upper().startswith(('TUTOR_','_PYI_','PYTHON'))}
    frozen=getattr(sys,'frozen',False) and os.name=='nt'
    with _spawn_lock:
        if frozen:
            import ctypes
            ctypes.windll.kernel32.SetDllDirectoryW(None)
        try:
            return subprocess.Popen(args,env=env,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0),**kwargs)
        finally:
            if frozen:ctypes.windll.kernel32.SetDllDirectoryW(sys._MEIPASS)

def rapid_ocr(im,db):
    if not paired(db):return None
    base=ROOT.parent
    py=base/'env/Scripts/python.exe'
    if not py.is_file() or not py.resolve().is_relative_to(base):return None
    if not any((folder/'rapidocr/__init__.py').is_file() for folder in (base/'env/Lib/site-packages',base/'lib')):return None
    try:
        buf=io.BytesIO();im.save(buf,'PNG')
        with _spawn([str(py),'-I','-B','-X','utf8','-c',_OCR,str(base/'lib')],cwd=py.parent,
                    stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL) as proc:
            try:out,_=proc.communicate(buf.getvalue(),timeout=75)
            except subprocess.TimeoutExpired:
                proc.kill();proc.communicate();return None
            if proc.returncode:return None
        rows=json.loads(out.splitlines()[-1])
        return [(float(y),float(x),s) for y,x,s in rows if isinstance(s,str)]
    except (OSError,ValueError,TypeError,IndexError,subprocess.SubprocessError):return None

def embedded(b,n=None):
    if not PAPER or PAPER['id']!=b:return None
    if n is None:return PAPER
    return next((x for x in PAPER['items'] if x['n']==n),None)

def asset(name):
    if name not in ASSETS:
        p=(ROOT/name).resolve()
        if not p.is_relative_to(ROOT) or name not in PROFILE['hashes'] or not p.is_file():
            raise HTTPException(404,'原版资料未找到')
        data=p.read_bytes()
        if hashlib.sha256(data).hexdigest()!=PROFILE['hashes'][name]:
            raise HTTPException(409,'自用版已升级，需重新核对课程资源版本。')
        if name.endswith('.js'):
            for port in (17924,17925,17926):
                data=data.replace(('http://127.0.0.1:'+str(port)).encode(),('/local/'+str(port)).encode())
            data=data.replace(b'return {show,get preview(){return preview}}',b'return {show,handle,get preview(){return preview}}')
        data=data.replace('AI家教'.encode(),'家有同桌'.encode()).replace('AI 家教'.encode(),'家有同桌'.encode())
        ASSETS[name]=data
    return ASSETS[name]

def page(core):
    if ROOT:html=asset('assets40/shell.html').decode('utf-8-sig')
    else:html=(core.ROOT/'workbench.html').read_text('utf8')
    if '/learning-packs.js' not in html:html=html.replace('</body>','<script src="/learning-packs.js"></script></body>')
    # A linked library can supply an older verified shell. Load the packaged
    # map there too, without touching the library's files or asset hashes.
    for script in ('math7-core.js','math7.js'):
        if f'/{script}' not in html:
            html=html.replace('</body>',f'<script src="/{script}"></script></body>')
    mode='原版共用' if SHARED else '独立副本' if ROOT else '本机版'
    if ROOT:html=html.replace('http://127.0.0.1:17923/',core.ORIGIN+'/')
    html=html.replace('<body>','<link rel="stylesheet" href="/buddy-nav.css"><body>',1)
    html=html.replace('</body>',f'<script src="/buddy-nav.js" data-mode="{mode}"></script></body>')
    return Response(html,media_type='text/html',headers={'Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(self), microphone=(self), geolocation=()'})

def _service(port,app):
    c=HTTPConnection('127.0.0.1',port,timeout=1)
    try:
        c.request('GET','/api/health' if port==17923 else '/health')
        response=c.getresponse()
        info=json.load(response)
        if response.status==200 and info.get('app')==app:return info
    except (OSError,HTTPError,ValueError,AttributeError):pass
    finally:c.close()
    return {}

def online():return bool(_service(17923,'WeiTutor5'))
def _ready():
    return online() and all(not (ROOT/script).is_file() or _service(port,app) for script,port,app in (
        ('ima22.py',17924,'family-ima-22'),('bridge23.py',17925,'family-bridge-23')))

def start_media(db):
    if not paired(db) or _ready():return
    python=ROOT.parent/'env/Scripts/pythonw.exe'
    if not python.is_file():return
    asset('launch.pyw')
    _spawn([str(python),str(ROOT/'launch.pyw'),'--no-browser'],cwd=ROOT)
    for i in range(45):
        time.sleep(.4)
        if _ready():return

def voice_port():
    info=_service(17923,'WeiTutor5')
    if info.get('voice40') or info.get('maintenance40'):return 17923
    c=HTTPConnection('127.0.0.1',17926,timeout=.5)
    try:c.connect();return 17926
    except OSError:return 17923
    finally:c.close()

# Only these routes of installed loopback services are part of the personal UI.
READ=r'/(?:api/(?:videos|video-status|video/[a-zA-Z0-9_-]{1,100}|personal(?:/[a-zA-Z0-9_-]+)?|jojo(?:/[a-zA-Z0-9_-]+)?|xy-scans/\d+|tv)|extra11/[\w-]+\.(?:jpg|png|mp3|txt|json|html)|legacy/(?:[0-5]|英语辅导素材/[\w-]+\.(?:pdf|mp3))|credits)'
def remote(method,path):

    if method=='GET' and re.fullmatch(READ,path):return 17923,path
    if method=='POST' and re.fullmatch(r'/api/(?:tv/[a-zA-Z0-9_-]+|jojo-source)',path):return 17923,path
    if method=='GET' and path=='/local/17925/health':return 17925,'/health'
    if method=='POST' and re.fullmatch('/local/(17924/ima|17925/(?:agent|micro|speech)|17926/api/listen40)',path):
        return int(path[7:12]),path[12:]
    return None
def forward(method,port,path,body,headers):
    from urllib.parse import quote
    c=HTTPConnection('127.0.0.1',port,timeout=90 if method=='POST' else 12)
    try:
        h={'Origin':'http://127.0.0.1:17923','X-Tutor':'local'}
        for k in ('range','content-type'):
            if k in headers:h[k]=headers[k]
        c.request(method,quote(path,safe='/'),body=body,headers=h)
        res=c.getresponse()
    except (HTTPError,OSError):
        c.close()
        return Response('{"detail":"请打开桌面 家有同桌，再刷新资料。"}',503,media_type='application/json')
    def close():res.close();c.close()
    def stream():
        try:
            while data:=res.read(262144):yield data
        finally:close()
    h={k:v for k,v in res.getheaders() if k.lower() in ('content-type','content-length','content-range','accept-ranges','content-disposition')}
    return StreamingResponse(stream(),status_code=res.status,headers=h,background=BackgroundTask(close))

async def intercept(req,core):
    if not ROOT:return
    if req.method=='POST' and req.url.path in ('/api/listen40','/local/17926/api/listen40'):
        route=await run_in_threadpool(voice_port),'/api/listen40'
    else:route=remote(req.method,req.url.path)
    if not route:return
    if req.url.path.startswith('/api/video/') and (core.DATA/'我的资料'/(req.url.path.split('/')[-1]+'.json')).is_file():return
    if req.method=='POST' and not 0<=int(req.headers.get('content-length','-1'))<=10000000:return Response(status_code=413)
    body=await req.body() if req.method=='POST' else None
    return await run_in_threadpool(forward,req.method,*route,body,req.headers)

def health(core,base):
    if SHARED:
        c=HTTPConnection('127.0.0.1',17923,timeout=1)
        try:
            c.request('GET','/api/health')
            native=json.load(c.getresponse())
            if native.get('app')=='WeiTutor5':
                base.update(model=native.get('model',''), worker=native.get('worker','off'),
                            voice40=native.get('voice40',False))
                base['drive']=core.DB.drive
                base['freeMB']=shutil.disk_usage(core.DB.parent).free//1048576
        except (OSError,HTTPError,ValueError,AttributeError):pass
        finally:c.close()
    return base

def status(core):
    import wb_backup
    if not ROOT:return dict(shared=core.DB.parent!=core.DATA,backup=wb_backup.latest(core),daily=getattr(core.app.state,"auto40","pending"))
    return dict(personal=True,shared=SHARED,backup=wb_backup.latest(core),maintenance40=True)

def install(core):
    @core.app.get('/coach')
    def coach():return page(core)
    @core.app.get('/buddy-nav.js')
    def nav():return FileResponse(core.ROOT/'buddy-nav.js',media_type='text/javascript')
    @core.app.get('/buddy-nav.css')
    def styles():return FileResponse(core.ROOT/'buddy-nav.css',media_type='text/css')
    if not ROOT:
        import wb_backup
        wb_backup.install_daily(core)
        return
    @core.app.get('/assets40/{name}')
    def js(name:str):
        if not re.fullmatch(r'[0-9a-f]{24}\.js',name):raise HTTPException(404)
        return Response(asset('assets40/'+name),media_type='text/javascript')
    core.app.get('/api/course-profiles')(profiles)
    import wb_backup
    wb_backup.install(core)
    @core.app.on_event('startup')
    def media():
        if paired(core.DB):threading.Thread(target=start_media,args=(core.DB,),daemon=True).start()
