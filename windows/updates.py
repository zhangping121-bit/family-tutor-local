"""Signed, versioned releases. Never unpack over the working application."""
from pathlib import Path
import urllib.request as net, json,base64,hashlib,os,shutil,sqlite3,zipfile,uuid,re,tempfile
from contextlib import closing
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
FEED='https://github.com/zhangping121-bit/family-tutor-local/releases/latest/download/'
def atomic(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    temp=path.with_name(uuid.uuid4().hex+'.tmp')
    temp.write_bytes(data)
    os.replace(temp,path)
def version(s):
    if not re.fullmatch(r'\d+\.\d+\.\d+',s):raise ValueError('版本号无效')
    return tuple(map(int,s.split('.')))
def verify(raw,key):
    data=json.loads(raw)
    sig=base64.b64decode(data.pop('signature'),validate=True)
    Ed25519PublicKey.from_public_bytes(key).verify(sig,json.dumps(data,sort_keys=True,separators=(',',':')).encode())
    version(data['version'])
    if not 0<data['bytes']<=1024**3:raise ValueError('更新大小无效')
    return data
def manifest(key):
    with net.urlopen(FEED+'desktop.json',timeout=10) as r:raw=r.read(65536)
    return raw,verify(raw,key)
def check_file(path,data):
    if path.stat().st_size!=data['bytes']:raise ValueError('下载不完整')
    with path.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=data['sha256']:raise ValueError('更新校验失败')
def fetch(root,raw,data):
    name='desktop-'+data['version']+'.zip'
    with tempfile.TemporaryDirectory(dir=root) as t:
        path=Path(t)/name
        with net.urlopen(FEED+name,timeout=30) as r,path.open('wb') as f:
            while block:=r.read(1024*256):
                if f.tell()+len(block)>data['bytes']:raise ValueError('更新大小不符')
                f.write(block)
        check_file(path,data)
        path.replace(root/name)
        atomic(root/'pending.json',raw)
def snapshot(source,target):
    if not source.exists():return
    if source.is_symlink() or source.resolve()!=source.absolute():raise ValueError('自定义资料位置需单独核实')
    target.mkdir(parents=True)
    for f in source.rglob('*'):
        dst=target/f.relative_to(source)
        if f.is_symlink() or not f.resolve().is_relative_to(source.resolve()):raise ValueError('请先检查资料目录链接')
        if f.is_dir():dst.mkdir(exist_ok=True)
        elif f.name.endswith(('.sqlite3-wal','.sqlite3-shm')):continue
        elif f.suffix=='.sqlite3':
            with closing(sqlite3.connect(f.as_uri()+'?mode=ro',uri=True)) as a,closing(sqlite3.connect(dst)) as b:
                a.backup(b)
                if b.execute('pragma integrity_check').fetchall()!=[('ok',)]:raise RuntimeError('数据库备份检查失败')
        else:
            shutil.copy2(f,dst)
            with f.open('rb') as a,dst.open('rb') as b:
                if hashlib.file_digest(a,'sha256').digest()!=hashlib.file_digest(b,'sha256').digest():raise IOError('附件备份不一致')
def stage(root,archive,ver,folders,probe,activate=None):
    version(ver)
    slot=ver+'-'+uuid.uuid4().hex[:10]
    target=root/'versions'/slot
    backup=root/'backup'/slot
    backup.mkdir(parents=True)
    for i,f in enumerate(folders):snapshot(f,backup/str(i))
    with zipfile.ZipFile(archive) as z:
        if sum(i.file_size for i in z.infolist())>3*1024**3:raise ValueError('安装包大小异常')
        for name in z.namelist():
            if ':' in name or not (target/name).resolve().is_relative_to(target.resolve()):raise ValueError('非法路径')
        z.extractall(target)
    for rel in ['Manager.exe','Desk.exe','engine/FamilyTutor.exe','engine/TutorBridge.exe']:
        if not (target/rel).is_file():raise ValueError('安装文件缺失')
    if (target/'version').read_text().strip()!=ver:raise ValueError('版本不符')
    probe(target,backup)
    current=root/'current'
    # Caller holds launch.lock. Candidate checks use backup copies only, so
    # recovery never has to overwrite a child's newer work.
    previous=root/'previous'
    old=current.read_bytes() if current.exists() else None
    before=previous.read_bytes() if previous.exists() else None
    try:
        if old is not None:atomic(previous,old)
        atomic(current,slot.encode())
        if activate:activate(target)
    except Exception:
        for file,value in ((current,old),(previous,before)):
            if value is None:file.unlink(missing_ok=True)
            else:atomic(file,value)
        raise
    return target
