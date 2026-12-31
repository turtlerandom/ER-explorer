@echo off
setlocal
cd /d "%~dp0"
set "PORT=4180"
node -e "fetch('http://127.0.0.1:4180/',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).then(s=>process.exit(s.includes('Enemy Release Hypothesis')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:4180/"
  exit /b
)
echo Keep this window open while exploring the application. Press Ctrl+C to stop.
start "" "http://127.0.0.1:4180/"
node tools/server.mjs
if errorlevel 1 pause
