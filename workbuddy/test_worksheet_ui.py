import subprocess,tempfile,time,os,socket
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
    with socket.socket() as sock:
        sock.bind(('127.0.0.1',0));port=str(sock.getsockname()[1])
    source=Path(__file__).parent/'src'
    import sys;exe=Path(sys.executable)
    p=subprocess.Popen([exe,'-m','uvicorn','tutor_server:app','--port',port,'--log-level','error'],cwd=source,env=dict(os.environ,TUTOR_DATA=d,TUTOR_EXTRAS='1',TUTOR_PORT=port))
    try:
        browser=pw.chromium.launch(channel='msedge',headless=True)
        page=browser.new_page()
        page.on('pageerror',lambda e:print(e))
        page.set_default_timeout(4500)
        for _ in range(80):
            if p.poll() is not None:raise RuntimeError('server')
            try:socket.create_connection(('127.0.0.1',int(port)),.2).close();break
            except OSError:time.sleep(.1)
        page.goto('http://127.0.0.1:'+port+'/worksheet')
        host=page
        page=host.frame_locator('#wbFrame')
        page.locator('#lines').fill('8−5\t4\t3\n24÷6=4\n1÷0=0\n解释原理 | 解释 | 原理')
        page.locator('#check').click()
        page.locator('#counts').get_by_text('答错 1 题').wait_for()
        assert '待核 2 题' in page.locator('#counts').inner_text()
        page.locator('#save').click()
        page.get_by_text('已保存 4 题').wait_for()
        page.locator('#generate').click()
        page.get_by_text('生成 5 题').wait_for()
        page.locator('#archive').click()
        page.get_by_text('已存入应用中心 → WorkBuddy').wait_for()
        page.locator('#archive').click()
        page.get_by_text('练习卷已存在').wait_for()
        host.emulate_media(media='print')
        assert page.locator('#paper details').first.is_hidden()
        assert page.locator('#paper article').count()==5
        host.emulate_media(media='screen')
        host.set_viewport_size(dict(width=390,height=850))
        assert host.evaluate('document.documentElement.scrollWidth<=390')
        print('PASS: batch marks, uncertain cases, variant printing, idempotent archival, mobile')
        browser.close()
    finally:
        p.terminate();p.wait()
