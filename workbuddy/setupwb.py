import os,sys,json,shutil,tempfile,datetime,zipfile,subprocess,ctypes
from pathlib import Path
from http.client import HTTPConnection
import time
PREVIOUS=('1.3.8','1.3.7','1.3.6','1.3.5','1.3.4','1.3.3','1.3.2','1.3.1','1.3.0','1.2.1','1.2.0','1.1.0','1.0.0')
def upgrade_service(base):
    for version in PREVIOUS:
        stop_previous(base,version)
def stop_previous(base,version):
    """Only ask our own previous service on this exact port to exit normally."""
    path=base/'FamilyTutorWB'/version/'app/FamilyTutor.exe'
    if not path.exists():return
    query="""$p=Get-NetTCPConnection -LocalPort 18943 -State Listen -ErrorAction SilentlyContinue | Where-Object LocalAddress -eq '127.0.0.1';if ($p -and ((Get-Process -Id $p.OwningProcess).Path -eq $env:PREVIOUS_WB_EXE)) {Write-Output 'old'}"""
    out=subprocess.run(['powershell.exe','-NoProfile','-NonInteractive','-Command',query],env=dict(os.environ,PREVIOUS_WB_EXE=str(path)),capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW,timeout=20)
    if out.stdout.strip()!=b'old':return
    if version not in ('1.1.0','1.0.0'):
        # Never invalidate an already paired browser. Current releases share the same local RPC.
        check=HTTPConnection('127.0.0.1',18943,timeout=5)
        try:
            import uuid
            check.request('POST','/extras/agent',json.dumps(dict(action='poll',tab=str(uuid.uuid4()))),{'Content-Type':'application/json','Origin':'http://127.0.0.1:18943','X-Tutor':'local'})
            if any(row.get('active') for row in json.load(check.getresponse())['items']):raise RuntimeError('请先保存工作并断开旧版家有同桌，再重新运行安装程序。')
        finally:check.close()
    c=HTTPConnection('127.0.0.1',18943,timeout=4)
    try:
        c.request('POST','/api/quit',b'{}',{'Content-Type':'application/json','Origin':'http://127.0.0.1:18943','X-Tutor':'local'})
        if c.getresponse().status!=200:raise RuntimeError('请先退出旧版专家服务')
    finally:c.close()
    time.sleep(1.5)
def refresh_package(package, dest, backup):
    """Keep the bundled server and its web assets together during an in-place update."""
    if dest.resolve().parent != dest.parent.resolve() or dest.is_symlink():
        raise ValueError('请检查安装目录。')
    # Only use files supplied by the clean build. No family profiles, live
    # databases or unrelated files are scanned or removed on an upgrade.
    old = backup / 'previous'
    applied = []
    with tempfile.TemporaryDirectory(prefix='staging-', dir=backup) as tmp:
        staging = Path(tmp)
        staged = []
        for entry in package.infolist():
            name = Path(entry.filename)
            if entry.is_dir() or not name.parts or name.parts[0] not in ('app', 'expert'):
                continue
            if name.is_absolute() or '..' in name.parts or ':' in entry.filename:
                raise ValueError('安装文件名无效。')
            target = dest / name
            if not target.resolve().is_relative_to(dest.resolve()) or target.is_symlink():
                raise ValueError('请检查安装文件路径。')
            data = package.read(entry)
            if target.is_file() and target.read_bytes() == data:
                continue
            candidate = staging / name
            candidate.parent.mkdir(parents=True, exist_ok=True)
            with candidate.open('xb') as f:
                f.write(data)
            staged.append((candidate, target, old / name))
        try:
            # If the running desktop holds its executable open, fail before
            # changing the browser interface. All moves stay on the same drive.
            staged.sort(key=lambda item: item[1].suffix.lower() != '.exe')
            for candidate, target, before in staged:
                target.parent.mkdir(parents=True, exist_ok=True)
                if target.exists():
                    before.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(target, before)
                candidate.replace(target)
                applied.append((target, before))
        except OSError as exc:
            for target, before in reversed(applied):
                if before.exists():
                    before.replace(target)
                else:
                    target.unlink(missing_ok=True)
            raise RuntimeError('程序文件未能更新，已撤销本次替换。请退出家有同桌和专家服务，检查磁盘空间后重试。') from exc

