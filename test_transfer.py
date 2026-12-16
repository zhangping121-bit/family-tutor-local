"""Run on disposable libraries, including failed verification and rollback."""
import json,os,sqlite3,zipfile,tempfile
from pathlib import Path
from contextlib import closing
from fastapi.testclient import TestClient
from family_transfer import export,restore,switch,active,DB,PACK
with tempfile.TemporaryDirectory() as tmp:
    home=Path(tmp)
    source=home/'default'
    os.environ.update(TUTOR_DATA=str(source),TUTOR_PORT='18756')
    import tutor_server as t
    c=TestClient(t.app,base_url=t.ORIGIN,headers={'origin':t.ORIGIN,'x-tutor':'local'})
    assert c.post('/api/progress',json={'f'*64:{'score':91,'folderHints52':[{'name':'微课'}]}}).is_success
    assert c.post('/api/library',data={'subject':'数学'},files={'file':('math.txt',b'lesson')}).is_success
    m=dict(id='demo',grade='七年级',term='全年',subject='数学',edition='通用',version=1,title='有理数',publisher='测试者',licenseNote='仅限本人',lessons=[dict(question='1+2',answer='3')])
    assert c.post('/api/packs/install',files={'file':('math.json',json.dumps(m).encode())},data={'source':'机构授权'}).is_success
    assert c.get('/api/packs/file/demo?download=true').status_code==403
    (source/'token.env').write_text('NOT EXPORTED')
    a=home/'family.zip'
    assert export(source,a)==5
    dest=restore(a,home)
    switch(dest,home)
    assert active(home)==dest and dest!=source
    with closing(sqlite3.connect(dest/DB)) as db:
        assert json.loads(db.execute('select val from saved where id=?',('f'*64,)).fetchone()[0])['score']==91
    assert (dest/PACK).exists()
    assert any(p.read_bytes()==b'lesson' for p in (dest/'我的资料').iterdir())
    assert not (dest/'token.env').exists()
    switch(source,home)
    assert active(home)==source
    assert export(source,home/'light.zip',False)==1
    assert not (restore(home/'light.zip',home)/PACK).exists()
    with zipfile.ZipFile(a) as z,zipfile.ZipFile(home/'changed.zip','w') as out:
        for n in z.namelist():out.writestr(n,z.read(n) if n!=DB else b'damaged')
    try:restore(home/'changed.zip',home)
    except ValueError:pass
    else:raise AssertionError('modified database accepted')
    assert active(home)==source
    print('passed: snapshot + data + material + packs + rollback + lightweight + corruption')
