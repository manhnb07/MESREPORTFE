# MonitorDevice Component

Component giám sát thiết bị mạng với khả năng ping và tcping port.

## Tính năng

### 1. Giám sát kết nối
- **Ping**: Kiểm tra kết nối mạng cơ bản
- **TCP Ping**: Kiểm tra kết nối port cụ thể
- **Trạng thái thời gian thực**: Online, Warning, Offline, Unknown

### 2. Quản lý thiết bị
- Thêm thiết bị mới với thông tin chi tiết
- Sửa thông tin thiết bị
- Xóa thiết bị

### 3. Hiển thị thông tin
- Bảng danh sách thiết bị với trạng thái
- Thống kê tổng quan (Online, Warning, Offline)
- Biểu đồ phân bố trạng thái
- Tỷ lệ hoạt động của hệ thống

### 4. Tính năng bổ sung
- Responsive design

## Cấu trúc Component

```
MonitorDevice/
├── index.jsx              # Component chính
├── index.css              # Styles cho component chính
├── README.md              # Hướng dẫn sử dụng
├── Table/
│   ├── DeviceTable.jsx    # Bảng hiển thị thiết bị
│   └── DeviceTable.css    # Styles cho bảng
└── components/
    ├── DeviceModal.jsx    # Modal thêm/sửa thiết bị
    └── DeviceStats.jsx    # Component thống kê
```

## Sử dụng

### Import component
```jsx
import MonitorDevice from './views/MonitorDevice';

// Sử dụng trong app
<MonitorDevice />
```

## Cấu hình thiết bị

### Thông tin cơ bản
- **Tên thiết bị**: Tên hiển thị của thiết bị
- **Địa chỉ IP**: IP của thiết bị cần giám sát
- **Port**: Port cần kiểm tra
- **Mô tả**: Thông tin bổ sung về thiết bị

## Trạng thái thiết bị

### Online (Xanh)
- Ping và TCP Ping đều thành công
- Latency trong ngưỡng cho phép

### Warning (Cam)
- Một trong hai loại ping có vấn đề
- Latency vượt ngưỡng cảnh báo

### Offline (Đỏ)
- Không thể kết nối ping hoặc TCP ping
- Thiết bị không phản hồi

### Unknown (Xám)
- Chưa có dữ liệu kiểm tra
- Thiết bị mới được thêm

## Tích hợp Backend

### API Endpoints cần thiết
```javascript
// Lấy danh sách thiết bị
GET /api/devices

// Thêm thiết bị
POST /api/devices

// Cập nhật thiết bị
PUT /api/devices/:id

// Xóa thiết bị
DELETE /api/devices/:id
```

### Cấu trúc dữ liệu
```javascript
{
  id: 1,
  name: "Server Name",
  ip: "192.168.1.100",
  port: 80,
  description: "Description",
  pingStatus: "online|warning|offline|unknown",
  tcpingStatus: "online|warning|offline|unknown",
  pingLatency: 15, // milliseconds
  tcpingLatency: 25, // milliseconds
  lastCheck: "2024-01-15 10:30:00"
}
```

## Responsive Design

Component được thiết kế responsive và hoạt động tốt trên:
- Desktop (>= 1200px)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## Dependencies

- React >= 16.8
- Ant Design >= 4.0
- @ant-design/icons

## Development

### Chạy development
```bash
npm start
```

### Build production
```bash
npm run build
```

### Test
```bash
npm test
``` 