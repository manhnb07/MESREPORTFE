#!/bin/bash
set -euo pipefail

echo "🛑 Stopping Frontend (Vite)..."
FRONTEND_DIR="/root/MESREPORT/MES REPORT/frontend1"
LOG_FILE="frontend.log"
cd "$FRONTEND_DIR"

PIDS=$(pgrep -f "node.*vite|vite --host|vite preview|vite-node|npm start|pnpm dev|yarn dev" || true)
if [ -n "${PIDS}" ]; then
  echo "🔧 Killing PIDs: ${PIDS}"
  pkill -f "node.*vite" 2>/dev/null || true
  pkill -f "vite --host" 2>/dev/null || true
  pkill -f "vite preview" 2>/dev/null || true
  pkill -f "vite-node" 2>/dev/null || true
  pkill -f "npm start" 2>/dev/null || true
  pkill -f "pnpm dev" 2>/dev/null || true
  pkill -f "yarn dev" 2>/dev/null || true
  sleep 1
fi

if pgrep -f "node.*vite|vite --host|vite preview|vite-node|npm start|pnpm dev|yarn dev" > /dev/null; then
  echo "⚠️ Force killing remaining Vite processes..."
  pkill -9 -f "node.*vite|vite --host|vite preview|vite-node|npm start|pnpm dev|yarn dev" 2>/dev/null || true
fi

echo "✅ Frontend stopped"

# Additionally free port 3000 if still occupied
echo "🔍 Checking port 3000..."
if command -v lsof >/dev/null 2>&1; then
  P3000=$(lsof -ti tcp:3000 -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "${P3000}" ]; then
    echo "🔧 Killing PIDs on :3000 via lsof: ${P3000}"
    kill -9 ${P3000} 2>/dev/null || true
  fi
elif command -v fuser >/dev/null 2>&1; then
  echo "🔧 Freeing :3000 via fuser"
  fuser -k 3000/tcp 2>/dev/null || true
else
  # Fallback using ss
  if command -v ss >/dev/null 2>&1; then
    P3000=$(ss -ltnp 2>/dev/null | awk '/:3000 / {print $NF}' | sed 's/.*pid=\([0-9]\+\).*/\1/' | sort -u | tr '\n' ' ')
    if [ -n "${P3000}" ]; then
      echo "🔧 Killing PIDs on :3000 via ss: ${P3000}"
      kill -9 ${P3000} 2>/dev/null || true
    fi
  fi
fi

echo "✅ Port 3000 is now free (if previously occupied)"

# Optional: rotate old log to avoid confusion
if [ -f "$LOG_FILE" ]; then
  ts=$(date +%Y%m%d-%H%M%S)
  mv "$LOG_FILE" "${LOG_FILE%.log}-$ts.log" 2>/dev/null || true
  echo "🧹 Rotated $LOG_FILE to ${LOG_FILE%.log}-$ts.log"
fi
