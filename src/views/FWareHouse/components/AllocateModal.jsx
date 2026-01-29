import React, { useState, useMemo } from "react";
import { Icons } from "./Icons";
import { styles } from "./Styles";
import { sortLots } from "./Utils";

function Field({ label, children }) {
  return (
    <label style={styles.field}>
      <span style={{ fontSize: 12, opacity: 0.8, fontWeight: 600, color: "#64748b", fontFamily: "'Times New Roman', 'Times', serif" }}>{label}</span>
      {children}
    </label>
  );
}

export function AllocateModal({ onClose, onSubmit, inventory, strategy }) {
  const [form, setForm] = useState({ sku: "", quantity: "" });
  const [error, setError] = useState("");

  const skuOptions = useMemo(() => Array.from(new Set(inventory.map((x) => x.sku))).sort(), [inventory]);
  const previewLots = useMemo(() => {
    if (!form.sku) return [];
    return sortLots(inventory.filter((x) => x.sku === form.sku && x.quantity > 0), strategy);
  }, [inventory, strategy, form.sku]);

  function submit() {
    setError("");
    const qty = Number(form.quantity);
    if (!form.sku) return setError("Chọn SKU");
    if (!(qty > 0)) return setError("Số lượng phải > 0");
    const res = onSubmit({ sku: form.sku, quantity: qty });
    if (res?.ok === false) setError(res.message || "Lỗi không xác định");
  }

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8, fontFamily: "'Times New Roman', 'Times', serif" }}>
            <Icons.ArrowUp /> Cấp phát/Xuất kho
          </div>
          <button style={styles.buttonSecondary} onClick={onClose}>
            <Icons.X /> Đóng
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={styles.fieldRow}>
            <Field label="SKU *">
              <select style={styles.input} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}>
                <option value="">Chọn SKU</option>
                {skuOptions.map((x) => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Số lượng *">
              <input 
                type="number" 
                style={styles.input} 
                value={form.quantity} 
                onChange={(e) => setForm({ ...form, quantity: e.target.value })} 
                placeholder="VD: 50" 
                min="1"
              />
            </Field>
          </div>
          {!!previewLots.length && (
            <div style={{ ...styles.card, marginTop: 4 }}>
              <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 8, fontWeight: 700, display: "flex", alignItems: "center", gap: 4, fontFamily: "'Times New Roman', 'Times', serif" }}>
                <Icons.Calendar /> Thứ tự sẽ lấy theo: <span style={{ color: "#3b82f6" }}>{strategy}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8, fontSize: 11 }}>
                {previewLots.map((l, index) => (
                  <div key={l.id} style={{ 
                    background: "rgba(248, 250, 252, 0.8)", 
                    border: "1px solid rgba(226, 232, 240, 0.8)", 
                    borderRadius: 8, 
                    padding: 8,
                    borderLeft: `3px solid ${index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#6b7280'}`
                  }}>
                    <div style={{ fontWeight: 700, marginBottom: 2, fontSize: 10, fontFamily: "'Times New Roman', 'Times', serif" }}>
                      #{index + 1} {l.lot}
                    </div>
                    <div style={{ fontFamily: "'Times New Roman', 'Times', serif" }}><b>SL:</b> {l.quantity.toLocaleString()}</div>
                    <div style={{ fontFamily: "'Times New Roman', 'Times', serif" }}><b>Nhập:</b> {new Date(l.receivedAt).toLocaleDateString()}</div>
                    <div style={{ fontFamily: "'Times New Roman', 'Times', serif" }}><b>Hạn:</b> {l.expiryDate ? new Date(l.expiryDate).toLocaleDateString() : '-'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {error && <div style={styles.danger}><Icons.Alert /> {error}</div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <button style={styles.buttonSecondary} onClick={onClose}>
              <Icons.X /> Huỷ
            </button>
            <button style={styles.button} onClick={submit}>
              <Icons.Check /> Xác nhận
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
