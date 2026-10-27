@echo off
REM Starts the Python backend and the React frontend in two windows (Windows).
REM First run installs everything automatically.

cd /d "%~dp0"

if not exist backend\.venv (
  echo Creating Python virtual environment...
  python -m venv backend\.venv
)
echo Checking Python packages...
backend\.venv\Scripts\python -m pip install -q -r backend\requirements.txt

if not exist frontend\node_modules (
  echo Installing frontend packages...
  cd frontend
  call npm install
  cd ..
)

start "Sales Assistant - Backend (Python)" cmd /k "cd /d %~dp0backend && .venv\Scripts\python -m uvicorn app.main:app --reload --port 5000"
start "Sales Assistant - Frontend (React)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Opening http://localhost:5173 in a few seconds...
timeout /t 6 >nul
start http://localhost:5173
