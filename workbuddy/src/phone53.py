"""An opt-in, expiring LAN listener. Only a selected practice pack and a photo inbox are exposed."""
import hashlib, ipaddress, io, json, os, secrets, socket, sqlite3, threading, time
from contextlib import closing
from pathlib import Path
import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, Response
from PIL import Image, ImageOps
import family47 as family
from family47 import PACKS

MAX_IMAGE=10*1024**2
LAN=tuple(map(ipaddress.ip_network,['10.0.0.0/8','172.16.0.0/12','192.168.0.0/16']))

def interfaces():
    try:
        candidates=socket.gethostbyname_ex(socket.gethostname())[2]
    except OSError:
        candidates=[]
    return list(dict.fromkeys(ip for ip in candidates if any(ipaddress.ip_address(ip) in n for n in LAN)))

def jpeg(raw):
    try:
        with Image.open(io.BytesIO(raw),formats=['JPEG','PNG','WEBP']) as im:
            if im.width*im.height>24000000:raise ValueError()
            im.draft('RGB',(2400,2400))
            im.thumbnail((3000,3000))
            out=io.BytesIO()
            ImageOps.exif_transpose(im).convert('RGB').save(out,format='JPEG',quality=91)
            return out.getvalue()
    except Exception as e:
        raise HTTPException(422,'请重新选择清晰的照片，或先截屏。') from e

