import React, { useState } from "react";
import { Icons } from "./Icons";
import { styles } from "./Styles";

function Field({ label, children }) {
  return (
    <label style={styles.field}>
      <span style={{ fontSize: 12, opacity: 0.8, fontWeight: 600, color: "#64748b", fontFamily: "'Times New Roman', 'Times', serif" }}>{label}</span>
      {children}
    </label>
  );
}

export function ReceiveModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    sku: "",
    lot: "",
    quantity: "",
    location: "",
    receivedAt: new Date().toISOString().slice(0, 10),
    expiryDate: "",
    note: "",
  });
  const [error, setError] = useState("");

  function submit() {
    setError("");
    if (!form.sku.trim() || !form.lot.trim()) {
      return setError("SKU và Mã lô là bắt buộc");
    }
    const qty = Number(form.quantity);
    if (!(qty > 0)) return setError("Số lượng phải > 0");
    const payload = {
      ...form,
      receivedAt: form.receivedAt ? new Date(form.receivedAt).toISOString() : new Date().toISOString(),
      expiryDate: form.expiryDate ? new Date(form.expiryDate).toISOString() : null,
      quantity: qty,
    };
    onSubmit(payload);
  }

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8, fontFamily: "'Times New Roman', 'Times', serif" }}>
            <Icons.ArrowDown /> Nhập kho
          </div>
          <button style={styles.buttonSecondary} onClick={onClose}>
            <Icons.X /> Đóng
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={styles.fieldRow}>
            <Field label="SKU *">
              <input 
                style={styles.input} 
                value={form.sku} 
                onChange={(e) => setForm({ ...form, sku: e.target.value })} 
                placeholder="VD: IC-STM32F407" 
              />
            </Field>
            <Field label="Mã lô *">
              <input 
                style={styles.input} 
                value={form.lot} 
                onChange={(e) => setForm({ ...form, lot: e.target.value })} 
                placeholder="VD: LOT-2024-001" 
              />
            </Field>
          </div>
          <div style={styles.fieldRow}>
            <Field label="Số lượng *">
              <input 
                type="number" 
                style={styles.input} 
                value={form.quantity} 
                onChange={(e) => setForm({ ...form, quantity: e.target.value })} 
                placeholder="VD: 100" 
                min="1"
              />
            </Field>
            <Field label="Vị trí kho">
              <input 
                style={styles.input} 
                value={form.location} 
                onChange={(e) => setForm({ ...form, location: e.target.value })} 
                placeholder="VD: A1-03-02" 
              />
            </Field>
          </div>
          <div style={styles.fieldRow}>
            <Field label="Ngày nhập">
              <input 
                type="date" 
                style={styles.input} 
                value={form.receivedAt} 
                onChange={(e) => setForm({ ...form, receivedAt: e.target.value })} 
              />
            </Field>
            <Field label="Hạn dùng (tuỳ chọn)">
              <input 
                type="date" 
                style={styles.input} 
                value={form.expiryDate} 
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} 
              />
            </Field>
          </div>
          <Field label="Ghi chú">
            <textarea 
              style={{...styles.input, minHeight: 60, resize: "vertical"}} 
              value={form.note} 
              onChange={(e) => setForm({ ...form, note: e.target.value })} 
              placeholder="Mô tả chi tiết về lô hàng..." 
            />
          </Field>
          {error && <div style={styles.danger}><Icons.Alert /> {error}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <button style={styles.buttonSecondary} onClick={onClose}>
              <Icons.X /> Huỷ
            </button>
            <button style={styles.button} onClick={submit}>
              <Icons.Check /> Lưu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
