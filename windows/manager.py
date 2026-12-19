import os,sys,ctypes,subprocess as sp,time,json,uuid,shutil,socket,tempfile,urllib.request as net,msvcrt,contextlib
from pathlib import Path
from http.client import HTTPConnection,HTTPException
from updates import atomic,manifest,fetch,version,verify,stage,check_file
from register_wb import install
HOME=Path.home()
LOCAL=Path(os.environ['LOCALAPPDATA'])
ROOT=LOCAL/'FamilyTutorDesktop'
HERE=Path(sys.executable).parent
STATE=ROOT/'Profile'
WB=HOME/'.family-tutor-wb'
DB=HOME/'.family-tutor-local'
A=sys.argv[1:]
def message(t,ask=False,default_no=False):
    return ctypes.windll.user32.MessageBoxW(0,t,'家有同桌',0x10000|((36 | (256 if default_no else 0)) if ask else 64))==6
def run(cmd,env=None,wait=False):
    p=sp.Popen(list(map(str,cmd)),cwd=Path(cmd[0]).parent if Path(cmd[0]).is_absolute() else HERE,env=dict(os.environ if env is None else env,PYINSTALLER_RESET_ENVIRONMENT='1'),creationflags=sp.CREATE_NO_WINDOW)
    if wait and p.wait():raise RuntimeError('执行失败 '+str(cmd[0]))
    return p
def current():
    path=ROOT/'versions'/(ROOT/'current').read_text().strip()
    if path.resolve().parent!=(ROOT/'versions').resolve():raise RuntimeError('安装路径无效')
    return path
@contextlib.contextmanager
def lock(name):
    ROOT.mkdir(parents=True,exist_ok=True)
    with (ROOT/name).open('a+b') as f:
        msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
        yield
def local(port,path,quit=False):
    url='http://127.0.0.1:'+str(port)
    c=HTTPConnection('127.0.0.1',port,timeout=4)
    try:
        c.request('POST' if quit else 'GET',path,b'{}' if quit else None,{'X-Tutor':'local','Origin':url,'Content-Type':'application/json'})
        response=c.getresponse()
        if response.status!=200:raise IOError('服务响应异常 '+str(response.status))
        return response.read()
    finally:c.close()
def req(port,quit=False):
    return json.loads(local(port,'/api/quit' if quit else '/api/health',quit))
def health(port):
    try:return req(port)
    except (OSError,HTTPException):return {}
def clean():
    return {k:v for k,v in os.environ.items() if not k.upper().startswith(('TUTOR_','_PYI_','FD_PHONE_'))}
def start(path,port,env):
    build=path.name
    status=health(port)
    if status:
        if status.get('desktopBuild')!=build:raise RuntimeError('请保存进度并完全退出旧版家有同桌后重试。')
        return
    proc=run([path/'engine/FamilyTutor.exe'],dict(env,TUTOR_NO_BROWSER='1',TUTOR_PORT=str(port),JT_BUILD=build))
    reason=''
    for _ in range(100):
        if proc.poll()!=None:break
        try:
            if req(port).get('desktopBuild')==build:return proc
        except (OSError,HTTPException) as error:reason=str(error)
        time.sleep(.25)
    if port!=18943 and proc.poll() is None:proc.kill();proc.wait()
    raise RuntimeError('本地服务未启动，请检查端口及资料目录。'+reason)
def probe(path,backup):
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
    with tempfile.TemporaryDirectory(dir=backup.parent) as tmp:
        for i,name in enumerate(['.family-tutor-local','.family-tutor-wb']):
            if (backup/str(i)).exists():shutil.copytree(backup/str(i),Path(tmp)/name)
        env=dict(clean(),USERPROFILE=tmp,HOME=tmp,LOCALAPPDATA=tmp,APPDATA=tmp)
        proc=start(path,port,env)
        try:
            if not health(port).get('ready'):raise RuntimeError('新版本检测失败')
            for page in ['/','/coach']:
                if b'buddy-nav.js' not in local(port,page):raise RuntimeError('页面检测失败')
        finally:
            try:
                if not req(port,True):raise RuntimeError('验证服务未退出')
                proc.wait(15)
            finally:
                if proc.poll() is None:proc.kill();proc.wait()
