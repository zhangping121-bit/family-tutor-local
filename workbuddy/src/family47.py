"""FamilyDesk. The primary pupil keeps legacy keys. Materials belong to the household."""
import hashlib,json,os,re,sqlite3,time,uuid,zipfile,tempfile,threading
from pathlib import Path
from contextlib import closing
from fastapi import HTTPException,Request,UploadFile,File
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask
from starlette.concurrency import run_in_threadpool

PUPIL='bd8ef00b4bf438890962fe53243cc33543c42686e4218f7ef5060fb68935e96f'
LOGIN='8a60951141f16685515acbbcbdfcd51e6271074a6950e7ac74d2679a55ed0abf'
REG='family47'
GRADE='一年级 二年级 三年级 四年级 五年级 六年级 七年级 八年级 九年级 高一 高二 高三'.split()
DEFAULT={'ids':['main'],'active':'main'}
def js(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def read(c,key):
 row=c.execute('select val from saved where id=?',(key,)).fetchone()
 return json.loads(row[0]) if row else {}
def put(c,key,v):c.execute('insert or replace into saved values(?,?)',(key,js(v)))
def merge_progress(merged, changes, today):
 """Apply a progress patch. Only the study workflow owns evidence and receipts."""
 for key,value in changes.items():
  if key.startswith('receipt38:'):
   continue
  old=merged.get(key)
  if key.isdigit() and isinstance(old,dict) and old.get('review') and not isinstance(value,dict):
   raise HTTPException(422,'题目进度格式不正确，请刷新后重试。')
  if not key.isdigit() or not isinstance(value,dict):
   merged[key]=value
   continue

  old=old if isinstance(old,dict) else {}
  patch={name:item for name,item in value.items() if name not in ('review','wbMark','wbOverride')}
  review=old.get('review') or {}
  if review:
   if patch.get('retest38') and not patch.get('answerShown38') and not patch.get('openHint29'):
    review['level']=0
   elif old.get('answerShown38') and review.get('level'):
    patch.update(answerShown38=True,openHint29=review['level'])
   if not patch.get('removed') and 'test' in patch and patch['test']!=old.get('test'):
    for name in ('test','wrong','collected','removed','requires29','support29','due'):
     patch.pop(name,None)
   # A new mistake invalidates prior mastery once, even if the request is retried.
   if patch.get('wrong') is True:
    patch['removed']=False
    if review.get('status') in ('removed','corrected'):
     review.update(status='pending',streak=0,retold=False,level=0,rev=review.get('rev',0)+1,due=today)
     patch.setdefault('due',0)
   elif patch.get('removed') is True and patch.get('wrong') is False and review.get('status')=='pending':
    review.update(status='removed',due=None,level=0,rev=review.get('rev',0)+1)
  merged[key]={**old,**patch}

def registry(c):return read(c,REG) or DEFAULT.copy()
def prefix(k):return '' if k=='main' else '@'+k+':'
def scope(c,k):
 r=registry(c)
 if k and k!=r['active']:raise HTTPException(409,'另一窗口已切换孩子，请刷新后再操作。')
 return prefix(k or 'main')
def pupil(c,k):return read(c,prefix(k)+PUPIL).get('record',{})
def family(c):
 r=registry(c)
 return dict(active=r['active'],children=[dict(id=k,name=pupil(c,k).get('name',''),grade=pupil(c,k).get('grade','七年级')) for k in r['ids']])
def progress(c,p):
 if not p:return {k:json.loads(v) for k,v in c.execute("select id,val from saved where id not glob '@*' and id!=?",(REG,))}
 d={k[len(p):]:json.loads(v) for k,v in c.execute("select id,val from saved where id glob ?",(p+'*',))}
 d[LOGIN]=read(c,LOGIN)
 for bid,v in c.execute('select books.id,saved.val from books join saved on books.id=saved.id'):
  attrs=json.loads(v);d[bid]={**{k:attrs[k] for k in ('name','subject','term','grade','kind','week') if k in attrs},**d.get(bid,{})}
 return d
def where(p):return ("book glob ?",[p+'*']) if p else ("book not glob '@*'",[])
def recent(c,p):
 cond,args=where(p)
 return [[b[len(p):],n,k,t] for b,n,k,t in c.execute('select book,num,kind,ts from history where '+cond+' order by seq desc limit 5000',args)]
def install(core):
 app=core.app;connect=core.con
 with closing(connect()) as c,c:
  c.execute('create index if not exists bookstate47 on tasks(book,state)')
  c.execute('create index if not exists bydate47 on history(ts desc,seq desc)')
  c.execute('create index if not exists bybook47 on history(book,num,seq)')
 @app.get('/api/family47')
 def roster():
  with closing(connect()) as c:return family(c)
 @app.post('/api/family47')
 def change(data:dict,request:Request):
  with closing(connect()) as c,c:
   c.execute('begin immediate');r=registry(c)
   scope(c,request.headers.get('x-learner','main'))
   parent(c,data.get('pin',''))
   if data.get('action')=='switch':
    if data.get('id') not in r['ids']:raise HTTPException(400,'未找到这个档案。')
    r['active']=data['id']
   elif data.get('action') in ('new','setup'):
    record=data.get('record')
    if not isinstance(record,dict) or record.get('grade') not in GRADE or not isinstance(record.get('name'),str) or not record['name'].strip() or len(record['name'])>30 or data.get('consent') is not True:raise HTTPException(400,'请由家长确认昵称、年级及本机留档。')
    if any(not isinstance(x,str) or len(x)>300 for x in record.values()):raise HTTPException(400,'请缩短档案信息。')
    if data['action']=='new':
     if len(r['ids'])>=20:raise HTTPException(400,'本机最多可建 20 个档案。')
     k=uuid.uuid4().hex;r['ids']=[*r['ids'],k];r['active']=k
    k=r['active'];old=pupil(c,k)
    record={**old,**{a:b.strip() for a,b in record.items() if a in ('name','grade','edition','subject47','goal','course47')},'consent47':int(time.time())}
    key=prefix(k)+PUPIL
    profile=read(c,key)
    profile['record']=record
    put(c,key,profile)
    # Store the learning scope atomically with setup, not in a later browser write.
    if 'subject47' in data['record'] or 'term' in data or 'edition' in data['record']:
     subject=record.get('subject47','数学')
     version=record.get('edition') or '通用'
     term=data.get('term')
     if (not subject or subject in ('__proto__','prototype','constructor') or len(subject)>60 or
         len(version)>60 or (term is not None and term not in ('上学期','下学期'))):
      raise HTTPException(400,'请核对学期、学科和教材版本。')
     prefs=read(c,prefix(k)+PACKS)
     scope47=prefs.setdefault('packs50',{}).setdefault(record['grade'],{})
     scope47.update(subject=subject,term=term or scope47.get('term') or '上学期')
     versions=scope47.setdefault('versions',{})
     # A family can use a specific book and still browse resources for all editions.
     same_book=all(old.get(field)==record.get(field) for field in ('grade','subject47','edition'))
     if not same_book or subject not in versions:
      versions[subject]=version
     put(c,prefix(k)+PACKS,prefs)
   else:raise HTTPException(400,'请选择档案操作。')
   put(c,REG,r);return family(c)
 @app.get('/api/history47')
 def history(request:Request,start:int=0,end:int=0,before:int=0,limit:int=30):
  with closing(connect()) as c:
   c.execute('begin')
   p=check_scope(c,request);cond,params=where(p)
   limit=max(1,min(100,limit))
   for test,val in (('ts>=?',start),('ts<?',end),('seq<?',before)):
    if val:cond+=' and '+test;params.append(val)
   rows=c.execute('select seq,book,num,kind,ts from history where '+cond+' order by seq desc limit ?',params+[limit+1]).fetchall()
   return {'rows':[[b[len(p):],n,k,t] for i,b,n,k,t in rows[:limit]],'next':rows[limit-1][0] if len(rows)>limit else None}
 @app.get('/api/packs/marks')
 def marks(request:Request):
  with closing(connect()) as c:
   p=check_scope(c,request)
   return {k:v for k,v in read(c,p+PACKS).items() if k.startswith('pack50:') and v}

 def auth53(request, pin):
     with closing(core.con()) as c:
         return check(c, request, pin)

 @app.post('/api/move53/scope')
 def save_range(data:dict, request:Request):
     g,t,s,e,course = [data.get(k,'') for k in ('grade','term','subject','edition','course')]
     if not (g in GRADE and t in ('上学期','下学期') and all(isinstance(x,str) and len(x)<=60 for x in (s,e,course))
             and s.strip() and e.strip() and s not in ('__proto__','constructor','prototype')):
         raise HTTPException(400,'请核对年级、学期、学科及教材。')
     with closing(core.con()) as c,c:
         c.execute('begin immediate')
         prefix = check(c,request,data.get('pin',''))
         student = read(c,prefix+PUPIL)
         record = student.setdefault('record',{})
         if not record.get('name'):
             raise HTTPException(400,'请先在家庭档案里添加孩子，再保存学习范围。')
         current = read(c,prefix+BOOKS).get(g+'-'+s) or {}
         bag = read(c,prefix+PACKS)
         prefs = bag.setdefault('packs50',{}).setdefault(g,{})
         prefs.update(term=t,subject=s)
         prefs.setdefault('versions',{})[s]=e
         prev = record if record.get('grade')==g and record.get('subject47')==s else {}
         chosen = current.get('edition') or (e if e!='通用' else prev.get('edition','跟随学校教材'))
         base = current.get('base') or (prev.get('course47','') if chosen==prev.get('edition') else course)
         record.update(grade=g,subject47=s,edition=chosen,course47=base if g=='七年级' else '')
         put(c,prefix+PUPIL,student)
         put(c,prefix+PACKS,bag)
     return {'ok':True}

 install_binding(app,connect)
 return auth53

def check_scope(c,request):
 return scope(c,request.headers.get('x-learner','main') if request else 'main')
PACKS = '125e730e38b97a395c2ea6d7a1be34c82db48cedd43ce6c2546342f75d633402'
BOOKS = 'a22f40453ed4e83dacbfc7a259b0bb248abec9ce651c999a857d26e5ad6107b7'

def check(c, request, pin):
    prefix = scope(c, request.headers.get('x-learner','main'))
    parent(c, pin)
    return prefix

def parent(c,pin):
 import base64,hmac
 profile=read(c,LOGIN).get('profile') or {}
 if not profile:return
 salt=profile.get('parentSalt','')
 if salt and re.fullmatch('[0-9]{6,12}',str(pin)):
  proof=hashlib.pbkdf2_hmac('sha256',str(pin).encode(),salt.encode(),600000)
  if hmac.compare_digest(base64.b64encode(proof).decode(),profile.get('parentProof','')):return
 raise HTTPException(403,'请核对家长码。')


def install_binding(app,connect):
    @app.post('/api/packs/bind')
    def bind(data:dict,request:Request):
        ident=data.get('id','')
        item=data.get('link')
        if not isinstance(ident,str) or not re.fullmatch(r'[a-f0-9-]{36}',ident):
            raise HTTPException(400,'请重新选择资料夹。')
        if item is not None:
            keys={'name','grade','term','subject','edition','chapter'}
            if not (isinstance(item,dict) and set(item)==keys and all(isinstance(v,str) and len(v)<=255 and (k=='chapter' or v.strip()) for k,v in item.items()) and item['grade'] in GRADE and item['term'] in ('上学期','下学期')):
                raise HTTPException(400,'请核对资料归属。')
        with closing(connect()) as c,c:
            c.execute('begin immediate')
            p=check(c,request,data.get('pin',''))
            key=p+PACKS
            prefs=read(c,key)
            if item:
                # On a replacement computer the handle changes. Only replace an identical mapping.
                for old in list(prefs):
                    if old.startswith('folder53:') and prefs[old]==item:del prefs[old]
                prefs['folder53:'+ident]=item
            else:prefs.pop('folder53:'+ident,None)
            put(c,key,prefs)
        return {'ok':True}
