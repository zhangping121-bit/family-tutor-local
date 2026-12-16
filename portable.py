"""Entry point for the installed Windows application."""
import json
import os
import sys
import threading
import time
import urllib.request
import webbrowser

if '--transfer' in sys.argv:
    import family_transfer
    family_transfer.gui()
    sys.exit(0)
if '--independent' in sys.argv or (getattr(sys,'frozen',False) and os.path.isfile(os.path.join(os.path.dirname(sys.executable),'independent.flag'))):
    import family_transfer
    os.environ.setdefault('TUTOR_PORT','18963')
    os.environ.setdefault('TUTOR_DATA',str(family_transfer.active()))
import tutor_server as app


def ready():
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(
            app.ORIGIN + '/api/health', timeout=1
        ) as res:
            return json.load(res).get('app') == 'family-tutor-local'
    except Exception:
        return False


def launch():
    for _ in range(80):
        if ready():
            webbrowser.open(app.ORIGIN)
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
        log_config=None, log_level='warning', access_log=False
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
