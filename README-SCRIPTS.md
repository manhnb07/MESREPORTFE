# MES Report System - Scripts Hướng Dẫn

## 📁 Thư Mục

```
/root/MESREPORT/MES REPORT/
├── frontend1/                    # Thư mục Frontend
│   ├── start-backend.sh         # Script khởi động Backend
│   ├── start-frontend.sh        # Script khởi động Frontend
│   ├── stop-backend.sh          # Script dừng Backend
│   ├── stop-frontend.sh         # Script dừng Frontend
│   ├── restart-backend.sh       # Script restart Backend (Full)
│   ├── quick-restart-backend.sh # Script restart Backend (Quick)
│   ├── README-SCRIPTS.md        # File hướng dẫn này
│   ├── package.json             # Dependencies Frontend
│   ├── vite.config.mjs          # Cấu hình Vite
│   └── src/                     # Source code Frontend
├── backendjs/                   # Thư mục Backend
│   ├── start-backend.sh         # Script khởi động Backend (chính)
│   ├── ecosystem.config.js      # Cấu hình PM2 (48 instances)
│   ├── ecosystem-simple.config.js # Cấu hình PM2 (1 instance)
│   ├── package.json             # Dependencies Backend
│   └── src/                     # Source code Backend
└── start-all.sh                 # Script khởi động toàn bộ (gốc)
```

## 📋 Danh Sách Scripts

### 🚀 Khởi Động Services

1. **`start-backend.sh`** - Khởi động Backend
   - Khởi động Redis
   - Khởi động Backend với PM2 (48 instances)
   - Kiểm tra health check

2. **`start-frontend.sh`** - Khởi động Frontend
   - Kiểm tra dependencies
   - Khởi động Vite development server với network access
   - Kiểm tra kết nối

### 🛑 Dừng Services

3. **`stop-backend.sh`** - Dừng Backend
   - Dừng Backend (PM2)
   - Dừng Redis

4. **`stop-frontend.sh`** - Dừng Frontend
   - Dừng Frontend (Vite)
   - Force kill nếu cần

### 🔄 Restart Services

5. **`restart-backend.sh`** - Restart Backend (Full)
   - Dừng và khởi động lại Backend hoàn toàn
   - Áp dụng thay đổi code mới
   - Tự động rotate logs
   - Thời gian: ~15-20 giây

6. **`quick-restart-backend.sh`** - Quick Restart Backend
   - Chỉ reload code (không restart process)
   - Nhanh nhất cho thay đổi nhỏ
   - Thời gian: ~3 giây

## 🚀 Cách Sử Dụng

### Chạy từ thư mục frontend1:
```bash
cd "/root/MESREPORT/MES REPORT/frontend1"
cd "/root/MESREPORT/MES REPORT/backendjs"

# Khởi động Backend
./start-backend.sh

# Khởi động Frontend
./start-frontend.sh





# Khởi động Backend (sẽ tự động chuyển đến thư mục backendjs)
./frontend1/start-backend.sh

# Khởi động Frontend (sẽ chạy từ thư mục frontend1)
./frontend1/start-frontend.sh
```

### Dừng hệ thống:

```bash
# Dừng Backend
./stop-backend.sh

# Dừng Frontend
./stop-frontend.sh

# Restart Backend (khi sửa code)
./restart-backend.sh

# Quick Restart (chỉ reload code - nhanh nhất)
./quick-restart-backend.sh





## 🌐 URLs

- **Frontend**: http://localhost:3000
- **Frontend (IP)**: http://192.168.60.118:3000
- **Backend API**: http://192.168.60.118:8001
- **Backend Health**: http://192.168.60.118:8001/api/health
- **Backend Metrics**: http://192.168.60.118:8001/api/health/metrics

## 📋 Lệnh Hữu Ích

### PM2 Commands:
```bash
# Xem trạng thái PM2
pm2 status

# Xem logs PM2
pm2 logs

# Monitor PM2
pm2 monit

# Restart PM2
pm2 restart all
```

### Frontend Commands:
```bash
# Xem logs frontend
tail -f frontend.log

