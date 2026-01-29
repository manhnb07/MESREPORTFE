#!/bin/bash

echo "🔄 Restart MES Report Backend (Fast Mode)..."
echo "============================================="

# Set Node.js path
export PATH=/opt/node-v22/bin:$PATH
export LD_LIBRARY_PATH=/opt/oracle/instantclient_23_7:$LD_LIBRARY_PATH

echo "🛑 Dừng Backend hiện tại..."
cd "/root/MESREPORT/MES REPORT/backendjs"

# Kiểm tra xem PM2 có đang chạy không
if pm2 list | grep -q "online"; then
    echo "⚡ Sử dụng PM2 reload để restart nhanh..."
    
    # Sử dụng PM2 reload thay vì stop/start (nhanh hơn)
    pm2 reload all
    
    echo "⏳ Đợi reload hoàn tất..."
    sleep 5
    
    # Kiểm tra backend có hoạt động không
    if curl -s http://192.168.60.118:8001/api/health > /dev/null; then
        echo "✅ Backend đã reload thành công"
        
        # Scale up lên 48 instances nếu backend hoạt động tốt
        echo "🚀 Scaling up lên 48 instances..."
        pm2 reload ecosystem.config.js
        sleep 3
    else
        echo "❌ PM2 reload thất bại, thử restart thông thường..."
        pm2 stop all
        pm2 delete all
        pm2 start ecosystem.config.js
        sleep 8
    fi
else
    echo "🚀 Khởi động Backend mới..."
    
    # Tạo thư mục logs
    mkdir -p logs/daily
    ./rotate-logs.sh
    
    # Khởi động trực tiếp với cấu hình chính
    pm2 start ecosystem.config.js
    sleep 8
fi

# Kiểm tra cuối cùng
if curl -s http://192.168.60.118:8001/api/health > /dev/null; then
    echo ""
    echo "============================================="
    echo "✅ Backend đã restart thành công!"
    echo ""
    echo "🔌 Backend: http://192.168.60.118:8001"
    echo "📊 PM2 Status: pm2 status"
    echo "📋 PM2 Logs: pm2 logs"
    echo "📈 PM2 Monitor: pm2 monit"
    echo ""
    echo "🔍 Kiểm tra backend:"
    echo "curl http://192.168.60.118:8001/api/health"
    echo ""
    echo "⚡ Backend Restarted (Fast Mode)!"
else
    echo "❌ Backend restart thất bại"
    echo "📋 Kiểm tra logs: pm2 logs"
    exit 1
fi
