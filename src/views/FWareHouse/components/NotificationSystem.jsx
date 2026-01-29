import React from "react";

export function NotificationSystem({ notifications, onRemove }) {
  return (
    <div style={{
      position: "fixed",
      top: 16,
      right: 16,
      zIndex: 2000,
      minWidth: 280,
      maxWidth: 400,
    }}>
      {notifications.map((notif) => (
        <div key={notif.id} style={{
          background: "rgba(255,255,255,0.95)",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
          backdropFilter: "blur(20px)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
          animation: "slideIn 0.3s ease-out",
        }}>
          <div style={{
            fontSize: 10,
            fontWeight: 800,
            opacity: 0.8,
            marginBottom: 4,
            color: "#64748b",
            fontFamily: "'Times New Roman', 'Times', serif",
          }}>Mã lỗi: {notif.code}</div>
          <div style={{ fontWeight: 700, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>{notif.message}</div>
          <div style={{
            fontSize: 11,
            opacity: 0.9,
            marginTop: 6,
            padding: "6px 8px",
            background: "rgba(248, 250, 252, 0.8)",
            borderRadius: 6,
            border: "1px solid rgba(226, 232, 240, 0.5)",
            color: "#475569",
            fontFamily: "'Times New Roman', 'Times', serif",
          }}>{notif.detail}</div>
          <div style={{ 
            fontSize: 11, 
            opacity: 0.7, 
            marginTop: 8,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <span style={{ fontFamily: "'Times New Roman', 'Times', serif" }}>{new Date(notif.timestamp).toLocaleString()}</span>
            <button 
              onClick={() => onRemove(notif.id)}
              style={{
                background: "none",
                border: "none",
                color: "#94a3b8",
                cursor: "pointer",
                fontSize: 12,
                padding: "2px 6px",
                borderRadius: 4,
                fontFamily: "'Times New Roman', 'Times', serif",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
