"""Read-only adapter for the local edition's embedded mathematics paper.

Read just the active shell's literal data. Never import, evaluate or run user scripts.
The resource files stay in the original installation and are never persisted here.
"""
from __future__ import annotations

from collections import defaultdict
from datetime import date, timedelta
from functools import lru_cache
from pathlib import Path
import copy
import json
import math
import re

_JS_SRC = re.compile(r'''<script\b[^>]*?\bsrc\s*=\s*["']/assets40/([0-9a-fA-F]{12,64}\.js)["']''', re.I)
_NATIVE = re.compile(
    r'''const\s+native\s*=\s*\{\s*id\s*:\s*(\w+)\s*,\s*name\s*:\s*(['"])([^'"\r\n]{1,300})\2\s*,'''
    r'''\s*pages\s*:\s*sheets\.slice\(\s*0\s*,\s*(\d+)\s*\)\s*,\s*items\s*:\s*refs\b'''
)
_LITERAL = json.JSONDecoder()


def _read_literal(source, key):
    m = re.search(r'(?:^|\n)\s*(?:let|const|var)\s+'+re.escape(key)+r'\s*=\s*', source)
    if not m:
        raise ValueError('Missing paper data')
    result, end = _LITERAL.raw_decode(source, m.end())
    if source[end:].lstrip(' \t')[:1] not in ('', ';', '\r', '\n'):
        raise ValueError('Not a standalone literal')
    return result


def _version(path):
    stat = path.stat()
    return path, stat.st_mtime_ns, stat.st_size


def _lesson(d,n):
    if len(d) != 13 or not all(isinstance(x,str) for x in d):
        raise ValueError('Unrecognized lesson')
    choices = d[8].split('/') if d[8] else []
    # The original bank stores the correct choice first; the original UI rotates
    # them. Keep that rotation when providing a self-test outside the source.
    question = d[7]
    if choices:
        choices=[choices[(j+n*2)%len(choices)] for j in range(len(choices))]
        question += '　' + ' / '.join(choices)
    return {
        '知识点':d[0], '概念':d[4], '开场问题':d[2], '递进提示':d[3],
        '生活实例':'', '技巧':'', '推导':d[5].replace('~','\n'), '结论':d[6],
        '易错':d[12], '变式':question, '变式答案':d[9],
        '检测':question, '检测答案':d[9], '探究':d[10], '探究解释':d[11],
    }


@lru_cache(maxsize=2)
def _document(files):
    bank_source = None
    meta = None
    for path, _, size in files:
        if not (0 < size <= 48 * 1024 * 1024):
            continue
        with path.open('rb') as stream:
            first = stream.read(65536).decode('utf8','ignore')
        if re.search(r'\bconst\s+bank\s*=',first) and re.search(r'\bconst\s+pics\s*=',first):
            bank_source = path
        if _NATIVE.search(first):
            meta = first
    if not bank_source or not meta:
        return None
    source = bank_source.read_text('utf-8-sig')
    match = _NATIVE.search(meta)
    identifier = _read_literal(source,match[1])
    if not isinstance(identifier,str) or not re.fullmatch('[0-9a-f]{64}',identifier):
        return None
    bank = _read_literal(source,'bank')
    sheets = _read_literal(source,'sheets')
    ranges = _read_literal(meta,'ranges')
    sizes = re.search(r'j\s*=\s*i\s*-\s*(\[[\d,\s]+\])\s*\[\s*p\s*-\s*1\s*\]',meta)
    height = re.search(r'start\s*:\s*ranges\[p-1\]\[j\]\s*/\s*(\d+)',meta)
    if not sizes or not height:
        return None
    offsets = json.loads(sizes[1])
    scale = int(height[1])
    count = int(match[4])
    if not (0 < count <= len(sheets) and count == len(ranges) == len(offsets)
            and scale and offsets == sorted(set(offsets)) and offsets[0] == 0
            and offsets[-1] < len(bank) <= 500):
        return None
    pages = sheets[:count]
    if not all(isinstance(page,str) and page.startswith(('data:image/jpeg;base64,','data:image/png;base64,')) for page in pages):
        return None
    items = []
    for i,d in enumerate(bank):
        p = sum(i>=n for n in offsets)
        j = i-offsets[p-1]
        bounds = ranges[p-1]
        start = bounds[j]/scale
        # One source page omits the lower boundary of its last item. Use the
        # page edge instead of propagating JS undefined/NaN into JSON.
        end = bounds[j+1]/scale if j+1 < len(bounds) else 1.0
        if not 0 <= start < end <= 1:
            return None
        ai = _lesson(d,i+1)
        items.append(dict(n=i+1,p=p,start=start,end=end,text=d[1],subject='数学',
                          grade='七年级',answer=d[6],ai=ai,state='ready'))
    return dict(id=identifier,name=match[3],items=items,pages=pages,subject='数学',
                grade='七年级',built=True,keys=[])


