"""End-to-end check with a blank, temporary Windows account directory and workbook.

Run with the test Python containing Playwright. Pass a directory with both
FamilyTutor.exe and TutorBridge.exe, or use src/dist/FamilyTutor.
"""
from __future__ import annotations

import argparse
import itertools
import json
import os
import queue
import socket
import subprocess
import tempfile
import threading
import time
from contextlib import contextmanager
from http.client import HTTPConnection
from pathlib import Path

import more_tests

CLIENT = 'WB demo · isolated test'
LOCAL = '本机技能 · AI 家教'


@contextmanager
def running_process(command, env, folder, *, pipe=False):
    p = subprocess.Popen(
        command, stdin=subprocess.PIPE if pipe else subprocess.DEVNULL,
        stdout=subprocess.PIPE if pipe else subprocess.DEVNULL,
        env=env, cwd=folder, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    try:
        yield p
    finally:
        if p.poll() is None and pipe:
            try:
                p.stdin.close()
                p.wait(timeout=8)
            except (BrokenPipeError, subprocess.TimeoutExpired):
                pass
        if p.poll() is None:
            p.terminate()
            try:
                p.wait(timeout=8)
            except subprocess.TimeoutExpired:
                p.kill()
                p.wait()
        if p.stdout:
            p.stdout.close()


def temporary_environment(folder):
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    home = folder / 'home'
    wb = folder / 'library'
    local = home / 'AppData' / 'Local'
    roaming = home / 'AppData' / 'Roaming'
    for path in (wb, local, roaming):
        path.mkdir(parents=True)
    env = {k:v for k,v in os.environ.items() if not k.upper().startswith(('TUTOR_', '_PYI_'))}
    env.update(TUTOR_DATA=str(wb), TUTOR_PORT=str(port), TUTOR_NO_BROWSER='1',
               HOME=str(home), USERPROFILE=str(home), APPDATA=str(roaming),
               LOCALAPPDATA=str(local), TEMP=str(folder), TMP=str(folder), PYTHONUTF8='1')
    return port, env


def require_blank_app(proc, port, env):
    deadline = time.monotonic() + 40
    while time.monotonic() < deadline:
        if proc.poll() is not None:
            raise RuntimeError('The temporary server exited during launch')
        conn = HTTPConnection('127.0.0.1', port, timeout=2)
        try:
            conn.request('GET','/api/health')
            state = json.load(conn.getresponse())
            if (state.get('app') != 'family-tutor-local' or not state.get('ready')
                    or state.get('personal') or state.get('shared')
                    or not (Path(env['TUTOR_DATA'])/'家庭辅导.sqlite3').is_file()):
                raise RuntimeError('Refusing to pair outside the isolated test workbook')
            print('Isolated workbook started, version', state.get('expert'), flush=True)
            return
        except OSError:
            time.sleep(.15)
        finally:
            conn.close()
    raise TimeoutError('The test workbook did not start')


class Session:
    def __init__(self, process, page):
        self.page = page
        self.proc = process
        self.ids = itertools.count(1)
        self.messages = queue.Queue()
        self.passed = set()
        threading.Thread(target=self.read_messages,daemon=True).start()

    def read_messages(self):
        for raw in self.proc.stdout:
            self.messages.put(raw)
        self.messages.put(None)

    def rpc(self, method, **params):
        item = dict(jsonrpc='2.0',method=method,params=params)
        if not method.startswith('notifications/'):
            item['id'] = next(self.ids)
        self.proc.stdin.write((json.dumps(item)+'\n').encode('utf8'))
        self.proc.stdin.flush()
        if 'id' not in item:
            return
        try:
            # Route interception is on the synchronous Playwright thread. Pump
            # it while the browser carries out a command from the stdio client.
            deadline=time.monotonic()+70
            while self.messages.empty() and time.monotonic()<deadline:
                self.page.wait_for_timeout(15)
            raw = self.messages.get_nowait()
        except queue.Empty:
            raise TimeoutError(f"Timed out in {method} {params.get('name','')}") from None
        if not raw:
            raise RuntimeError('TutorBridge closed the stdio stream')
        message = json.loads(raw)
        if message.get('id') != item['id'] or 'error' in message:
            raise RuntimeError((method, params.get('name'), message))
        return message['result']

    def initialize(self):
        init = self.rpc('initialize', protocolVersion='2025-06-18', capabilities={},
                        clientInfo=dict(name=CLIENT,version='1'))
        assert 'tools' in init['capabilities']
        self.rpc('notifications/initialized')
        tools = self.rpc('tools/list')['tools']
        names = {tool['name'] for tool in tools}
        assert len(names)==len(tools)==36, sorted(names)
        return names

    def call(self, name, **args):
        reply = self.rpc('tools/call',name=name,arguments=args)
        data = json.loads(reply['content'][0]['text'])
        failed = isinstance(data,dict) and bool(data.get('error'))
        assert failed == bool(reply.get('isError')), (name, data)
        if not failed:
            self.passed.add(name)
        print('MCP', name, 'OK' if not failed else data['error'], flush=True)
        return data


def pair_row(page, client):
    return page.locator('#wbPortal .wbClients .wbFlex').filter(
        has=page.get_by_text(client,exact=True))


def open_portal(page):
    if page.locator('#wbPortal[open]').is_visible():
        return
    page.locator('#nav [aria-label="应用中心"]').first.click()
    page.locator('#sub11 [data-page=wb]').first.click()
    page.locator('#wbConnect:visible').click()
    page.locator('#wbPortal[open]').wait_for()


def pair(page, client):
    open_portal(page)
    row = pair_row(page, client)
    row.locator('.wbOn').click()
    row.locator('.wbOff').wait_for()
    row.get_by_text('本页已连接',exact=True).wait_for()


def drop(page, client):
    open_portal(page)
    row = pair_row(page, client)
    row.locator('.wbOff').click()
    row.locator('.wbOff').wait_for(state='detached')


def run(base, artifacts=None):
    from playwright.sync_api import sync_playwright
    bridge = base/'TutorBridge.exe'
    app = base/'FamilyTutor.exe'
    if not app.is_file() or not bridge.is_file():
        raise FileNotFoundError(f'Test binaries missing in {base}')
    if not __debug__:
        raise RuntimeError('Python assertions must be enabled')
    with tempfile.TemporaryDirectory(prefix='tutor-verification-') as temp:
        folder = Path(temp)
        port,env = temporary_environment(folder)
        origin = 'http://127.0.0.1:'+str(port)
        if artifacts:
            artifacts.mkdir(parents=True,exist_ok=True)

        def snapshot(page,name):
            if artifacts:
                page.screenshot(path=str(artifacts/name))

        def cli(name,**args):
            proc=subprocess.run([bridge,'--call',name,'-'],env=env,cwd=folder,
                                input=json.dumps(args).encode(),capture_output=True,timeout=65,check=True)
            result=json.loads(proc.stdout)
            print('CLI',name,result,flush=True)
            return result

        with running_process([app],env,folder) as proc, sync_playwright() as pw:
            require_blank_app(proc,port,env)
            # Playwright creates its own throwaway headless profile. Never attach
            # to an interactive window or to the user's regular browser profile.
            browser=pw.chromium.launch(channel='msedge',headless=True)
            ctx=browser.new_context(viewport={'width':1360,'height':900},service_workers='block')
            ctx.set_default_timeout(15000)
            ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(
                (origin+'/', 'blob:'+origin+'/', 'data:')) else route.abort())
            errors=[]
            ctx.on('page',lambda tab:tab.on('pageerror',lambda e:errors.append(str(e))))
            page=ctx.new_page()
            # Only accept the two explicit test consent prompts on the isolated URL.
            def confirm(dialog):
                if (dialog.type=='confirm' and page.url.startswith(origin+'/coach')
                        and ('可信 MCP' in dialog.message or '本机技能授权' in dialog.message)):
                    dialog.accept()
                else:
                    errors.append('Unexpected dialog: '+dialog.message[:120])
                    dialog.dismiss()
            page.on('dialog',confirm)
            try:
                page.goto(origin+'/coach?connect=1#dashboard')
                page.locator('#nav [aria-label="应用中心"]').first.wait_for()
                page.locator('#wbPortal[open]').wait_for()
                page.locator('#wbPortal .wbMeta').filter(has_text='0 份试卷').wait_for()
                with running_process([bridge],env,folder,pipe=True) as process:
                    session=Session(process,page)
                    names=session.initialize()
                    call=session.call
                    assert 'error' in call('study_summary')
                    pair_row(page,CLIENT).locator('.wbOn').wait_for()
                    snapshot(page,'pair.png')
                    pair(page,CLIENT)
                    page.locator('#wbPortal .wbClose').click()
                    assert call('study_summary')=={'papers':0,'questions':0,'wrong':0}
                    more_tests.exercise_tools(call)
                    missing=names-session.passed
                    assert not missing, sorted(missing)
                    print('MCP coverage',len(session.passed),'/',len(names),flush=True)
                    more_tests.exercise_photo(ctx,origin,call,snapshot)
                    drop(page,CLIENT)
                    assert 'error' in call('study_summary')
                    assert 'error' in cli('study_summary')
                    pair(page,LOCAL)
                    assert cli('study_summary')=={'papers':4,'questions':6,'wrong':3}
                    assert cli('check_calculation',expression='12÷4+1',student='4')['result']=='correct'
                    drop(page,LOCAL)
                    assert 'error' in cli('study_summary')
                    assert not (Path(env['LOCALAPPDATA'])/'FamilyTutorWB'/f'pair-{port}.dpapi').exists()
                    page.locator('#wbPortal .wbClose').click()
                assert not errors,errors
            finally:
                ctx.close()
                browser.close()
    print('PASS: MCP 36/36, CLI authorization and revocation, new workbench and photo save')


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',nargs='?',type=Path,default=Path(__file__).parent/'src/dist/FamilyTutor')
    parser.add_argument('--artifacts',type=Path,help='Optional directory for screenshots with synthetic test data')
    args=parser.parse_args()
    run(args.directory.resolve(),args.artifacts)


if __name__=='__main__':
    main()
