"""Batch review and traceable arithmetic practice. Preview calls are read-only."""
import re
from fastapi.responses import FileResponse
import coach
from worksheet_schema import TOOLS


def install(core):
    @core.app.get('/worksheet')
    def worksheet_ui():
        return FileResponse(core.ROOT/'worksheet.html', media_type='text/html')


def expression(q):
    """Accept only a pure expression. Never remove a meaningful decimal prefix."""
    x=coach.normalize(q)
    x=re.sub(r'^(?:第\s*\d+\s*题[.:、]?|\d+、|\d+\.\s+)\s*','',x)
    x=re.sub(r'^(?:计算|口算|求值)\s*:?\s*','',x).rstrip('=? ').strip()
    if len(x)>120 or not re.search(r'\d\s*[+\-*/]|\)\s*[+\-*/]',x):
        return ''
    return x if coach.calculate(x) is not None else ''


def preview(line,position):
    parts=[x.strip() for x in re.split(r'[|｜\t]',line.strip(' '))]
    coach.require(1<=len(parts)<=3,f'第 {position} 行超过三列，请核对分隔符')
    if len(parts)==1:
        pair=re.split('[=＝]',parts[0])
        if len(pair)==2 and expression(pair[0]):
            parts=[x.strip() for x in pair]
    q,s,a=(parts+['',''])[:3]
    coach.require(q and len(q)<=1200 and len(s)<=900 and len(a)<=1400,f'第 {position} 行请核对题目和各栏长度')
    calc=expression(q)
    v=coach.calculate(calc) if calc else None
    reason='请核对题意和原答'
    ok=None
    if v is not None:
        if not a:a=str(v)
        if coach.number(a)!=v:
            reason='参考答案与验算值 '+str(v)+' 不一致，请先核对'
        elif s and coach.number(s) is not None:
            ok=coach.number(s)==v
            reason='已按四则运算验算'
        else:reason='原答为空或不是单个数值，请核对'
    elif a and s and re.fullmatch('[A-Ha-h]',a) and re.fullmatch('[A-Ha-h]',s):
        ok=coach.compare(a,s)
        reason='按所填单选答案核对，请确认题型'
    elif a and s and coach.number(a) is not None and coach.number(s) is not None:
        reason='原答与参考数值'+('相同' if coach.compare(a,s) else '不同')+'，请核对单位和题意'
    return dict(question=q,student=s,answer=a,reason=reason,cause='待确认',
                result='uncertain' if ok is None else 'correct' if ok else 'wrong')


def variants(c,paper,count):
    """Only produce simple, explicit integer arithmetic, never inferred word problems."""
    if paper!='全部':
        coach.require(coach.native_ui.embedded(paper) or c.execute('select 1 from books where id=?',(paper,)).fetchone(),'未找到这份试卷')
    eligible=[]
    skipped=0
    originals=set()
    for b,q,r in coach.rows(c,None if paper=='全部' else paper):
        if q.get('subject')!='数学' or not r.get('wrong'):continue
        m=re.fullmatch(r'(\d{1,4})\s*([+*/-])\s*(\d{1,4})',expression(q['text']))
        if not m:
            skipped+=1
            continue
        u,op,v=int(m[1]),m[2],int(m[3])
        if (op=='/' and (not v or u%v)) or (op=='-' and u<v):
            skipped+=1
            continue
        originals.add((u,op,v))
        eligible.append((u,op,v,b+'#'+str(q['n']),q.get('grade','')))
    data=[]
    seen=set(originals)
    for k in range(1,count+len(eligible)+1):
        for u,op,v,source,grade in eligible:
            if op=='/':left,right=u+v*k,v
            elif op=='*' and not v:left,right=u,k
            elif op=='-':left,right=u+k+(k//2),v+k//2
            else:left,right=u+k,v
            key=left,op,right
            if key in seen:continue
            seen.add(key)
            expr=f'{left} '+{'*':'×','/':'÷'}.get(op,op)+f' {right}'
            value=coach.calculate(expr)
            if value is None or value.denominator!=1:continue
            topic={'+':'整数加法','-':'整数减法','*':'整数乘法','/':'整数除法'}[op]
            data.append(dict(question=expr,answer=str(value),topic=topic,source=source))
            if len(data)>=count:break
        if len(data)>=count:break
    grades={g for *_,g in eligible if g}
    return dict(items=data,eligible=len(eligible),skipped=skipped,grade=next(iter(grades)) if len(grades)==1 else '')


def dispatch(core,c,name,a):
    if name=='preview_worksheet':
        lines=[line for line in a['lines'].splitlines() if line.strip()]
        coach.require(1<=len(lines)<=30,'请提供 1 至 30 行，超过 30 题请分卷')
        return dict(items=[preview(line,i) for i,line in enumerate(lines,1)])
    if name=='practice_variants':
        return variants(c,a['paper'],a['count'])
    coach.require(False,'未知整卷操作')
