import os,sys,subprocess,tempfile,time,json,socket
from pathlib import Path
from unittest.mock import patch
from concurrent.futures import ThreadPoolExecutor
import pymupdf

def check():
    from fastapi.testclient import TestClient
    import tutor_server as server
    import knowledge, tutor_mcp
    c=TestClient(server.app,base_url=server.ORIGIN)
    headers={'origin':server.ORIGIN,'x-tutor':'local'}
    assert c.post('/extras/agent',json={}).status_code==403
    assert c.post('/extras/stdio',headers=headers,json={}).status_code==403
    assert c.post('/extras/micro',headers=headers,json={'id':'../bad'}).status_code==400
    assert not tutor_mcp.validate('show_question',{'paper':'x','number':True,'panel':'question'})
    def ima(**data):
        return c.post('/extras/ima',headers=headers,json=data).json()
    with patch.object(knowledge,'tencent',return_value={'info_list':[{'id':'demo','name':'test'}]}):
        assert ima(action='connect',client='demo',key='dummy-key')['items'][0]['id']=='demo'
        assert b'dummy-key' not in knowledge.CONFIG.read_bytes()
        assert knowledge.credentials()==('demo','dummy-key')
        assert ima(action='clear')=={'configured':False}
    print('Local guards and mock IMA OK',flush=True)

def browser():
    import urllib.request
    from playwright.sync_api import sync_playwright
    from tutor_mcp import Client
    url='http://127.0.0.1:'+os.environ['TUTOR_PORT']
    with sync_playwright() as pw,ThreadPoolExecutor(1) as pool:
        browser=pw.chromium.launch(channel='msedge',headless=True)
        page=browser.new_page()
        page.set_default_timeout(12000)
        page.on('pageerror',lambda e:print(str(e),flush=True))
        page.on('dialog',lambda d:(print(d.message,flush=True),d.accept()))
        page.goto(url.rstrip('/')+'/simple')
        doc=pymupdf.open()
        doc.new_page().insert_text((50,100),'1. Calculate 3 + 2')
        r=page.request.post(url+'/api/import',headers={'Origin':url,'X-Tutor':'local'},multipart={'papers':{'name':'demo.pdf','mimeType':'application/pdf','buffer':doc.tobytes()}})
        assert r.ok,r.text()
        page.reload()
        page.get_by_text('制作配音微课').first.wait_for()
        page.get_by_text('辅导工具',exact=True).click()
        page.get_by_text('MCP · 连接本机助手').click()
        client=Client()
        client.run('initialize',{})
        assert client.run('tools/call',{'name':'list_papers'})['isError']
        page.get_by_text('授权本页').click()
        page.locator('dialog[open] button').first.click()
        page.wait_for_timeout(1600)
        papers=pool.submit(client.send,'call',name='list_papers',args={}).result()
        assert papers[0]['numbers']==[1], papers
        assert client.send('call',name='show_question',args={'paper':papers[0]['paper'],'number':1,'panel':'explain'})['ok']
        page.get_by_text('辅导工具',exact=True).click()
        page.get_by_text('断开',exact=True).click()
        page.wait_for_timeout(500)
        assert 'error' in client.send('call',name='study_summary',args={})
        client.stop.set()
        page.locator('dialog[open] button').first.click()
        print('Browser and MCP pairing OK',flush=True)
        if os.getenv('TUTOR_TEST_VIDEO'):
            page.get_by_text('制作配音微课').first.click()
            page.locator('article details textarea').last.fill('先想一想，三加二等于几？\n答案是五。')
            page.get_by_text('生成或播放 MP4').first.click()
            page.wait_for_function("document.querySelector('article video')?.duration>0",timeout=50000)
            print('Video seconds',page.locator('article video').first.evaluate('v=>v.duration'))
        browser.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as td:
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0))
            port=str(sock.getsockname()[1])
        os.environ.update(TUTOR_EXTRAS='1',TUTOR_DATA=td,TUTOR_PORT=port)
        check()
        p=subprocess.Popen([sys.executable,'-m','uvicorn','tutor_server:app','--port',port,'--log-level','error'])
        try:
            for _ in range(100):
                try:
                    socket.create_connection(('127.0.0.1',int(port)),.2).close()
                    break
                except OSError:time.sleep(.1)
            browser()
        finally:
            p.terminate()
            p.wait()
