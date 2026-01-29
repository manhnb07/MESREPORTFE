#!/bin/bash

echo "⚡ Quick Restart Backend (Code Reload Only)..."
echo "=============================================="

cd "/root/MESREPORT/MES REPORT/backendjs"

# Kiểm tra PM2 status
if pm2 list | grep -q "online"; then
    echo "🔄 Reloading backend code..."
    
    # Sử dụng PM2 reload (nhanh nhất)
    pm2 reload all
    
    echo "⏳ Đợi reload..."
    sleep 3
    
    # Kiểm tra nhanh
    if curl -s http://192.168.60.118:8001/api/health > /dev/null; then
        echo "✅ Backend reloaded thành công!"
        echo "⚡ Thời gian: ~3 giây"
    else
        echo "❌ Reload thất bại, backend có thể cần restart đầy đủ"
        echo "💡 Chạy: ./restart-backend.sh"
    fi
else
    echo "❌ PM2 không chạy, cần khởi động backend trước"
    echo "💡 Chạy: ./start-backend.sh"
fi
