"""Entry point for the installed Windows application."""
import json
import os
import sys
import threading
import time
import urllib.request
import webbrowser

os.environ.setdefault('TUTOR_PORT','18943')
os.environ.setdefault('TUTOR_DATA',os.path.expanduser('~/.family-tutor-wb'))
os.environ['TUTOR_EXTRAS']='1'
import tutor_server as app


def ready():
    from http.client import HTTPConnection
    c=HTTPConnection('127.0.0.1',app.PORT,timeout=1)
    try:
        c.request('GET','/api/health')
        return json.load(c.getresponse()).get('app')=='family-tutor-local'
    except Exception:return False
    finally:c.close()


def launch():
    for _ in range(80):
        if ready():
            webbrowser.open(app.ORIGIN+'/coach')
            return
        time.sleep(.25)


if __name__ == '__main__':
    show = os.getenv('TUTOR_NO_BROWSER') != '1'
    if ready():
        if show:
            launch()
        sys.exit()
    if app.local_model['name'] or app.use_gguf:
        app.prepare()
    server = app.uvicorn.Server(app.uvicorn.Config(
        app.app, host='127.0.0.1', port=app.PORT,
        log_config=None, log_level='warning', access_log=False, timeout_graceful_shutdown=8
    ))

    @app.app.post('/api/quit')
    def stop():
        server.should_exit = True
        return True

    if show:
        threading.Thread(target=launch, daemon=True).start()
    try:
        server.run()
    except (OSError, SystemExit):
        if show and sys.platform == 'win32':
            import ctypes
            ctypes.windll.user32.MessageBoxW(
                None, '无法启动本机服务。请先关闭旧版 家有同桌，然后重试。', '家有同桌', 16)
        raise
