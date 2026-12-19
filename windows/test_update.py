"""Simulate the release endpoint entirely offline, without touching installed profiles."""
import sys,json,base64,hashlib,tempfile,io
from pathlib import Path
from unittest.mock import patch
base=Path(sys.argv[1])
release_version=(base/'payload/version').read_text().strip()
sys.path[:0]=[str(base),str(base/'deps')]
import manager as m,updates as u
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
with tempfile.TemporaryDirectory(dir=base) as tmp:
    root=m.ROOT=Path(tmp)
    m.windows_open=lambda:False
    m.LOCAL=root
    m.os.environ.pop('TUTOR_DATA',None)
    here=m.HERE=root/'versions'/'old'
    here.mkdir(parents=True)
    m.STATE=root/'Profile'
    m.DB=root/'mock-db'
    m.WB=root/'mock-w'
    m.STATE.mkdir()
    (root/'current').write_text('old')
    (here/'version').write_text('2.9.0')
    (here/'channel.enabled').touch()
    key=Ed25519PrivateKey.generate()
    (here/'update.pub').write_bytes(key.public_key().public_bytes_raw())
    data=(base/'package.zip').read_bytes()
    doc=dict(version=release_version,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
    doc['signature']=base64.b64encode(key.sign(json.dumps(doc,sort_keys=True,separators=(',',':')).encode())).decode()
    requests=[]
    def endpoint(url,**kw):
        requests.append(url)
        return io.BytesIO(json.dumps(doc).encode() if url.endswith('.json') else data)
    mode=m.STATE/'mode'
    with patch.object(u.net,'urlopen',endpoint),patch.object(m,'message',return_value=False):
        mode.write_text('manual')
        m.download(False)
        assert not requests
        m.download(True)
        assert len(requests)==1
        mode.write_text('notify')
        m.download(False)
        assert len(requests)==2 and not (root/'pending.json').exists()
        mode.write_text('auto')
        m.download(False)
        assert (root/'pending.json').exists() and m.current()==here
    with patch.object(m,'health',return_value={'desktopBuild':'old'}),patch.object(m,'req',return_value=False):
        m.finish()
        assert m.current()==here
    with patch.object(m,'health',side_effect=[{'desktopBuild':'old'},{},{},{}]),patch.object(m,'req',return_value=True),patch.object(m,'probe'),patch.object(m,'shortcuts'):
        m.finish()
        assert m.current()!=here and (m.current()/'version').read_text()==release_version
        assert (root/'previous').read_text()=='old'
    print('offline simulated feed: manual, decline, automatic, busy deferral, activation OK')
