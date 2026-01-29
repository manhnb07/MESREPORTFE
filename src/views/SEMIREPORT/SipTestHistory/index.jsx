import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Card, Typography, Button, Input, Upload, Spin, message, Select, DatePicker, Row, Col, Modal } from 'antd';
import { DeleteOutlined, SaveOutlined, SearchOutlined, UploadOutlined, DownloadOutlined, LoadingOutlined, ReloadOutlined } from '@ant-design/icons';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import SipTestTable from './components/SipTestTable';
import { HOST_API_SERVER } from 'services/config';
// modal removed per request

// Floating label (inline component for styled labels like AgingHistory)
const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 4px',
        fontSize: 12,
        color: '#1677ff',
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


const MenuBar = ({ title, titleColor, keyword, onChangeKeyword, onClickSearch, onClickSave, onClickDelete, onClickImport, onClickExport }) => {
  return (
    <div className="flex justify-between items-center py-1">
      <Typography.Title level={5} className="!mb-0 uppercase" style={{ color: titleColor || '#6b7280', fontWeight: 'bold', paddingLeft: '10px' }}>
        {title}
      </Typography.Title>
      <div className="flex items-center gap-2 pr-2">
        <Button type="text" icon={<SearchOutlined />} onClick={onClickSearch}>Search</Button>
        <Button type="text" icon={<SaveOutlined style={{ color: '#10b981' }} />} onClick={onClickSave}>Lưu</Button>
        <Button type="text" icon={<DeleteOutlined style={{ color: '#ef4444' }} />} onClick={onClickDelete}>Xóa</Button>
        <Button type="text" icon={<DownloadOutlined style={{ color: '#f59e0b' }} />} onClick={onClickExport}>Export</Button>
        <Upload accept=".xlsx,.xls" showUploadList={false} beforeUpload={onClickImport}>
          <Button type="text" icon={<UploadOutlined style={{ color: '#3b82f6' }} />}>Import</Button>
        </Upload>
      </div>
    </div>
  );
};

