"""Prepare local release assets for review. Does not publish or generate keys."""
import sys,os,json,base64,hashlib,shutil,zipfile
from pathlib import Path
base,keyfile,out,notes=map(Path,sys.argv[1:])
sys.path.insert(0,str(base/'deps'))
from cryptography.hazmat.primitives.serialization import load_pem_private_key
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from updates import verify,check_file
from getpass import getpass
if keyfile.resolve().is_relative_to(base.resolve()) or keyfile.resolve().is_relative_to(out.resolve()):
    raise ValueError('签名私钥须离线存放在构建区和交付区之外')
key=load_pem_private_key(keyfile.read_bytes(),getpass('签名密钥口令：').encode())
if not isinstance(key,Ed25519PrivateKey):raise ValueError('需要 Ed25519 私钥')
pub=key.public_key().public_bytes_raw()
archive=base/'package.zip'
with zipfile.ZipFile(archive) as z:
    if z.read('update.pub')!=pub or 'channel.enabled' not in z.namelist():raise ValueError('非同一发布通道')
    v=z.read('version').decode().strip()
with archive.open('rb') as f:
    doc=dict(version=v,notes=notes.read_text('utf8')[:800],bytes=archive.stat().st_size,sha256=hashlib.file_digest(f,'sha256').hexdigest())
doc['signature']=base64.b64encode(key.sign(json.dumps(doc,sort_keys=True,separators=(',',':')).encode())).decode()
raw=json.dumps(doc,ensure_ascii=False,indent=2).encode()
verified=verify(raw,pub)
out.mkdir(parents=True,exist_ok=False)
target=out/('desktop-'+v+'.zip')
shutil.copy2(archive,target)
check_file(target,verified)
setup=out/'FamilyTutor-Setup-x64.exe'
shutil.copy2(base/'output/FamilyTutor-Setup.exe',setup)
with setup.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
(out/'SHA256SUMS.txt').write_text(f'{digest}  {setup.name}\n{verified["sha256"]}  {target.name}\n','ascii')
(out/'desktop.json').write_bytes(raw)
