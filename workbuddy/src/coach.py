"""WorkBuddy teaching tools. No arbitrary paths, shell calls or network access."""
import wb_scope
import ast,json,time,hashlib,re,unicodedata,io,os
from datetime import date,datetime,timedelta
from contextlib import closing
from collections import Counter
from fractions import Fraction
from fastapi import HTTPException,Request
from fastapi.responses import FileResponse
from PIL import Image,ImageOps
from starlette.concurrency import run_in_threadpool
from review import CAUSES,advance,Answer
from tutor_mcp import validate
from coach_schema import TOOLS

import native_ui, native_paper, native_catalog
VERSION='1.3.6'
def dump(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def key(x):return hashlib.sha256(dump(x).encode()).hexdigest()
def require(ok,why):
    if not ok:raise HTTPException(422,why)
def today():return date.today().isoformat()
def day(v):
    try:d=date.fromisoformat(v)
    except ValueError:raise HTTPException(422,'日期请用 YYYY-MM-DD')
    require(d.isoformat()==v and 1900<=d.year<=2100,'日期超出范围')
    return d
# Keep superscripts separate from the base. Only fold full-width ASCII.
def normalize(x):
    x=x.translate({i:i-0xfee0 for i in range(0xff01,0xff5f)}).strip().replace('−','-').replace('×','*').replace('÷','/')
    digits=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻','0123456789+-')
    return re.sub(r'(?<=[0-9)])[⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?![⁰¹²³⁴⁵⁶⁷⁸⁹0-9.])',lambda m:'^('+m[0].translate(digits)+')',x)
def number(x):
    x=normalize(x)
    if not re.fullmatch(r'[+-]?(?:\d{1,18}(/\d{1,18})?|\d{1,12}\.\d{1,12})',x):return None
    try:return Fraction(x)
    except (ZeroDivisionError,ValueError):return None
def calculate(s):
    s=normalize(s).rstrip('=? ').strip()
    if not re.fullmatch(r'[0-9.+*/() ^\-]{1,120}',s) or '**' in s or '//' in s or '^^' in s:return None
    s=s.replace('^','**')
    def value(n):
        if isinstance(n,ast.Constant):return Fraction(ast.get_source_segment(s,n))
        if isinstance(n,ast.UnaryOp):
            v=value(n.operand)
            return -v if isinstance(n.op,ast.USub) else v
        if not isinstance(n,ast.BinOp):raise ValueError()
        a,b=value(n.left),value(n.right)
        if isinstance(n.op,ast.Pow):
            if b.denominator!=1 or abs(b)>12 or not a and b<=0:raise ValueError()
            if max(a.numerator.bit_length(),a.denominator.bit_length())*abs(int(b))>512:raise ValueError()
            return a**int(b)
        if isinstance(n.op,ast.Add):return a+b
        if isinstance(n.op,ast.Sub):return a-b
        if isinstance(n.op,ast.Mult):return a*b
        if isinstance(n.op,ast.Div):return a/b
        raise ValueError()
    try:return value(ast.parse(s,mode='eval').body)
    except (ValueError,ArithmeticError,SyntaxError,TypeError):return None
def compare(a,b):
    if number(a)!=None and number(b)!=None:return number(a)==number(b)
    a,b=normalize(a).upper(),normalize(b).upper()
    if re.fullmatch('[A-H]',a) and re.fullmatch('[A-H]',b):return a==b
    return None
def checked(q):
    import worksheet
    expr=worksheet.expression(q['question'])
    if expr and q.get('result')!='uncertain' and number(q['answer'])!=None:
        require(calculate(expr)==number(q['answer']),'参考答案与算式不符，请先核对')
    if 'result' not in q:return
    if q['result']=='uncertain':return
    require(q['cause'] in CAUSES,'请用系统错因分类，或填待确认')
    if q['answer'] in ('待核','未知','不确定'):raise HTTPException(422,'参考答案不明，请标为待核')
    n=calculate(expr) if expr else None
    if n is not None and number(q['answer'])!=None:require(n==number(q['answer']),'参考答案与算式不符，请复核')
    # Only override an explicit verdict when an unambiguous numeric calculation contradicts it.
    if n is not None and number(q['student'])!=None:
        require((q['result']=='correct')==(n==number(q['student'])),'原答与判定冲突，请重新核对')
def getmeta(c,b):
    p=getattr(c,'prefix','')
    row=c.execute('select val from saved where id=?',(p+b,)).fetchone()
    data=json.loads(row[0]) if row else {}
    if p:
        shared=c.execute('select val from saved where id=?',(b,)).fetchone()
        if shared:
            for k,v in json.loads(shared[0]).items():
                if k in ('name','grade','term','subject','kind','week'):data.setdefault(k,v)
    return data
def put(c,b,m):c.execute('insert or replace into saved values (?,?)',(getattr(c,'prefix','')+b,dump(m)))
def resolve(c,b,n,st,events=None):
    return native_paper.correct_progress(c,b,n,st,events) if native_ui.ROOT else st
def overlay(q,st):
    return {**q,**st.get('wbOverride',{})}
def question(c,b,n):
    pinned=native_ui.embedded(b,n)
    if pinned:return overlay(pinned,getmeta(c,b).get(str(n),{}))
    row=c.execute('select info from tasks where book=? and num=?',(b,n)).fetchone()
    require(row,'未找到题目，请重新查询试卷')
    return json.loads(row[0])
def target(c,s):
    if not s:return
    require(re.fullmatch('[0-9a-f]{64}#[1-9][0-9]{0,5}',s),'请填写试卷编号#题号，或留空')
    b,n=s.split('#');question(c,b,int(n))
def version(q,r):return key([q['text'],q.get('answer'),q.get('ai'),r])[:24]
def view(b,q,r):
    a=r.get('review',{})
    return dict(assisted=bool(r.get('answerShown38') or r.get('openHint29') or a.get('level')),paper=b,number=q['n'],subject=q.get('subject','未分类'),question=q['text'],wrong=bool(r.get('wrong')),previous=version(q,r),due=a.get('due') or '',streak=a.get('streak',0),retold=bool(a.get('retold')),cause=a.get('reason','待确认'),topic=(q.get('ai') or {}).get('知识点') or q.get('topic',''),result=r.get('wbMark',{}).get('result','未批改'))
def change(c,b,n,r,action,reason=None,note=None):
    rev=r.get('review',{}).get('rev',0)
    item=Answer(book=b,n=n,result=action,revision=rev,reason=reason,note=note)
    events=advance(r,item,date.today())
    if action!='note':r.update(answerShown38=False,openHint29=0,retest38=False)
    if native_ui.ROOT:
        if reason:r['reason']=reason
        if note:r['reasonDesc']=note
    ts=int(time.time()*1000)
    if r.get('wrong'):r.update(collected=r.get('collected') or ts,removed=False,requires29=True)
    if r.get('review',{}).get('due'):r['due']=(day(r['review']['due'])-date(1970,1,1)).days
    c.executemany('insert into history(book,num,kind,ts) values(?,?,?,?)',[(getattr(c,'prefix','')+b,n,k,ts) for k in events])
def mark(app,c,b,q,r,a):
    checked(dict(a,question=q['text']))
    require(a['cause'] in CAUSES,'请选择有效的错因分类')
    tag={k:a[k] for k in ['result','student','reason','cause','answer']}
    old=r.get('wbMark',{})
    if old and all(old.get(k)==v for k,v in tag.items()):return
    tag['day']=today()
    r['wbMark']=tag
    if tag['result']=='wrong':
        change(c,b,q['n'],r,'note' if r.get('wrong') else 'mistake',tag['cause'],tag['reason'][:180])
    if tag['result']!='uncertain' and q.get('answer')!=tag['answer']:
        # Generated answer sheets have a content hash. Never overwrite an uploaded original.
        if not native_ui.embedded(b):
            old_key=c.execute('select answers from books where id=?',(b,)).fetchone()[0]
            if old_key:
                rows=[json.loads(row[0]) for row in c.execute('select info from tasks where book=? order by num',(b,))]
                def sheets(values):
                    return [('page.txt',(str(v['n'])+'. '+v.get('answer','')).encode()) for v in values]
                parts=sheets(rows)
                hashes=[app.h(data) for _,data in parts]
                if hashes and old_key==(hashes[0] if len(parts)==1 else app.h(''.join(hashes).encode())):
                    updated=sheets([{**v,'answer':tag['answer']} if v['n']==q['n'] else v for v in rows])
                    c.execute('update books set answers=? where id=?',(app.cache_doc(c,updated,atomic=True),b))
        q.update(answer=tag['answer'],answerOverride48=True)
        q.pop('ai',None)
        if native_ui.embedded(b):
            r['wbOverride']={'answer':q['answer'],'ai':None,'answerOverride48':True}
        else:c.execute("update tasks set info=?,state='review',updated=? where book=? and num=?",(dump(q),time.time(),b,q['n']))
def makepaper(app,c,a):
    items=a['items']
    for q in items:
        checked(q)
        target(c,q.get('source'))
    b=key(['wb-paper',a]+([c.prefix] if getattr(c,'prefix','') else []))
    if c.execute('select 1 from books where id=?',(b,)).fetchone():return dict(paper=b,cached=True,count=len(items))
    # Render a clean question-only and a separate answer document. Reuse the workstation's file store.
    def doc(field):
        files=[('page.txt',(str(i)+'. '+x[field]).encode()) for i,x in enumerate(items,1)]
        return app.cache_doc(c,files,atomic=True)
    pid,kid=doc('question'),doc('answer')
    c.execute('insert into books values(?,?,?,?,?)',(b,a['title'],pid,kid,time.time()))
    m=dict(subject=a['subject'],grade=a['grade'])
    for i,x in enumerate(items,1):
        q=dict(n=i,text=x['question'],p=i,ap=i,start=0,end=1,answer=x['answer'],subject=a['subject'],grade=a['grade'],source=x.get('source',''),topic=x.get('topic',''))
        app.addtask(c,b,q)
        if 'result' in x:mark(app,c,b,q,m.setdefault(str(i),{}),x)
    put(c,b,m);app.wake.set()
    return dict(paper=b,cached=False,count=len(items))
def rows(c,b=None):
    events=native_paper.index_events(c) if native_ui.ROOT else None
    p=native_ui.PAPER
    if p and (not b or b==p['id']):
        m=getmeta(c,p['id'])
        for q in p['items']:
            st=resolve(c,p['id'],q['n'],m.get(str(q['n']),{}),events)
            yield p['id'],overlay(q,st),st
    sql='select book,info from tasks'+(' where book=?' if b else '')+' order by book,num'
    last=None
    for bid,info in c.execute(sql,(b,) if b else ()):
        if last!=bid:m=getmeta(c,bid);last=bid
        q=json.loads(info)
        if native_ui.ROOT:
            q.setdefault('subject',m.get('subject','未分类'))
            q.setdefault('grade',m.get('grade','七年级'))
        yield bid,q,resolve(c,bid,q['n'],m.get(str(q['n']),{}),events)
def report(c,days):
    start=(date.today()-timedelta(days=days-1)).isoformat()
    groups={}
    events={}
    condition,pattern=wb_scope.events(c)
    for b,n,k,total in c.execute('select book,num,kind,count(*) from history where '+condition+' and ts>=? and ts<? group by book,num,kind',(pattern,datetime.fromisoformat(start).timestamp()*1000,(datetime.now().replace(hour=0,minute=0,second=0,microsecond=0)+timedelta(days=1)).timestamp()*1000)):
        events.setdefault((b[len(getattr(c,'prefix','')):],n),{})[k]=total
    for b,q,r in rows(c):
        g=groups.setdefault(q.get('subject','未分类'),dict(marked=0,correct=0,mistakes=0,uncertain=0,pending=0,due=0,independent=0,assisted=0,retries=0,retell=0,corrected=0,causes=Counter(),examples=[]))
        a=r.get('wbMark',{})
        if a.get('day','')>=start:
            if a['result']=='uncertain':g['uncertain']+=1
            else:
                g['marked']+=1
                g['correct' if a['result']=='correct' else 'mistakes']+=1
        if r.get('wrong'):
            g['pending']+=1
            w=view(b,q,r)
            g['causes'][w['cause']]+=1
            if w['due']<=today():g['due']+=1
            if len(g['examples'])<3:g['examples'].append(dict(paper=b,number=q['n'],topic=w['topic'],cause=w['cause']))
        ev=events.get((b,q['n']),{})
        for f,k in [('independent','ok'),('assisted','hint'),('retries','retry'),('retell','retell'),('corrected','corrected')]:g[f]+=ev.get(k,0)
    plans=dict(c.execute('select state,count(*) from wb_steps where day between ? and ? group by state',(start,today())))
    return dict(start=start,end=today(),subjects=groups,plan=plans,cards_due=c.execute('select count(*) from wb_cards where due<=?',(today(),)).fetchone()[0])
def dispatch(app,c,name,a):
    import curriculum,worksheet
    if name in curriculum.NAMES:return curriculum.dispatch(app,c,name,a)
    if name in ('practice_variants','preview_worksheet'):return worksheet.dispatch(app,c,name,a)
    b,n=a.get('paper'),a.get('number')
    if name=='tutor_status':
        return dict(version=VERSION,today=today(),causes=list(CAUSES),tasks=c.execute("select count(*) from wb_steps where state='待完成'").fetchone()[0],transport='local')
    if name=='check_calculation':
        v=calculate(a['expression']);s=number(a['student'])
        return dict(answer=str(v) if v!=None else '',result='uncertain' if v==None or s==None else 'correct' if s==v else 'wrong')
    if name in ('create_quiz','save_marked_paper'):return makepaper(app,c,a)
    if name=='save_mistake':
        z=dict(a,cause=next((k for k in CAUSES if k in a['reason']),'待确认'),result='wrong')
        p=makepaper(app,c,dict(title='拍题练习',subject=z.pop('subject'),grade=z.pop('grade'),items=[z]))
        b=p['paper']
        return dict(**view(b,question(c,b,1),getmeta(c,b)['1']),cached=p['cached'])
    if name=='list_papers':
        p=native_ui.PAPER
        builtin=[dict(paper=p['id'],title=getmeta(c,p['id']).get('name') or p['name'],numbers=[q['n'] for q in p['items']])] if p else []
        return builtin+[dict(paper=k,title=getmeta(c,k).get('name') or t,numbers=[x[0] for x in c.execute('select num from tasks where book=? order by num',(k,))]) for k,t in c.execute('select id,name from books order by created desc')]
    if name=='study_summary':
        count=c.execute('select count(*) from books').fetchone()[0]+int(bool(native_ui.PAPER))
        status=[bool(r.get('wrong')) for _,_,r in rows(c)]
        return dict(papers=count,questions=len(status),wrong=sum(status))
    if name in ('review_queue','review_page'):
        part=[view(k,q,r) for k,q,r in rows(c) if r.get('wrong') and a.get('subject','全部') in ['全部',q.get('subject')]]
        part.sort(key=lambda x:x['due'])
        off=a.get('offset',0)
        return part[:20] if name=='review_queue' else dict(total=len(part),items=part[off:off+20])
    if name=='paper_report':
        title=c.execute('select name from books where id=?',(b,)).fetchone()
        if native_ui.embedded(b):title=[native_ui.PAPER['name']]
        require(title,'无此试卷')
        title=[getmeta(c,b).get('name') or title[0]]
        items=[view(b,q,r) for _,q,r in rows(c,b)]
        return dict(title=title[0],items=items,counts=Counter(x['result'] for x in items))
    if name=='family_report':return report(c,a['days'])
    if b and n:
        q=question(c,b,n)
        m=getmeta(c,b)
        r=m[str(n)]=resolve(c,b,n,m.get(str(n),{}))
        if native_ui.ROOT:
            q.setdefault('subject',m.get('subject','未分类'))
            q.setdefault('grade',m.get('grade','七年级'))
        if 'previous' in a:require(a['previous']==version(q,r),'题目或进度已更新，请重新读取，勿重复提交')
        if name=='read_question':return view(b,q,r)
        if name=='parent_detail':return dict(**view(b,q,r),mark=r.get('wbMark'),answer=q.get('answer',''),lesson=q.get('ai'),note=r.get('review',{}).get('note',''))
        if name=='record_review':
            require(r.get('wrong'),'已不在待复习队列')
            action=a['result']
            if action in ('expose','reset'):
                shown=action=='expose'
                r.update(answerShown38=shown,openHint29=5 if shown else 0,retest38=not shown)
                review=r.setdefault('review',{})
                review['rev']=review.get('rev',0)+1
                review['level']=5 if shown else 0
            else:
                if action in ('ok','retell') and view(b,q,r)['assisted']:
                    raise HTTPException(409,'本轮已看过提示或答案，请重新独立测。')
                change(c,b,n,r,dict(ok='independent',hint='assisted',retry='retry',retell='retell')[action])
        elif name=='mark_answer':mark(app,c,b,q,r,a)
        elif name=='submit_quiz':
            require(not r.get('wbMark'),'已经交卷，请使用错题复测或家长核对')
            ans=q.get('answer','')
            ok=compare(ans,a['student'])
            mark(app,c,b,q,r,dict(student=a['student'],answer=ans or '待核',cause='待确认',reason='答案需家长核对' if ok==None else '按客观题参考答案核对',result='uncertain' if ok==None else 'correct' if ok else 'wrong'))
        elif name=='save_lesson':
            q['ai']={k:a[v] for k,v in zip('知识点 概念 生活实例 开场问题 递进提示 推导 结论 易错 变式 变式答案'.split(),'topic concept example opening hint steps answer trap variant solution'.split())}
            q['ai'].update(技巧=a['hint'],检测=a['variant'],检测答案=a['solution'],探究=a['opening'],探究解释=a['steps'])
            if native_ui.embedded(b):r.setdefault('wbOverride',{})['ai']=q['ai']
            else:c.execute("update tasks set info=?,state='ready',updated=? where book=? and num=?",(dump(q),time.time(),b,n))
        elif name=='lesson_step':
            ai=q.get('ai') or {}
            require(ai,'尚未备课，可根据题干生成并保存讲解')
            fields={'开场':['开场问题'],'提示':['概念','递进提示'],'讲解':['生活实例','推导','结论','易错'],'变式':['变式'],'变式答案':['变式答案']}
            return {k:ai.get(k,'') for k in fields[a['stage']]}
        else:raise HTTPException(400,'未知操作')
        put(c,b,m)
        r=resolve(c,b,n,r)
        return dict(**view(b,q,r),recorded=True)
    if name=='save_plan':
        out=[]
        for i,t in enumerate(a['tasks']):
            day(t['day']);target(c,t['target'])
            token=key([a['title'],i,t])
            c.execute('insert or ignore into wb_steps values(?,?,?,?,?,?,?)',(token,a['title'],t['day'],t['task'],t['minutes'],t['target'],'待完成'))
            out.append(token)
        return dict(ids=out,minutes=sum(t['minutes'] for t in a['tasks']))
    if name=='get_plan':
        stop=day(a['start'])+timedelta(days=a['days'])
        return [dict(x) for x in c.execute('select * from wb_steps where day>=? and day<? order by day,rowid',(a['start'],stop.isoformat()))]
    if name=='set_task':
        require(c.execute('update wb_steps set state=? where id=?',(a['state'],a['id'])).rowcount,'任务不存在')
        return a
    if name=='add_card':
        token=key(a)
        added=c.execute('insert or ignore into wb_cards values(?,?,?,?,?,0,0)',(token,a['subject'],a['front'],a['back'],today())).rowcount
        return dict(id=token,added=bool(added))
    if name=='due_cards':
        return [dict(x) for x in c.execute("select id,subject,front,due,revision from wb_cards where due<=? and (?='全部' or subject=?) order by due,rowid limit 50",(today(),a['subject'],a['subject']))]
    if name in ('flip_card','rate_card'):
        card=c.execute('select * from wb_cards where id=?',(a['id'],)).fetchone()
        require(card,'卡片不存在')
        if name=='flip_card':return dict(card)
        require(card['revision']==a['revision'] and card['due']<=today(),'已记录或未到期，请重新读取卡片')
        level=min(6,card['level']+1) if a['rating']=='记得' else 0 if a['rating']=='忘记' else max(0,card['level']-1)
        days=[1,1,3,7,14,30,60][level] if a['rating']=='记得' else 1
        due=(date.today()+timedelta(days=days)).isoformat()
        c.execute('update wb_cards set due=?,level=?,revision=revision+1 where id=?',(due,level,a['id']))
        return dict(due=due,days=days)
    if name=='search_library':
        folder=app.DATA/'我的资料'
        results=[]
        def match(subject,title):return a['subject'] in ('全部',subject) and a['keyword'].casefold() in title.casefold()
        for p in folder.glob('*.json'):
            if not re.fullmatch('[0-9a-f]{32}',p.stem) or not (folder/p.stem).is_file():continue
            x=json.loads(p.read_text('utf8'))
            if match(x['subject'],x['name']):results.append(dict(name=x['name'],subject=x['subject'],url=app.ORIGIN+'/api/video/'+p.stem))
        if native_ui.ROOT:
            results.extend(native_catalog.search(native_ui.ROOT,a['subject'],a['keyword'],app.ORIGIN))
        questions=[]
        for k,q,r in rows(c):
            v=view(k,q,r)
            if match(v['subject'],v['question']+' '+v['topic']):questions.append(v)
            if len(questions)>=20:break
        return dict(files=results[:20],questions=questions)
    raise HTTPException(400,'不支持的操作')


def install(core,bridge):
    import curriculum,worksheet
    curriculum.install(core)
    worksheet.install(core)
    with closing(core.con()) as c:
        c.executescript("""
        create table if not exists wb_cards(id text primary key,subject text,front text,back text,due text,level integer,revision integer);
        create table if not exists wb_steps(id text primary key,title text,day text,task text,minutes integer,target text,state text);
        create index if not exists wb_day on wb_steps(day);
        """)
    def execute(name,a,learner='main'):
        require(validate(name,a) and name not in ('show_question','show_page'),'参数不完整或超出范围，请检查输入')
        with closing(core.con()) as c,c:
            records=wb_scope.begin(c,learner,'begin immediate' if name in ('open_unit','prepare_unit','submit_unit','create_course','save_mistake','save_marked_paper','mark_answer','create_quiz','submit_quiz','save_lesson','record_review','add_card','rate_card','save_plan','set_task') else 'begin')
            return dispatch(core,records,name,a)
    def verify(learner):
        with closing(core.con()) as c:return wb_scope.check(c,learner)
    bridge.verify_learner=verify
    bridge.execute=execute
    @core.app.get('/assistant')
    def ui():return FileResponse(core.ROOT/'coach.html',media_type='text/html')
    @core.app.post('/api/coach')
    async def action(req:Request):
        d=await bridge.body(req)
        require(isinstance(d,dict) and isinstance(d.get('name'),str),'需要指定操作')
        return await run_in_threadpool(execute,d['name'],d.get('args',{}),req.headers.get('x-learner','main'))
    @core.app.post('/api/coach/ocr')
    async def image(req:Request):
        require(req.headers.get('content-type','') in ('image/jpeg','image/png','image/webp'),'请选择 JPG、PNG 或 WebP 图片')
        require(0<int(req.headers.get('content-length',0))<=12_000_000,'图片最大 12 MB')
        data=await req.body()
        def scan():
            try:
                with Image.open(io.BytesIO(data)) as im:
                    require(im.width*im.height<=24000000,'请裁切至题目区域')
                    im=ImageOps.exif_transpose(im).convert('RGB')
                    im.thumbnail((2300,2300))
                    result=core.combine(core.read_ocr(im))
                    lines=[y for _,y in result][:150]
                    warning=''
                    if len(lines)==1:
                        raw=normalize(lines[0]).replace(' ','')
                        if re.fullmatch(r'[\d.+*/()\-]+:[\d./\-]+',raw):
                            warning='疑似把等号识别成冒号，请对照原图核实。'
                            scaled=im.resize((max(1,int(im.width*.75)),max(1,int(im.height*.75))),Image.Resampling.LANCZOS)
                            alt=core.combine(core.read_ocr(scaled))
                            if len(alt)==1 and normalize(alt[0][1]).replace(' ','')==raw.replace(':','='):
                                lines=[alt[0][1]]
                                warning='两次识别的冒号和等号不一致，草稿采用第二次的等号，请核对原图。'
                    return dict(lines=lines,warning=warning)
            except HTTPException:raise
            except Exception:raise HTTPException(422,'无法识别，请检查 Windows OCR 语言或手动输入')
        return await run_in_threadpool(scan)
