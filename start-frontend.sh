#!/bin/bash
set -euo pipefail

FRONTEND_DIR="/root/MESREPORT/MESREPORT/frontend1"
LOCAL_URL="http://localhost:3000"
IP_URL="http://192.168.60.118:3000"
HTTPS_LOCAL_URL="https://localhost:3000"
HTTPS_IP_URL="https://192.168.60.118:3000"

echo "🎨 Starting Frontend (Vite)..."
export PATH=/opt/node-v22/bin:$PATH

cd "$FRONTEND_DIR"

# Install deps if missing
if [ ! -d node_modules ]; then
  echo "📦 Installing frontend dependencies..."
  npm ci || npm install
fi

# Kill old vite
pkill -f "node.*vite" 2>/dev/null || true
pkill -f "vite --host" 2>/dev/null || true

# Start in background
nohup npm start -- --host 0.0.0.0 > frontend.log 2>&1 &

# Health check (HTTP or HTTPS). For HTTPS we skip cert verification (-k) due to self-signed certs.
for i in {1..30}; do
  if \
    curl -s --max-time 1 "$LOCAL_URL" > /dev/null || \
    curl -s --max-time 1 "$IP_URL" > /dev/null || \
    curl -sk --max-time 2 "$HTTPS_LOCAL_URL" > /dev/null || \
    curl -sk --max-time 2 "$HTTPS_IP_URL" > /dev/null; then
    echo "✅ Frontend up: $LOCAL_URL | $IP_URL | $HTTPS_LOCAL_URL | $HTTPS_IP_URL"
    echo "📋 Logs: tail -f frontend.log"
    exit 0
  fi
  sleep 1
  echo "⏳ Waiting Vite ($i/30)..."
done

echo "❌ Frontend failed to start"
echo "📋 Last logs:"; tail -n 80 frontend.log
exit 1