def install(home,base,test=False):
 wb=home/'.workbuddy'
 name='family-tutor-wb'
 dest=base/'FamilyTutorWB'/'1.3.9'
 pl=wb/'plugins'
 market=pl/'marketplaces/my-experts'
 index=market/'.codebuddy-plugin/marketplace.json'
 accounts=list((wb/'experts/custom').glob('*/experts.json'))
 registry=pl/'installed_plugins.json'
 full=len(accounts)==1 and index.exists() and registry.exists()
 def load(p):return json.loads(p.read_text('utf-8-sig')) if p.exists() else {}
 mcp=wb/'mcp.json'
 config=load(mcp)
 server=dict(type='stdio',command=str(dest/'app/TutorBridge.exe'),args=[],env={'TUTOR_PORT':'18943'})
 servers=config.setdefault('mcpServers',{})
 if 'family_tutor_wb' in servers and servers['family_tutor_wb'].get('command') not in [server['command'],*(str(base/'FamilyTutorWB'/v/'app/TutorBridge.exe') for v in PREVIOUS)]:raise ValueError('同名连接器已存在，请检查配置。')
 servers['family_tutor_wb']={**servers.get('family_tutor_wb',{}),**server}
 writes={mcp:config}
 now=datetime.datetime.now(datetime.timezone.utc)
 stamp=now.isoformat(timespec='milliseconds').replace('+00:00','Z')
 cache=pl/'cache/my-experts'/name/'1.3.9'
 if full:
  items=load(accounts[0]);cat=load(index);reg=load(registry)
  if name not in items:items.append(name)
  if not any(x['name']==name for x in cat['plugins']):cat['plugins'].append(dict(name=name,source='./plugins/'+name,description='家有同桌 · 拍题与复习',version='1.3.9'))
  for item in cat['plugins']:
   if item.get('name')==name:item.update(version='1.3.9',description='家有同桌 · 拍题、学科自学、组卷、复测及家长报告')
  entries=reg['plugins'].setdefault(name+'@my-experts',[])
  entry=next((v for v in entries if v.get('scope')=='user'),None)
  if entry is None:
   entry=dict(scope='user',installedAt=stamp)
   entries.append(entry)
  entry.update(installPath=str(cache),version='1.3.9',lastUpdated=stamp)
  writes.update({index:cat,registry:reg,accounts[0]:items})
 backup=dest.parent/'backups'/now.strftime('%Y%m%d%H%M%S%f')
 backup.mkdir(parents=True)
 with zipfile.ZipFile(Path(__file__).with_name('bundle.zip')) as z:
  if not dest.exists():z.extractall(dest)
  elif not (dest/'app/TutorBridge.exe').exists():raise RuntimeError('安装目录不完整，请移出旧目录后重试。')
  else:
   refresh_package(z,dest,backup)
 expert=dest/'expert'
 (expert/'mcp.json').write_text(json.dumps({'mcpServers':{'family_tutor_wb':server}},ensure_ascii=False,indent=2),'utf8')
 targets=[(x,wb/'skills'/x.name) for x in (expert/'skills').iterdir()]
 if full:targets.extend([(expert,market/'plugins'/name),(expert,cache)])
 for src,target in targets:
  if target.exists() and not target.resolve().is_relative_to(wb.resolve()):raise ValueError('请检查工作目录链接')
  for item in src.rglob('*'):
   if not item.is_file():continue
   dst=target/item.relative_to(src)
   if not dst.resolve().is_relative_to(wb.resolve()):raise ValueError('请检查技能目录')
   if dst.exists():
    if dst.read_bytes()==item.read_bytes():continue
    bak=backup/'plugins-backup'/dst.relative_to(wb)
    bak.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(dst,bak)
   dst.parent.mkdir(parents=True,exist_ok=True)
   temp=dst.with_suffix('.wb-install-new')
   with temp.open('xb') as f:f.write(item.read_bytes())
   temp.replace(dst)
 old={p:p.read_bytes() if p.exists() else None for p in writes}
 for p,b in old.items():
  if b is not None:(backup/p.name).write_bytes(b)
 applied=[]
 try:
  for p,obj in writes.items():
   p.parent.mkdir(parents=True,exist_ok=True)
   temp=p.with_suffix('.family-tutor.tmp')
   with temp.open('x',encoding='utf8') as f:json.dump(obj,f,ensure_ascii=False,indent=2)
   if (p.read_bytes() if p.exists() else None)!=old[p]:raise RuntimeError('配置正在更新，请稍后重试。')
   temp.replace(p);applied.append(p)
 except Exception:
  for p in applied:
   if old[p] is None:p.unlink()
   else:p.write_bytes(old[p])
  raise
 if not test:
  target=dest/'app/FamilyTutor.exe'
  env=dict(os.environ,TUTOR_WB_EXE=str(target))
  subprocess.run(['powershell.exe','-NoProfile','-NonInteractive','-Command',"""$w=New-Object -ComObject WScript.Shell;$l=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) '家有同桌 WorkBuddy.lnk'));$l.TargetPath=$env:TUTOR_WB_EXE;$l.WorkingDirectory=Split-Path $env:TUTOR_WB_EXE;$l.Save()"""],env=env,creationflags=subprocess.CREATE_NO_WINDOW,check=True)
  shutil.copyfile(expert/'README.md',dest/'使用说明.txt')
  upgrade_service(base)
  subprocess.Popen([target],cwd=target.parent)
 return full
if __name__=='__main__' and '--self-test' in sys.argv:
 with tempfile.TemporaryDirectory() as td:
  h=Path(td);install(h,h,True)
  assert (h/'FamilyTutorWB/1.3.9/app/TutorBridge.exe').is_file()
  assert len(list((h/'.workbuddy/skills').glob('*/SKILL.md')))>=12
 sys.exit(0)
if __name__=='__main__':
 try:
  full=install(Path.home(),Path(os.environ['LOCALAPPDATA'])/'Programs')
  msg=('已登记到我的专家。' if full else '已安装技能和连接器，请在 WorkBuddy 中导入专家 ZIP。')+'请重开 WorkBuddy 并新建家教对话。在工作台点「应用中心 → WorkBuddy → 连接助手」，核对本机技能后点「授权本页」。'
 except Exception as e:msg='安装未全部完成。'+str(e)
 ctypes.windll.user32.MessageBoxW(None,msg,'家有同桌 · WorkBuddy',0)
