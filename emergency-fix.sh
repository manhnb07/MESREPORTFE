#!/bin/bash

echo "🚨 EMERGENCY BACKEND FIX..."
echo "============================"

cd "/root/MESREPORT/MES REPORT/backendjs"

echo "🛑 Stopping all PM2 instances..."
pm2 stop all
pm2 delete all

echo "🧹 Cleaning up processes..."
pkill -f "node.*server.js" 2>/dev/null
sleep 3

echo "💾 Memory cleanup..."
sync
echo 3 > /proc/sys/vm/drop_caches 2>/dev/null

echo "🚀 Starting with optimized config..."
pm2 start ecosystem-optimized.config.js

echo "⏳ Waiting for backend to stabilize..."
sleep 15

# Check backend health
if curl -s http://192.168.60.118:8001/api/health > /dev/null; then
    echo "✅ Backend recovered successfully!"
    
    echo ""
    echo "📊 Current Status:"
    pm2 status
    
    echo ""
    echo "💾 Memory Usage:"
    free -h
    
    echo ""
    echo "🔥 CPU Usage:"
    top -bn1 | grep "Cpu(s)"
    
else
    echo "❌ Backend still not responding"
    echo "📋 Checking logs..."
    pm2 logs --lines 20
fi

echo ""
echo "=================================="
echo "🚨 Emergency fix completed!"
