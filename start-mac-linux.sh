#!/usr/bin/env bash
# One-command start (macOS / Linux): Python backend + React frontend. Ctrl+C stops both.
set -e
cd "$(dirname "$0")/frontend"
command -v node >/dev/null || { echo "Node.js is not installed: https://nodejs.org"; exit 1; }
[ -d node_modules ] || { echo "Installing frontend packages (first run only)..."; npm install; }
exec npm run dev