def windows_open():
    kernel=ctypes.WinDLL('kernel32',use_last_error=True)
    kernel.OpenEventW.restype=ctypes.c_void_p
    for suffix in ("Local","W"):
        handle=kernel.OpenEventW(0x100000,False,"FamilyTutorDesktop_"+suffix)
        if handle:
            kernel.CloseHandle(ctypes.c_void_p(handle))
            return True
        if ctypes.get_last_error()!=2:return True
    return False

def shortcuts(path,w):
    env=dict(os.environ,JT_TARGET=str(path/'Manager.exe'),JT_W='1' if w else '0')
    cmd="""$ErrorActionPreference='Stop';$w=New-Object -ComObject WScript.Shell
foreach ($n in @('家有同桌','家有同桌 WorkBuddy')){
if($n.Contains('WorkBuddy') -and $env:JT_W -ne '1'){continue}
$p=Join-Path ([Environment]::GetFolderPath('Desktop')) ($n+'.lnk')
$l=$w.CreateShortcut($p);$l.TargetPath=$env:JT_TARGET;$l.WorkingDirectory=Split-Path $env:JT_TARGET
$l.Arguments=if($n.Contains('WorkBuddy')){'--workbuddy'}else{''}
$l.IconLocation=$env:JT_TARGET+',0';$l.Save()}"""
    run(['powershell.exe','-NoProfile','-NonInteractive','-Command',cmd],env,True)
def enable():
    atomic(ROOT/'wb',b'1')
    shortcuts(HERE,True)
    if not (HOME/'.workbuddy').is_dir():
        message('已启用 W 版入口。请安装并登录 WorkBuddy 后，在设置中再次点击“启用或连接 WorkBuddy”。未连接时仍可本地学习。')
    elif message('将备份并合并本机 WorkBuddy 家教技能和连接配置。请先退出 WorkBuddy。继续吗？',True):
        full=install(HOME,LOCAL/'Programs',test=True)
        message(('请重启 WorkBuddy。' if full else '请从安装目录导入专家包 FamilyTutorWB-Expert-1.3.9.zip。')+'打开应用中心中的连接助手，核对请求后授权本页。')
def check_desktop(target):
    if run([target/'Desk.exe','--runtime-check']).wait(20)!=0:
        raise RuntimeError('请先安装 Microsoft Edge WebView2 运行时，再重试。')
    if not (target/'update.pub').is_file() or len((target/'update.pub').read_bytes())!=32:
        raise RuntimeError('更新公钥损坏。')

def apply_package(path,v,enable_w=False):
    if os.getenv('TUTOR_DATA'):
        raise RuntimeError('检测到自定义资料目录。请先核对并备份自定义资料，再使用标准目录升级。')
    if (WB/'native-profile.json').exists() or ((DB/'家庭辅导.sqlite3').exists() and (WB/'家庭辅导.sqlite3').exists()):
        raise RuntimeError('检测到手动配对或旧版独立资料库。请先核对两处资料，已保留原程序和数据。')
    if windows_open() or health(18943) or health(17933):raise RuntimeError('请先保存并退出原有服务。')
    if (ROOT/'current').exists() and version(v)<version((current()/'version').read_text().strip()):raise ValueError('请使用更新版本的安装包')
    # Preserve the optional entry even when upgrading an older expert install.
    use_w=enable_w or (ROOT/'wb').exists() or (LOCAL/'Programs/FamilyTutorWB/1.3.9/app/FamilyTutor.exe').is_file()
    def activate(target):
        check_desktop(target)
        shortcuts(target,use_w)
        if use_w:atomic(ROOT/'wb',b'1')
    def validate(target,backup):
        settings=backup/'settings'
        settings.mkdir()
        for file in (ROOT/'wb',STATE/'mode'):
            if file.exists():
                atomic(settings/file.name,file.read_bytes())
                if (settings/file.name).read_bytes()!=file.read_bytes():raise IOError('配置备份失败')
        probe(target,backup)
    return stage(ROOT,path,v,[DB,WB],validate,activate)
