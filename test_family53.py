"""Exercise two children and one shared resource in an empty, disposable library."""
import json
import os
import tempfile
from uuid import uuid4
from fastapi.testclient import TestClient

with tempfile.TemporaryDirectory() as tmp:
    os.environ.update(TUTOR_DATA=tmp, TUTOR_PORT="18783", FD_PHONE_TEST="1")
    import tutor_server as app
    from family47 import PACKS

    desktop = TestClient(app.app, base_url=app.ORIGIN)
    desktop.headers.update({'Origin':app.ORIGIN,'X-Tutor':'local','X-Learner':'main'})
    def post(path, **kwargs):
        response=desktop.post('/api/'+path,**kwargs)
        assert response.status_code==200,(path,response.text[:160])
        return response.json()
    def get(path):
        response=desktop.get('/api/'+path)
        assert response.status_code==200,(path,response.text[:160])
        return response.json()
    def create(action,name,grade):
        return post('family47',json=dict(action=action,record={'name':name,'grade':grade},consent=True))['active']

    assert not get('phone53/state')['active']
    create('setup','甲','七年级')
    sample=dict(id='sample',title='计算',grade='七年级',term='全年',subject='数学',
                edition='通用',version=1,lessons=[dict(question='1 + 2',answer='3')])
    meta=post('packs/install',files={'file':('sample.json',json.dumps(sample).encode())})
    ident=str(uuid4())
    link=dict(name='七上',grade='七年级',term='上学期',subject='数学',edition='人教版',chapter='有理数')
    post('packs/bind',json=dict(id=ident,link=link))
    post('progress',json={PACKS:{'pack50:sample:1:0':True}})
    post('event',json=dict(kind='ok',book='test',n=1))
    second=create('new','乙','高一')
    assert desktop.post('/api/progress',json={PACKS:{'old':True}}).status_code==409
    assert desktop.post('/api/packs/bind',json=dict(id=ident,link=None)).status_code==409
    assert desktop.post('/api/packs/remove',json=meta).status_code==409
    desktop.headers['X-Learner']=second
    assert not get('packs/marks') and not get('state')['events'] and PACKS not in get('state')['progress']
    assert get('packs')[0]['id']=='sample'
    post('move53/scope',json=dict(grade='高一',term='下学期',subject='物理',edition='校本教材'))
    post('packs/remove',json=meta)
    post('family47',json=dict(action='switch',id='main'))
    desktop.headers['X-Learner']='main'
    state=get('state')
    assert state['progress'][PACKS]['folder53:'+ident]==link
    assert len(state['events'])==1 and get('packs/marks')=={'pack50:sample:1:0':True}
    assert not get('packs')
    post('packs/bind',json=dict(id=ident,link=None))
    assert 'folder53:'+ident not in get('state')['progress'][PACKS]
    print('OK - family switch, stale tabs, folder activation, shared content, individual records')
