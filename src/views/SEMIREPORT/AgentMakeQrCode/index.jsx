import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { Card, Row, Col, Button, Typography, Space, message, Input, Tag, Select, Modal, Form, InputNumber, Switch, Tooltip, Badge, DatePicker } from 'antd';
import dayjs from 'dayjs';
import { PlayCircleOutlined, ReloadOutlined, QrcodeOutlined, CloudDownloadOutlined, SearchOutlined, SettingOutlined, PlusOutlined, EditOutlined, DeleteOutlined, ClockCircleOutlined, PauseCircleOutlined, StopOutlined } from '@ant-design/icons';
import axios from 'axios';
import * as XLSX from 'xlsx';
import MarkingTable from './Table/MarkingTable';
import SeachLog from './components/SeachLog';
import { HOST_API_SERVER } from 'services/config';

const API_BASE_URL = HOST_API_SERVER;

const qrListHeaders = [
  { title: 'MODEL', key: 'MODEL' },
  { title: 'LOT', key: 'LOT' },
  { title: 'PCBID', key: 'PCBID' },
  { title: 'CUSTOMER_CODE', key: 'CUSTOMER_CODE' },
  { title: 'QTY', key: 'QTY' },
  { title: 'SEQUENCE', key: 'SEQ' },
  { title: 'QR_CODE', key: 'QR_CODE' }
];

