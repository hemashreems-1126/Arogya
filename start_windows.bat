@echo off
rem Double-click this file to set up (first time only) and start ArogyaAI.
cd /d "%~dp0"
if exist .venv\installed.txt goto start

rem Find a supported Python version, even if a newer one is the default.
set "PY="
for %%V in (3.12 3.11 3.13 3.10) do (
  if not defined PY (
    py -%%V -c "import sys" >nul 2>nul && set "PY=py -%%V"
  )
)
if not defined PY (
  python -c "import sys; sys.exit(0 if (3,10) <= sys.version_info[:2] <= (3,13) else 1)" >nul 2>nul && set "PY=python"
)
if not defined PY (
  echo Please install Python 3.10, 3.11, 3.12 or 3.13 and tick "Add Python to PATH".
  goto failed
)

echo First run: installing packages with %PY%. This needs the internet and takes a few minutes.
%PY% -m venv .venv || goto failed
.venv\Scripts\python -m pip install -r requirements.txt || goto failed
echo done> .venv\installed.txt

:start
echo.
echo Open http://127.0.0.1:8000 in your browser. Press Ctrl+C here to stop.
echo.
.venv\Scripts\python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
if not defined NO_PAUSE pause
exit /b 0

:failed
echo Setup did not finish. Read the message above, check the internet, and try again.
if not defined NO_PAUSE pause
exit /b 1
