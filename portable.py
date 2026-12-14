import os, threading, time, webbrowser, urllib.request, json
import tutor_server as app

def ready():
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(app.ORIGIN+'/api/health',timeout=1) as res:
            return json.load(res).get('app')=='family-tutor-local'
    except Exception:
        return False

def launch():
    for _ in range(60):
        if ready():
            webbrowser.open(app.ORIGIN)
            return
        time.sleep(.25)

if __name__=='__main__':
    print('Family Tutor Local',app.VERSION,'|',app.ORIGIN,'| Ctrl+C to stop',flush=True)
    if os.getenv('TUTOR_NO_BROWSER')!='1':
        threading.Thread(target=launch,daemon=True).start()
    if ready():
        launch()
    else:
        app.uvicorn.run(app.app,host='127.0.0.1',port=app.PORT,log_level='warning',access_log=False)
