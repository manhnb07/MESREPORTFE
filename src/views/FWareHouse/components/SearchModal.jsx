import React, { useState, useMemo } from "react";
import { Icons } from "./Icons";
import { styles } from "./Styles";
import { getStatusForQty, formatDate } from "./Utils";

function Field({ label, children }) {
  return (
    <label style={styles.field}>
      <span style={{ fontSize: 12, opacity: 0.8, fontWeight: 600, color: "#64748b", fontFamily: "'Times New Roman', 'Times', serif" }}>{label}</span>
      {children}
    </label>
  );
}

export function SearchModal({ inventory, transactions, onClose }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState("all"); // all, inventory, transactions

  const filteredResults = useMemo(() => {
    if (!searchTerm.trim()) return { inventory: [], transactions: [] };
    
    const term = searchTerm.toLowerCase();
    
    const filteredInventory = inventory.filter(item => 
      item.sku.toLowerCase().includes(term) ||
      item.lot.toLowerCase().includes(term) ||
      item.location?.toLowerCase().includes(term) ||
      item.note?.toLowerCase().includes(term)
    );
    
    const filteredTransactions = transactions.filter(tx => 
      tx.sku.toLowerCase().includes(term) ||
      tx.lot?.toLowerCase().includes(term) ||
      tx.type.toLowerCase().includes(term) ||
      tx.note?.toLowerCase().includes(term)
    );
    
    return { inventory: filteredInventory, transactions: filteredTransactions };
  }, [searchTerm, inventory, transactions]);

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8, fontFamily: "'Times New Roman', 'Times', serif" }}>
            <Icons.Search /> Tìm kiếm
          </div>
          <button style={styles.buttonSecondary} onClick={onClose}>
            <Icons.X /> Đóng
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={styles.fieldRow}>
            <Field label="Từ khóa tìm kiếm">
              <input 
                style={styles.input} 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                placeholder="Nhập SKU, mã lô, vị trí..." 
              />
            </Field>
            <Field label="Loại tìm kiếm">
              <select style={styles.input} value={searchType} onChange={(e) => setSearchType(e.target.value)}>
                <option value="all">Tất cả</option>
                <option value="inventory">Tồn kho</option>
                <option value="transactions">Giao dịch</option>
              </select>
            </Field>
          </div>
          
          {searchTerm && (
            <div style={{ maxHeight: 400, overflow: "auto" }}>
              {(searchType === "all" || searchType === "inventory") && filteredResults.inventory.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ margin: "0 0 8px 0", fontSize: 14, fontWeight: 700, fontFamily: "'Times New Roman', 'Times', serif" }}>Tồn kho ({filteredResults.inventory.length})</h4>
                  <div style={styles.tableWrap}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>SKU</th>
                          <th style={styles.th}>Lô</th>
                          <th style={styles.th}>SL</th>
                          <th style={styles.th}>Vị trí</th>
                          <th style={styles.th}>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredResults.inventory.map((item) => {
                          const st = getStatusForQty(item.quantity);
                          return (
                            <tr key={item.id}>
                              <td style={styles.td}>{item.sku}</td>
                              <td style={styles.td}>{item.lot}</td>
                              <td style={styles.td}>{item.quantity}</td>
                              <td style={styles.td}>{item.location || "-"}</td>
                              <td style={styles.td}>
                                <span style={styles.badge(st.kind)}>{st.label}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {(searchType === "all" || searchType === "transactions") && filteredResults.transactions.length > 0 && (
                <div>
                  <h4 style={{ margin: "0 0 8px 0", fontSize: 14, fontWeight: 700, fontFamily: "'Times New Roman', 'Times', serif" }}>Giao dịch ({filteredResults.transactions.length})</h4>
                  <div style={styles.tableWrap}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Loại</th>
                          <th style={styles.th}>SKU</th>
                          <th style={styles.th}>Lô</th>
                          <th style={styles.th}>SL</th>
                          <th style={styles.th}>Ngày</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredResults.transactions.map((tx) => (
                          <tr key={tx.id}>
                            <td style={styles.td}>
                              <span style={styles.badge(tx.type === "RECEIVE" ? "ok" : "low")}>
                                {tx.type === "RECEIVE" ? "Nhập" : "Xuất"}
                              </span>
                            </td>
                            <td style={styles.td}>{tx.sku}</td>
                            <td style={styles.td}>{tx.lot || "-"}</td>
                            <td style={styles.td}>{tx.quantity}</td>
                            <td style={styles.td}>{formatDate(tx.timestamp)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {filteredResults.inventory.length === 0 && filteredResults.transactions.length === 0 && (
                <div style={{ textAlign: "center", padding: 20, color: "#64748b", fontFamily: "'Times New Roman', 'Times', serif" }}>
                  Không tìm thấy kết quả nào
                </div>
              )}
            </div>
          )}
          
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <button style={styles.buttonSecondary} onClick={onClose}>
              <Icons.X /> Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
