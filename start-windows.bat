@echo off
REM One-click start (Windows): installs what is missing, starts the Python backend
REM and the React frontend together, then opens the browser. Close this window to stop.
cd /d "%~dp0frontend"

where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b 1)

if not exist node_modules (
  echo Installing frontend packages - first run only...
  call npm install || (pause & exit /b 1)
)

start "" cmd /c "timeout /t 12 >nul & start http://localhost:5173"
call npm run dev
pause
