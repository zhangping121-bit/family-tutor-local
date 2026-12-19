from pathlib import Path
import tempfile,sys,os,shutil,json,sqlite3,base64,subprocess as sp,time,hashlib,zipfile
base=Path(sys.argv[1])
release_version=(base/'payload/version').read_text().strip()
sys.path[:0]=[str(base),str(base/'deps')]
from updates import *
import manager as m
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.exceptions import InvalidSignature
home=Path(tempfile.mkdtemp(dir=base))
m.ROOT=home/'install'
m.HOME=home
m.DB=home/'.family-tutor-local'
m.WB=home/'.family-tutor-wb'
m.STATE=m.ROOT/'Profile'
print(home,flush=True)
lib=m.DB/'家庭辅导.sqlite3'
m.DB.mkdir()
with closing(sqlite3.connect(lib)) as c,c:
    c.execute('create table records (id integer primary key, grade text)')
    c.execute("insert into records values (1,'七年级')")
(m.DB/'附件').write_bytes(b'photo')
archive=base/'package.zip'
key=Ed25519PrivateKey.generate()
data=dict(version=release_version,bytes=archive.stat().st_size,sha256=hashlib.sha256(archive.read_bytes()).hexdigest())
sig=key.sign(json.dumps(data,sort_keys=True,separators=(',',':')).encode())
data['signature']=base64.b64encode(sig).decode()
assert verify(json.dumps(data),key.public_key().public_bytes_raw())['version']==release_version
try:verify(json.dumps(dict(data,version='4.0.0')),key.public_key().public_bytes_raw())
except InvalidSignature:pass
else:raise RuntimeError('signature')
try:check_file(archive,dict(data,sha256='0000'))
except ValueError:pass
else:raise RuntimeError('hash')
print('valid signature / invalid signature / invalid hash OK',flush=True)
m.ROOT.mkdir()
atomic(m.ROOT/'current',b'previous')
def fail(*args):raise RuntimeError('intentional')
try:stage(m.ROOT,archive,release_version,[m.DB],fail)
except RuntimeError as exc:assert str(exc)=='intentional'
assert (m.ROOT/'current').read_bytes()==b'previous'
bad=home/'bad'
bad.mkdir()
(bad/'坏库.sqlite3').write_bytes(b'not-a-db')
try:stage(m.ROOT,archive,release_version,[bad],fail)
except sqlite3.Error:pass
else:raise RuntimeError('backup')
assert (m.ROOT/'current').read_bytes()==b'previous'
print('failure and corrupt backup blocked activation',flush=True)
with closing(sqlite3.connect(lib)) as c,c:
    c.execute('alter table records rename to desktop_test_records')
old=lib.read_bytes()
slot=stage(m.ROOT,archive,release_version,[m.DB,m.WB],m.probe)
assert lib.read_bytes()==old and m.current()==slot
backup=m.ROOT/'backup'/slot.name/'0'
assert (backup/'附件').read_bytes()==b'photo'
with closing(sqlite3.connect(backup/lib.name)) as c:assert c.execute('select grade from desktop_test_records').fetchone()[0]=='七年级'
print('isolated install, both routes, database + attachment restore check OK',flush=True)
with zipfile.ZipFile(archive) as z:
    assert not z.testzip()
    for item in z.namelist():
        if item.endswith(('.html','.js','.json','.txt','.md','.css')):
            t=z.read(item)
            for source in [Path.home(),base,Path(__file__).resolve().parent]:
                assert str(source).encode() not in t and source.as_posix().encode() not in t,item
print('distribution text scan OK')
