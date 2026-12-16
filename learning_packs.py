from fastapi import Request
"""Local, replaceable course files. No user learning state lives in a pack."""
import hashlib
import json
import os
import re
import sqlite3
import tempfile
from contextlib import contextmanager
from pathlib import Path

from fastapi import File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

GRADES = [x + '年级' for x in '一二三四五六七八九'] + ['高一','高二','高三']
MIME = {'json':'application/json','pdf':'application/pdf','mp4':'video/mp4',
        'mp3':'audio/mpeg','wav':'audio/wav','png':'image/png','jpg':'image/jpeg'}
LIMIT = 512 * 1024**2


def check(ok, detail='资源包格式不正确'):
    if not ok:
        raise HTTPException(422, detail)


def validate(m):
    check(isinstance(m, dict))
    for k in ['grade','term','subject','edition','title']:
        check(isinstance(m.get(k),str) and 0 < len(m[k].strip()) <= 100, '请检查字段 '+k)
    check(m['grade'] in GRADES and m['term'] in ('上学期','下学期','全年'))
    check(type(m.get('version')) is int and 0 < m['version'] < 10**8)
    check(re.fullmatch('[a-zA-Z0-9_-]{1,80}',str(m.get('id',''))) and isinstance(m.get('id'),str))
    return {k:m[k] for k in ('id','grade','term','subject','edition','title','version')}


def install(app, data, parent53=None):
    folder = Path(data)/'学习资源'
    folder.mkdir(exist_ok=True)

    @contextmanager
    def index():
        c = sqlite3.connect(folder/'index.sqlite3', timeout=20)
        try:
            with c:
                c.execute('create table if not exists packs(id text primary key,meta text)')
                yield c
        finally:
            c.close()

    def current(c,key):
        row=c.execute('select meta from packs where id=?',(key,)).fetchone()
        return json.loads(row[0]) if row else None

    def path(m):
        return folder/(m['sha256']+'.'+m['type'])

    def discard(c,m):
        if m and not any(json.loads(r[0])['sha256']==m['sha256'] for r in c.execute('select meta from packs')):
            try:
                path(m).unlink(missing_ok=True)
            except PermissionError:
                pass  # Windows may still be streaming a video.

    @app.get('/learning-packs.js')
    def script():
        return FileResponse(Path(__file__).with_name('learning-packs.js'),media_type='text/javascript')

    @app.get('/api/packs')
    def listing():
        with index() as c:
            return [json.loads(r[0]) for r in c.execute('select meta from packs order by rowid desc')]

    @app.get('/api/packs/file/{key}')
    def get(key:str,download:bool=False):
        with index() as c:
            m=current(c,key)
        if not m or not path(m).is_file():
            raise HTTPException(404,'文件不存在，请重新导入')
        if download and m.get('source')!='原创自制':
            raise HTTPException(403,'仅开放本人原创资料的导出入口')
        return FileResponse(path(m),media_type=MIME[m['type']],headers={'Content-Security-Policy':"sandbox; default-src 'none'"} if m['type']=='json' else {},
                            filename=m['title']+'.'+m['type'] if download else None)

    @app.post('/api/packs/install')
    def add(request:Request,pin:str=Form(''),file:UploadFile=File(...),metadata:str=Form('{}'),expected:str=Form(''),previous:str=Form(''),
            source:str=Form('个人自备'),provider:str=Form(''),terms:str=Form('')):
        if parent53:parent53(request,pin)
        check(source in ('个人自备','正版购买','机构授权','开放许可','原创自制','自备链接'),'请选择有效来源')
        check(len(provider)<=100 and len(terms)<=300,'来源或许可说明过长')
        check(not expected or source=='自备链接','下载的资料不能声明为原创')
        ext=Path(file.filename or '').suffix.lower()[1:]
        check(ext in MIME,'仅支持 JSON 练习包、PDF、MP4、MP3、WAV、PNG、JPG')
        sha=hashlib.sha256()
        size=0
        with tempfile.NamedTemporaryFile(dir=folder,delete=False) as f:
            tmp=Path(f.name)
        try:
            with tmp.open('wb') as dest:
                while chunk:=file.file.read(1024**2):
                    size+=len(chunk)
                    check(size <= (4194304 if ext=='json' else LIMIT),'练习包限 4 MB，媒体限 512 MB')
                    sha.update(chunk)
                    dest.write(chunk)
            digest=sha.hexdigest()
            check(size and (not expected or digest==expected),'空文件或校验码不一致')
            try:
                if ext=='json':
                    pack=json.loads(tmp.read_text('utf-8-sig'))
                    m=validate(pack)
                    publisher=pack.get('publisher','')
                    license_note=pack.get('licenseNote','')
                    check(isinstance(publisher,str) and len(publisher)<=100 and isinstance(license_note,str) and len(license_note)<=300,'请检查发布者和许可说明')
                    m.update(publisher=publisher,licenseNote=license_note)
                    if publisher or license_note:
                        check(source!='原创自制','带发布说明的资源包按第三方资料处理')
                    rows=pack.get('lessons')
                    check(isinstance(rows,list) and 1<=len(rows)<=2000,'练习包缺少有效的 lessons')
                    for x in rows:
                        check(isinstance(x,dict) and all(isinstance(x.get(k),str) and x[k].strip() for k in ('question','answer')))
                else:
                    with tmp.open('rb') as src:
                        head=src.read(16)
                    check({'pdf':head.startswith(b'%PDF-'),'mp4':head[4:8]==b'ftyp','wav':head[8:12]==b'WAVE',
                           'mp3':head.startswith(b'ID3') or (len(head)>1 and head[0]==255 and head[1]&224==224),
                           'png':head.startswith(b'\x89PNG'),'jpg':head.startswith(b'\xff\xd8')}[ext],'文件内容与扩展名不符')
                    m=validate(json.loads(metadata))
            except (ValueError,RecursionError):
                raise HTTPException(422,'请导入 UTF-8 格式的有效 JSON')
            m.update(sha256=digest,type=ext,size=size,source=source,provider=provider.strip(),terms=terms.strip())
            with index() as c:
                c.execute('begin immediate')
                old=current(c,m['id'])
                if old:
                    if digest==old['sha256']:
                        return old
                    check(source!='原创自制' or old.get('source')=='原创自制','第三方资料不能通过更新改成原创')
                    check(old['sha256']==previous and m['version']>old['version'] and
                          all(old[k]==m[k] for k in ['grade','term','edition','subject','type']),
                          '已有同名包，更新须保持年级、学期、版本体系、科目及类型一致，并提高版本号')
                if not path(m).exists():
                    os.replace(tmp,path(m))
                c.execute('insert or replace into packs values (?,?)',(m['id'],json.dumps(m,ensure_ascii=False)))
                c.commit()
                c.execute('begin immediate')
                discard(c,old)
            return m
        finally:
            tmp.unlink(missing_ok=True)

    @app.post('/api/packs/remove')
    def remove(request:Request,body:dict):
        if parent53:parent53(request,body.get('pin',''))
        with index() as c:
            c.execute('begin immediate')
            old=current(c,str(body.get('id')))
            check(old and old['sha256']==body.get('sha256'),'资源状态已变化，请刷新')
            c.execute('delete from packs where id=?',(old['id'],))
            c.commit()
            c.execute('begin immediate')
            discard(c,old)
        return {'ok':True}
