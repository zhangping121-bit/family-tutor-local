"""Windows-only isolated black-box smoke tests. No real profile, app or student data.
Use the development Python with Pillow: python qa_wb.py [--source | --exe path].
"""
import argparse
import io
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import unicodedata
import uuid
from http.client import HTTPConnection
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
FAILURES = []
def check(label, value, facts=''):
    print('PASS' if value else 'FAIL', label, facts, flush=True)
    if not value:
        FAILURES.append(label)

def run(source, exe):
    with tempfile.TemporaryDirectory(prefix='wb-check-') as temp:
        with socket.socket() as s:
            s.bind(('127.0.0.1',0))
            port=s.getsockname()[1]
        assert port not in (18943,19561)
        origin=f'http://127.0.0.1:{port}'
        env=dict(os.environ,TUTOR_PORT=str(port),TUTOR_DATA=temp,LOCALAPPDATA=temp,TUTOR_EXTRAS='1',TUTOR_NO_BROWSER='1',PYTHONDONTWRITEBYTECODE='1',TUTOR_CONTAINER='0')
        cmd=[sys.executable,'-B','portable.py'] if source else [str(exe.resolve())]
        proc=subprocess.Popen(cmd,cwd=BASE/'src' if source else temp,env=env)
        def api(path, body=None, typ='application/json'):
            conn=HTTPConnection('127.0.0.1',port,timeout=20)
            try:
                raw=body if isinstance(body,bytes) else json.dumps(body).encode() if body is not None else None
                conn.request('GET' if raw is None else 'POST',path,raw,{'Origin':origin,'X-Tutor':'local','Content-Type':typ})
                res=conn.getresponse()
                raw=res.read()
                return res.status,json.loads(raw)
            finally:
                conn.close()
        def cmd(name,**args):
            return api('/api/coach',{'name':name,'args':args})
        def ok(name,**args):
            status,payload=cmd(name,**args)
            assert status==200,(name,status,payload)
            return payload
        def photo(label):
            im=Image.new('RGB',(1024,218),'white')
            ImageDraw.Draw(im).text((64,40),label,font=ImageFont.truetype('msyh.ttc',80),fill='black')
            buf=io.BytesIO()
            im.save(buf,format='PNG')
            status,data=api('/api/coach/ocr',buf.getvalue(),'image/png')
            if status!=200:
                print('OCR error',status,data)
                return ''
            return unicodedata.normalize('NFKC',''.join(''.join(data['lines']).split()))
        try:
            for _ in range(120):
                if proc.poll() is not None:raise RuntimeError('test process exited')
                try:
                    if api('/api/health')[0]==200:break
                except OSError:time.sleep(.1)
            assert (Path(temp)/'家庭辅导.sqlite3').is_file()
            assert ok('study_summary')=={'papers':0,'questions':0,'wrong':0}
            print('Isolated port',port)
            for label in ('3 + 2 = 6','12 + 36 = 48','七年级数学','3 + 2 : 6','3+2=6'):
                result=photo(label)
                check('Windows OCR '+label,result==label.replace(' ',''),repr(result))
            check('OCR unsupported format',api('/api/coach/ocr',b'%PDF-0','application/pdf')[0]==422)
            check('OCR invalid image',api('/api/coach/ocr',b'broken','image/png')[0]==422)
            check('OCR read does not save',ok('study_summary')['papers']==0)
            school=dict(subject='数学',grade='七年级')
            inp=dict(**school,question='3+2',student='6',answer='5',reason='运算失误')
            first=ok('save_mistake',**inp)
            check('Same mistake is idempotent',ok('save_mistake',**inp)['cached'] is True)
            ref=dict(paper=first['paper'],number=1)
            status,_=cmd('record_review',**ref,result='ok',previous='stale')
            check('Reject stale revision',status>=400)
            once=ok('record_review',**ref,result='ok',previous=first['previous'])
            check('One independent success',once['streak']==1 and once['wrong'])
            check('Reject replay',cmd('record_review',**ref,result='ok',previous=first['previous'])[0]>=400)
            receipt=dict(id=str(uuid.uuid4()),source='lesson',level=0,previous='')
            status,_=api('/api/event',dict(book=first['paper'],n=1,kind='ok',attempt38=receipt))
            assert status==200
            after=ok('read_question',**ref)
            check('Full workbench second success is visible in family center',after['streak']==2,after['streak'])
            status,r=cmd('record_review',**ref,result='retell',previous=after['previous'])
            check('Two independent successes and retell clear wrong',status==200 and r.get('wrong') is False,str(r.get('wrong')))
            status,r=cmd('create_quiz',**school,title='验算错项',items=[dict(question='7+1',answer='9',topic='加法',source='')])
            check('Reject contradictory quiz key at creation',status>=400,status)
            if status==200:
                status,r=cmd('submit_quiz',paper=r['paper'],number=1,student='8')
                print('If a bad key is saved, child submission returns',status,r)
            second=ok('save_mistake',**dict(inp,question='1+1',answer='2'))
            ref2=dict(paper=second['paper'],number=1)
            receipt=dict(id=str(uuid.uuid4()),source='lesson',level=0,previous='')
            status,_=api('/api/event',dict(book=second['paper'],n=1,kind='ok',attempt38=receipt))
            assert status==200
            status,_=api('/api/event',dict(book=second['paper'],n=1,kind='ok',attempt38=receipt))
            assert status==200
            after=ok('read_question',**ref2)
            check('Duplicate full workbench receipt counts once',after['streak']==1,after['streak'])
            _,x=api('/api/state')
            check('No duplicate history entry',sum(1 for b,n,k,t in x['events'] if b==second['paper'] and k=='ok')==1)
            check('Coverage of uncertain grade',ok('check_calculation',expression='1/0',student='5')['result']=='uncertain')
            check('Fraction exact',ok('check_calculation',expression='0.1+0.2',student='3/10')['result']=='correct')
            print('Summary',len(FAILURES),'failures:',FAILURES)
        finally:
            if proc.poll() is None:
                try:
                    api('/api/quit',{})
                    proc.wait(3)
                except Exception:proc.terminate();proc.wait()
    return int(bool(FAILURES))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--source', action='store_true')
    parser.add_argument('--exe',type=Path,default=BASE/'src/dist/FamilyTutor/FamilyTutor.exe')
    a=parser.parse_args()
    raise SystemExit(run(a.source,a.exe))
