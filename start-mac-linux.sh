#!/usr/bin/env bash
# Starts the Python backend and the React frontend (macOS / Linux). Ctrl+C stops both.
set -e
cd "$(dirname "$0")"

if [ ! -d backend/.venv ]; then
  echo "Creating Python virtual environment..."
  python3 -m venv backend/.venv
fi
echo "Checking Python packages..."
backend/.venv/bin/python -m pip install -q -r backend/requirements.txt
if [ ! -d frontend/node_modules ]; then
  echo "Installing frontend packages..."
  (cd frontend && npm install)
fi

(cd backend && .venv/bin/python -m uvicorn app.main:app --reload --port 5000) &
BACKEND=$!
trap 'kill $BACKEND 2>/dev/null' EXIT
cd frontend && npm run dev