# Dừng frontend
pkill -f "vite"

# Dừng frontend (force)
pkill -9 -f "vite"
```

### Redis Commands:
```bash
# Kiểm tra Redis
redis-cli ping

# Restart Redis
sudo systemctl restart redis-server
```

## ⚠️ Lưu Ý

1. **Quyền thực thi**: Đảm bảo các script có quyền thực thi:
   ```bash
   chmod +x *.sh
   ```

2. **Khi nào cần restart Backend**:
   - Sửa code JavaScript/Node.js
   - Thêm/sửa routes
   - Thêm/sửa controllers
   - Thay đổi cấu hình database
   - Thêm/sửa middleware
   - Cập nhật dependencies

3. **Cách restart tối ưu**:
   - **Thay đổi nhỏ** (sửa code): `./quick-restart-backend.sh` (~3 giây)
   - **Thay đổi lớn** (cấu hình, dependencies): `./restart-backend.sh` (~15-20 giây)

4. **Khi nào KHÔNG cần restart Backend**:
   - Sửa file HTML/CSS (chỉ cần refresh browser)
   - Sửa file frontend JavaScript/React
   - Thay đổi file cấu hình frontend

5. **File cấu hình quan trọng**:
   - `backendjs/ecosystem.config.js`: Cấu hình PM2 cho 48 instances
   - `backendjs/ecosystem-simple.config.js`: Cấu hình PM2 cho 1 instance (với log rotation)
   - `frontend1/vite.config.mjs`: Cấu hình Vite development server (host: 0.0.0.0)
   - `frontend1/package.json`: Dependencies và scripts Frontend
   - `backendjs/package.json`: Dependencies và scripts Backend

6. **Log Management**:
   - `backendjs/rotate-logs.sh`: Script rotate logs theo ngày
   - `backendjs/setup-log-rotation.sh`: Setup cron job tự động
   - Logs được lưu trong `backendjs/logs/daily/YYYY-MM-DD/`

7. **Thư mục làm việc**:
   - **Backend**: Scripts sẽ tự động chuyển đến `/root/MESREPORT/MES REPORT/backendjs`
   - **Frontend**: Scripts sẽ tự động chuyển đến `/root/MESREPORT/MES REPORT/frontend1`
   - **Logs**: Frontend logs được lưu trong thư mục frontend1
   - **Backend Logs**: Được lưu theo ngày trong `backendjs/logs/daily/YYYY-MM-DD/`

2. **Node.js Path**: Scripts tự động set PATH cho Node.js v22

3. **Oracle Client**: Backend cần Oracle Instant Client để kết nối database

4. **Redis**: Cần cài đặt và cấu hình Redis server

5. **PM2**: Cần cài đặt PM2 globally:
   ```bash
   npm install -g pm2
   ```

## 🔧 Troubleshooting

### Backend không khởi động:
```bash
# Kiểm tra logs PM2
pm2 logs

# Kiểm tra port 8001
netstat -tlnp | grep 8001
```

### Frontend không khởi động:
```bash
# Kiểm tra logs
tail -f frontend.log

# Kiểm tra port 3000
netstat -tlnp | grep 3000

# Kiểm tra firewall
sudo ufw status
sudo iptables -L | grep 3000
```

### Redis không kết nối:
```bash
# Kiểm tra Redis service
sudo systemctl status redis-server

# Restart Redis
sudo systemctl restart redis-server
```

## 📞 Hỗ Trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. Logs của từng service
2. Trạng thái ports
3. Dependencies đã cài đặt đầy đủ
4. Quyền truy cập files và directories

## 💾 Backup & Restore

### Backup scripts:
```bash
# Backup tất cả scripts
cp -r "/root/MESREPORT/MES REPORT/frontend1" "/root/MESREPORT/MES REPORT/frontend1_backup_$(date +%Y%m%d_%H%M%S)"
```

### Restore scripts:
```bash
# Restore từ backup
cp -r "/root/MESREPORT/MES REPORT/frontend1_backup_YYYYMMDD_HHMMSS" "/root/MESREPORT/MES REPORT/frontend1"
```