def load(root:Path):
    """Accept the application, assets40, or parent installation directory."""
    if not root:
        return None
    try:
        root = Path(root)
        asset = next((p for p in (root/'assets40',root/'app'/'assets40',root) if (p/'shell.html').is_file()),None)
        if not asset:
            return None
        asset = asset.resolve()
        shell = asset/'shell.html'
        if shell.resolve().parent != asset or shell.stat().st_size>2_000_000:
            return None
        files = []
        for name in dict.fromkeys(_JS_SRC.findall(shell.read_text('utf-8-sig'))):
            path = asset/name
            if path.is_file() and path.resolve().parent == asset:
                files.append(_version(path))
        return copy.deepcopy(_document(tuple(files)))
    except (OSError,ValueError,TypeError,IndexError,OverflowError,KeyError,RecursionError):
        return None


_ERROR = {'retry','hint','mistake','unclear','removed'}
_REASON = {'概念没懂':'概念混淆','漏读条件':'条件漏读','计算出错':'运算失误',
           '没有思路':'思路断点','表达不完整':'表达缺口','忘了知识点':'记忆消退'}


def index_events(c):
    """Build once per read snapshot. Mirrors state + restoreHistory29 ordering."""
    import wb_scope
    p=getattr(c,'prefix','')
    condition,pattern=wb_scope.events(c)
    events=[(b[len(p):],n,k,t) for b,n,k,t in c.execute('select book,num,kind,ts from history where '+condition+' order by seq desc limit 5000',(pattern,))]
    oral = []
    for bid,raw in c.execute("select id,val from saved where instr(val,'retold29')>0 and "+condition.replace('book','id'),(pattern,)):
        bid=bid[len(p):]
        try:
            progress = json.loads(raw)
        except (TypeError,ValueError):
            continue
        if not isinstance(progress,dict):
            continue
        for num,st in progress.items():
            if not re.fullmatch('[0-9]+',num) or not isinstance(st,dict):
                continue
            times = st.get('retold29')
            if isinstance(times,list):
                oral.extend((bid,int(num),'retell',t) for t in times if type(t) in (int,float) and math.isfinite(t))
    if oral:
        events.extend(oral)
        events.sort(key=lambda row:row[3],reverse=True)
    result = defaultdict(list)
    for bid,n,kind,_ in events[:5000]:
        if kind != 'done':
            result[bid,n].append(kind)
    return dict(result)


def correct_progress(c,bid,num,stored,events=None):
    """Project a single original question's status into WB. No writes or shared updates."""
    st = dict(stored or {})
    if (st.get('review') or {}).get('status') in ('corrected','pending','removed'):
        return st
    if events is None:
        events=index_events(c)
    history=events.get((bid,int(num)),())
    recent=history
    count=0
    told=False
    for kind in recent:
        if kind in _ERROR:
            break
        if kind=='ok':
            count+=1
        elif kind=='retell':
            told=True
    legacy=not st.get('requires29') and 'retell' not in recent
    passed=count>=2 and (told or legacy)
    tracked=bool(st.get('wrong') or st.get('collected') or any(k in _ERROR for k in history))
    removed=bool(st.get('removed') and not st.get('wrong'))
    if not tracked:
        return st
    st['wrong']=not (passed or removed)
    review=dict(st.get('review') or {})
    review.update(streak=min(2,count),retold=told,status='corrected' if passed else 'removed' if removed else 'pending')
    reason=st.get('reason') or review.get('reason') or '待确认'
    review['reason']=_REASON.get(reason,reason)
    if st.get('reasonDesc'):
        review['note']=st['reasonDesc']
    due=st.get('due')
    if not st['wrong']:
        review['due']=None
    elif type(due) in (int,float) and -719162<=due<=2932896:
        review['due']=(date(1970,1,1)+timedelta(days=int(due))).isoformat()
    st['review']=review
    return st