def key():return (HERE/'update.pub').read_bytes()
def download(manual):
    mode=(STATE/'mode').read_text().strip() if (STATE/'mode').exists() else 'auto'
    if mode=='manual' and not manual:return
    if not (HERE/'channel.enabled').exists():
        if manual:message('当前为本地预览版，尚未接入正式更新频道。')
        return
    with lock('download.lock'):
        raw,data=manifest(key())
        if version(data['version'])<=version((HERE/'version').read_text().strip()):
            if manual:message('已经是最新版本。')
            return
        if manual or mode=='notify':
            if not message('发现新版本 '+data['version']+'\n'+str(data.get('notes',''))[:800]+'\n现在下载并在完全退出后安装吗？',True):return
        fetch(ROOT,raw,data)
        if manual or mode=='notify':message('下载完成，将在完全退出后安装。')
def finish():
    with lock('launch.lock'):
        if current()!=HERE or windows_open():return
        if health(18943).get('desktopBuild')!=HERE.name:return
        if not req(18943,True):return
        for _ in range(80):
            if not health(18943):break
            time.sleep(.2)
        time.sleep(.6)
        f=ROOT/'pending.json'
        if not f.exists():return
        raw=f.read_bytes()
        data=verify(raw,key());v=data['version']
        if version(v)<=version((HERE/'version').read_text().strip()):return
        path=ROOT/('desktop-'+v+'.zip')
        check_file(path,data)
        apply_package(path,v)
        if f.read_bytes()==raw:f.unlink()
def self_test(bundle):
    with tempfile.TemporaryDirectory(prefix='TutorPreview-') as tmp:
        folder=Path(tmp)
        slot=stage(folder,bundle/'package.zip',(bundle/'version').read_text().strip(),[],probe)
        check_desktop(slot)
        res=run([slot/'Manager.exe','--verify-only'],dict(clean(),LOCALAPPDATA=tmp,APPDATA=tmp,USERPROFILE=tmp,HOME=tmp))
        if res.wait(45)!=0:raise RuntimeError('管理程序测试失败')
        if not (folder/'verified').exists():raise RuntimeError('预览验证未完成')
def main():
    if '--verify-only' in A:
        if len(key())!=32:raise RuntimeError('更新公钥缺失')
        if HERE.parent.name!='versions' or HERE.parent.parent!=LOCAL:raise RuntimeError('非隔离环境')
        if not LOCAL.name.startswith('TutorPreview-'):raise RuntimeError('非隔离目录')
        install(LOCAL/'mock-home',LOCAL/'mock-programs',test=True)
        if not (LOCAL/'mock-home/.workbuddy/mcp.json').exists():raise RuntimeError('连接配置测试失败')
        atomic(LOCAL/'verified',b'ok')
        return
    if getattr(sys,'frozen',False) and (Path(sys._MEIPASS)/'package.zip').exists():
        if '--self-test' in A:
            self_test(Path(sys._MEIPASS))
            return
        v=(Path(sys._MEIPASS)/'version').read_text().strip()
        if not message('安装家有同桌 Windows '+v+'？\n安装到当前账户，学习资料保存在本机。请先退出旧版。',True):return
        w=not (ROOT/'wb').exists() and message('同时启用 WorkBuddy 入口吗？\n选“否”可先独立学习，日后在设置中启用。',True,default_no=True)
        with lock('launch.lock'):
            target=apply_package(Path(sys._MEIPASS)/'package.zip',v,w)
        run([target/'Manager.exe']+(['--enable-first'] if w else []))
        return
    w='--workbuddy' in A
    if current()!=HERE:
        with lock('launch.lock'):target=current()
        run([target/'Manager.exe',*A]);return
    if '--enable' in A or '--enable-first' in A:
        with lock('launch.lock'):enable()
        if '--enable' in A:return
    if '--check' in A or '--background' in A:
        download('--check' in A);return
    with lock('launch.lock'):
        if current()!=HERE:
            run([current()/'Manager.exe',*A]);return
        start(HERE,18943,clean())
        app=run([HERE/'Desk.exe']+(['--workbuddy'] if w else []))
    run([HERE/'Manager.exe','--background'])
    app.wait()
    time.sleep(.8)
    finish()
if __name__=='__main__':
    ctypes.windll.kernel32.SetDllDirectoryW(None)
    try:main()
    except Exception as e:
        ROOT.mkdir(parents=True,exist_ok=True)
        with (ROOT/'desktop.log').open('a',encoding='utf8') as f:print(time.ctime(),type(e).__name__,str(e),file=f)
        if '--self-test' in A or '--verify-only' in A:sys.exit(1)
        if '--background' not in A:message('操作未完成。\n'+(str(e) or type(e).__name__))
        sys.exit(1)