const SipTestHistory = () => {
  const [keyword, setKeyword] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [selection, setSelection] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [plant, setPlant] = useState('ITMVPSG');
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [virtualScrollEnabled, setVirtualScrollEnabled] = useState(true);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 50 });
  const [requestQueue, setRequestQueue] = useState([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [memoryOptimized, setMemoryOptimized] = useState(false);
  // removed addCount and row append UI per request
  // removed user table and modal states
  const [lotNumber, setLotNumber] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [lineS, setLineS] = useState(undefined);
  const [searchHistory, setSearchHistory] = useState([]);

  // Search filters (right side)
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [filterLineS, setFilterLineS] = useState(undefined);
  const [filterLotNumber, setFilterLotNumber] = useState('');
  const [filterQrCode, setFilterQrCode] = useState('');

  // removed tree data and categories

  // Fetch tree data when component mounts or plant changes
  useEffect(() => {
    // Reset data when plant changes
    setKeyword('');
    setGridData([]);
    setNumRows(0);
  }, [plant]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // removed types options

  const highlight = (text, query) => {
    if (!query) return text;
    const idx = String(text).toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    return (
      <span>
        {before}
        <mark style={{ padding: 0, background: '#fff3cd' }}>{match}</mark>
        {after}
      </span>
    );
  };

  // removed tree filtering

  // removed countLeaves

  const defaultCols = useMemo(() => [
    { title: 'LOT_NUMBER', id: 'Lot_number', kind: 'Text', readonly: false, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'QR_CODE', id: 'Qr_Code', kind: 'Text', readonly: false, width: 220, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'DATE_TIME', id: 'Date_Time', kind: 'Text', readonly: false, width: 180, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'LINE', id: 'Line', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
  ], []);

  const [cols, setCols] = useState(defaultCols.filter((c) => c.visible !== false));

  const fetchDataWithKey = useCallback(async (keyToUse) => {
    setLoading(true);
    try {
      // simplified: no tree
      
      
      const payload = { 
        params: { 
          PLANT: 'ITMSEMI', 
          subCd: keyToUse ? [keyToUse] : [], 
          offset: 0, 
          limit: 100000
        } 
      };
      
      // console.log('Payload:', payload);
      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test`, payload);
      const data = (response.data && response.data.data) || [];
      const pagination = response.data?.pagination || {};
      // console.log('Response data length:', data.length);
      // console.log('First row:', data[0]);
      // console.log('Pagination:', pagination);
      
      setGridData(data);
      setNumRows(data.length);
      setHasMore(pagination.hasMore || false);
      setCurrentPage(pagination.offset || 0);
      
      // Show success message with query info
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi SIP Test`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [plant]);

  const fetchDataWithKeyDirect = useCallback(async (keyToUse) => {
    setLoading(true);
    try {
      
      // Assume it's a table name since we can't check tree structure
      const payload = { params: { PLANT: 'ITMSEMI', subCd: keyToUse ? [keyToUse] : [], tableName: keyToUse, offset: 0, limit: 100000} };
      
      // console.log('Payload (Direct):', payload);
      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test`, payload);
      const data = (response.data && response.data.data) || [];

      setGridData(data);
      setNumRows(data.length);
      
      // Show success message with query info
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi SIP Test`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [plant]);

  const fetchData = useCallback(async () => {
    
    setLoading(true);
    try {
      const searchKey = keyword;
      
      const payload = { 
        params: { 
          PLANT: 'ITMSEMI', 
          subCd: searchKey ? [searchKey] : [], 
          tableName: undefined,
          fromDate: fromDate ? fromDate.format('YYYYMMDDHHmmss') : undefined,
          toDate: toDate ? toDate.format('YYYYMMDDHHmmss') : undefined,
          lineS: filterLineS || undefined,
          lotNumber: filterLotNumber || undefined,
          qrCode: filterQrCode || undefined,
          offset: 0, 
          limit: 100000
        } 
      };
      
      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test`, payload);
      const data = (response.data && response.data.data) || [];
      setGridData(data);
      setNumRows(data.length);
      
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi SIP Test`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [keyword, plant, fromDate, toDate, filterLineS, filterLotNumber, filterQrCode]);

  const handleRowAppend = useCallback((numRowsToAdd) => {
    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, '0');
    const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
    
    setGridData((prev) => {
      const clone = [...prev];
      
      for (let i = 0; i < (numRowsToAdd || 1); i++) {
        clone.push({
          Status: 'A',
          PLANT: 'ITMSEMI',
          LOT_NUMBER: '',
          QR_CODE: '',
          DATE_TIME: '',
          LINE: '',
          USER_ID: 'ADMIN',
          REG_TIME: 'yyyy-mm-dd hh:mm:ss',
        });
      }
      return clone;
    });
    setNumRows((n) => n + (numRowsToAdd || 1));
  }, [plant]);

  const setEditedRows = useCallback(() => {}, []);
  const onCellClicked = useCallback(() => {}, []);
  const debouncedSearch = useCallback((searchTerm) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      if (searchTerm && searchTerm.trim()) {
        fetchData();
      }
    }, 500); // 500ms delay
    
    setSearchTimeout(timeout);
  }, [searchTimeout, fetchData]);

  const onPressEnter = useCallback(() => { fetchData(); }, [fetchData]);
  const onClickSearch = useCallback(() => { 
    const hasDateRange = fromDate && toDate;
    const hasLotNumber = filterLotNumber?.trim();
    const hasQrCode = filterQrCode?.trim();
    const hasLine = filterLineS;
    
    if (!hasDateRange && !hasLotNumber && !hasQrCode && !hasLine) {
      message.warning('Vui lòng nhập ít nhất một trong các điều kiện: Ngày, LOT NUMBER, QR CODE hoặc LINE');
      return;
    }
    
    fetchData(); 
  }, [fetchData, fromDate, toDate, filterLotNumber, filterQrCode, filterLineS]);
  // removed add rows handler per request

  // removed user table register

  // removed insert modal open per request

  const handleSearchByLotAndQR = useCallback(async () => {
    if (!(lotNumber?.trim() && lineS && qrCode?.trim())) {
      message.warning('Vui lòng nhập đủ LOT NUMBER, LineS và QR CODE');
      return;
    }

    setLoading(true);
    try {
      // Prepare insert payload
      const payload = {
        LOT_NUMBER: lotNumber?.trim(),
        lineS: lineS,
        qrCode: qrCode?.trim()
      };

      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test/insert-etc`, payload);
      const inserted = response.data?.inserted || 0;

      // Add to history
      const newSearchItem = { lotNumber, qrCode, timestamp: Date.now() };
      setSearchHistory(prev => [newSearchItem, ...prev.slice(0, 9)]);

      if (inserted > 0) {
        message.success(`Insert thành công ${inserted} dòng`);
        try { await fetchData(); } catch (_) {}
      } else {
        message.warning('Không insert được dòng nào');
      }
    } catch (e) {
      message.error(e?.response?.data?.message || 'Lỗi khi insert dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [lotNumber, qrCode, lineS, fetchData]);

  const lotInputRef = useRef(null);

  const handleClearSearch = useCallback(() => {
    setLotNumber('');
    setLineS(undefined);
    setQrCode('');
    setGridData([]);
    setNumRows(0);
    setKeyword('');
    setTimeout(() => {
      try { lotInputRef.current && lotInputRef.current.focus(); } catch (_) {}
    }, 0);
  }, []);

  // UX helper: paste QR list from clipboard
  const handlePasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setQrCode((prev) => {
          const merged = prev ? `${prev}\n${text}` : text;
          return merged.toUpperCase();
        });
        message.success('Đã dán từ Clipboard');
      } else {
        message.info('Clipboard trống');
      }
    } catch (err) {
      message.warning('Không thể truy cập Clipboard trên trình duyệt này');
    }
  }, []);

  // Export to Excel
  const onClickExport = useCallback(async () => {
    try {
      setLoading(true);
      
      // Prepare export payload with current filters
      const payload = {
        params: {
          PLANT: 'ITMSEMI',
          fromDate: fromDate ? fromDate.format('YYYYMMDDHHmmss') : undefined,
          toDate: toDate ? toDate.format('YYYYMMDDHHmmss') : undefined,
          lineS: filterLineS || undefined,
          lotNumber: filterLotNumber || undefined,
          qrCode: filterQrCode || undefined,
          exportAll: true // Flag to export all data without pagination
        }
      };

      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test/export-excel`, payload, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Generate filename with timestamp
      const now = new Date();
      const timestamp = now.toISOString().slice(0, 19).replace(/[:-]/g, '');
      link.setAttribute('download', `SipTestHistory_${timestamp}.xlsx`);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      message.success('Xuất Excel thành công');
    } catch (error) {
      console.error('Export error:', error);
      message.error(error?.response?.data?.message || 'Lỗi khi xuất Excel');
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, filterLineS, filterLotNumber, filterQrCode]);

  // Import from Excel
  const onClickImport = useCallback(async (file) => {
    try {
      setLoading(true);
      
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${HOST_API_SERVER}/api/sip-test/import-excel`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data?.success) {
        const { imported, errors } = response.data;
        if (imported > 0) {
          message.success(`Import thành công ${imported} dòng`);
          await fetchData(); // Refresh data
        }
        if (errors && errors.length > 0) {
          message.warning(`Có ${errors.length} dòng lỗi, kiểm tra console để xem chi tiết`);
          console.warn('Import errors:', errors);
        }
      } else {
        message.error('Import thất bại');
      }
    } catch (error) {
      console.error('Import error:', error);
      message.error(error?.response?.data?.message || 'Lỗi khi import Excel');
    } finally {
      setLoading(false);
    }
    
    return false; // Prevent default upload behavior
  }, [fetchData]);

  // removed modal callbacks

  // removed user table delete
  const onClickSave = useCallback(async () => {
    try {
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
      const rowsToInsert = gridData.filter((r) => r.Status === 'A');
      const rowsToUpdate = gridData.filter((r) => r.Status === 'U');      
      
      // Validate required fields for SIP Test
      if (!plant) {
        message.error('Vui lòng chọn PLANT trước khi lưu.');
        return;
      }
      
      let totalSaved = 0;
      let currentMaxSeq = 0;

      if (rowsToInsert.length > 0) {
        // No need for sequence generation for SIP Test data
        currentMaxSeq = 0;
      }
      
      // Optimistic update - update UI immediately
      if (rowsToInsert.length > 0 || rowsToUpdate.length > 0) {
        message.loading('Đang lưu dữ liệu...', 0);
        
        // Update UI optimistically
        setGridData(prev => {
          return prev.map(row => {
            if (row.Status === 'A') {
              return { 
                ...row, 
                Status: 'S', 
                REG_TIME: ymdhms, 
                REG_USER: 'ADMIN'
              };
            } else if (row.Status === 'U') {
              return { 
                ...row, 
                Status: 'S', 
                REG_TIME: ymdhms, 
                REG_USER: 'ADMIN'
              };
            }
            return row;
          });
        });
      }

      if (rowsToInsert.length > 0) {
        const insertPayload = { rows: rowsToInsert.map((r, index) => ({
          PLANT: r.PLANT || plant, 
          PRODUCT_CODE: r.PRODUCT_CODE, 
          LOT_NO: r.LOT_NO, 
          TEST_TYPE: r.TEST_TYPE, 
          TEST_STATUS: r.TEST_STATUS, 
          PRIORITY: r.PRIORITY, 
          TEST_START_DATE: r.TEST_START_DATE, 
          TEST_END_DATE: r.TEST_END_DATE, 
          QC_DATE: r.QC_DATE, 
          PASSED_QTY: r.PASSED_QTY, 
          REJECT_QTY: r.REJECT_QTY, 
          QC_QTY: r.QC_QTY, 
          BAD_RATE: r.BAD_RATE, 
          TESTER_NAME: r.TESTER_NAME, 
          QC_INSPECTOR: r.QC_INSPECTOR, 
          TEST_EQUIPMENT: r.TEST_EQUIPMENT, 
          TEST_STANDARD: r.TEST_STANDARD, 
          TEST_DESCRIPTION: r.TEST_DESCRIPTION, 
          FAILURE_ANALYSIS: r.FAILURE_ANALYSIS, 
          REMARKS: r.REMARKS,
          REG_TIME: r.REG_TIME || ymdhms, 
          REG_USER: r.REG_USER || 'ADMIN'
        })) };
        
        const insertRes = await axios.post(`${HOST_API_SERVER}/api/sip-test/insert`, insertPayload);
        if (insertRes.data && insertRes.data.success) {
          totalSaved += insertRes.data.inserted || 0;
          // Auto refresh if backend signals refreshData
          if (insertRes.data.refreshData) {
            if (selectedKey && selectedKey !== 'ALL') {
              await fetchDataWithKey(selectedKey);
            } else {
              await fetchData();
            }
          }
        }
      }

      if (rowsToUpdate.length > 0) {
        const updatePayload = { rows: rowsToUpdate.map((r) => ({
          // New values
          PLANT: r.PLANT || plant, 
          PRODUCT_CODE: r.PRODUCT_CODE, 
          LOT_NO: r.LOT_NO, 
          TEST_TYPE: r.TEST_TYPE, 
          TEST_STATUS: r.TEST_STATUS, 
          PRIORITY: r.PRIORITY, 
          TEST_START_DATE: r.TEST_START_DATE, 
          TEST_END_DATE: r.TEST_END_DATE, 
          QC_DATE: r.QC_DATE, 
          PASSED_QTY: r.PASSED_QTY, 
          REJECT_QTY: r.REJECT_QTY, 
          QC_QTY: r.QC_QTY, 
          BAD_RATE: r.BAD_RATE, 
          TESTER_NAME: r.TESTER_NAME, 
          QC_INSPECTOR: r.QC_INSPECTOR, 
          TEST_EQUIPMENT: r.TEST_EQUIPMENT, 
          TEST_STANDARD: r.TEST_STANDARD, 
          TEST_DESCRIPTION: r.TEST_DESCRIPTION, 
          FAILURE_ANALYSIS: r.FAILURE_ANALYSIS, 
          REMARKS: r.REMARKS,
          REG_TIME: r.REG_TIME || ymdhms, 
          REG_USER: r.REG_USER || 'ADMIN',
          // Old values for WHERE clause
          OLD_PLANT: r.OLD_PLANT || r.PLANT || plant,
          OLD_PRODUCT_CODE: r.OLD_PRODUCT_CODE || r.PRODUCT_CODE,
          OLD_LOT_NO: r.OLD_LOT_NO || r.LOT_NO
        })) };
        const updateRes = await axios.post(`${HOST_API_SERVER}/api/sip-test/update`, updatePayload);
        if (updateRes.data && updateRes.data.success) {
          totalSaved += updateRes.data.updated || 0;
          // Auto refresh if backend signals refreshData
          if (updateRes.data.refreshData) {
            if (selectedKey && selectedKey !== 'ALL') {
              await fetchDataWithKey(selectedKey);
            } else {
              await fetchData();
            }
          }
        }
      }

      message.destroy(); // Clear loading message
      
      if (totalSaved > 0) {
        message.success(`Đã lưu ${totalSaved} dòng.`);
        // Data will be auto-refreshed by backend refreshData signal
      } else {
        message.warning('Không có dòng nào để lưu.');
      }
    } catch (e) {
      message.destroy(); // Clear loading message
      
      // Handle detailed error messages
      console.error('Save error:', e);
      console.error('Response data:', e?.response?.data);
      
      if (e?.response?.data?.errors && Array.isArray(e.response.data.errors) && e.response.data.errors.length > 0) {
        const errorDetails = e.response.data.errors.map(err => 
          `Dòng ${err.row || 'N/A'}: ${err.error || 'Unknown error'}`
        ).join('\n');
        message.error(`Lỗi khi lưu:\n${errorDetails}`);
      } else {
        const errorMsg = e?.response?.data?.message || e?.message || 'Không thể lưu dữ liệu.';
        message.error(errorMsg);
      }
      
      // Revert optimistic update on error - also clear cache
      setTimeout(async () => {
        try {
          await axios.post(`${HOST_API_SERVER}/api/sip-test/cache/clear`);
          console.log('Cache cleared after save error');
        } catch (e) {
          console.warn('Failed to clear cache:', e);
        }
        
        fetchData();
      }, 100);
    }
  }, [gridData, fetchData, plant]);

  const onClickDelete = useCallback(async () => {
    try {
      const selectedIndexes = [];
      for (let i = 0; i < numRows; i++) {
        if (selection?.rows && typeof selection.rows.hasIndex === 'function' && selection.rows.hasIndex(i)) {
          selectedIndexes.push(i);
        }
      }
      if (selectedIndexes.length === 0) {
        message.info('Vui lòng chọn dòng để xóa.');
        return;
      }

      // Validate required fields for SIP Test
      if (!plant) {
        message.error('Vui lòng chọn PLANT trước khi xóa.');
        return;
      }

      // Show different confirmation message for bulk delete
      const isBulkDelete = selectedIndexes.length > 100;
      const confirm = await new Promise((resolve) => {
        Modal.confirm({
          title: 'Xác nhận xóa',
          content: isBulkDelete 
            ? `Bạn đang xóa ${selectedIndexes.length} dòng (xóa hàng loạt). Thao tác này sẽ nhanh hơn nhưng không thể hoàn tác. Bạn có chắc chắn?`
            : `Bạn có chắc chắn muốn xóa ${selectedIndexes.length} dòng đã chọn?`,
          okText: 'Xóa',
          cancelText: 'Hủy',
          okButtonProps: { danger: true },
          onOk: () => resolve(true),
          onCancel: () => resolve(false)
        });
      });
      if (!confirm) return;

      const selectedRows = selectedIndexes.map((idx) => gridData[idx]).filter(Boolean);
      const newRows = selectedRows.filter((r) => r.Status === 'A');
      const persistedRows = selectedRows.filter((r) => r.Status !== 'A');

      let deletedCount = 0;
      
      if (persistedRows.length > 0) {
        // Show progress message for bulk operations
        const progressMsg = isBulkDelete 
          ? `Đang xóa ${persistedRows.length} dòng (xóa hàng loạt)...`
          : `Đang xóa ${persistedRows.length} dòng...`;
        
        message.loading(progressMsg, 0);
        
        const rowsToDelete = persistedRows.map((r) => ({ 
          PLANT: r.PLANT || 'ITMSEMI', 
          LOT_NUMBER: r.Lot_number || r.LOT_NUMBER, 
          QR_CODE: r.Qr_Code || r.QR_CODE
        }));

        const startTime = Date.now();
        const res = await axios.post(`${HOST_API_SERVER}/api/sip-test/delete`, { rows: rowsToDelete });
        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);
        
        message.destroy(); // Clear loading message
        
        if (res.data && res.data.success) {
          deletedCount = res.data.deleted || 0;
          
          // Always refresh data after successful delete
          message.loading('Đang tải lại dữ liệu mới nhất...', 0);
          await fetchData();
          message.destroy(); // Clear loading message
          
          // Clear selection after successful delete
          setSelection(undefined);
          
          // Show performance info for bulk operations
          if (isBulkDelete) {
            message.success(`Xóa hàng loạt thành công! ${deletedCount} dòng đã xóa trong ${duration}s. Dữ liệu đã được cập nhật.`);
          } else {
            message.success(`Đã xóa ${deletedCount} dòng trong ${duration}s. Dữ liệu đã được cập nhật.`);
          }
        }
      }

      if (newRows.length > 0) {
        const idxSet = new Set(selectedIndexes);
        setGridData((prev) => prev.filter((_, i) => !idxSet.has(i)));
        setNumRows((prev) => Math.max(0, prev - selectedIndexes.length));
        
        // Clear selection after removing new rows
        setSelection(undefined);
        
        if (deletedCount === 0) {
          message.success(`Đã xóa ${newRows.length} dòng mới. Dữ liệu đã được cập nhật.`);
        }
      }

      if (deletedCount === 0 && newRows.length === 0) {
        message.info('Không có dòng nào để xóa.');
      }
    } catch (e) {
      message.destroy(); // Clear any loading message
      
      if (e?.response?.data?.errors && e.response.data.errors.length > 0) {
        const errorDetails = e.response.data.errors.map(err => 
          `Dòng ${err.row}: ${err.error}`
        ).join('\n');
        message.error(`Lỗi khi xóa:\n${errorDetails}`);
      } else {
        message.error(e?.response?.data?.message || 'Không thể xóa dữ liệu.');
      }

      // Refresh data even on error to ensure UI is in sync with database
      setTimeout(async () => {
        try {
          await axios.post(`${HOST_API_SERVER}/api/sip-test/cache/clear`);
          console.log('Cache cleared after delete error');
        } catch (e) {
          console.warn('Failed to clear cache:', e);
        }

        message.loading('Đang đồng bộ dữ liệu...', 0);
        await fetchData();
        message.destroy();
        setSelection(undefined); // Clear selection after error refresh
      }, 100);
    }
  }, [gridData, numRows, selection, fetchData, plant]);

  return (
    <div className="h-full pt-3">
      <div className="bg-white rounded-md shadow-sm border border-gray-100">
        <div className="p-2">
          <MenuBar
            title="SIP Test History"
            titleColor="#1677ff"
            keyword={keyword}
            onChangeKeyword={setKeyword}
            onClickSearch={onClickSearch}
            onClickSave={onClickSave}
            onClickDelete={onClickDelete}
            onClickImport={onClickImport}
            onClickExport={onClickExport}
          />
        </div>
        <div className="flex gap-2" style={{ height: 'calc(113vh - 220px)' }}>
          <div className="w-80 h-full border-r border-gray-100">
            <Card size="small" styles={{ body: { padding: 12 } }} style={{ height: '100%', border: '1px solid rgba(22, 119, 255, 0.2)', fontSize: '14px', background: 'linear-gradient(180deg, #ffffff 0%, #f9fbff 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div>
                  <Typography.Text strong style={{ display: 'block', color: '#1677ff', fontSize: '16px' }}>NHẬP THÔNG TIN INSERT</Typography.Text>
                  <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>Nhập dữ liệu SIP theo lô, LineS và danh sách QR</Typography.Text>
                </div>
              </div>

              <div style={{ border: '1px solid #e6f4ff', background: '#fafdff', padding: 10, borderRadius: 8, marginBottom: 10 }}>
                <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>LOT NUMBER</Typography.Text>
                <Input
                  placeholder="VD: 24A09GDK001"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value.toUpperCase())}
                  onPressEnter={handleSearchByLotAndQR}
                  ref={lotInputRef}
                  size="middle"
                  allowClear
                  style={{ marginTop: 6 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <Typography.Text style={{ fontSize: 11, color: '#94a3b8' }}>Bắt buộc trước khi chọn LineS</Typography.Text>
                  {lotNumber?.trim() ? (
                    <Typography.Text style={{ fontSize: 11, color: '#10b981' }}>Đã nhập</Typography.Text>
                  ) : (
                    <Typography.Text style={{ fontSize: 11, color: '#ef4444' }}>Chưa nhập</Typography.Text>
                  )}
                </div>
              </div>

              <div style={{ border: '1px solid #e6f4ff', background: '#fafdff', padding: 10, borderRadius: 8, marginBottom: 10 }}>
                <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>LineS</Typography.Text>
                <Select
                  size="middle"
                  value={lineS}
                  onChange={setLineS}
                  style={{ width: '100%', marginTop: 6 }}
                  options={[
                    { value: 'A16', label: 'A16' },
                    { value: 'B7', label: 'B7' },
                    { value: 'Q7M', label: 'Q7M' },
                    { value: 'S26', label: 'S26' }
                  ]}
                  allowClear
                  placeholder="Chọn LineS"
                  disabled={!lotNumber?.trim()}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <Typography.Text style={{ fontSize: 11, color: '#94a3b8' }}>Bắt buộc trước khi nhập QR</Typography.Text>
                  {lineS ? (
                    <Typography.Text style={{ fontSize: 11, color: '#10b981' }}>Đã chọn</Typography.Text>
                  ) : (
                    <Typography.Text style={{ fontSize: 11, color: '#ef4444' }}>Chưa chọn</Typography.Text>
                  )}
                </div>
              </div>

              <div style={{ border: '1px solid #e6f4ff', background: '#fafdff', padding: 10, borderRadius: 8 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>QR CODE (mỗi dòng một mã)</Typography.Text>
                  <Typography.Text style={{ fontSize: 11, color: '#94a3b8' }}>
                    {(qrCode ? qrCode.split(/\n+/).filter(Boolean).length : 0)} mã
                  </Typography.Text>
                </div>
                <Input.TextArea
                  placeholder="Dán danh sách QR..."
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value.toUpperCase())}
                  rows={8}
                  style={{ marginTop: 6, resize: 'vertical' }}
                  allowClear
                  disabled={!lineS}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <Button size="small" onClick={handlePasteFromClipboard} disabled={!lineS}>Dán từ Clipboard</Button>
                  <Button size="small" onClick={() => setQrCode('')} disabled={!qrCode}>Xóa QR</Button>
                </div>
              </div>

              <div className="flex gap-2" style={{ paddingTop: 12 }}>
                <Button 
                  type="primary" 
                  size="middle" 
                  icon={<AddCircleOutlineIcon />}
                  onClick={handleSearchByLotAndQR}
                  style={{ flex: 1 }}
                  disabled={!(lotNumber?.trim() && lineS && qrCode?.trim())}
                >
                  Insert
                </Button>
                <Button 
                  size="middle" 
                  icon={<ReloadOutlined />}
                  onClick={handleClearSearch}
                  style={{ flex: 1 }}
                >
                  Reset
                </Button>
              </div>

              <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed #e5e7eb' }}>
                <Typography.Text style={{ fontSize: 11, color: '#94a3b8' }}>
                  Mẹo: Có thể nhấn Enter tại ô LOT NUMBER để Insert nhanh.
                </Typography.Text>
              </div>

              {searchHistory.length > 0 && (
                <div className="mt-6">
                  <Typography.Text style={{ fontSize: 13, color: '#6b7280', fontWeight: 500, marginBottom: 8, display: 'block' }}>Lịch sử tìm kiếm</Typography.Text>
                  <div style={{ 
                    maxHeight: '200px',
                    overflowY: 'auto',
                    border: '1px solid #f0f0f0',
                    borderRadius: '6px',
                    padding: '8px',
                    background: '#fafafa'
                  }}>
                    {searchHistory.slice(0, 5).map((item, index) => (
                      <div 
                        key={index}
                        className="flex justify-between items-center py-1 px-2 hover:bg-blue-50 cursor-pointer rounded"
                        onClick={() => {
                          setLotNumber(item.lotNumber?.toUpperCase() || '');
                          setQrCode(item.qrCode?.toUpperCase() || '');
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 500 }}>{item.lotNumber || 'N/A'}</div>
                          <div style={{ fontSize: '11px', color: '#666' }}>{item.qrCode || 'N/A'}</div>
                        </div>
                        <div style={{ fontSize: '10px', color: '#999' }}>
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
          <div className="flex-1 h-full ">
          <div className="border-b border-gray-200 mb-2"></div>
        
          
          {/* Search Filters Right Panel (styled like AgingHistory) */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-2">
            <Card size="small" styles={{ body: { padding: 12, paddingBottom: 14 } }}>
              <Row gutter={[12, 12]} align="middle">
                <Col span={4}>
                  <FloatingLabel label="From date">
                    <DatePicker
                      size="small"
                      style={{ width: '100%', height: '32px', marginTop: 0 }}
                      placeholder="From date"
                      showTime
                      format="YYYY-MM-DD HH:mm:ss"
                      value={fromDate}
                      onChange={setFromDate}
                    />
                  </FloatingLabel>
                </Col>
                <Col span={4}>
                  <FloatingLabel label="To date">
                    <DatePicker
                      size="small"
                      style={{ width: '100%', height: '32px', marginTop: 0 }}
                      placeholder="To date"
                      showTime
                      format="YYYY-MM-DD HH:mm:ss"
                      value={toDate}
                      onChange={setToDate}
                    />
                  </FloatingLabel>
                </Col>
                <Col span={3}>
                  <FloatingLabel label="LineS">
                    <Select
                      size="small"
                      value={filterLineS}
                      onChange={setFilterLineS}
                      options={[
                        { value: 'A16', label: 'A16' },
                        { value: 'B7', label: 'B7' },
                        { value: 'Q7M', label: 'Q7M' },
                        { value: 'S26', label: 'S26' }
                      ]}
                      allowClear
                      placeholder="Chọn LineS"
                      style={{ width: '100%', height: '32px', marginTop: 0 }}
                    />
                  </FloatingLabel>
                </Col>
                <Col span={5}>
                  <FloatingLabel label="LotNumber">
                    <Input.TextArea
                      value={filterLotNumber}
                      onChange={(e) => setFilterLotNumber(e.target.value.toUpperCase())}
                      autoSize={{ minRows: 1, maxRows: 1 }}
                      style={{ width: '100%', height: '32px', marginTop: 0, resize: 'vertical' }}
                      placeholder="Nhập LotNumber"
                    />
                  </FloatingLabel>
                </Col>
                <Col span={5}>
                  <FloatingLabel label="Qrcode">
                    <Input.TextArea
                      value={filterQrCode}
                      onChange={(e) => setFilterQrCode(e.target.value.toUpperCase())}
                      autoSize={{ minRows: 1, maxRows: 1 }}
                      style={{ width: '100%', height: '32px', marginTop: 0, resize: 'vertical' }}
                      placeholder="Nhập Qrcode"
                    />
                  </FloatingLabel>
                </Col>
              </Row>
            </Card>
          </div>
          
          <Card size="small" style={{ height: 'calc(105vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
            <div style={{ position: 'relative', height: '100%' }}>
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
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
                </div>
              )}
              <SipTestTable
                defaultCols={defaultCols}
                gridData={gridData}
                setGridData={setGridData}
                cols={cols}
                setCols={setCols}
                numRows={numRows}
                setNumRows={setNumRows}
                handleRowAppend={handleRowAppend}
                setEditedRows={setEditedRows}
                onCellClicked={onCellClicked}
                onPressEnter={onPressEnter}
                selection={selection}
                setSelection={setSelection}
              />
            </div>
          </Card>
          </div>
        </div>
      </div>

    </div>
  );
};

export default SipTestHistory;
