"""Run without arguments for isolated tests, or with --container in disposable CI only."""
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import httpx
import pymupdf
from docx import Document


def shared(client, origin, key):
    headers = {'Origin': origin, 'X-Tutor': 'local'}
    assert 'family-login' in client.get('/').text
    for path in ('/api/state', '/api/health', '/api/backup', '/api/library', '/workbench.js', '/family-ui.js', '/practice-studio.js', '/official'):
        assert client.get(path).status_code == 401
    assert client.post('/login', data={'password': key}).status_code == 403
    bad = client.post('/login', headers=headers, data={'password': 'wrong'})
    assert bad.status_code == 401 and not bad.cookies
    login = client.post('/login', headers=headers, data={'password': key})
    assert login.status_code == 303 and 'httponly' in login.headers['set-cookie'].lower()
    assert 'data-container="true"' in client.get('/').text
    assert client.get('/api/health').json()['version'] == json.loads(Path('releases.json').read_text('utf8'))[0]['version']
    assert client.get('/api/state', headers={'host':'unexpected.invalid'}).status_code == 403
    assert client.post('/api/progress', json={}, headers={'Origin': origin}).status_code == 403
    assert client.post('/api/progress', json={}, headers={**headers, 'Origin':'https://elsewhere.invalid'}).status_code == 403
    assert client.post('/api/ima', headers=headers, json={'action':'status'}).json() == {'configured':False,'managed':True}
    assert 'error' in client.post('/api/ima', headers=headers, json={'action':'connect'}).json()
    assert 'error' in client.post('/api/speech', headers=headers, json={}).json()
    assert client.post('/api/model', headers=headers, json={'port':12341,'name':'dummy'}).status_code == 422
    assert not client.get('/api/state').json()['books']
    doc = Document()
    doc.add_paragraph('1. 计算 25 + 14')
    b = io.BytesIO()
    doc.save(b)
    pdf = pymupdf.open()
    page = pdf.new_page()
    page.insert_text((40,40), '1. Calculate 11 + 25')
    page.set_rotation(90)
    for name, raw in [('math.pdf',pdf.tobytes()), ('test.docx',b.getvalue())]:
        result = client.post('/api/import', headers=headers, files={'papers':(name,raw)})
        result.raise_for_status()
    books = client.get('/api/state').json()['books']
    assert len(books) == 2 and all('25' in x['items'][0]['text'] for x in books)
    assert client.get('/api/backup').content.startswith(b'SQLite')
    key = client.post('/api/library', headers=headers, files={'file':('note.txt',b'test')},
                      data={'subject':'数学'}).json()['id']
    assert client.post('/api/quit', headers=headers, json={}).is_success
    assert client.get('/api/state').status_code == 401
    print('Login, origin, session, model controls, PDF, DOCX, library and backup OK', flush=True)
    return key


def isolated():
    from fastapi.testclient import TestClient
    with tempfile.TemporaryDirectory() as root:
        origin = 'https://learn.home.arpa:8443'
        os.environ.update(TUTOR_DATA=root, TUTOR_ORIGIN=origin, TUTOR_CONTAINER='1',
                          TUTOR_PORT='17933', TUTOR_MODEL_HOST='', TUTOR_MODEL_PORT='11434')
        import docker_access as gate
        import tutor_server as t
        import knowledge
        key = gate.password()
        with TestClient(t.app, base_url=origin, follow_redirects=False) as c:
            shared(c, origin, key)
            res = c.post('/login', headers={'Origin':origin}, data={'password':key})
            assert 'secure' in res.headers['set-cookie'].lower()
            gate.create_password(reset=True)
            assert c.get('/api/state').status_code == 401
            assert gate.password() != key
            for _ in range(10):
                assert c.post('/login', headers={'Origin':origin}, data={'password':'bad'}).status_code == 401
            assert c.post('/login', headers={'Origin':origin}, data={'password':'bad'}).status_code == 429
        for v in ('http://nas.lan','https://user@home','https://home/path','https://home?x=y','https://*'):
            os.environ['TUTOR_ORIGIN'] = v
            try:
                gate.origin()
            except ValueError:
                continue
            raise AssertionError(v)
        file = Path(root)/'ima.json'
        file.write_text('{"client":"test","key":"mock"}', encoding='utf8')
        knowledge.tencent = lambda endpoint, body, pair: {'is_end':True, 'info_list':[{'id':'1','name':'OK'}]}
        assert knowledge.dispatch({'action':'bases'},secret=file)['items'][0]['title']=='OK'
        assert not knowledge.CONFIG.exists()
        print('HTTPS, password reset, throttling, invalid origins and IMA file OK')


def docker(*args):
    return subprocess.check_output(['docker','compose',*args], text=True).strip()


def container():
    # Never use a user's normal Compose project for this destructive test.
    assert os.environ['COMPOSE_PROJECT_NAME'].startswith('tutorci-')
    origin = 'http://127.0.0.1:' + os.environ['TUTOR_PORT']
    headers = {'Origin':origin, 'X-Tutor':'local'}
    docker('up','--wait','--wait-timeout','120','--pull','never')
    cli = ('exec','-T','tutor','python','docker_access.py')
    key = docker(*cli, 'password')
    with httpx.Client(base_url=origin, timeout=60, trust_env=False) as c:
        media = shared(c, origin, key)
    docker('down')
    docker('up','--wait','--wait-timeout','120','--pull','never')
    assert key == docker(*cli,'password')
    with httpx.Client(base_url=origin, headers=headers, timeout=120, trust_env=False) as c:
        c.post('/login', data={'password':key})
        assert len(c.get('/api/state').json()['books'])==2
        assert c.get('/api/video/'+media).content == b'test'
        assert docker('exec','-T','tutor','id','-u') == '10001'
        print('Recreation preserved credentials, DB and library', flush=True)
        # Generate an original OCR fixture using the actual image font.
        png = subprocess.check_output(['docker','compose','exec','-T','tutor','python','-c',
            "from PIL import Image,ImageDraw; import sys,workspace; im=Image.new('RGB',(630,125),'white'); "
            "f=workspace.text_font().font_variant(size=40); ImageDraw.Draw(im).text((20,20),'1. 计算 25 + 14',fill='black',font=f); "
            "im.save(sys.stdout.buffer,'PNG')"])
        data = {'papers':('photo.png',png)}
        r = c.post('/api/import',files=data)
        assert r.status_code == 422 and 'OCR' in r.json()['detail']
        subprocess.run(['docker','compose','run','--rm','--no-deps','tutor','python','docker_access.py','install-ocr'],check=True)
        docker('restart','tutor')
        docker('up','--wait','--wait-timeout','120','--pull','never')
        c.post('/login',data={'password':key})
        r = c.post('/api/import',files=data)
        r.raise_for_status()
        book = next(b for b in c.get('/api/state').json()['books'] if b['id']==r.json()['id'])
        assert '25' in book['items'][0]['text'], book['items'][0]['text']
        print('Optional offline OCR on synthetic image OK')


if __name__ == '__main__':
    if sys.argv[1:] == ['--container']:
        container()
    else:
        isolated()
