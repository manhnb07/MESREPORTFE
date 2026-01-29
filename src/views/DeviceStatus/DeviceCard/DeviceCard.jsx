import React from "react";
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const statusIcon = {
  // Running states
  "RUN_START": { icon: "🟢", color: "green", label: "Đang chạy" },
  "BM_END": { icon: "🔴", color: "red", label: "Kết thúc bảo trì" },
  "CCS_END": { icon: "🔴", color: "red", label: "Kết thúc CCS" },
  "CV_END": { icon: "🔴", color: "red", label: "Kết thúc CV" },
  "ER_END": { icon: "🔴", color: "red", label: "Kết thúc ER" },
  "PM_END": { icon: "🔴", color: "red", label: "Kết thúc PM" },
  
  // Warning/In Progress states
  "BM_START": { icon: "🟡", color: "yellow", label: "Bắt đầu bảo trì" },
  "CCS_START": { icon: "🟡", color: "yellow", label: "Bắt đầu CCS" },
  "CCS_WAIT": { icon: "🟡", color: "yellow", label: "Chờ CCS" },
  "CV_START": { icon: "🟡", color: "yellow", label: "Bắt đầu CV" },
  "CV_WAIT": { icon: "🟡", color: "yellow", label: "Chờ CV" },
  "ER_START": { icon: "🟡", color: "yellow", label: "Bắt đầu ER" },
  "ER_WAIT": { icon: "🟡", color: "yellow", label: "Chờ ER" },
  "IDLE_ASSET": { icon: "🟡", color: "yellow", label: "Tài sản rảnh" },
  "MATR_CHANGE": { icon: "🟡", color: "yellow", label: "Thay đổi vật liệu" },
  "PM_START": { icon: "🟡", color: "yellow", label: "Bắt đầu PM" },
  "SETUP": { icon: "🟡", color: "yellow", label: "Cài đặt" },
  
  // Info states
  "CALL_MAINT": { icon: "🔵", color: "blue", label: "Gọi bảo trì" },
  "CLEANING": { icon: "🔵", color: "blue", label: "Đang vệ sinh" },
  "MAINT_TEST": { icon: "🔵", color: "blue", label: "Kiểm tra bảo trì" },
  "NPI_BUILD": { icon: "🔵", color: "blue", label: "NPI Build" },
  "QA_MONITOR": { icon: "🔵", color: "blue", label: "Giám sát QA" },
  "QA_POR": { icon: "🔵", color: "blue", label: "QA POR" },
  "QA_REL": { icon: "🔵", color: "blue", label: "QA Release" },
  "QA_VOC": { icon: "🔵", color: "blue", label: "QA VOC" },
  
  // Error/Down states
  "ETC_DOWN": { icon: "🔴", color: "red", label: "Dừng khác" },
  "HUMAN_ERROR": { icon: "🔴", color: "red", label: "Lỗi người dùng" },
  "MAN_SHORT": { icon: "🔴", color: "red", label: "Thiếu nhân lực" },
  "MATR_DOWN": { icon: "🔴", color: "red", label: "Dừng vật liệu" },
  "OFF_DOWN": { icon: "🔴", color: "red", label: "Dừng" },
  "PART_SHORT": { icon: "🔴", color: "red", label: "Thiếu linh kiện" },
  "PREP_DOWN": { icon: "🔴", color: "red", label: "Dừng chuẩn bị" },
  "PROC_DOWN": { icon: "🔴", color: "red", label: "Dừng quy trình" },
  "RUN_DOWN": { icon: "🔴", color: "red", label: "Dừng chạy" },
  "UTIL_DOWN": { icon: "🔴", color: "red", label: "Dừng tiện ích" }
};

const DeviceCard = React.memo(({ index, deviceId, status, color, onRemove, onClick, loading = false }) => {
  const info = statusIcon[status] || { icon: "❔", color: "gray", label: status || "Không rõ" };

  return (
    <div 
      className="group relative bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-200 cursor-pointer transform hover:scale-102 hover:border-blue-300"
      onClick={onClick}
    >
      {/* Loading Overlay */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(255,255,255,0.8)',
            backdropFilter: 'blur(1px)',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            transition: 'opacity 0.3s',
          }}
        >
          <style>{`
            @keyframes spin {
              100% { transform: rotate(360deg); }
            }
          `}</style>
          <Spin
            indicator={
              <LoadingOutlined
                style={{
                  fontSize: 24,
                  background: 'linear-gradient(90deg, #2563eb 0%, #06b6d4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 8px #38bdf8)',
                  animation: 'spin 1s linear infinite',
                }}
                spin
              />
            }
            size="small"
          />
        </div>
      )}

      {/* Remove Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(index);
        }}
        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shadow-md hover:scale-110"
        title="Xoá thiết bị"
      >
        ×
      </button>

      {/* Device Content */}
      <div className="p-3">
        {/* Header with Device ID */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-xs">#{index + 1}</span>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-semibold text-gray-900 truncate" title={deviceId}>
                {deviceId}
              </h3>
            </div>
          </div>
        </div>

        {/* Status Section */}
        <div className="space-y-1">
          {/* Status Indicator */}
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded-md border border-gray-100">
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full bg-${info.color}-500 animate-pulse`}></div>
              <span className="text-sm" title={info.label}>{info.icon}</span>
            </div>
            <div className="text-right">
              <div className={`text-xs font-medium px-1 py-0.5 rounded-md bg-${info.color}-100 text-${info.color}-700 border border-${info.color}-200 max-w-20 truncate`} title={info.label}>
                {info.label}
              </div>
            </div>
          </div>

          {/* Device Info */}
          <div className="grid grid-cols-2 gap-1 text-xs">
            <div className="flex items-center gap-0">
              <span className="text-gray-500">ID:</span>
              <span className="font-medium text-gray-700 truncate" title={deviceId}>
                {deviceId.substring(0, 10)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-gray-500">Status:</span>
              <span className={`font-medium text-${info.color}-600 truncate`} title={status}>
                {status.substring(0, 15)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-blue-500/0 group-hover:from-blue-500/3 group-hover:to-blue-500/8 transition-all duration-300 pointer-events-none rounded-lg"></div>

      {/* Status Border Indicator */}
      <div className={`absolute top-0 left-0 w-1 h-full bg-${info.color}-500 opacity-80`}></div>
    </div>
  );
});

DeviceCard.displayName = 'DeviceCard';

export default DeviceCard;
