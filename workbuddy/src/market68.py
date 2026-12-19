"""One signed Git-backed catalogue, per-learner snapshots in the existing family DB."""
import zlib, base64, io, json, time, urllib.request, uuid, zipfile, threading
from contextlib import closing
from fastapi import HTTPException, Request
import family47
from catalog68 import REPO, LIMIT, version, verify, relative, entry, parse_app, canonical, verify_grant, require

BASE='https://raw.githubusercontent.com/'+REPO+'/main/'
MAX=1048576
gate=threading.BoundedSemaphore(3)

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**kw):return None

def download(path,limit):
    if not gate.acquire(False):raise HTTPException(429,'还有下载未完成，请稍后重试。')
    try:
        req=urllib.request.Request(BASE+path,headers={'User-Agent':'FamilyDesk-Market/1','Cache-Control':'no-cache'})
        try:
            with urllib.request.build_opener(NoRedirect()).open(req,timeout=14) as res:
                require(res.status==200,'下载失败')
                data=res.read(limit+1)
        except (OSError,TimeoutError) as exc:
            raise HTTPException(503,'暂时连不上 GitHub。可重试、安装离线包或继续用已装应用。') from exc
        require(0<len(data)<=limit,'仓库文件大小异常')
        return data
    finally:gate.release()

def binding(c,scope,ident):
    row=c.execute('select code from market68_keys where learner=? and app=?',(scope,ident)).fetchone()
    return row[0] if row else None

def describe(blob):
    if blob.startswith(b'FD68:'):
        item=json.loads(blob[5:])
        return dict(item['meta'],expires=item['grant']['data']['expires'])
    return entry(blob)

def validate_install(c,scope,blob):
    if not blob.startswith(b'FD68:'):return blob
    item=json.loads(blob[5:])
    meta=item['meta']
    data=base64.b64decode(item['raw'],validate=True)
    grant=verify_grant(meta,data,item['grant'])
    if grant['binding']!=binding(c,scope,meta['id']):
        raise HTTPException(403,'授权不匹配，请核对本机档案与应用授权码。')
    if grant['start']>time.time()+60 or (grant['expires'] and time.time()>=grant['expires']):
        raise HTTPException(403,'授权尚未生效或已经到期。请联系开发者并检查本机时间。')
    return data

def unpack(blob):
    require(isinstance(blob,str) and len(blob)<=1700000,'请选择小于 1.2 MB 的市场 ZIP')
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(blob,validate=True))) as z:
        names=sorted(z.namelist())
        require(names in (['app.json','catalog.json'],['app.json','catalog.json','license.json']),'只接受完整市场包')
        def part(name,limit):
            info=z.getinfo(name)
            require(info.file_size<=limit and info.compress_type in (0,8) and not info.flag_bits&1,'压缩包格式不支持')
            with z.open(name) as f: raw=f.read(limit+1)
            require(len(raw)<=limit,'离线包过大')
            return raw
        signed=part('catalog.json',MAX)
        data=part('app.json',LIMIT)
        grant=json.loads(part('license.json',4096)) if len(names)==3 else None
    catalog=verify(json.loads(signed))
    app=parse_app(data)
    if len(names)==3:
        meta=next((x for x in catalog['apps'] if x['id']==app['id'] and x['version']==app['version'] and 'offer' in x),None)
        require(meta,'无直售条目')
        verify_grant(meta,data,grant)
        return b'FD68:'+canonical(dict(meta=meta,grant=grant,raw=base64.b64encode(data).decode())),signed
    require(entry(data) in catalog['apps'],'内容与目录签名不符')
    return data,signed


def catalogue(c):
    row=c.execute('select payload,checked from market68_catalog where id=1').fetchone()
    if not row:
        from seed68 import CATALOG
        return verify(json.loads(CATALOG)),0
    return verify(json.loads(row[0])),row[1]

def signed_bytes(c):
    from seed68 import CATALOG
    row=c.execute('select payload from market68_catalog').fetchone()
    return row[0] if row else CATALOG

def stored(c,scope,app_id):
    return c.execute('select current,previous,stamp from market68_installs where learner=? and app=?',(scope,app_id)).fetchone()

def state(c,scope):
    index,checked=catalogue(c)
    items=[]
    for ident,raw,prev,stamp in c.execute('select app,current,previous,stamp from market68_installs where learner=? order by rowid desc',(scope,)):
        info=describe(raw)
        items.append(dict(info,previous=describe(prev)['version'] if prev else None,stamp=stamp))
    return dict(installed=items,checked=checked,revision=index['revision'],apps=index['apps'])

