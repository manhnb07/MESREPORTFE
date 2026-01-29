#!/bin/bash

echo "🔍 Monitoring Backend Performance..."
echo "=================================="

# Check PM2 status
echo "📊 PM2 Status:"
pm2 status

echo ""
echo "💾 Memory Usage:"
free -h

echo ""
echo "🔥 CPU Usage:"
top -bn1 | grep "Cpu(s)"

echo ""
echo "🌐 Network Connections:"
netstat -tlnp | grep :8001

echo ""
echo "📈 Process Info:"
ps aux | grep -E "(node|pm2)" | grep -v grep

echo ""
echo "🔍 Database Connections:"
cd "/root/MESREPORT/MES REPORT/backendjs"
if [ -f "src/config/oracle.js" ]; then
    echo "Oracle config found"
    # Test Oracle connection
    timeout 10 node -e "
    const getOracleConnection = require('./src/config/oracle');
    getOracleConnection().then(conn => {
        console.log('✅ Oracle connected successfully');
        conn.close();
    }).catch(err => {
        console.error('❌ Oracle connection error:', err.message);
    });
    " 2>/dev/null || echo "❌ Oracle connection timeout"
else
    echo "❌ Oracle config not found"
fi

echo ""
echo "📋 Recent API Logs:"
pm2 logs --lines 20 | grep -E "(GET|POST|PUT|DELETE)" | tail -10

echo ""
echo "=================================="
echo "✅ Performance check completed!"
