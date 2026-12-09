@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Please create the Python environment first. See README.md.
  echo python -m venv .venv
  echo .venv\Scripts\python.exe -m pip install -r requirements.txt
  pause
  exit /b 1
)
echo CHUNI DRAW Python app: http://127.0.0.1:4173
".venv\Scripts\python.exe" app.py
if errorlevel 1 pause
