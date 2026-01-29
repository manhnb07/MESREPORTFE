import React, { useEffect, useMemo, useState } from "react";

// Import components
import { Icons } from "./components/Icons";
import { styles } from "./components/Styles";
import { 
  STORAGE_KEYS, 
  SAMPLE_INVENTORY, 
  ERROR_CODES,
  generateUUID,
  loadStorage, 
  saveStorage, 
  formatDate, 
  sum, 
  getStatusForQty, 
  sortLots 
} from "./components/Utils";
import { NotificationSystem } from "./components/NotificationSystem";
import { ReceiveModal } from "./components/ReceiveModal";
import { AllocateModal } from "./components/AllocateModal";
import { DetailModal } from "./components/DetailModal";
import { SearchModal } from "./components/SearchModal";
import FWarehouseTable from "./Table/FWasehouseTable";

// Add CSS animations for compact design
const animationStyles = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .card-hover:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    border: 1px solid rgba(226, 232, 240, 1);
  }
  
  .button-hover:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(59, 130, 246, 0.4);
  }
  
  .input-focus:focus {
    border: 1px solid #3b82f6;
    boxShadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = animationStyles;
  document.head.appendChild(styleSheet);
}

export default function FWareHouse() {
  const [strategy, setStrategy] = useState("FIFO"); // FIFO | FEFO
  const [inventory, setInventory] = useState(() => {
    const stored = loadStorage(STORAGE_KEYS.inventory, []);
    // Initialize with sample data if empty
    return stored.length === 0 ? SAMPLE_INVENTORY : stored;
  });
  const [transactions, setTransactions] = useState(() => loadStorage(STORAGE_KEYS.transactions, []));
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [detailLot, setDetailLot] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.inventory, inventory);
  }, [inventory]);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.transactions, transactions);
  }, [transactions]);

  const metrics = useMemo(() => {
    const totalQty = sum(inventory, (x) => x.quantity);
    const uniqueSkus = new Set(inventory.map((x) => x.sku)).size;
    const lots = inventory.length;
    const expiringSoon = inventory.filter((x) => x.expiryDate && new Date(x.expiryDate) - Date.now() < 1000 * 60 * 60 * 24 * 14).length;
    return { totalQty, uniqueSkus, lots, expiringSoon };
  }, [inventory]);

  const sorted = useMemo(() => sortLots(inventory, strategy), [inventory, strategy]);

  // Adapter for FWasehouseTable (Glide Data Grid)
  const [selection, setSelection] = useState(undefined);
  const [cols, setCols] = useState(() => [
    { id: "SKU", title: "SKU", width: 180 },
    { id: "Lot", title: "Lô", width: 140 },
    { id: "Qty", title: "SL", width: 100 },
    { id: "ReceivedAt", title: "Ngày nhập", width: 130 },
    { id: "ExpiryDate", title: "Hạn dùng", width: 130 },
    { id: "Location", title: "Vị trí", width: 110 },
  ]);
  const defaultCols = cols.map(c => ({ ...c, visible: true }));
  const gridData = useMemo(() =>
    sorted.map((row, index) => ({
      No: index + 1,
      SKU: row.sku,
      Lot: row.lot,
      Qty: row.quantity ?? 0,
      ReceivedAt: row.receivedAt ? new Date(row.receivedAt).toLocaleDateString('vi-VN').replaceAll('/', '-') : '',
      ExpiryDate: row.expiryDate ? new Date(row.expiryDate).toLocaleDateString('vi-VN').replaceAll('/', '-') : '',
      Location: row.location || "-",
      _raw: row,
    })),
  [sorted]);
  const numRows = gridData.length;
  const setGridData = () => {};
  const setShowSearch = () => {};
  const showSearch = false;
  const setEditedRows = () => {};
  const setOnSelectRow = () => {};
  const setOpenHelp = () => {};
  const openHelp = false;
  const handleRestSheet = () => {};
  const handleRowAppend = () => {};
  const canEdit = false;
  const onLoadMore = () => {};
  const hasMore = false;
  const isLoadingMore = false;

  // Notification functions
  function addNotification(code, customMessage = null) {
    const errorInfo = ERROR_CODES[code];
    if (!errorInfo) return;
    
    const notification = {
      id: generateUUID(),
      code,
      message: customMessage || errorInfo.message,
      detail: errorInfo.detail,
      severity: errorInfo.severity,
      timestamp: new Date().toISOString(),
    };
    
    setNotifications(prev => [notification, ...prev.slice(0, 4)]); // Keep max 5 notifications
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id);
    }, 5000);
  }

  function removeNotification(id) {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }

  // Print functions
  function printReceipts() {
    const receiveTransactions = transactions.filter(t => t.type === "RECEIVE");
    if (receiveTransactions.length === 0) {
      addNotification("WH002", "Không có phiếu nhập kho để in");
      return;
    }
    
    const printContent = `
      <html>
        <head>
          <title>Phiếu nhập kho</title>
          <style>
            body { font-family: 'Times New Roman', Times, serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .header h1 { color: #1e293b; margin: 0; }
            .header p { color: #64748b; margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
            th { background: #f8fafc; font-weight: 600; }
            .footer { margin-top: 30px; text-align: center; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PHIẾU NHẬP KHO</h1>
            <p>Ngày in: ${new Date().toLocaleDateString()}</p>
            <p>Tổng số phiếu: ${receiveTransactions.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Mã lô</th>
                <th>Số lượng</th>
                <th>Ngày nhập</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              ${receiveTransactions.map((t, i) => `
                <tr>
                  <td>${t.sku}</td>
                  <td>${t.lot}</td>
                  <td>${t.quantity}</td>
                  <td>${formatDate(t.timestamp)}</td>
                  <td>${t.note || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            <p>Hệ thống quản lý kho FIFO/FEFO</p>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  }

  function printAllocations() {
    const allocateTransactions = transactions.filter(t => t.type === "ALLOCATE");
    if (allocateTransactions.length === 0) {
      addNotification("WH002", "Không có phiếu xuất kho để in");
      return;
    }
    
    const printContent = `
      <html>
        <head>
          <title>Phiếu xuất kho</title>
          <style>
            body { font-family: 'Times New Roman', Times, serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .header h1 { color: #1e293b; margin: 0; }
            .header p { color: #64748b; margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
            th { background: #f8fafc; font-weight: 600; }
            .footer { margin-top: 30px; text-align: center; color: #64748b; }
            .detail { font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PHIẾU XUẤT KHO</h1>
            <p>Ngày in: ${new Date().toLocaleDateString()}</p>
            <p>Tổng số phiếu: ${allocateTransactions.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>SKU</th>
                <th>Số lượng</th>
                <th>Chiến lược</th>
                <th>Ngày xuất</th>
                <th>Chi tiết lô</th>
              </tr>
            </thead>
            <tbody>
              ${allocateTransactions.map((t, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${t.sku}</td>
                  <td>${t.quantity}</td>
                  <td>${t.strategy}</td>
                  <td>${formatDate(t.timestamp)}</td>
                  <td class="detail">
                    ${t.detail ? t.detail.map(d => `${d.lotCode}: ${d.quantity}`).join(', ') : '-'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            <p>Hệ thống quản lý kho FIFO/FEFO</p>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  }

  function upsertInventory(newLot) {
    setInventory((prev) => {
      const idx = prev.findIndex((x) => x.id === newLot.id);
      if (idx === -1) return [...prev, newLot];
      const next = [...prev];
      next[idx] = newLot;
      return next;
    });
  }

  function addTransaction(tx) {
    setTransactions((prev) => [{ id: generateUUID(), timestamp: new Date().toISOString(), ...tx }, ...prev]);
  }

  function handleReceive(form) {
    // Validation checks
    if (!form.sku.trim() || !form.lot.trim()) {
      addNotification("WH004", "SKU và Mã lô là bắt buộc");
      return;
    }
    
    const qty = Number(form.quantity);
    if (!(qty > 0)) {
      addNotification("WH004");
      return;
    }

    // Check for duplicate lot
    const existingLot = inventory.find(x => x.lot === form.lot.trim());
    if (existingLot) {
      addNotification("WH005");
      return;
    }

    // Validate location format
    const locationPattern = /^[A-Z]\d+-\d+-\d+$/;
    if (form.location.trim() && !locationPattern.test(form.location.trim())) {
      addNotification("WH006");
      return;
    }

    const lot = {
      id: generateUUID(),
      sku: form.sku.trim(),
      lot: form.lot.trim(),
      quantity: qty,
      location: form.location.trim(),
      receivedAt: form.receivedAt || new Date().toISOString(),
      expiryDate: form.expiryDate || null,
      note: form.note?.trim() || "",
    };
    
    upsertInventory(lot);
    addTransaction({ type: "RECEIVE", sku: lot.sku, lot: lot.lot, quantity: lot.quantity, note: lot.note });
    
    // Check for low stock warning
    if (qty < 10) {
      addNotification("WH007", `Cảnh báo: Lô ${lot.lot} có số lượng thấp (${qty})`);
    }
  }

  function handleAllocate(form) {
    const requestQty = Number(form.quantity);
    const requestSku = form.sku.trim();
    
    if (!requestSku || requestQty <= 0) {
      addNotification("WH004", "Thiếu SKU hoặc số lượng không hợp lệ");
      return { ok: false, message: "Thiếu SKU hoặc số lượng" };
    }

    // Check if SKU exists
    const skuExists = inventory.some(x => x.sku === requestSku);
    if (!skuExists) {
      addNotification("WH002");
      return { ok: false, message: "SKU không tồn tại trong hệ thống" };
    }

    const candidateLots = sortLots(
      inventory.filter((x) => x.sku === requestSku && x.quantity > 0),
      strategy
    );

    // Check for expired lots
    const expiredLots = candidateLots.filter(x => x.expiryDate && new Date(x.expiryDate) < new Date());
    if (expiredLots.length > 0) {
      addNotification("WH003", `Có ${expiredLots.length} lô đã hết hạn cho SKU ${requestSku}`);
    }

    let remaining = requestQty;
    const picks = [];
    for (const lot of candidateLots) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, lot.quantity);
      picks.push({ lotId: lot.id, lotCode: lot.lot, quantity: take });
      remaining -= take;
    }

    if (remaining > 0) {
      addNotification("WH001", `Thiếu ${remaining} đơn vị cho SKU ${requestSku}`);
      return { ok: false, message: "Không đủ tồn kho cho yêu cầu" };
    }

    // apply allocation
    setInventory((prev) => {
      const map = new Map(prev.map((x) => [x.id, { ...x }]));
      picks.forEach((p) => {
        const lot = map.get(p.lotId);
        if (!lot) return;
        lot.quantity = Math.max(0, lot.quantity - p.quantity);
      });
      return Array.from(map.values());
    });

    addTransaction({ type: "ALLOCATE", sku: requestSku, quantity: requestQty, strategy, detail: picks });
    return { ok: true, picks };
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>
            <Icons.Warehouse />
            Quản lý kho FIFO/FEFO
          </div>
          <div style={styles.subtitle}>Hệ thống quản lý kho thông minh với chiến lược FIFO/FEFO</div>
        </div>
        <div style={styles.segment}>
          <button style={styles.segmentBtn(strategy === "FIFO")} onClick={() => setStrategy("FIFO")}>
            <Icons.Package /> FIFO
          </button>
          <button style={styles.segmentBtn(strategy === "FEFO")} onClick={() => setStrategy("FEFO")}>
            <Icons.Clock /> FEFO
          </button>
        </div>
      </div>

      <div style={styles.cardRow}>
        <div style={styles.card}>
          <div style={{...styles.cardIcon, background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"}}>
            <Icons.BarChart />
          </div>
          <div style={styles.cardContent}>
            <div style={styles.cardLabel}>Tổng số lượng</div>
            <div style={styles.cardValue}>{metrics.totalQty.toLocaleString()}</div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{...styles.cardIcon, background: "linear-gradient(135deg, #10b981 0%, #059669 100%)"}}>
            <Icons.Tag />
          </div>
          <div style={styles.cardContent}>
            <div style={styles.cardLabel}>Số SKU</div>
            <div style={styles.cardValue}>{metrics.uniqueSkus}</div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{...styles.cardIcon, background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"}}>
            <Icons.Package />
          </div>
          <div style={styles.cardContent}>
            <div style={styles.cardLabel}>Số lô</div>
            <div style={styles.cardValue}>{metrics.lots}</div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{...styles.cardIcon, background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)"}}>
            <Icons.Alert />
          </div>
          <div style={styles.cardContent}>
            <div style={styles.cardLabel}>Sắp hết hạn</div>
            <div style={styles.cardValue}>{metrics.expiringSoon}</div>
          </div>
        </div>
      </div>

      <div style={styles.toolbar}>
        <button style={styles.button} onClick={() => setReceiveOpen(true)}>
          <Icons.Plus /> Nhập kho
        </button>
        <button style={styles.buttonSecondary} onClick={() => setAllocateOpen(true)}>
          <Icons.ArrowUp /> Cấp phát
        </button>
        <button style={styles.buttonSecondary} onClick={() => printReceipts()}>
          <Icons.Print /> In phiếu nhập
        </button>
        <button style={styles.buttonSecondary} onClick={() => printAllocations()}>
          <Icons.Print /> In phiếu xuất
        </button>
        <button style={styles.buttonSecondary} onClick={() => setSearchOpen(true)}>
          <Icons.Search /> Tìm kiếm
        </button>
        <button style={styles.buttonSecondary} onClick={() => {
          setInventory([]);
          setTransactions([]);
          addNotification("WH008", "Đã xóa toàn bộ dữ liệu mẫu");
        }}>
          <Icons.Trash /> Xóa dữ liệu
        </button>
        <div style={styles.footer}>Chiến lược: <b>{strategy}</b></div>
      </div>

      <div style={{ height: 720, marginTop: 8 }}>
        <FWarehouseTable
          setSelection={setSelection}
          selection={selection}
          setShowSearch={setShowSearch}
          onCellClicked={() => {}}
          showSearch={showSearch}
          setEditedRows={setEditedRows}
          setOnSelectRow={setOnSelectRow}
          setOpenHelp={setOpenHelp}
          openHelp={openHelp}
          setGridData={setGridData}
          gridData={gridData}
          handleRestSheet={handleRestSheet}
          numRows={numRows}
          handleRowAppend={handleRowAppend}
          setCols={setCols}
          cols={cols}
          defaultCols={defaultCols}
          canEdit={canEdit}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
        />
      </div>

      {/* Notification System */}
      <NotificationSystem 
        notifications={notifications} 
        onRemove={removeNotification} 
      />

      {receiveOpen && (
        <ReceiveModal
          onClose={() => setReceiveOpen(false)}
          onSubmit={(data) => {
            handleReceive(data);
            setReceiveOpen(false);
          }}
        />
      )}

      {allocateOpen && (
        <AllocateModal
          inventory={inventory}
          strategy={strategy}
          onClose={() => setAllocateOpen(false)}
          onSubmit={(data) => {
            const res = handleAllocate(data);
            if (!res.ok) {
              // Error notification already handled in handleAllocate
            } else {
              setAllocateOpen(false);
            }
          }}
        />
      )}

      {detailLot && (
        <DetailModal
          lot={detailLot}
          onClose={() => setDetailLot(null)}
        />
      )}

      {searchOpen && (
        <SearchModal
          inventory={inventory}
          transactions={transactions}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  );
}