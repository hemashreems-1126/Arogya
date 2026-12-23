#!/usr/bin/env bash
# Run with:  bash start_mac_linux.sh
set -e
cd "$(dirname "$0")"
if ! python3 -c "import sys; sys.exit(0 if (3,10) <= sys.version_info[:2] <= (3,13) else 1)"; then
  echo "Please install Python 3.10, 3.11, 3.12 or 3.13."
  exit 1
fi
if [ ! -f .venv/installed.txt ]; then
  echo "First run: installing packages. This needs the internet and takes a few minutes."
  python3 -m venv .venv
  .venv/bin/python -m pip install -r requirements.txt
  echo done > .venv/installed.txt
fi
echo "Open http://127.0.0.1:8000 in your browser. Press Ctrl+C here to stop."
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
