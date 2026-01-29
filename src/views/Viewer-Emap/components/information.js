// Simple persistence utilities for E-map viewer auxiliary data.
// Data is stored in browser localStorage for persistence across sessions.

const LOT_INFO_STORAGE_KEY = 'VIEWER_EMAP_LOT_INFO';
const PCB_LIST_STORAGE_KEY = 'VIEWER_EMAP_PCB_LIST';
const EMAP_INFO_STORAGE_KEY = 'VIEWER_EMAP_INFO';
const LOSS_INFO_STORAGE_KEY = 'VIEWER_EMAP_LOSS_INFO';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function getLotInfo() {
  return readJson(LOT_INFO_STORAGE_KEY, {
    lotNumber: '',
    model: '',
    qty: '',
    operation: '',
    device: '',
    pcb: '',
    revisionNo: ''
  });
}

export function saveLotInfo(info) {
  const current = getLotInfo();
  const merged = { ...current, ...info };
  writeJson(LOT_INFO_STORAGE_KEY, merged);
  return merged;
}

export function getPcbList() {
  return readJson(PCB_LIST_STORAGE_KEY, []);
}

export function setPcbList(list) {
  writeJson(PCB_LIST_STORAGE_KEY, Array.isArray(list) ? list : []);
  return getPcbList();
}

export function getEmapInfo() {
  return readJson(EMAP_INFO_STORAGE_KEY, []);
}

export function setEmapInfo(list) {
  writeJson(EMAP_INFO_STORAGE_KEY, Array.isArray(list) ? list : []);
  return getEmapInfo();
}

export function getLossInfo() {
  return readJson(LOSS_INFO_STORAGE_KEY, []);
}

export function setLossInfo(list) {
  writeJson(LOSS_INFO_STORAGE_KEY, Array.isArray(list) ? list : []);
  return getLossInfo();
}

export function buildGridColumnsFromModel(model) {
  const cols = Number(model?.cols) || 0;
  const columns = [];
  for (let c = 0; c < cols; c++) {
    columns.push({
      id: `C${c + 1}`,
      title: `C${c + 1}`,
      width: 80,
      visible: true
    });
  }
  return columns;
}

export function buildGridDataFromModel(model) {
  const rows = Number(model?.rows) || 0;
  const cols = Number(model?.cols) || 0;
  const data = [];
  for (let r = 0; r < rows; r++) {
    const rowObj = { Status: '' };
    for (let c = 0; c < cols; c++) {
      rowObj[`C${c + 1}`] = '';
    }
    data.push(rowObj);
  }
  return data;
}