def install(core):
    with closing(core.con()) as c,c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS market68_catalog(id INTEGER PRIMARY KEY CHECK(id=1),payload BLOB NOT NULL, checked INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS market68_keys(learner TEXT NOT NULL,app TEXT NOT NULL,code TEXT NOT NULL,PRIMARY KEY(learner,app));
        CREATE TABLE IF NOT EXISTS market68_installs(learner TEXT NOT NULL,app TEXT NOT NULL,current BLOB NOT NULL,previous BLOB,stamp TEXT NOT NULL,PRIMARY KEY(learner,app));
        """)
    @core.app.post('/api/market68')
    def market68(data:dict,request:Request):
        try:return handle(core,data,request.headers.get('x-learner'))
        except (ValueError,KeyError,TypeError,OverflowError,RecursionError,zipfile.BadZipFile,zlib.error,RuntimeError,EOFError) as exc:
            raise HTTPException(422,'校验失败，请重新获取目录或检查包的格式、签名与内容。') from exc

def handle(core,d,kid):
    action=d.get('action')
    ident=d.get('id','')
    pin=d.get('pin','')
    require(isinstance(d.get('file',''),str) and len(d.get('file',''))<=1700000,'文件大小异常')
    require(kid and isinstance(pin,str) and len(pin)<=24 and isinstance(ident,str),'档案或参数缺失')
    with closing(core.con()) as c,c:
        c.execute('begin immediate' if action=='authorize' else 'begin')
        scope=family47.scope(c,kid)
        if action=='state':return state(c,scope)
        old=stored(c,scope,ident)
        if action=='open':
            if not old:raise HTTPException(404,'请先安装应用。')
            return parse_app(validate_install(c,scope,old[0]))
        if action=='inspect':
            raw,_=unpack(d['file'])
            validate_install(c,scope,raw)
            return describe(raw)
        family47.parent(c,pin)
        if action=='preview':
            raw=base64.b64decode(d['file'],validate=True)
            return parse_app(raw)
        if action in ('install','authorize'):
            index,_=catalogue(c)
            meta=next((e for e in index['apps'] if e['id']==ident and e['version']==d.get('version')),None)
            require(meta and meta['sha256']==d.get('sha256'),'版本已变化')
            if action=='authorize':
                require('offer' in meta,'免费条目无需授权')
                c.execute('insert or ignore into market68_keys values(?,?,?)',(scope,ident,uuid.uuid4().hex))
                return dict(code=binding(c,scope,ident))
            require('offer' not in meta,'开发者直售，请安装授权包')
        if action=='export':
            require(old and not old[0].startswith(b'FD68:'),'直售内容不可导出')
            index,_=catalogue(c)
            require(old and entry(old[0]) in index['apps'],'请先更新目录')
            out=io.BytesIO()
            with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
                z.writestr('catalog.json',signed_bytes(c))
                z.writestr('app.json',old[0])
            return {'file':base64.b64encode(out.getvalue()).decode(),'name':ident+'-'+entry(old[0])['version']+'.zip'}
    # Network and archive work never hold a write transaction.
    if action=='refresh':
        signed=download('catalog.json',MAX)
        catalog=verify(json.loads(signed))
    elif action=='install':
        raw=download(relative(meta),LIMIT)
        require(entry(raw)==meta,'内容校验失败')
    elif action=='local':
        raw,signed=unpack(d['file'])
        meta=describe(raw)
        require(meta['id']==ident and meta['sha256']==d.get('sha256'),'离线包已变化')
    elif action not in ('rollback','remove'):
        raise HTTPException(400,'不支持的操作')
    with closing(core.con()) as c,c:
        c.execute('begin immediate')
        scope=family47.scope(c,kid)
        family47.parent(c,pin)
        index,_=catalogue(c)
        if action=='refresh':
            require(catalog['revision']>index['revision'] or index==catalog,'目录版本过旧')
            c.execute('insert or replace into market68_catalog values(1,?,?)',(signed,int(time.time()*1000)))
        else:
            old=stored(c,scope,ident)
            if d.get('stamp','')!=(old[2] if old else ''):raise HTTPException(409,'另一窗口已变更应用，请刷新后重试。')
            if action=='remove':
                require(old,'没有安装此项')
                c.execute('delete from market68_installs where learner=? and app=?',(scope,ident))
            else:
                if action=='rollback':
                    require(old and old[1],'暂无可恢复的版本')
                    raw=old[1]
                    validate_install(c,scope,raw)
                else:
                    if action=='install':require(meta in index['apps'],'请刷新目录')
                    validate_install(c,scope,raw)
                    if old:
                        before=describe(old[0])
                        renew=meta['sha256']==before['sha256'] and before.get('expires') and meta.get('expires',0)>before['expires']
                        if not renew and version(meta['version'])<=version(before['version']):
                            raise HTTPException(409,'已安装同版或新版，请用版本回退。')
                        if renew:old=(old[1],None,None)
                c.execute('insert or replace into market68_installs values(?,?,?,?,?)',
                          (scope,ident,raw,old[0] if old else None,uuid.uuid4().hex))
        return state(c,scope)
