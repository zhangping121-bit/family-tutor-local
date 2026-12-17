"""Local skill transport. A parent explicitly pairs this Windows account and tab."""
from pathlib import Path
from http.client import HTTPConnection
import sys,os,json,subprocess,time
from knowledge import protect
def secret_path():
    return Path(os.environ['LOCALAPPDATA'])/'FamilyTutorWB'/('pair-'+str(int(os.getenv('TUTOR_PORT','18943')))+'.dpapi')
def grant(token):
    path=secret_path()
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix('.new')
    tmp.write_bytes(protect(token.encode()))
    tmp.replace(path)
def revoke(token):
    path=secret_path()
    try:
        if protect(path.read_bytes(),True)==token.encode():path.unlink()
    except Exception:pass
def health():
    conn=HTTPConnection('127.0.0.1',int(os.getenv('TUTOR_PORT','18943')),timeout=2)
    try:
        conn.request('GET','/api/health')
        return json.load(conn.getresponse()).get('expert','旧版')
    except OSError:return None
    finally:conn.close()
def command(client,argv,tools,valid):
    name=argv[0]
    if name=='--tools':
        return [x for x in tools if len(argv)==1 or x['name']==argv[1]]
    if name!='--call' or len(argv)<2:return {'error':'使用 --tools 或 --call 操作名'}
    name=argv[1]
    if len(argv)==2:args={}
    elif len(argv)==3 and argv[2]=='-':
        args=json.loads(sys.stdin.buffer.read(250000).decode('utf-8-sig'))
    elif len(argv)==3:args=json.loads(argv[2])
    else:return {'error':'只允许一个 JSON 对象'}
    if not valid(name,args):return {'error':'请按 --tools '+name+' 所列字段填写'}
    port=int(os.getenv('TUTOR_PORT','18943'))
    url=f'http://127.0.0.1:{port}/coach?connect=1#dashboard'
    version=health()
    if not version and getattr(sys,'frozen',False):
        subprocess.Popen([str(Path(sys.executable).with_name('FamilyTutor.exe'))],stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for i in range(48):
            time.sleep(.25)
            version=health()
            if version:break
    if version not in ('1.2.0','1.2.1','1.3.7'):return {'error':'请从桌面打开 家有同桌 WorkBuddy 1.3.7，关闭旧版本服务。'}
    try:client.key=protect(secret_path().read_bytes(),True).decode()
    except Exception:return {'error':'请打开 家有同桌工作台，点应用中心 → WorkBuddy → 连接助手，在本机技能一项点授权本页。','url':url}
    result=client.send('call',name=name,args=args)
    if isinstance(result,dict) and 'error' in result:result['url']=url
    return result
