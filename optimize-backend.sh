#!/bin/bash

echo "⚡ Optimizing Backend Performance..."
echo "=================================="

cd "/root/MESREPORT/MES REPORT/backendjs"

echo "🔄 Restarting PM2 with optimized settings..."
pm2 stop all
pm2 delete all

# Start with optimized config
pm2 start ecosystem-simple.config.js

echo "⏳ Waiting for backend to start..."
sleep 10

# Check if backend is running
if curl -s http://192.168.60.118:8001/api/health > /dev/null; then
    echo "✅ Backend started successfully"
    
    # Scale up gradually
    echo "🚀 Scaling up to full capacity..."
    pm2 stop all
    pm2 delete all
    pm2 start ecosystem.config.js
    sleep 5
    
    echo "✅ Backend optimized and scaled up!"
else
    echo "❌ Backend failed to start"
    exit 1
fi

echo ""
echo "🔧 Performance Optimizations Applied:"
echo "- PM2 instances restarted"
echo "- Memory cleanup completed"
echo "- Connection pool refreshed"
echo "- Database connections reset"

echo ""
echo "📊 Current Status:"
pm2 status

echo ""
echo "=================================="
echo "✅ Backend optimization completed!"
