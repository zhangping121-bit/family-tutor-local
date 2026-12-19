"""Build one Windows installer. Production signing key is never part of a build directory."""
from pathlib import Path
import os,sys,subprocess as sp,zipfile,shutil
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]).resolve()
app=base/'payload'
sys.path.insert(0,str(base/'deps'))
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
os.chdir(base)
# Preview keys cannot authorize a public channel.
if os.getenv('JT_RELEASE_PUBLIC_KEY'):
    pub=Path(os.environ['JT_RELEASE_PUBLIC_KEY']).read_bytes()
    if len(pub)!=32:raise ValueError('需要 32 字节 Ed25519 公钥')
    (app/'update.pub').write_bytes(pub)
    (app/'channel.enabled').write_text('stable')
elif (app/'channel.enabled').exists():raise ValueError('请在独立目录构建预览版')
elif not (app/'update.pub').exists():(app/'update.pub').write_bytes(Ed25519PrivateKey.generate().public_key().public_bytes_raw())
(app/'version').write_text(os.getenv('JT_VERSION','3.0.0'))
def freeze(name,extra,dest):
    sp.run([sys.executable,'-m','PyInstaller','--noconfirm','--windowed','--onefile','--name',name,'--icon','app.ico','--paths',str(base),'--distpath',str(dest),*extra,str(here/'manager.py')],env=dict(os.environ,PYTHONPATH=str(base/'deps')),check=True)
freeze('Manager',[],app)
with zipfile.ZipFile('package.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for f in sorted(app.rglob('*')):
        if f.is_file():
            if f.suffix in ['.sqlite3','.sqlite','.db','.log','.bak','.pyw','.pem','.dpapi','.key','.env','.pfx','.pyc'] or f.name in ['personal.flag','native-profile.json','mcp.local.json']:raise ValueError(f)
            z.write(f,f.relative_to(app))
freeze('FamilyTutor-Setup',['--add-data','package.zip;.','--add-data','payload/version;.'],base/'output')
