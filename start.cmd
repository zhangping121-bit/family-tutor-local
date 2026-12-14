@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
 py -3 -m venv .venv || goto fail
)
if not exist ".venv\installed-v2" (
 ".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto fail
 echo ok > ".venv\installed-v2"
)
set TUTOR_PORT=17933
echo Open http://127.0.0.1:17933/
".venv\Scripts\python.exe" tutor_server.py
if not errorlevel 1 exit /b 0
:fail
echo Check Python and network settings. See README.md.
pause
exit /b 1