function AgentMakeQrCode() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [stats, setStats] = useState({ totalLots: 0, totalQr: 0 });
  const [ftpPath, setFtpPath] = useState('');
  const [filePattern, setFilePattern] = useState('*.xlsx');
  const [fileStatuses, setFileStatuses] = useState([]);
  const [movedFiles, setMovedFiles] = useState([]);
  
  // FTP Connection states
  const [ftpConnections, setFtpConnections] = useState([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState('');
  const [connectionLoading, setConnectionLoading] = useState(false);

  // FTP Registration Modal states
  const [ftpModalVisible, setFtpModalVisible] = useState(false);
  const [ftpForm] = Form.useForm();
  const [editingConnection, setEditingConnection] = useState(null);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [connectionToDelete, setConnectionToDelete] = useState(null);

  // Processing Log states
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [logLoading, setLogLoading] = useState(false);
  const [savedLogs, setSavedLogs] = useState([]); // Lưu trữ tất cả logs

  // Auto-run Stats Modal
  const [autoRunStatsVisible, setAutoRunStatsVisible] = useState(false);

  // Auto-run states
  const [autoRunEnabled, setAutoRunEnabled] = useState(false);
  const [autoRunInterval, setAutoRunInterval] = useState(2); // minutes
  const [timeUntilNextRun, setTimeUntilNextRun] = useState(0);
  const [autoRunStatus, setAutoRunStatus] = useState('stopped'); // stopped, running, paused
  const [runCount, setRunCount] = useState(0); // số lần đã chạy
  const [runHistory, setRunHistory] = useState([]); // lịch sử chạy
  const [totalRunTime, setTotalRunTime] = useState(0); // tổng thời gian chạy
  const [lastRunTime, setLastRunTime] = useState(null); // thời gian chạy cuối
  const [autoRunStartTime, setAutoRunStartTime] = useState(null); // thời gian bắt đầu auto-run
  const autoRunTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);

  // Search right panel states
  const [searchLot, setSearchLot] = useState('');
  const [searchQr, setSearchQr] = useState('');
  const [searchBcrId, setSearchBcrId] = useState('');
  const [searchStartDate, setSearchStartDate] = useState(null);
  const [searchEndDate, setSearchEndDate] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchRows, setSearchRows] = useState([]);

  // MarkingTable wiring (read-only)
  const [mtSelection, setMtSelection] = useState(undefined);
  const [mtShowSearch, setMtShowSearch] = useState(false);
  const [mtEditedRows, setMtEditedRows] = useState([]);
  const [mtOpenHelp, setMtOpenHelp] = useState(false);
  const [mtOnSelectRow, setMtOnSelectRow] = useState(null);
  const markingDefaultCols = useMemo(() => [
    { title: 'PLANT', id: 'PLANT', kind: 'Text', width: 100, visible: true, readonly: true, hasMenu: false },
    { title: 'LOT_NUMBER', id: 'LOT_NUMBER', kind: 'Text', width: 120, visible: true, readonly: true, hasMenu: true },
    { title: 'MARKING_ID', id: 'MARKING_ID', kind: 'Text', width: 150, visible: true, readonly: true, hasMenu: true },
    { title: 'BCR_ID', id: 'BCR_ID', kind: 'Text', width: 200, visible: true, readonly: true, hasMenu: true },
    { title: 'CODE_CUSTOMER', id: 'FIELD_01', kind: 'Text', width: 150, visible: true, readonly: true, hasMenu: true },
    { title: 'TRANS_TIME', id: 'TRANS_TIME', kind: 'Text', width: 160, visible: true, readonly: true, hasMenu: true },
    { title: 'BCR_ID1', id: 'BCR_ID1', kind: 'Text', width: 200, visible: true, readonly: true, hasMenu: true },
  ], []);
  const [mtCols, setMtCols] = useState(markingDefaultCols);

  const hasData = results.length > 0;
  const previewItems = useMemo(() => results.slice(0, 18), [results]);

  // Load FTP connections
  const loadFtpConnections = useCallback(async () => {
    try {
      setConnectionLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/ftp-connections`);
      if (response.data.success) {
        setFtpConnections(response.data.data);
        // Auto-select default connection
        const defaultConnection = response.data.data.find(conn => conn.isDefault);
        if (defaultConnection) {
          setSelectedConnectionId(defaultConnection.id);
          setFtpPath(`ftp://${defaultConnection.user}:${defaultConnection.password}@${defaultConnection.host}:${defaultConnection.port}${defaultConnection.path}`);
        }
      }
    } catch (error) {
      console.error('Error loading FTP connections:', error);
      message.error('Failed to load FTP connections');
    } finally {
      setConnectionLoading(false);
    }
  }, []);

  // Handle connection selection change
  const handleConnectionChange = useCallback((connectionId) => {
    setSelectedConnectionId(connectionId);
    const connection = ftpConnections.find(conn => conn.id === connectionId);
    if (connection) {
      setFtpPath(`ftp://${connection.user}:${connection.password}@${connection.host}:${connection.port}${connection.path}`);
    }
  }, [ftpConnections]);

  const handleGenerate = useCallback(async () => {
    try {
      setLoading(true);
      setResults([]);
      setStats({ totalLots: 0, totalQr: 0 });
      setFileStatuses([]);
      setMovedFiles([]);

      const payload = { ftpPath: ftpPath || undefined, filePattern: filePattern || undefined };
      const res = await axios.post(`${API_BASE_URL}/api/agent/make-qr`, payload);
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      const files = Array.isArray(res.data?.files) ? res.data.files : [];
      setFileStatuses(files);

      const flat = [];
      let totalQr = 0;
      const lotSet = new Set();
      for (const item of data) {
        const lot = item.LOT || '';
        const model = item.MODEL || '';
        const customer = item.CUSTOMER_CODE || '';
        const qty = Number(item.QTY || 0) || 0;
        const qrs = Array.isArray(item.QRS) ? item.QRS : [];
        const seqs = Array.isArray(item.SEQS) ? item.SEQS : [];
        lotSet.add(lot);
        const n = Math.max(qty, qrs.length);
        for (let i = 0; i < n; i++) {
          flat.push({
            MODEL: model,
            LOT: lot,
            PCBID: Array.isArray(item.PCBIDS) ? (item.PCBIDS[i] || '') : (item.PCBID || ''),
            CUSTOMER_CODE: customer,
            QTY: qty,
            SEQ: seqs[i] ?? i,
            QR_CODE: qrs[i] ?? ''
          });
        }
        totalQr += n;
      }

      setResults(flat);
      setStats({ totalLots: lotSet.size, totalQr });
      
      // Cập nhật trạng thái di chuyển file
      const movedFiles = files.map(f => ({
        fileName: f.fileName,
        moved: true,
        destination: f.ok ? 'backup' : 'error',
        status: f.ok ? 'success' : 'error',
        message: f.message
      }));
      setMovedFiles(movedFiles);
      
      // Lưu logs vào savedLogs với timestamp
      addLogsToSaved(files);
      
      const successCount = files.filter(f => f.ok).length;
      const errorCount = files.filter(f => !f.ok).length;
      message.success(`Generated ${totalQr} QR(s) across ${lotSet.size} lot(s). Files: ${successCount} moved to backup, ${errorCount} moved to error`);
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || 'Failed to generate QR codes');
    } finally {
      setLoading(false);
    }
  }, [ftpPath, filePattern]);

  const handleExport = useCallback(() => {
    if (!results.length) {
      message.warning('No data to export');
      return;
    }
    const exportRows = results.map(r => ({
      MODEL: r.MODEL,
      LOT: r.LOT,
      PCBID: r.PCBID,
      CUSTOMER_CODE: r.CUSTOMER_CODE,
      QTY: r.QTY,
      SEQUENCE: r.SEQ,
      QR_CODE: r.QR_CODE
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportRows);
    ws['!cols'] = qrListHeaders.map(h => ({ wch: Math.max(h.title.length + 2, 12) }));
    XLSX.utils.book_append_sheet(wb, ws, 'QR_LIST');
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    XLSX.writeFile(wb, `Agent_QR_${ts}.xlsx`);
  }, [results]);

  const handleCopyAll = useCallback(async () => {
    if (!results.length) return;
    const text = results.map(r => r.QR_CODE).filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      message.success('Copied all QR to clipboard');
    } catch (e) {
      message.error('Copy failed');
    }
  }, [results]);

  const handleSearch = useCallback(async () => {
    try {
      // Validation: Phải nhập ít nhất 1 trong các thông tin
      if (!searchLot && !searchQr && !searchBcrId && !searchStartDate && !searchEndDate) {
        message.warning('Vui lòng nhập ít nhất 1 trong các thông tin: LOT_NUMBER, QR_CODE, BCR_ID, Start Date hoặc End Date');
        return;
      }

      setSearchLoading(true);
      
      const params = {
        lot: searchLot || undefined,
        qr: searchQr || undefined,
        bcrId: searchBcrId || undefined,
        startDate: searchStartDate ? searchStartDate.format('YYYYMMDDHHmmss') : undefined,
        endDate: searchEndDate ? searchEndDate.format('YYYYMMDDHHmmss') : undefined,
        offset: 0,
        limit: 10000000
      };
      
      const res = await axios.post(`${API_BASE_URL}/api/agent/marking-info/search`, { params });
      const rows = Array.isArray(res.data?.data) ? res.data.data : [];
      setSearchRows(rows);
      
      if (rows.length === 0) {
        message.info('Không tìm thấy kết quả');
      } else {
        message.success(`Tìm thấy ${rows.length} kết quả`);
      }
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || 'Search failed');
    } finally {
      setSearchLoading(false);
    }
  }, [searchLot, searchQr, searchBcrId, searchStartDate, searchEndDate]);

  // Run across ALL registered FTP connections
  const handleGenerateAll = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load latest FTP connections from API to ensure we have the most recent data
      let currentConnections = ftpConnections;
      try {
        const response = await axios.get(`${API_BASE_URL}/api/ftp-connections`);
        if (response.data.success) {
          currentConnections = response.data.data;
          setFtpConnections(currentConnections);
        }
      } catch (e) {
        console.warn('Could not refresh FTP connections, using cached data:', e);
      }
      
      // Không reset dữ liệu cũ, chỉ thêm mới
      const existingFiles = [...fileStatuses];
      const existingResults = [...results];
      const existingMovedFiles = [...movedFiles];

      const allFiles = [...existingFiles];
      const allData = [...existingResults];

      for (const conn of currentConnections) {
        const connFtpPath = `ftp://${conn.user}:${conn.password}@${conn.host}:${conn.port}${conn.path || ''}`;
        const payload = { ftpPath: connFtpPath, filePattern: filePattern || undefined };
        try {
          const res = await axios.post(`${API_BASE_URL}/api/agent/make-qr`, payload);
          const data = Array.isArray(res.data && res.data.data) ? res.data.data : [];
          const files = Array.isArray(res.data && res.data.files) ? res.data.files : [];
          
          // Thêm dữ liệu mới vào dữ liệu cũ
          allData.push(...data);
          const annotatedFiles = files.map(f => ({ ...f, connection: conn.name }));
          allFiles.push(...annotatedFiles);
        } catch (e) {
          allFiles.push({
            fileName: `(connection: ${conn.name})`,
            ok: false,
            message: (e && e.response && e.response.data && e.response.data.message) || e.message || 'Request failed'
          });
        }
      }

      setFileStatuses(allFiles);

      // Tính toán lại tổng số từ tất cả dữ liệu
      const flat = [];
      let totalQr = 0;
      const lotSet = new Set();
      for (const item of allData) {
        const lot = item.LOT || '';
        const model = item.MODEL || '';
        const customer = item.CUSTOMER_CODE || '';
        const qty = Number(item.QTY || 0) || 0;
        const qrs = Array.isArray(item.QRS) ? item.QRS : [];
        const seqs = Array.isArray(item.SEQS) ? item.SEQS : [];
        lotSet.add(lot);
        const n = Math.max(qty, qrs.length);
        for (let i = 0; i < n; i++) {
          flat.push({
            MODEL: model,
            LOT: lot,
            PCBID: Array.isArray(item.PCBIDS) ? (item.PCBIDS[i] || '') : (item.PCBID || ''),
            CUSTOMER_CODE: customer,
            QTY: qty,
            SEQ: seqs[i] ?? i,
            QR_CODE: qrs[i] ?? ''
          });
        }
        totalQr += n;
      }

      setResults(flat);
      setStats({ totalLots: lotSet.size, totalQr });

      const movedFilesAgg = allFiles.map(f => ({
        fileName: f.fileName,
        moved: true,
        destination: f.ok ? 'backup' : 'error',
        status: f.ok ? 'success' : 'error',
        message: f.message
      }));
      setMovedFiles(movedFilesAgg);

      // Lưu logs vào savedLogs với timestamp
      addLogsToSaved(allFiles);

      const successCount = allFiles.filter(f => f.ok).length;
      const errorCount = allFiles.filter(f => !f.ok).length;
      // message.success(`Processed all connections. Total QR: ${totalQr}, Total Lots: ${lotSet.size}. Files → backup: ${successCount}, error: ${errorCount}`);
    } catch (err) {
      console.error(err);
      message.error((err && err.response && err.response.data && err.response.data.message) || 'Failed to process all connections');
    } finally {
      setLoading(false);
    }
  }, [ftpConnections, filePattern, fileStatuses, results, movedFiles]);

  // Handle FTP registration/update
  const handleFtpRegistration = useCallback(async (values) => {
    try {
      let response;
      if (editingConnection) {
        // Update existing connection
        response = await axios.put(`${API_BASE_URL}/api/ftp-connections/${editingConnection.id}`, values);
        message.success('FTP connection updated successfully');
      } else {
        // Create new connection
        response = await axios.post(`${API_BASE_URL}/api/ftp-connections`, values);
        message.success('FTP connection registered successfully');
      }
      
      if (response.data.success) {
        // Keep modal open; do not auto-close on success
        // setFtpModalVisible(false);
        // setEditingConnection(null);
        // Keep current form values so user can continue editing
        loadFtpConnections(); // Reload connections
      } else {
        message.error('Failed to save FTP connection');
      }
    } catch (error) {
      console.error('Error saving FTP connection:', error);
      message.error('Error saving FTP connection');
    }
  }, [ftpForm, loadFtpConnections, editingConnection]);

  // Handle edit connection
  const handleEditConnection = useCallback((connection) => {
    setEditingConnection(connection);
    ftpForm.setFieldsValue({
      name: connection.name,
      host: connection.host,
      port: connection.port,
      user: connection.user,
      password: connection.password,
      path: connection.path,
      isDefault: connection.isDefault
    });
    setFtpModalVisible(true);
  }, [ftpForm]);

  // Handle delete connection
  const handleDeleteConnection = useCallback(async (connectionId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/ftp-connections/${connectionId}`);
      if (response.data.success) {
        message.success('FTP connection deleted successfully');
        loadFtpConnections(); // Reload connections
        
        // If deleted connection was selected, clear selection
        if (selectedConnectionId === connectionId) {
          setSelectedConnectionId('');
          setFtpPath('');
        }
        
        // Close confirmation modal after successful delete
        setDeleteConfirmVisible(false);
        setConnectionToDelete(null);
      } else {
        message.error('Failed to delete FTP connection');
      }
    } catch (error) {
      console.error('Error deleting FTP connection:', error);
      message.error('Error deleting FTP connection');
    }
  }, [selectedConnectionId, loadFtpConnections]);

  // Show delete confirmation
  const showDeleteConfirm = useCallback((connection) => {
    setConnectionToDelete(connection);
    setDeleteConfirmVisible(true);
  }, []);

  // Auto-run functions
  const startAutoRun = useCallback(() => {
    if (autoRunEnabled) return;
    
    const startTime = new Date();
    setAutoRunEnabled(true);
    setAutoRunStatus('running');
    setAutoRunStartTime(startTime);
    setTimeUntilNextRun(autoRunInterval * 60); // Convert minutes to seconds
    
    // Add to run history
    setRunHistory(prev => [...prev, {
      id: Date.now(),
      type: 'start',
      timestamp: startTime,
      interval: autoRunInterval
    }]);
    
    // Start countdown timer
    countdownTimerRef.current = setInterval(() => {
      setTimeUntilNextRun(prev => {
        if (prev <= 1) {
          // Time to run
          const runTime = new Date();
          setRunCount(prev => prev + 1);
          setLastRunTime(runTime);
          setTotalRunTime(prev => prev + autoRunInterval);
          
          // Add execution to history
          setRunHistory(prev => [...prev, {
            id: Date.now(),
            type: 'execute',
            timestamp: runTime,
            runNumber: runCount + 1
          }]);
          
          handleGenerateAll();
          return autoRunInterval * 60; // Reset to full interval
        }
        return prev - 1;
      });
    }, 1000);
    
    message.success(`Auto-run started. Next execution in ${autoRunInterval} minutes`);
  }, [autoRunEnabled, autoRunInterval, handleGenerateAll, runCount]);

  const stopAutoRun = useCallback(() => {
    const stopTime = new Date();
    setAutoRunEnabled(false);
    setAutoRunStatus('stopped');
    setTimeUntilNextRun(0);
    
    // Add stop to history
    setRunHistory(prev => [...prev, {
      id: Date.now(),
      type: 'stop',
      timestamp: stopTime,
      totalRuns: runCount,
      totalTime: totalRunTime
    }]);
    
    // Reset counters
    setRunCount(0);
    setTotalRunTime(0);
    setLastRunTime(null);
    setAutoRunStartTime(null);
    
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    
    message.info('Auto-run stopped');
  }, [runCount, totalRunTime]);

  const pauseAutoRun = useCallback(() => {
    if (autoRunStatus === 'running') {
      setAutoRunStatus('paused');
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      message.info('Auto-run paused');
    } else if (autoRunStatus === 'paused') {
      setAutoRunStatus('running');
      // Resume countdown
      countdownTimerRef.current = setInterval(() => {
        setTimeUntilNextRun(prev => {
          if (prev <= 1) {
            setRunCount(prev => prev + 1); // Tăng số lần chạy
            handleGenerateAll();
            return autoRunInterval * 60;
          }
          return prev - 1;
        });
      }, 1000);
      message.success('Auto-run resumed');
    }
  }, [autoRunStatus, autoRunInterval, handleGenerateAll]);

  // Format time display
  const formatTime = useCallback((seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  // Handle processing log query
  const handleLogQuery = useCallback(() => {
    setLogModalVisible(true);
  }, []);

  // Save logs to API
  const saveLogsToAPI = useCallback(async (newLogs) => {
    try {
      const logsWithTimestamp = newLogs.map(f => ({
        ...f,
        sessionId: `session_${Date.now()}`
      }));
      
      const response = await axios.post(`${API_BASE_URL}/api/processing-logs/batch`, logsWithTimestamp);
      if (response.data.success) {
        console.log('Logs saved to server successfully');
      }
    } catch (error) {
      console.error('Error saving logs to server:', error);
    }
  }, []);

  const addLogsToSaved = useCallback(async (newLogs) => {
    const timestamp = new Date().toISOString();
    const logsWithTimestamp = newLogs.map(f => ({
      ...f,
      timestamp,
      sessionId: `session_${Date.now()}`
    }));
    
    // Save to local state
    setSavedLogs(prev => {
      const updated = [...prev, ...logsWithTimestamp];
      return updated;
    });

    // Save to API
    await saveLogsToAPI(logsWithTimestamp);
  }, [saveLogsToAPI]);


  // Load FTP connections on component mount
  useEffect(() => {
    loadFtpConnections();
  }, [loadFtpConnections]);

  return (
    <div style={{ position: 'absolute', top: '20px', left: '0px', right: '0px', bottom: '0px', width: '100%', background: '#f8fafc', maxHeight: '100vh' }}>
      {/* Header Section */}
      <Card 
        style={{ 
          marginBottom: 0, 
          borderRadius: 12,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}
        styles={{ body: { padding: 8 } }}
      >
        <Row align="middle" justify="space-between">
          <Col>
            <div style={{ color: 'white' }}>
              <Typography.Title level={3} style={{ margin: 0, color: 'white', fontWeight: 600 }}>
                <QrcodeOutlined style={{ marginRight: 8, fontSize: 20 }} />
                QR Code Generator
              </Typography.Title>
              <Typography.Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14 }}>
                Generate QR codes from Excel files via FTP
              </Typography.Text>
            </div>
          </Col>
          <Col>
            <Space size="small">
              <Button 
                icon={<ReloadOutlined />} 
                onClick={() => { setResults([]); setFileStatuses([]); setStats({ totalLots: 0, totalQr: 0 }); }}
                style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white' }}
                size="small"
              >
                Reset
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={[8, 8]} style={{ height: 'calc(100vh - 100px)' }}>
        {/* Configuration Panel */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                  <SettingOutlined style={{ color: '#1890ff' }} />
                  <span style={{ fontWeight: 600 }}>Configuration</span>
                </Space>
                
                {/* Auto-Run Scheduler - Professional Version */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 8,
                  background: autoRunEnabled ? (autoRunStatus === 'running' ? '#f6ffed' : '#fff7e6') : '#f5f5f5',
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: `1px solid ${autoRunEnabled ? (autoRunStatus === 'running' ? '#52c41a' : '#faad14') : '#d9d9d9'}`
                }}>
                  {/* Status Indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Badge 
                      status={autoRunStatus === 'running' ? 'processing' : autoRunStatus === 'paused' ? 'warning' : 'default'} 
                      text={
                        <Typography.Text style={{ fontSize: 11, fontWeight: 600, color: autoRunStatus === 'running' ? '#52c41a' : autoRunStatus === 'paused' ? '#faad14' : '#666' }}>
                          {autoRunStatus === 'running' ? 'RUNNING' : autoRunStatus === 'paused' ? 'PAUSED' : 'STOPPED'}
                        </Typography.Text>
                      }
                    />
                  </div>

                  {/* Run Counter & Timer */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Run Counter - Always show when auto-run is enabled */}
                    {autoRunEnabled && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography.Text style={{ fontSize: 10, color: '#666' }}>Runs:</Typography.Text>
                        <Badge count={runCount} style={{ backgroundColor: '#52c41a', fontSize: 10 }} />
                      </div>
                    )}
                    
                    {/* Countdown Timer */}
                    {autoRunEnabled && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ClockCircleOutlined style={{ fontSize: 12, color: '#666' }} />
                        <Typography.Text style={{ fontSize: 11, color: '#666', fontFamily: 'monospace', fontWeight: 600 }}>
                          {formatTime(timeUntilNextRun)}
                        </Typography.Text>
                      </div>
                    )}
                  </div>

                  {/* Control Buttons */}
                  <Space size={4}>
                    <Tooltip title={autoRunEnabled ? (autoRunStatus === 'running' ? "Pause auto-run" : "Resume auto-run") : "Start auto-run scheduler"}>
                      <Button 
                        type={autoRunEnabled ? "primary" : "default"}
                        icon={autoRunStatus === 'running' ? <PauseCircleOutlined /> : autoRunStatus === 'paused' ? <PlayCircleOutlined /> : <ClockCircleOutlined />}
                        onClick={autoRunEnabled ? pauseAutoRun : startAutoRun}
                        disabled={loading}
                        size="small"
                        style={{ 
                          background: autoRunStatus === 'running' ? '#52c41a' : autoRunStatus === 'paused' ? '#faad14' : '#1890ff',
                          border: 'none',
                          color: 'white',
                          minWidth: 38,
                          height: 30,
                          fontSize: 10
                        }}
                      />
                    </Tooltip>
                    
                    {autoRunEnabled && (
                      <Tooltip title="Stop auto-run scheduler">
                        <Button 
                          icon={<StopOutlined />}
                          onClick={stopAutoRun}
                          size="small"
                          danger
                          style={{ minWidth: 38, height: 30, fontSize: 10 }}
                        />
                      </Tooltip>
                    )}
                  </Space>

                  {/* Interval Setting - Hidden when auto-run is active */}
                  {!autoRunEnabled && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                      <Typography.Text style={{ fontSize: 10, color: '#666' }}>Interval:</Typography.Text>
                      <InputNumber
                        min={1}
                        max={60}
                        value={autoRunInterval}
                        onChange={(value) => setAutoRunInterval(value || 5)}
                        size="small"
                        style={{ width: 100, height: 24 }}
                        addonAfter="min"
                      />
                    </div>
                  )}
                </div>
              </div>
            }
            style={{ borderRadius: 8, height: '89vh' }}
            styles={{ body: { padding: 0, height: 'calc(86vh - 45px)', display: 'flex', flexDirection: 'column' } }}
          >
            {/* FTP Connection Selection */}
            <div style={{ marginBottom: 8 }}>
              <Typography.Text strong style={{ display: 'block', marginBottom: 4, color: '#262626', fontSize: 12 }}>
                FTP Connection
              </Typography.Text>
              <Select
                placeholder="Select FTP Connection"
                value={selectedConnectionId}
                onChange={handleConnectionChange}
                loading={connectionLoading}
                style={{ width: '100%', marginBottom: 4, height: 32 }}
                allowClear
                size="small"
              >
                {ftpConnections.map(conn => (
                  <Select.Option key={conn.id} value={conn.id}>
                    <Space>
                      <span>{conn.name}</span>
                      {conn.isDefault && <Tag color="blue" size="small">Default</Tag>}
                    </Space>
                  </Select.Option>
                ))}
              </Select>
              
              <Input 
                allowClear 
                placeholder="ftp://user:pass@host/path" 
                prefix={<CloudDownloadOutlined />} 
                value={ftpPath} 
                onChange={(e) => setFtpPath(e.target.value)}
                size="small"
                style={{ marginBottom: 4, height: 32 }}
              />
              
              <Input 
                allowClear 
                placeholder="File pattern (e.g., *.xlsx)" 
                value={filePattern} 
                onChange={(e) => setFilePattern(e.target.value)}
                size="small"
                style={{ height: 32 }}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ marginBottom: 8 }}>
              <Row gutter={4}>
                <Col span={5}>
                  <Button 
                    type="primary" 
                    icon={<PlayCircleOutlined />} 
                    loading={loading} 
                    onClick={handleGenerateAll} 
                    block
                    size="small"
                    style={{ background: '#52c41a', border: 'none', height: 32 }}
                  >
                    Run All
                  </Button>
                </Col>
                <Col span={5}>
                  <Button 
                    icon={<SettingOutlined />} 
                    onClick={loadFtpConnections} 
                    loading={connectionLoading} 
                    block
                    size="small"
                    style={{ height: 32 }}
                  >
                    Refresh
                  </Button>
                </Col>
                <Col span={5}>
                  <Button 
                    icon={<PlusOutlined />} 
                    onClick={() => setFtpModalVisible(true)}
                    block
                    size="small"
                    style={{ height: 32, background: '#1890ff', border: 'none', color: 'white' }}
                  >
                    Add FTP
                  </Button>
                </Col>
                <Col span={4}>
                  <Button 
                    icon={<SearchOutlined />} 
                    onClick={handleLogQuery}
                    block
                    size="small"
                    style={{ height: 32, background: '#722ed1', border: 'none', color: 'white' }}
                  >
                    Logs
                  </Button>
                </Col>
                <Col span={5}>
                  <Button 
                    icon={<ClockCircleOutlined />} 
                    onClick={() => setAutoRunStatsVisible(true)}
                    block
                    size="small"
                    style={{ height: 32, background: '#13c2c2', border: 'none', color: 'white' }}
                  >
                    Stats
                  </Button>
                </Col>
              </Row>
            </div>

            {/* Statistics */}
            <div style={{ marginBottom: 8 }}>
              <Typography.Text strong style={{ display: 'block', marginBottom: 4, color: '#262626', fontSize: 12 }}>
                Statistics
              </Typography.Text>
              <Row gutter={4}>
                <Col span={12}>
                  <div style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                    padding: 6, 
                    borderRadius: 4, 
                    textAlign: 'center',
                    color: 'white'
                  }}>
                    <Typography.Title level={5} style={{ margin: 0, color: 'white', fontSize: 14 }}>
                      {stats.totalQr}
                    </Typography.Title>
                    <Typography.Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 10 }}>
                      QR Codes
                    </Typography.Text>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ 
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
                    padding: 6, 
                    borderRadius: 4, 
                    textAlign: 'center',
                    color: 'white'
                  }}>
                    <Typography.Title level={5} style={{ margin: 0, color: 'white', fontSize: 14 }}>
                      {stats.totalLots}
                    </Typography.Title>
                    <Typography.Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 10 }}>
                      Lots
                    </Typography.Text>
                  </div>
                </Col>
              </Row>
            </div>

            {/* Processing Log */}
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <Typography.Text strong style={{ color: '#262626', fontSize: 12 }}>
                  Processing Log
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 10 }}>
                  {fileStatuses.length > 30 ? `Showing last 30 of ${fileStatuses.length}` : `${fileStatuses.length} logs`} | Saved: {savedLogs.length}
                </Typography.Text>
              </div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                {fileStatuses.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {fileStatuses.slice(-30).map((f, i) => (
                      <div 
                        key={`log-${i}`} 
                        style={{ 
                          border: `1px solid ${f.ok ? '#52c41a' : '#ff4d4f'}`,
                          borderRadius: 4,
                          background: f.ok ? '#f6ffed' : '#fff2f0',
                          padding: 6,
                          fontSize: 10
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Tag color={f.ok ? 'green' : 'red'} style={{ margin: 0, fontSize: 9, padding: '0 4px' }}>
                              {f.ok ? '✓' : '✗'}
                            </Tag>
                            <Typography.Text strong style={{ fontSize: 11 }}>
                              {f.fileName}
                            </Typography.Text>
                          </div>
                          <Typography.Text type="secondary" style={{ fontSize: 9 }}>
                            #{i + 1}
                          </Typography.Text>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 9 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ color: '#666' }}>LOT: <code style={{ background: '#f0f0f0', padding: '1px 3px', borderRadius: 2 }}>{f.lot || 'N/A'}</code></span>
                            <span style={{ color: '#666' }}>MODEL: <code style={{ background: '#f0f0f0', padding: '1px 3px', borderRadius: 2 }}>{f.model || 'N/A'}</code></span>
                            <span style={{ color: '#666' }}>CUSTOMER: <code style={{ background: '#f0f0f0', padding: '1px 3px', borderRadius: 2 }}>{f.customerCode || 'N/A'}</code></span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Tag color="blue" style={{ margin: 0, fontSize: 8, padding: '0 3px' }}>PCB:{f.pcbCount}</Tag>
                            <Tag color="purple" style={{ margin: 0, fontSize: 8, padding: '0 3px' }}>QR:{f.qrCount}</Tag>
                          </div>
                        </div>
                        
                        {f.message && (
                          <div style={{ 
                            marginTop: 3, 
                            padding: 3, 
                            background: f.ok ? '#e6f7ff' : '#fff1f0', 
                            borderRadius: 3, 
                            border: `1px solid ${f.ok ? '#91d5ff' : '#ffccc7'}`,
                            fontSize: 9
                          }}>
                            <Typography.Text style={{ color: f.ok ? '#1890ff' : '#ff4d4f' }}>
                              {f.message}
                            </Typography.Text>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '20px 10px', 
                    color: '#999',
                    background: '#fafafa',
                    borderRadius: 6,
                    border: '1px dashed #d9d9d9',
                    fontSize: 11
                  }}>
                    <Typography.Text type="secondary">
                      No processing logs available
                    </Typography.Text>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </Col>

        {/* Search Results Panel */}
        <Col xs={24} lg={16}>
          <Card 
            title={
              <Space>
                <SearchOutlined style={{ color: '#1890ff' }} />
                <span style={{ fontWeight: 600 }}>Search Results</span>
              </Space>
            }
            style={{ borderRadius: 8, height: '100%' }}
            styles={{ body: { padding: 6, height: 'calc(87vh - 40px)', display: 'flex', flexDirection: 'column' } }}
          >
            <Row gutter={[6, 6]} style={{ marginBottom: 6 }}>
            <Col xs={24} md={4}>
                <DatePicker
                  placeholder="Start Date"
                  value={searchStartDate}
                  onChange={setSearchStartDate}
                  showTime={{ format: 'HH:mm:ss' }}
                  format="YYYY-MM-DD HH:mm:ss"
                  style={{ width: '100%', height: 32 }}
                  size="small"
                  allowClear
                />
              </Col>
              <Col xs={24} md={4}>
                <DatePicker
                  placeholder="End Date"
                  value={searchEndDate}
                  onChange={setSearchEndDate}
                  showTime={{ format: 'HH:mm:ss' }}
                  format="YYYY-MM-DD HH:mm:ss"
                  style={{ width: '100%', height: 32 }}
                  size="small"
                  allowClear
                />
              </Col>
              <Col xs={24} md={4}>
                <Input 
                  allowClear 
                  placeholder="Search by LOT_NUMBER" 
                  value={searchLot} 
                  onChange={(e) => setSearchLot(e.target.value)}
                  size="small"
                  style={{ height: 32 }}
                />
              </Col>
              <Col xs={24} md={4}>
                <Input 
                  allowClear 
                  placeholder="Search by QR CODE" 
                  value={searchQr} 
                  onChange={(e) => setSearchQr(e.target.value)}
                  size="small"
                  style={{ height: 32 }}
                />
              </Col>
              <Col xs={24} md={6}>
                <Input 
                  allowClear 
                  placeholder="Search by BCR_ID" 
                  value={searchBcrId} 
                  onChange={(e) => setSearchBcrId(e.target.value)}
                  size="small"
                  style={{ height: 32 }}
                />
              </Col>
              <Col xs={24} md={2}>
                <Button 
                  type="primary" 
                  icon={<SearchOutlined />} 
                  loading={searchLoading} 
                  onClick={handleSearch} 
                  block
                  size="small"
                  style={{ background: '#1890ff', border: 'none', height: 32 }}
                >
                  Search
                </Button>
              </Col>
            </Row>
            
            

            <div style={{ height: 'calc(87vh - 100px)' }}>
              <MarkingTable
                setSelection={setMtSelection}
                selection={mtSelection}
                setShowSearch={setMtShowSearch}
                onCellClicked={() => {}}
                showSearch={mtShowSearch}
                setEditedRows={setMtEditedRows}
                setOnSelectRow={setMtOnSelectRow}
                setOpenHelp={setMtOpenHelp}
                openHelp={mtOpenHelp}
                setGridData={() => {}}
                gridData={searchRows}
                handleRestSheet={() => {}}
                numRows={searchRows.length}
                handleRowAppend={() => {}}
                setCols={setMtCols}
                cols={mtCols}
                defaultCols={markingDefaultCols}
                canEdit={false}
                onLoadMore={null}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* FTP Registration Modal */}
      <Modal
        title={editingConnection ? `Edit FTP Connection: ${editingConnection.name}` : "FTP Connection Management"}
        open={ftpModalVisible}
        onCancel={() => {
          setFtpModalVisible(false);
          setEditingConnection(null);
          ftpForm.resetFields();
        }}
        onOk={() => ftpForm.submit()}
        width={1000}
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ display: 'flex', height: '600px' }}>
          {/* Existing Connections List */}
          <div style={{ width: '50%', padding: '16px', borderRight: '1px solid #f0f0f0' }}>
            <Typography.Title level={5} style={{ marginBottom: 16 }}>
              Existing Connections ({ftpConnections.length})
            </Typography.Title>
            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
              {ftpConnections.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ftpConnections.map((conn, index) => (
                    <Card 
                      key={conn.id} 
                      size="small" 
                      style={{ 
                        border: selectedConnectionId === conn.id ? '2px solid #1890ff' : '1px solid #d9d9d9',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleConnectionChange(conn.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <Typography.Text strong style={{ fontSize: 13 }}>
                            {conn.name}
                          </Typography.Text>
                          {conn.isDefault && (
                            <Tag color="blue" size="small" style={{ marginLeft: 8 }}>Default</Tag>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                            #{index + 1}
                          </Typography.Text>
                          <Button
                            type="text"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditConnection(conn);
                            }}
                            style={{ padding: '2px 4px', height: 'auto' }}
                          />
                          <Button
                            type="text"
                            size="small"
                            icon={<DeleteOutlined />}
                            danger
                            onClick={(e) => {
                              e.stopPropagation();
                              showDeleteConfirm(conn);
                            }}
                            style={{ padding: '2px 4px', height: 'auto' }}
                          />
                        </div>
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <Typography.Text style={{ fontSize: 11, color: '#666' }}>
                          <strong>Host:</strong> {conn.host}:{conn.port}
                        </Typography.Text>
                        <br />
                        <Typography.Text style={{ fontSize: 11, color: '#666' }}>
                          <strong>User:</strong> {conn.user}
                        </Typography.Text>
                        <br />
                        <Typography.Text style={{ fontSize: 11, color: '#666' }}>
                          <strong>Path:</strong> {conn.path || '/'}
                        </Typography.Text>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '40px 20px', 
                  color: '#999',
                  background: '#fafafa',
                  borderRadius: 6,
                  border: '1px dashed #d9d9d9'
                }}>
                  <Typography.Text type="secondary">
                    No FTP connections registered yet
                  </Typography.Text>
                </div>
              )}
            </div>
          </div>

          {/* Add New Connection Form */}
          <div style={{ width: '50%', padding: '16px' }}>
            <Typography.Title level={5} style={{ marginBottom: 16 }}>
              {editingConnection ? 'Edit Connection' : 'Add New Connection'}
            </Typography.Title>
            <Form
              form={ftpForm}
              layout="vertical"
              onFinish={handleFtpRegistration}
              initialValues={{
                port: 21,
                path: '/',
                isDefault: false
              }}
            >
              <Form.Item
                name="name"
                label="Connection Name"
                rules={[{ required: true, message: 'Please enter connection name' }]}
              >
                <Input placeholder="e.g., Production FTP Server" />
              </Form.Item>

              <Form.Item
                name="host"
                label="Host"
                rules={[{ required: true, message: 'Please enter host' }]}
              >
                <Input placeholder="e.g., 192.168.1.100" />
              </Form.Item>

              <Row gutter={8}>
                <Col span={12}>
                  <Form.Item
                    name="port"
                    label="Port"
                    rules={[{ required: true, message: 'Please enter port' }]}
                  >
                    <InputNumber min={1} max={65535} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="user"
                    label="Username"
                    rules={[{ required: true, message: 'Please enter username' }]}
                  >
                    <Input placeholder="FTP username" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="password"
                label="Password"
              >
                <Input.Password placeholder="FTP password" />
              </Form.Item>

              <Form.Item
                name="path"
                label="Remote Path"
                help="Remote directory path on FTP server"
              >
                <Input placeholder="/" />
              </Form.Item>

              <Form.Item
                name="isDefault"
                label="Set as Default"
                valuePropName="checked"
                help="Default connection will be used when no specific connection is selected"
              >
                <Switch />
              </Form.Item>
            </Form>
          </div>
        </div>
      </Modal>

      {/* Processing Log Modal */}
      <SeachLog
        visible={logModalVisible}
        onClose={() => setLogModalVisible(false)}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete FTP Connection"
        open={deleteConfirmVisible}
        onOk={() => connectionToDelete && handleDeleteConnection(connectionToDelete.id)}
        onCancel={() => {
          setDeleteConfirmVisible(false);
          setConnectionToDelete(null);
        }}
        okText="Delete"
        cancelText="Cancel"
        okButtonProps={{ danger: true }}
        width={400}
      >
        <div style={{ padding: '16px 0' }}>
          <Typography.Text>
            Are you sure you want to delete the FTP connection{' '}
            <Typography.Text strong style={{ color: '#ff4d4f' }}>
              "{connectionToDelete?.name}"
            </Typography.Text>
            ?
          </Typography.Text>
          <br />
          <br />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            This action cannot be undone. The connection will be permanently removed.
          </Typography.Text>
        </div>
      </Modal>

      {/* Auto-Run Statistics Modal */}
      <Modal
        title={
          <Space>
            <ClockCircleOutlined style={{ color: '#1890ff' }} />
            <span>Auto-Run Statistics & History</span>
          </Space>
        }
        open={autoRunStatsVisible}
        onCancel={() => setAutoRunStatsVisible(false)}
        footer={[
          <Button key="close" onClick={() => setAutoRunStatsVisible(false)}>
            Close
          </Button>
        ]}
        width={800}
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ padding: '16px' }}>
          {/* Current Status */}
          <Card size="small" style={{ marginBottom: 16 }}>
            <Typography.Title level={5} style={{ marginBottom: 12 }}>
              Current Status
            </Typography.Title>
            <Row gutter={16}>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Status</Typography.Text>
                  <div>
                    <Badge 
                      status={autoRunStatus === 'running' ? 'processing' : autoRunStatus === 'paused' ? 'warning' : 'default'} 
                      text={
                        <Typography.Text strong style={{ color: autoRunStatus === 'running' ? '#52c41a' : autoRunStatus === 'paused' ? '#faad14' : '#666' }}>
                          {autoRunStatus.toUpperCase()}
                        </Typography.Text>
                      }
                    />
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Next Run</Typography.Text>
                  <div>
                    <Typography.Text strong style={{ fontFamily: 'monospace' }}>
                      {autoRunEnabled ? formatTime(timeUntilNextRun) : 'N/A'}
                    </Typography.Text>
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Interval</Typography.Text>
                  <div>
                    <Typography.Text strong>{autoRunInterval} min</Typography.Text>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Statistics */}
          <Card size="small" style={{ marginBottom: 16 }}>
            <Typography.Title level={5} style={{ marginBottom: 12 }}>
              Statistics
            </Typography.Title>
            <Row gutter={16}>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Total Runs</Typography.Text>
                  <div>
                    <Typography.Title level={3} style={{ margin: 0, color: '#52c41a' }}>
                      {runCount}
                    </Typography.Title>
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Total Time</Typography.Text>
                  <div>
                    <Typography.Title level={3} style={{ margin: 0, color: '#1890ff' }}>
                      {totalRunTime}h
                    </Typography.Title>
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Last Run</Typography.Text>
                  <div>
                    <Typography.Text strong style={{ fontSize: 12 }}>
                      {lastRunTime ? lastRunTime.toLocaleTimeString() : 'Never'}
                    </Typography.Text>
                  </div>
                </div>
              </Col>
              <Col span={6}>
                <div style={{ textAlign: 'center' }}>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>Started</Typography.Text>
                  <div>
                    <Typography.Text strong style={{ fontSize: 12 }}>
                      {autoRunStartTime ? autoRunStartTime.toLocaleTimeString() : 'N/A'}
                    </Typography.Text>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Run History */}
          <Card size="small">
            <Typography.Title level={5} style={{ marginBottom: 12 }}>
              Run History ({runHistory.length} events)
            </Typography.Title>
            <div style={{ maxHeight: 300, overflow: 'auto' }}>
              {runHistory.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {runHistory.slice(-20).reverse().map((event, index) => (
                    <div 
                      key={event.id}
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '8px 12px',
                        background: event.type === 'start' ? '#f6ffed' : event.type === 'execute' ? '#e6f7ff' : '#fff2f0',
                        border: `1px solid ${event.type === 'start' ? '#52c41a' : event.type === 'execute' ? '#1890ff' : '#ff4d4f'}`,
                        borderRadius: 4
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Badge 
                          color={event.type === 'start' ? 'green' : event.type === 'execute' ? 'blue' : 'red'} 
                          text={
                            <Typography.Text strong style={{ fontSize: 12 }}>
                              {event.type === 'start' ? 'STARTED' : event.type === 'execute' ? `RUN #${event.runNumber}` : 'STOPPED'}
                            </Typography.Text>
                          }
                        />
                        {event.interval && (
                          <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                            Interval: {event.interval}min
                          </Typography.Text>
                        )}
                        {event.totalRuns && (
                          <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                            Total: {event.totalRuns} runs, {event.totalTime}h
                          </Typography.Text>
                        )}
                      </div>
                      <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                        {event.timestamp.toLocaleString()}
                      </Typography.Text>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '40px 20px', 
                  color: '#999',
                  background: '#fafafa',
                  borderRadius: 6,
                  border: '1px dashed #d9d9d9'
                }}>
                  <Typography.Text type="secondary">
                    No auto-run history available
                  </Typography.Text>
                </div>
              )}
            </div>
          </Card>
        </div>
      </Modal>
    </div>
  );
}

export default AgentMakeQrCode;