def install(core,parent):
    lock=threading.RLock()
    sessions={}
    listeners={}
    folder=core.DB.parent/'学习资源'
    test=os.getenv('TUTOR_DATA') and os.getenv('FD_PHONE_TEST')=='1'
    choices=lambda:['127.0.0.1'] if test else interfaces()
    clock=time.monotonic
    site=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
    page=Path(__file__).with_name('phone53.html').read_text('utf8')

    def pack(key):
        with closing(sqlite3.connect((folder/'index.sqlite3').as_uri()+'?mode=ro',uri=True)) as c:
            row=c.execute('select meta from packs where id=?',(key,)).fetchone()
        if not row or json.loads(row[0])['type']!='json':
            raise HTTPException(409,'练习包已卸载，请重新选择。')
        return json.loads(row[0])

    def prune():
        for user,x in list(sessions.items()):
            if clock()>=x['until']:sessions.pop(user)
        for ip,server in list(listeners.items()):
            if not any(v['ip']==ip for v in sessions.values()):
                server.should_exit=True
                listeners.pop(ip)

    def run(ip):
        if ip in listeners:return listeners[ip].address
        sock=socket.socket()
        try:
            sock.bind((ip,0))
            address='http://%s:%s'%sock.getsockname()
            server=uvicorn.Server(uvicorn.Config(site,log_config=None,access_log=False,log_level='error',
                proxy_headers=False,limit_concurrency=12,timeout_keep_alive=3,lifespan='off',http='h11'))
            server.address=address
            def serve():
                try:server.run(sockets=[sock])
                finally:
                    sock.close()
                    with lock:
                        if listeners.get(ip) is server:
                            listeners.pop(ip,None)
                            for k in list(sessions):
                                if sessions[k]['ip']==ip:sessions.pop(k)
            thread=threading.Thread(target=serve,daemon=True)
            thread.start()
            for _ in range(80):
                if server.started:break
                time.sleep(.025)
            if not server.started:raise OSError()
            listeners[ip]=server
            def sweep():
                while True:
                    time.sleep(2)
                    with lock:
                        if listeners.get(ip) is not server:return
                        prune()
            threading.Thread(target=sweep,daemon=True).start()
            return address
        except OSError as err:
            sock.close()
            raise HTTPException(409,'连接失败，请检查电脑的局域网地址。') from err

    def who(request):
        key=request.headers.get('x-learner','main')
        with closing(core.con()) as c:family.scope(c,key)
        return key

    @core.app.get('/api/phone53/state')
    def status(request:Request):
        k=who(request)
        with lock:
            prune()
            x=sessions.get(k)
            if not x:return {'ips':choices(),'active':False}
            return dict(active=True,paired=bool(x['token']),left=int(x['until']-clock()),
                        photos=list(x['photos']),title=x['title'],id=x['id'],**snapshot61(x),
                        version=x.get('version'),url=x['address'],qr=x['qr'])

    @core.app.post('/api/phone53/start')
    def start(data:dict,request:Request):
        import segno
        prefix=parent(request,data.get('pin',''))
        k=who(request)
        ip=data.get('ip')
        if ip not in choices() or data.get('trusted') is not True:
            raise HTTPException(400,'请确认正在使用可信的家庭 Wi-Fi。')
        with closing(core.con()) as c:
            child=family.pupil(c,k)
        if not child.get('name'):raise HTTPException(400,'请先在家庭档案里添加孩子。')
        x=dict(ip=ip,key=k,prefix=prefix,id='',title='拍照传回',photos={},token='',lessons=[])
        if data.get('id'):
            m=pack(str(data['id']))
            if m['grade']!=child.get('grade') or m['sha256']!=data.get('sha256'):
                raise HTTPException(409,'练习包已变化或不属于当前年级，请重新选择。')
            raw=(folder/(m['sha256']+'.json')).read_bytes()
            if len(raw)>4194304 or hashlib.sha256(raw).hexdigest()!=m['sha256']:
                raise HTTPException(409,'请重新校验练习包。')
            x.update(id=m['id'],version=m['version'],digest=m['sha256'],title=m['title'],
                     lessons=[{k:i[k] for k in ('question','answer','hint','explanation','trap','phase')
                               if isinstance(i.get(k),str)} for i in json.loads(raw)['lessons']])
        with lock:
            prune()
            if k in sessions:raise HTTPException(409,'请先关闭这个孩子的上一次连接。')
            if len(sessions)>=6:raise HTTPException(409,'请先结束空闲的手机连接。')
            address=run(ip)
            ticket=secrets.token_urlsafe(24)
            x.update(ticket=ticket,address=address,until=clock()+300,
                     qr=segno.make_qr(address+'/#'+ticket,error='m').png_data_uri(scale=6))
            sessions[k]=x
        return {'ok':True}

    @core.app.post('/api/phone53/stop')
    def stop(data:dict,request:Request):
        k=who(request)
        with lock:
            sessions.pop(k,None)
            prune()
        return {'ok':True}

    @core.app.post('/api/phone53/photo')
    def receive(data:dict,request:Request):
        k=who(request)
        with lock:
            prune()
            photos=sessions.get(k,{}).get('photos',{})
            pid=str(data.get('id'))
            if pid not in photos:raise HTTPException(404,'照片已接收或连接已结束。')
            if data.get('remove') is True:
                del photos[pid]
                return {'ok':True}
            return Response(photos[pid],media_type='image/jpeg',headers={'Cache-Control':'no-store'})

    @site.middleware('http')
    async def local(req,nxt):
        host='http://'+req.headers.get('host','')
        if not any(s.address==host for s in tuple(listeners.values())):return Response(status_code=403)
        if req.method!='GET' and req.headers.get('origin')!=host:return Response(status_code=403)
        result=await nxt(req)
        result.headers.update({'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
          'Content-Security-Policy':"default-src 'none'; img-src blob: data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
          'X-Content-Type-Options':'nosniff'})
        return result

    @site.get('/')
    def index():return HTMLResponse(page)

    def session(request,pair=False):
        key=request.headers.get('x-session','')
        address='http://'+request.headers['host']
        prune()
        for x in sessions.values():
            if x['address']==address and key and secrets.compare_digest(key.encode(),x['ticket' if pair else 'token'].encode()):
                return x
        raise HTTPException(403,'二维码已使用或连接已结束。请在电脑上重新扫码。')

    def check_pack(x):
        if x['id'] and pack(x['id'])['sha256']!=x['digest']:
            raise HTTPException(409,'练习包已更新，请在电脑上重新连接。')

    def lesson_key(x,i):return 'pack50:%s:%s:%s'%(x['id'],x['version'],i)
    def snapshot61(x):
        done,review=[],[]
        if x['id']:
            with closing(core.con()) as c:
                bag=family.read(c,x['prefix']+PACKS)
            for i in range(len(x['lessons'])):
                k=lesson_key(x,i)
                if bag.get(k):done.append(i)
                elif bag.get(k+':review'):review.append(i)
        return dict(done=done,review=review)

    @site.post('/join')
    def join(request:Request):
        with lock:
            x=session(request,True)
            x.update(token=secrets.token_urlsafe(32),ticket='',qr='',until=clock()+3600)
            return {'token':x['token']}

    @site.post('/study')
    def study(request:Request,page:int=0,review:bool=False):
        with lock:
            x=session(request)
            check_pack(x)
            start=max(0,page)*10
            state=snapshot61(x)
            ids=state['review'] if review else range(len(x['lessons']))
            return dict(title=x['title'],total=len(x['lessons']),indices=list(ids[start:start+10]),
                        lessons=[x['lessons'][i] for i in ids[start:start+10]],**state)

    @site.post('/done')
    def finish(request:Request,i:int,result:str='done'):
        if result not in ('done','review','clear'):raise HTTPException(400,'无效的学习状态。')
        with lock:
            x=session(request)
            check_pack(x)
            if i<0 or i>=len(x['lessons']):raise HTTPException(400,'请刷新练习。')
            with closing(core.con()) as c,c:
                c.execute('begin immediate')
                if x['key'] not in family.registry(c)['ids']:raise HTTPException(409,'档案已变化。')
                key=x['prefix']+PACKS
                bag=family.read(c,key)
                field=lesson_key(x,i)
                bag[field]=result=='done'
                if result=='review':bag[field+':review']=True
                else:bag.pop(field+':review',None)
                family.put(c,key,bag)
            return snapshot61(x)

    @site.post('/photo')
    async def upload(request:Request):
        from starlette.concurrency import run_in_threadpool
        with lock:x=session(request)
        raw=bytearray()
        async for chunk in request.stream():
            if len(raw)+len(chunk)>MAX_IMAGE:raise HTTPException(413,'照片太大，请裁剪后再传。')
            raw.extend(chunk)
        photo=await run_in_threadpool(jpeg,bytes(raw))
        with lock:
            if session(request) is not x:raise HTTPException(403,'请重新扫码。')
            if len(x['photos'])>=8 or sum(map(len,x['photos'].values()))+len(photo)>24*1024**2:
                raise HTTPException(409,'请先在电脑上接收照片再继续。')
            x['photos'][secrets.token_hex(12)]=photo
        return {'ok':True}
