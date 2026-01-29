// Utility functions and constants
export const STORAGE_KEYS = {
  inventory: "fw_inventory",
  transactions: "fw_transactions",
};

// Sample data for demonstration
export const SAMPLE_INVENTORY = [
  {
    id: "lot-001",
    sku: "IC-STM32F407",
    lot: "LOT-2024-001",
    quantity: 150,
    location: "A1-03-02",
    receivedAt: "2024-01-15T08:30:00Z",
    expiryDate: "2025-01-15T00:00:00Z",
    note: "Microcontroller STM32F407VGT6",
  },
  {
    id: "lot-002",
    sku: "IC-STM32F407",
    lot: "LOT-2024-002",
    quantity: 75,
    location: "A1-03-03",
    receivedAt: "2024-02-20T10:15:00Z",
    expiryDate: "2025-02-20T00:00:00Z",
    note: "Microcontroller STM32F407VGT6",
  },
  {
    id: "lot-003",
    sku: "RES-10K-0603",
    lot: "LOT-2024-003",
    quantity: 5000,
    location: "B2-01-01",
    receivedAt: "2024-01-10T14:20:00Z",
    expiryDate: "2026-01-10T00:00:00Z",
    note: "Resistor 10KΩ 0603 package",
  },
  {
    id: "lot-004",
    sku: "CAP-100UF-16V",
    lot: "LOT-2024-004",
    quantity: 200,
    location: "B2-01-02",
    receivedAt: "2024-03-05T09:45:00Z",
    expiryDate: "2025-03-05T00:00:00Z",
    note: "Electrolytic capacitor 100µF 16V",
  },
  {
    id: "lot-005",
    sku: "CAP-100UF-16V",
    lot: "LOT-2024-005",
    quantity: 5,
    location: "B2-01-03",
    receivedAt: "2024-01-25T16:30:00Z",
    expiryDate: "2025-01-25T00:00:00Z",
    note: "Electrolytic capacitor 100µF 16V - Low stock",
  },
  {
    id: "lot-006",
    sku: "LED-RED-0603",
    lot: "LOT-2024-006",
    quantity: 0,
    location: "C3-02-01",
    receivedAt: "2024-02-10T11:00:00Z",
    expiryDate: "2025-02-10T00:00:00Z",
    note: "Red LED 0603 package - Out of stock",
  },
];

// Error codes and interlock messages
export const ERROR_CODES = {
  WH001: {
    message: "Không đủ tồn kho cho yêu cầu",
    detail: "Số lượng yêu cầu vượt quá tồn kho hiện có",
    severity: "error",
  },
  WH002: {
    message: "SKU không tồn tại trong hệ thống",
    detail: "Vui lòng kiểm tra lại mã SKU hoặc thêm mới vào kho",
    severity: "error",
  },
  WH003: {
    message: "Lô hàng đã hết hạn sử dụng",
    detail: "Không thể xuất lô hàng đã quá hạn sử dụng",
    severity: "warning",
  },
  WH004: {
    message: "Số lượng nhập không hợp lệ",
    detail: "Số lượng phải lớn hơn 0 và là số nguyên",
    severity: "error",
  },
  WH005: {
    message: "Mã lô đã tồn tại",
    detail: "Mã lô này đã được sử dụng, vui lòng chọn mã khác",
    severity: "warning",
  },
  WH006: {
    message: "Vị trí kho không hợp lệ",
    detail: "Vị trí kho phải theo định dạng A1-03-02",
    severity: "error",
  },
  WH007: {
    message: "Cảnh báo tồn kho thấp",
    detail: "Số lượng tồn kho dưới mức tối thiểu",
    severity: "warning",
  },
  WH008: {
    message: "Lô hàng sắp hết hạn",
    detail: "Lô hàng sẽ hết hạn trong vòng 30 ngày",
    severity: "info",
  },
};

// Utility functions
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function formatDate(val) {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString();
}

export function sum(arr, pick) {
  return arr.reduce((t, x) => t + (typeof pick === "function" ? pick(x) : x[pick] || 0), 0);
}

export function getStatusForQty(qty) {
  if (qty <= 0) return { label: "Out", kind: "bad" };
  if (qty < 10) return { label: "Low", kind: "low" };
  return { label: "OK", kind: "ok" };
}

export function sortLots(lots, strategy) {
  if (strategy === "FIFO") {
    return [...lots].sort((a, b) => new Date(a.receivedAt) - new Date(b.receivedAt));
  }
  // FEFO = First-Expired-First-Out
  return [...lots].sort((a, b) => new Date(a.expiryDate || 8640000000000000) - new Date(b.expiryDate || 8640000000000000));
}
