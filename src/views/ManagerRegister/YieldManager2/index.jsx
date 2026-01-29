import React, { useState, useMemo, useCallback } from 'react';
import { Card, Typography, Button, Input, Select, Checkbox, DatePicker, message, Spin, Row, Col, Empty, Upload, Modal } from 'antd';
import { TableOutlined, SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined, LoadingOutlined, PlayCircleOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import axios from 'axios';
import * as XLSX from 'xlsx';
import YieldTable from './Table/YieldTable';
import OperationList from './components/OperationList';
import { HOST_API_SERVER } from 'services/config';

const { RangePicker } = DatePicker;

const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        fontWeight: 'bold',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 4px',
        fontSize: 12,
        color: '#1058f3e0',
        lineHeight: 1,
        zIndex: 2,
        pointerEvents: 'none',
        borderRadius: 4,
        border: '1px solid #e6f4ff'
      }}
    >
      {label}
    </span>
    {children}
  </div>
);

function YieldManager2() {
  const API_BASE_URL = HOST_API_SERVER;
  const boldSelectClass = 'yield-bold-select';

  // Filters / form state
  const [plant, setPlant] = useState('ITMVPSG');
  const [checkEndOperation, setCheckEndOperation] = useState('');
  const [checkEndOperationDisplay, setCheckEndOperationDisplay] = useState('');
  const [toOperation, setToOperation] = useState('');
  const [toOperationDisplay, setToOperationDisplay] = useState('');
  // New Yield specific filters
  const [lowYieldType, setLowYieldType] = useState(''); // YL | RL
  const [lossCode, setLossCode] = useState('');
  const [lowYieldAccumulate, setLowYieldAccumulate] = useState(''); // % decimal
  const [lowYieldOperation, setLowYieldOperation] = useState(''); // % decimal
  const [calculation, setCalculation] = useState(''); // <,>,<=,>=,<>,=
  const [device, setDevice] = useState('');
  const [deviceOptions, setDeviceOptions] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(false);

  // Grid state
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [onSelectRow, setOnSelectRow] = useState([]);
  const [openHelp, setOpenHelp] = useState(false);
  const [isQuerying, setIsQuerying] = useState(false);
  const lastQueryKeyRef = React.useRef('');
  const lastQueryAtRef = React.useRef(0);
  const isClickingRowRef = React.useRef(false);

  // Quick search filters for table
  const [searchDevice, setSearchDevice] = useState('');
  const [searchToOperation, setSearchToOperation] = useState('');

  // Selected row for update/delete
  const [selectedRow, setSelectedRow] = useState(null);

  // Operations list (left panel)
  const [operationsList, setOperationsList] = useState([]);
  const [selectedOperation, setSelectedOperation] = useState(null);
  const [loadingOperations, setLoadingOperations] = useState(false);
  // (Internal grid state for left table is managed inside OperationList)

  // Columns aligned with ADM_YIELDLIMIT2
  const defaultCols = useMemo(() => [
    { title: 'PLANT', id: 'PLANT', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'DEVICE', id: 'DEVICE', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'OPERATION', id: 'OPERATION', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'TO_OPERATION', id: 'TO_OPERATION', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'YIELD_TYPE', id: 'YIELD_TYPE', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'CHECK_ITEM', id: 'CHECK_ITEM', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'CHECK_HOLD', id: 'CHECK_METHOD', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'LOW_YIELD(CUM%)', id: 'LOW_YIELD', kind: 'Text', readonly: true, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'LOW_YIELD(OP%)', id: 'LOW_YIELD2', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'REG_TIME', id: 'REG_TIME', kind: 'Text', readonly: true, width: 180, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'REG_USER', id: 'REG_USER', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } }
  ], []);
  const [cols, setCols] = useState(defaultCols.filter(c => c.visible));

  // Number input guard
  const setNumberLike = useCallback((setter) => (val) => {
    if (val === '' || /^\d*\.?\d*$/.test(val)) setter(val);
  }, []);

  // Helpers for left Operations list
  const toBoldOption = useCallback((value, labelText) => ({ value, label: (<span style={{ fontWeight: 'bold' }}>{labelText ?? value}</span>) }), []);
  const findOperationByCode = useCallback((code) => {
    if (!code) return null;
    return operationsList.find(op => (op.operation || '') === code) || null;
  }, [operationsList]);
  const formatOperationDisplay = useCallback((code) => {
    if (!code) return '';
    const op = findOperationByCode(code);
    const desc = op?.longDesc || '';
    return `${code}${desc ? ' : ' + desc : ''}`;
  }, [findOperationByCode]);

  const toPayload = useCallback(() => {
    // Chỉ gửi các trường cần thiết cho backend, không gửi trùng lặp
    return {
      plant,
      operation: checkEndOperation,
      toOperation: toOperation,
      device,
      yieldType: lowYieldType,
      lossCode: lossCode, // CHECK_ITEM = lossCode (code_name)
      checkMethod: calculation, // CHECK_METHOD = calculation (check_hold)
      lowYield: lowYieldAccumulate,
      lowYield2: lowYieldOperation
    };
  }, [plant, checkEndOperation, toOperation, device, lowYieldType, lossCode, calculation, lowYieldAccumulate, lowYieldOperation]);

  const buildPayload = useCallback((opOverride, plantOverride) => {
    const base = toPayload();
    return {
      ...base,
      operation: opOverride !== undefined ? opOverride : base.operation,
      plant: plantOverride !== undefined ? plantOverride : base.plant
    };
  }, [toPayload]);

  const mapResult = (items) => (items || []).map(r => ({
    PLANT: r.PLANT ?? '',
    DEVICE: r.DEVICE ?? '',
    OPERATION: r.OPERATION ?? '',
    TO_OPERATION: r.TO_OPERATION ?? '',
    YIELD_TYPE: r.YIELD_TYPE ?? '',
    CHECK_ITEM: r.CHECK_ITEM ?? '',
    CHECK_METHOD: r.CHECK_METHOD ?? '',
    LOW_YIELD: r.LOW_YIELD ?? '',
    LOW_YIELD2: r.LOW_YIELD2 ?? '',
    REG_TIME: r.REG_TIME ?? '',
    REG_USER: r.REG_USER ?? ''
  }));

  // Filter grid data based on quick search
  const filteredGridData = useMemo(() => {
    if (!searchDevice && !searchToOperation) return gridData;
    return gridData.filter(row => {
      const deviceMatch = !searchDevice || (row.DEVICE || '').toUpperCase().includes(searchDevice.toUpperCase());
      const toOperationMatch = !searchToOperation || (row.TO_OPERATION || '').toUpperCase().includes(searchToOperation.toUpperCase());
      return deviceMatch && toOperationMatch;
    });
  }, [gridData, searchDevice, searchToOperation]);

  // Actions
  const handleQuery = useCallback(async (opArg, plantArg) => {
    try {
      const effectivePlant = plantArg !== undefined ? plantArg : plant;
      const effectiveOp = opArg !== undefined ? opArg : checkEndOperation;
      const key = `${effectivePlant}|${effectiveOp || 'ALL'}`;
      const now = Date.now();
      // Skip if same query executed very recently (within 400ms)
      if (lastQueryKeyRef.current === key && now - lastQueryAtRef.current < 400) {
        return;
      }
      if (isQuerying) {
        return;
      }
      lastQueryKeyRef.current = key;
      lastQueryAtRef.current = now;
      setIsQuerying(true);
      setLoading(true);
      // Build params - only include operation if provided
      const params = { plant: effectivePlant };
      if (effectiveOp) {
        params.operation = effectiveOp;
      }
      const res = await axios.post(`${API_BASE_URL}/api/yield-limit2/query`, { params });
      const data = mapResult(res.data?.data || []);
      setGridData(data);
      setNumRows(data.length);
      message.success(`Fetched ${data.length} records`);
    } catch (e) {
      console.error(e);
      message.error(e.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
      setIsQuerying(false);
    }
  }, [API_BASE_URL, plant, checkEndOperation, isQuerying]);

  const handleInsert = useCallback(async () => {
    try {
      if (!checkEndOperation) {
        message.error('Please select Check End Operation');
        return;
      }
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/api/yield-limit2/insert`, { params: toPayload() });
      if (res.data?.success) {
        message.success('Inserted successfully');
        await handleQuery();
      } else {
        message.error(res.data?.message || res.data?.detail || 'Insert failed');
      }
    } catch (e) {
      console.error(e);
      // Check if it's a duplicate error (400 status)
      if (e.response?.status === 400 && (e.response?.data?.message || e.response?.data?.detail)) {
        message.error(e.response.data.message || e.response.data.detail);
      } else {
        message.error(e.response?.data?.detail || e.response?.data?.message || 'Insert failed');
      }
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, toPayload, handleQuery, checkEndOperation]);

  const handleUpdate = useCallback(async () => {
    try {
      if (!selectedRow) {
        message.warning('Please select a row from the table');
        return;
      }
      setLoading(true);
      const payload = { original: selectedRow, params: toPayload() };
      const res = await axios.post(`${API_BASE_URL}/api/yield-limit2/update`, payload);
      if (res.data?.success) {
        message.success('Updated successfully');
        await handleQuery();
      } else {
        message.error(res.data?.message || 'Update failed');
      }
    } catch (e) {
      console.error(e);
      message.error(e.response?.data?.detail || 'Update failed');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, selectedRow, toPayload, handleQuery]);

  const handleDelete = useCallback(async () => {
    try {
      // Lấy danh sách các dòng đã chọn từ selection (glide-data-grid multi-select)
      let rowsToDelete = [];
      
      // Debug: log để kiểm tra
      // console.log('Delete - selection:', selection);
      // console.log('Delete - onSelectRow:', onSelectRow);
      // console.log('Delete - selectedRow:', selectedRow);
      // console.log('Delete - filteredGridData length:', filteredGridData.length);
      
      // Ưu tiên lấy từ selection (glide-data-grid multi-select)
      if (selection && selection.rows) {
        // selection.rows là CompactSelection object, có thể convert sang array
        try {
          // CompactSelection từ glide-data-grid - có thể iterate bằng for...of
          const selectedIndices = [];
          
          // Thử iterate CompactSelection (có thể dùng for...of hoặc có method first/next)
          try {
            if (typeof selection.rows[Symbol.iterator] === 'function') {
              // Nếu là iterable (Set-like)
              for (const idx of selection.rows) {
                if (typeof idx === 'number' && idx >= 0 && idx < filteredGridData.length) {
                  selectedIndices.push(idx);
                }
              }
            } else if (typeof selection.rows.first === 'function') {
              // CompactSelection có first() và next() methods
              let idx = selection.rows.first();
              while (idx !== undefined && idx !== null) {
                if (typeof idx === 'number' && idx >= 0 && idx < filteredGridData.length) {
                  selectedIndices.push(idx);
                }
                idx = selection.rows.next(idx);
              }
            } else if (Array.isArray(selection.rows)) {
              selectedIndices.push(...selection.rows.filter(idx => typeof idx === 'number' && idx >= 0 && idx < filteredGridData.length));
            }
          } catch (iterErr) {
            // Fallback: thử convert sang array nếu có method
            try {
              if (typeof selection.rows.toArray === 'function') {
                const arr = selection.rows.toArray();
                selectedIndices.push(...arr.filter(idx => typeof idx === 'number' && idx >= 0 && idx < filteredGridData.length));
              }
            } catch (e) {
              console.warn('Cannot convert selection.rows to array:', e);
            }
          }
          
          if (selectedIndices.length > 0) {
            rowsToDelete = selectedIndices
              .map(idx => filteredGridData[idx])
              .filter(Boolean);
          }
        } catch (err) {
          console.warn('Error parsing selection.rows:', err);
        }
      }
      
      // Fallback: Nếu không có selection, thử lấy từ onSelectRow
      if (rowsToDelete.length === 0 && onSelectRow && Array.isArray(onSelectRow) && onSelectRow.length > 0) {
        if (typeof onSelectRow[0] === 'number') {
          rowsToDelete = onSelectRow.map(rowIndex => filteredGridData[rowIndex]).filter(Boolean);
        } else {
          rowsToDelete = onSelectRow.filter(Boolean);
        }
      }
      
      // Fallback cuối: Nếu vẫn không có, dùng selectedRow (1 dòng)
      if (rowsToDelete.length === 0 && selectedRow) {
        rowsToDelete = [selectedRow];
      }
      
      // console.log('Delete - rowsToDelete:', rowsToDelete.length, rowsToDelete);
      
      if (rowsToDelete.length === 0) {
        message.warning('Vui lòng chọn ít nhất một dòng để xóa');
        return;
      }

      // Xác nhận trước khi xóa nếu nhiều dòng
      if (rowsToDelete.length > 1) {
        const confirmed = await new Promise((resolve) => {
          Modal.confirm({
            title: 'Xác nhận xóa',
            content: `Bạn có chắc chắn muốn xóa ${rowsToDelete.length} dòng không?`,
            okText: 'Xóa',
            cancelText: 'Hủy',
            onOk: () => resolve(true),
            onCancel: () => resolve(false),
          });
        });
        if (!confirmed) return;
      }

      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/api/yield-limit2/delete`, { rows: rowsToDelete });
      if (res.data?.success) {
        const deletedCount = res.data.rowsAffected || rowsToDelete.length;
        message.success(`Đã xóa thành công ${deletedCount} dòng`);
        await handleQuery();
        setSelectedRow(null);
        setOnSelectRow([]);
      } else {
        message.error(res.data?.message || 'Xóa thất bại');
      }
    } catch (e) {
      console.error(e);
      message.error(e.response?.data?.detail || 'Xóa thất bại');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, selectedRow, onSelectRow, filteredGridData, handleQuery, selection]);

  // Export Excel utility
  const handleExportExcel = useCallback(() => {
    if (!gridData || gridData.length === 0) {
      message.info('Không có dữ liệu để xuất');
      return;
    }
    
    try {
      // Chuẩn bị dữ liệu
      const headers = cols.map(c => c.title);
      const keys = cols.map(c => c.id);
      
      // Tạo worksheet data - format phải match với import
      // Format: PLANT, DEVICE, OPERATION, YIELD_TYPE, CHECK_ITEM, CHECK_METHOD, LOW_YIELD, LOW_YIELD2
      const worksheetData = [
        headers, // Header row
        ...gridData.map(row => {
          // Map data theo đúng thứ tự như import để dễ import lại
          return keys.map(key => {
            const value = row[key];
            // Normalize: null/undefined -> empty string, empty string giữ nguyên
            // LOW_YIELD và LOW_YIELD2: nếu empty thì export là empty string (import sẽ convert thành '0')
            return (value === null || value === undefined) ? '' : String(value);
          });
        })
      ];
      
      // Tạo workbook và worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      
      // Set column widths (auto width dựa trên header và data)
      const colWidths = cols.map((col) => {
        let maxWidth = col.title.length;
        // Tìm độ dài tối đa của dữ liệu trong cột này
        gridData.forEach(row => {
          const value = String(row[col.id] ?? '');
          if (value.length > maxWidth) {
            maxWidth = value.length;
          }
        });
        return { wch: Math.min(Math.max(maxWidth + 2, 10), 50) }; // Min 10, Max 50
      });
      ws['!cols'] = colWidths;
      
      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Yield Limit Data');
      
      // Generate Excel file và download
      const fileName = `Yield_Limit_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_${Date.now()}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      message.success(`Đã xuất file Excel thành công: ${fileName}`);
    } catch (error) {
      console.error('Export Excel error:', error);
      message.error('Lỗi khi xuất file Excel');
    }
  }, [gridData, cols]);

  // Import Excel utility
  const handleImportExcel = useCallback(async (file) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API_BASE_URL}/api/yield-limit2/import-excel`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data?.success) {
        const { imported, errors } = response.data;
        if (imported > 0) {
          message.success(`Import thành công ${imported} dòng`);
          await handleQuery();
        }
        if (errors && errors.length > 0) {
          message.warning(`Có ${errors.length} dòng lỗi`);
          console.warn('Import errors:', errors);
        }
      } else {
        message.error(response.data?.message || 'Import thất bại');
      }
    } catch (error) {
      console.error('Import error:', error);
      message.error(error?.response?.data?.message || 'Lỗi khi import Excel');
    } finally {
      setLoading(false);
    }
    return false; // Prevent default upload
  }, [API_BASE_URL, handleQuery]);

  // Table callbacks
  const handleRowAppend = useCallback(() => {}, []);
  const handleCellClick = useCallback((cell) => {
    const [, row] = cell;
    if (row >= filteredGridData.length) return;
    const r = filteredGridData[row];
    
    // Set flag to prevent auto-query when updating form fields
    isClickingRowRef.current = true;
    
    setSelectedRow(r);
    // Prefill right side form for quick edits
    // Do not change plant on row click to avoid triggering auto-query
    // setPlant(r.PLANT || plant);
    if (r.OPERATION) {
      setCheckEndOperation(r.OPERATION);
      setCheckEndOperationDisplay(formatOperationDisplay(r.OPERATION) || r.OPERATION);
    }
    setLowYieldType(r.YIELD_TYPE || '');
    setLossCode(r.CHECK_ITEM || '');
    // Hiển thị '0' nếu giá trị là '0', không để null/empty
    setLowYieldAccumulate(r.LOW_YIELD !== null && r.LOW_YIELD !== undefined ? String(r.LOW_YIELD) : '');
    setLowYieldOperation(r.LOW_YIELD2 !== null && r.LOW_YIELD2 !== undefined ? String(r.LOW_YIELD2) : '');
    setCalculation(r.CHECK_METHOD || '');
    setDevice(r.DEVICE || '');
    if (r.TO_OPERATION) {
      setToOperation(r.TO_OPERATION);
      setToOperationDisplay(formatOperationDisplay(r.TO_OPERATION) || r.TO_OPERATION);
    }
    
    // Reset flag after a short delay to allow state updates to complete
    setTimeout(() => {
      isClickingRowRef.current = false;
    }, 200);
  }, [filteredGridData, plant, formatOperationDisplay]);

  // Load operations list
  const loadOperations = useCallback(async () => {
    try {
      setLoadingOperations(true);
      const response = await axios.get(`${API_BASE_URL}/api/qtime/operations`, { params: { plant } });
      setOperationsList(response.data?.data || []);
    } catch (e) {
      console.error('Failed to load operations', e);
      message.error('Failed to load operations');
    } finally {
      setLoadingOperations(false);
    }
  }, [API_BASE_URL, plant]);

  // Reset form to initial state (like when page opens)
  const resetForm = useCallback(async () => {
    // Reset all form states to initial values
    setCheckEndOperation('');
    setCheckEndOperationDisplay('');
    setToOperation('');
    setToOperationDisplay('');
    setLowYieldType('');
    setLossCode('');
    setLowYieldAccumulate('');
    setLowYieldOperation('');
    setCalculation('');
    setDevice('');
    setDeviceOptions([]);
    setLossCodeOptions([]);
    setSelectedRow(null);
    setSelectedOperation(null);
    setSearchDevice('');
    setSearchToOperation('');
    setSelection(undefined);
    setOnSelectRow([]);
    setEditedRows([]);
    
    // Set plant and reload operations list and query data (like when page opens)
    setPlant('ITMVPSG');
    // Use setTimeout to ensure plant state is updated before calling loadOperations
    setTimeout(async () => {
      try {
        // Load operations with new plant
        setLoadingOperations(true);
        const response = await axios.get(`${API_BASE_URL}/api/qtime/operations`, { params: { plant: 'ITMVPSG' } });
        setOperationsList(response.data?.data || []);
        setLoadingOperations(false);
        
        // Query all data for the plant (without operation filter)
        await handleQuery(undefined, 'ITMVPSG');
        message.success('Form reset and data reloaded');
      } catch (e) {
        console.error('Reset error:', e);
        setLoadingOperations(false);
        message.warning('Form reset, but failed to reload data');
      }
    }, 50);
  }, [API_BASE_URL, handleQuery]);

  // Loss codes loader - using new endpoint for LOW_YIELD_GROUP with operation filter
  // Filter by checkEndOperation (CODE_GROUP1 = checkEndOperation)
  const [lossCodeOptions, setLossCodeOptions] = useState([]);
  const [loadingLossCodes, setLoadingLossCodes] = useState(false);
  const loadLossCodes = useCallback(async () => {
    try {
      setLoadingLossCodes(true);
      const params = { plant };
      // Filter by checkEndOperation (CODE_GROUP1 = checkEndOperation)
      if (checkEndOperation) {
        params.operation = checkEndOperation;
      }
      const res = await axios.get(`${API_BASE_URL}/api/yield2/low-yield-group-loss-codes`, { params });
      // Format: CODE_NAME : DESCRIPTION
      const list = (res.data?.data || []).map(item => {
        const displayText = `${item.codeName} : ${item.description || ''}`;
        return {
          value: item.codeName,
          label: <span style={{ fontWeight: 'bold' }}>{displayText}</span>
        };
      });
      // Thêm 'ALL' vào đầu danh sách
      const withAll = [{ value: 'ALL', label: <span style={{ fontWeight: 'bold' }}>ALL</span> }, ...list];
      setLossCodeOptions(withAll);
    } catch (e) {
      console.error('Failed to load loss codes', e);
      message.error('Failed to load Loss Codes');
    } finally {
      setLoadingLossCodes(false);
    }
  }, [API_BASE_URL, plant, checkEndOperation]);

  // Auto reload operations on plant change
  React.useEffect(() => {
    if (plant) {
      loadOperations();
      // reset dependent selections
      setDevice('');
      setDeviceOptions([]);
      setToOperation('');
      setToOperationDisplay('');
      setLossCode('');
      setLossCodeOptions([]);
    }
  }, [plant, loadOperations]);

  // Reload loss codes when checkEndOperation changes
  React.useEffect(() => {
    if (plant && checkEndOperation) {
      loadLossCodes();
    } else {
      // Clear loss codes if no checkEndOperation
      setLossCodeOptions([]);
      setLossCode('');
    }
  }, [checkEndOperation, plant, loadLossCodes]);

  // Auto query when page loads or plant changes (query all data for the plant)
  React.useEffect(() => {
    if (plant && !isClickingRowRef.current) {
      // Query all data for the plant (without operation filter)
      const timer = setTimeout(() => {
        handleQuery(undefined, plant);
      }, 100); // Small delay to avoid race conditions
      return () => clearTimeout(timer);
    }
  }, [plant]); // Only run when plant changes

  // Handle select operation from OperationList
  const handleOperationSelect = useCallback(async (operation) => {
    setSelectedOperation(operation);
    const opCode = operation?.operation || '';
    // If same as current and a query just ran very recently, do nothing
    const key = `${plant}|${opCode}`;
    const now = Date.now();
    if (lastQueryKeyRef.current === key && now - lastQueryAtRef.current < 400) {
      return;
    }
    setCheckEndOperation(opCode);
    setCheckEndOperationDisplay(`${opCode}${operation?.longDesc ? ' : ' + operation.longDesc : ''}`);
    await handleQuery(opCode, plant);
  }, [handleQuery, plant]);

  // Loaders for Device on-demand - using new endpoint for YIELD_MODEL_LST
  const loadDevices = useCallback(async () => {
    try {
      setLoadingDevices(true);
      const res = await axios.get(`${API_BASE_URL}/api/yield2/model-devices`, { params: { plant } });
      const list = (res.data?.data || []).map(d => toBoldOption(d));
      const withAll = [toBoldOption('ALL'), ...list];
      setDeviceOptions(withAll);
    } catch (e) {
      console.error('Failed to load devices', e);
      message.error('Failed to load devices');
    } finally {
      setLoadingDevices(false);
    }
  }, [API_BASE_URL, plant, toBoldOption]);

  return (
    <div style={{ padding: '20px 0px' }}>
      <style>{`
        .${boldSelectClass} .ant-select-selection-item { font-weight: 700 !important; }
        .${boldSelectClass} .ant-select-item-option-content { font-weight: 700; }
        .${boldSelectClass} .ant-select-selection-search-input { font-weight: 700 !important; }
        .${boldSelectClass}.ant-select-single .ant-select-selector .ant-select-selection-item { font-weight: 700 !important; }
        .${boldSelectClass}.ant-select-single .ant-select-selector .ant-select-selection-placeholder { font-weight: 700 !important; }
      `}</style>

      <Card styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              Yield2 Registration
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Đăng ký Yield2 Limit
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <Button type="primary" icon={<SearchOutlined />} onClick={handleQuery} loading={loading} style={{ background: '#1890ff', borderColor: '#1890ff' }}>
              Query
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExportExcel} disabled={loading || !gridData.length} style={{ background: '#722ed1', borderColor: '#722ed1', color: 'white' }}>
              Export
            </Button>
            <Upload
              accept=".xlsx,.xls"
              showUploadList={false}
              beforeUpload={handleImportExcel}
            >
              <Button icon={<UploadOutlined />} disabled={loading} style={{ background: '#fa8c16', borderColor: '#fa8c16', color: 'white' }}>
                Import
              </Button>
            </Upload>
            <Button icon={<ReloadOutlined />} onClick={resetForm} style={{ background: '#f5222d', borderColor: '#f5222d', color: 'white' }}>
              Reset
            </Button>
            <Button
              type="default"
              icon={<PlusOutlined />}
              onClick={handleInsert}
              disabled={loading}
              style={{ background: '#52c41a', borderColor: '#52c41a', color: 'white' }}
            >
              Insert
            </Button>
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={handleUpdate}
              disabled={loading || !selectedRow}
              style={{ background: '#1890ff', borderColor: '#1890ff', color: 'white' }}
            >
              Update
            </Button>
            <Button danger icon={<DeleteOutlined />} onClick={handleDelete} disabled={loading || !selectedRow}>
              Delete
            </Button>
          </div>
        </div>
      </Card>

      {/* Split Screen Layout */}
      <div style={{ display: 'flex', gap: '0px', height: 'calc(107vh - 200px)' }}>
        {/* Left Side - Operations Table */}
        <div style={{ width: '350px', flexShrink: 0 }}>
          <OperationList
            operationsList={operationsList}
            loadingOperations={loadingOperations}
            selectedOperation={selectedOperation}
            onOperationSelect={handleOperationSelect}
            onRefresh={loadOperations}
          />
        </div>

        {/* Right Side - Form and Data Table */}
        <div style={{ flex: 1, minWidth: 0 }}>
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card styles={{ body: { padding: 16, paddingBottom: 20, fontWeight: 'bold' } }}>
          <Row gutter={[16, 16]} align="middle">
            <Col span={3}>
              <FloatingLabel label="Plant">
                <Select
                  value={plant}
                  onChange={setPlant}
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  options={[{ value: 'ITMVPSG', label: <span style={{ fontWeight: 'bold' }}>ITMVPSG</span> }, { value: 'ITMVIET', label: <span style={{ fontWeight: 'bold' }}>ITMVIET</span> }, { value: 'ITMVSNR', label: <span style={{ fontWeight: 'bold' }}>ITMVSNR</span> }]}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Check End Operation">
                <Input
                  value={checkEndOperationDisplay || checkEndOperation}
                  placeholder="Select from left Operations"
                  style={{ width: '100%', height: 36, fontWeight: 'bold' }}
                  disabled
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="To Operation">
                <Select
                  value={toOperation || undefined}
                  onChange={(value) => {
                    setToOperation(value || '');
                    if (value) {
                      const op = findOperationByCode(value);
                      setToOperationDisplay(`${value}${op?.longDesc ? ' : ' + op.longDesc : ''}`);
                    } else {
                      setToOperationDisplay('');
                      setLossCode(''); // Clear loss code when toOperation is cleared
                    }
                  }}
                  placeholder="Select To Operation"
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  options={operationsList.map(op => ({
                    value: op.operation,
                    label: <span style={{ fontWeight: 'bold' }}>{formatOperationDisplay(op.operation)}</span>
                  }))}
                  loading={loadingOperations}
                />
              </FloatingLabel>
            </Col>
            <Col span={5}>
              <FloatingLabel label="Device">
                <Select
                  value={device || undefined}
                  onChange={(v) => setDevice(v)}
                  placeholder="Select Device"
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  allowClear
                  options={deviceOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingDevices}
                  onOpenChange={(open) => {
                    if (open && deviceOptions.length === 0) {
                      loadDevices();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Low Yield Type">
                <Select
                  value={lowYieldType || undefined}
                  onChange={setLowYieldType}
                  placeholder="Select"
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  allowClear
                  options={[
                    { value: 'YL', label: <span style={{ fontWeight: 'bold' }}>YL : Tỷ Lệ Đạt</span> },
                    { value: 'LR', label: <span style={{ fontWeight: 'bold' }}>LR : Tỷ Lệ Lỗi</span> }
                  ]}
                />
              </FloatingLabel>
            </Col>
            <Col span={5}>
              <FloatingLabel label="Loss Code">
                <Select
                  value={lossCode || undefined}
                  onChange={setLossCode}
                  placeholder={checkEndOperation ? "Select Loss Code" : "Select Check End Operation first"}
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  allowClear
                  disabled={!checkEndOperation}
                  options={lossCodeOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingLossCodes}
                  onOpenChange={(open) => {
                    if (open && checkEndOperation) {
                      loadLossCodes();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Low Yield Accumulate (%)">
                <Input
                  value={lowYieldAccumulate}
                  onChange={(e) => { const v = e.target.value; if (v === '' || /^\d*\.?\d*$/.test(v)) setLowYieldAccumulate(v); }}
                  placeholder="e.g. 5.5"
                  style={{ width: '100%', height: 36, fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Low Yield Operation (%)">
                <Input
                  value={lowYieldOperation}
                  onChange={(e) => { const v = e.target.value; if (v === '' || /^\d*\.?\d*$/.test(v)) setLowYieldOperation(v); }}
                  placeholder="e.g. 2.0"
                  style={{ width: '100%', height: 36, fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Calculation">
                <Select
                  value={calculation || undefined}
                  onChange={setCalculation}
                  placeholder="Select"
                  style={{ width: '100%', height: 36 }}
                  className={boldSelectClass}
                  allowClear
                  options={[
                    { value: '<', label: <span style={{ fontWeight: 'bold' }}>{'<'}</span> },
                    { value: '>', label: <span style={{ fontWeight: 'bold' }}>{'>'}</span> },
                    { value: '<=', label: <span style={{ fontWeight: 'bold' }}>{'<='}</span> },
                    { value: '>=', label: <span style={{ fontWeight: 'bold' }}>{'>='}</span> },
                    { value: '<>', label: <span style={{ fontWeight: 'bold' }}>{'<>'}</span> },
                    { value: '=', label: <span style={{ fontWeight: 'bold' }}>{'='}</span> }
                  ]}
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>
      

      <Card style={{ height: 'calc(96vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        {/* Quick Search Bar */}
        <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
          <Row gutter={[12, 0]} align="middle">
            <Col span={8}>
              <FloatingLabel label="Tìm kiếm DEVICE">
                <Input
                  value={searchDevice}
                  onChange={(e) => setSearchDevice(e.target.value)}
                  placeholder="Nhập DEVICE để tìm..."
                  style={{ width: '100%', height: 32 }}
                  prefix={<SearchOutlined style={{ color: '#1890ff' }} />}
                  allowClear
                />
              </FloatingLabel>
            </Col>
            <Col span={8}>
              <FloatingLabel label="Tìm kiếm TO_OPERATION">
                <Input
                  value={searchToOperation}
                  onChange={(e) => setSearchToOperation(e.target.value)}
                  placeholder="Nhập TO_OPERATION để tìm..."
                  style={{ width: '100%', height: 32 }}
                  prefix={<SearchOutlined style={{ color: '#1890ff' }} />}
                  allowClear
                />
              </FloatingLabel>
            </Col>
            <Col span={8}>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Hiển thị: {filteredGridData.length} / {gridData.length} dòng
              </Typography.Text>
            </Col>
          </Row>
        </div>

        <div style={{ position: 'relative', height: 'calc(100% - 48px)' }}>
          {loading && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(255,255,255,0.5)',
                backdropFilter: 'blur(1px)',
                zIndex: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}
            >
              <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />} size="large" />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Loading data...</span>
            </div>
          )}

          <YieldTable
            setSelection={setSelection}
            selection={selection}
            setShowSearch={setShowSearch}
            onCellClicked={handleCellClick}
            showSearch={showSearch}
            setEditedRows={setEditedRows}
            setOnSelectRow={setOnSelectRow}
            setOpenHelp={setOpenHelp}
            openHelp={openHelp}
            setGridData={setGridData}
            gridData={filteredGridData}
            handleRestSheet={() => {}}
            numRows={filteredGridData.length}
            handleRowAppend={handleRowAppend}
            setCols={setCols}
            cols={cols}
            defaultCols={defaultCols}
            canEdit={false}
            onLoadMore={() => Promise.resolve([])}
          />
        </div>
      </Card>
        </div>
      </div>
    </div>
  );
}

export default YieldManager2;


