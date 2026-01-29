import React from "react";
import { Icons } from "./Icons";
import { styles } from "./Styles";
import { getStatusForQty, formatDate } from "./Utils";

export function DetailModal({ lot, onClose }) {
  const status = getStatusForQty(lot.quantity);
  const isExpired = lot.expiryDate && new Date(lot.expiryDate) < new Date();
  const isExpiringSoon = lot.expiryDate && new Date(lot.expiryDate) - new Date() < 1000 * 60 * 60 * 24 * 30;

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8, fontFamily: "'Times New Roman', 'Times', serif" }}>
            <Icons.Eye /> Chi tiết lô hàng
          </div>
          <button style={styles.buttonSecondary} onClick={onClose}>
            <Icons.X /> Đóng
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>SKU</div>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "'Times New Roman', 'Times', serif" }}>{lot.sku}</div>
          </div>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Mã lô</div>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "monospace" }}>{lot.lot}</div>
          </div>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Số lượng</div>
            <div style={{ fontWeight: 700, fontSize: 18, fontFamily: "'Times New Roman', 'Times', serif" }}>{lot.quantity.toLocaleString()}</div>
          </div>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Vị trí</div>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "monospace" }}>{lot.location || "-"}</div>
          </div>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Ngày nhập</div>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "'Times New Roman', 'Times', serif" }}>{formatDate(lot.receivedAt)}</div>
          </div>
          <div style={styles.card}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Hạn dùng</div>
            <div style={{ 
              fontWeight: 700, 
              fontSize: 14,
              color: isExpired ? "#ef4444" : isExpiringSoon ? "#f59e0b" : "#10b981",
              fontFamily: "'Times New Roman', 'Times', serif"
            }}>
              {formatDate(lot.expiryDate)}
              {isExpired && " ⚠️ Hết hạn"}
              {isExpiringSoon && !isExpired && " ⏰ Sắp hết hạn"}
            </div>
          </div>
          <div style={{ ...styles.card, gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Trạng thái</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={styles.badge(status.kind)}>{status.label}</span>
              {isExpired && <span style={styles.badge("bad")}>Hết hạn</span>}
              {isExpiringSoon && !isExpired && <span style={styles.badge("low")}>Sắp hết hạn</span>}
            </div>
          </div>
          <div style={{ ...styles.card, gridColumn: "1 / -1" }}>
            <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>Ghi chú</div>
            <div style={{ fontSize: 13, lineHeight: 1.4, fontFamily: "'Times New Roman', 'Times', serif" }}>{lot.note || "Không có ghi chú"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
