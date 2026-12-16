"""Run directly with Python and httpx. Never opens the user's library."""
import hashlib
import json
import os
import tempfile
from fastapi.testclient import TestClient

with tempfile.TemporaryDirectory() as home:
    os.environ.update(TUTOR_DATA=home,TUTOR_PORT="18754")
    import tutor_server as server
    c=TestClient(server.app,base_url=server.ORIGIN)
    headers={'origin':server.ORIGIN,'x-tutor':'local'}
    key='f'*64
    assert c.post('/api/progress',json={key:{'course':'保留'}},headers=headers).is_success
    def upload(m,prev='',sha=''):
        return c.post('/api/packs/install',files={'file':('pack.json',json.dumps(m).encode())},
                      headers=headers,data={'previous':prev,'expected':sha})
    pack=dict(id='demo',grade='高一',subject='物理',term='下学期',edition='人教版',title='测试',
              version=1,lessons=[dict(question='一加一',answer='二')])
    assert upload(pack,sha='0'*64).status_code==422
    assert upload(dict(pack,id='../bad')).status_code==422
    assert c.get('/api/packs').json()==[]
    a=upload(pack).json()
    assert a==upload(pack).json()
    updated=dict(pack,version=2,title='更新')
    assert upload(updated).status_code==422
    assert upload(dict(updated,grade='高二'),a['sha256']).status_code==422
    assert c.get('/api/packs/file/demo').json()==pack
    b=upload(updated,a['sha256']).json()
    assert c.get('/api/packs/file/demo').json()==updated
    assert c.post('/api/packs/remove',json=a,headers=headers).status_code==422
    assert c.post('/api/packs/remove',json=b).status_code==403
    assert c.post('/api/packs/remove',json=b,headers=headers).is_success
    assert c.get('/api/packs/file/demo').status_code==404
    assert c.get('/api/state').json()['progress'][key]['course']=='保留'
    for k in ('paper','copy'):
        m=dict(pack,id=k)
        r=c.post('/api/packs/install',headers=headers,files={'file':('test.pdf',b'%PDF-1.7\n')},data={'metadata':json.dumps(m)})
        assert r.is_success
    assert c.post('/api/packs/remove',json=c.get('/api/packs').json()[0],headers=headers).is_success
    assert c.get('/api/packs/file/paper').content==b'%PDF-1.7\n'
    print('resource lifecycle passed')
