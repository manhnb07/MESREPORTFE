import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import {
  Typography,
  Space,
  Button,
  Form,
  Input,
  Modal,
  Badge,
  Row,
  Col,
  Divider,
  message,
  Card,
  Tooltip,
  Select,
  DatePicker,
  Switch,
  Empty,
} from 'antd';
import { 
  PlayCircleOutlined,
  PauseCircleOutlined,
  HistoryOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  SettingOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

// Configure axios default base URL
axios.defaults.baseURL = 'http://192.168.60.118:8001';

const { Title } = Typography;
const { TextArea } = Input;

const Tabletest = () => {
  const gridRef = useRef(null);
  const cellProps = useExtraCells();
  const [hoverRow, setHoverRow] = useState(undefined);
  const [logs, setLogs] = useState([]);
  const [showLogHistory, setShowLogHistory] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [logHistory, setLogHistory] = useState([]);
  const [logHistoryFilter, setLogHistoryFilter] = useState('all');
  const [logHistorySearch, setLogHistorySearch] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  // Memoize columns to prevent unnecessary re-renders
  const columns = useMemo(() => [
    {
      title: "THỜI GIAN",
      id: "timestamp",
      width: 200,
      hasMenu: true,
      icon: "time",
      headerAlign: "left"
    },
    {
      title: "TRẠNG THÁI",
      id: "status",
      width: 150,
      hasMenu: true,
      icon: "status",
      headerAlign: "center"
    },
    {
      title: "THÔNG BÁO",
      id: "message",
      width: 800,
      hasMenu: true,
      icon: "text",
      headerAlign: "left"
    }
  ], []);

  const getStatusStyle = useCallback((status) => {
    switch (status) {
      case "success":
        return {
          color: "#16a34a",
          fontWeight: "700",
          fontSize: "12px"
        };
      case "error":
        return {
          color: "#dc2626",
          fontWeight: "700",
          fontSize: "12px"
        };
      case "pending":
        return {
          color: "#d97706",
          fontWeight: "700",
          fontSize: "12px"
        };
      case "info":
        return {
          color: "#2563eb",
          fontWeight: "700",
          fontSize: "12px"
        };
      default:
        return {
          color: "#4b5563",
          fontWeight: "500",
          fontSize: "12px"
        };
    }
  }, []);

  const getData = useCallback(
    ([col, row]) => {
      const log = logs[row] || {};
      const column = columns[col];
      const value = log[column.id] || '';

      if (column.id === 'timestamp') {
        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: new Date(value).toLocaleString('vi-VN', { 
            timeZone: 'Asia/Ho_Chi_Minh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }),
          readonly: true,
          allowOverlay: true,
          contentAlign: 'left'
        };
      }

      if (column.id === 'status') {
        const themeOverride = {
          textDark: getStatusStyle(value).color
        };

        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: value.toUpperCase(),
          readonly: true,
          allowOverlay: true,
          contentAlign: 'center',
          themeOverride: themeOverride
        };
      }

      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: String(value),
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left'
      };
    },
    [logs, columns, getStatusStyle]
  );

  const onItemHovered = useCallback((args) => {
    const [_, row] = args.location;
    setHoverRow(args.kind !== 'cell' ? undefined : row);
  }, []);

  // Generate XML automatically
  const generateXML = async () => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    const initialLogId = logs.length + 1;

    try {
      const response = await axios.post('/api/generate-xml/auto');

      if (response.data.success) {
        setLogs(prevLogs => prevLogs.filter(log => log.id !== initialLogId));

        if (response.data.details && response.data.details.length > 0) {
          for (const result of response.data.details) {
            if (result.success) {
              addLog('success', result.message);
      } else {
              addLog('error', result.message);
            }
          }
          message.success(`Generated ${response.data.summary.successful} XML files successfully`);
      } else {
          addLog('info', 'No data available');
        }
      } else {
        setLogs(prevLogs => 
          prevLogs.map(log => 
            log.id === initialLogId 
              ? { ...log, status: 'error', message: 'XML generation failed' }
              : log
          )
        );
        addLog('error', `Failed to generate XML: ${response.data.message}`);
        message.error('Failed to generate XML file');
      }
    } catch (error) {
      setLogs(prevLogs => 
        prevLogs.map(log => 
          log.id === initialLogId 
            ? { ...log, status: 'error', message: 'XML generation failed' }
            : log
        )
      );
      const errorMessage = error.response?.data?.detail || error.message;
      addLog('error', `Failed to generate XML: ${errorMessage}`);
      message.error('Failed to generate XML file');
    } finally {
      setIsGenerating(false);
    }
  };

  // Add log function
  const addLog = (status, message) => {
    const newLog = {
      id: logs.length + 1,
      timestamp: new Date().toISOString(),
      status,
      message,
    };
    setLogs(prevLogs => [newLog, ...prevLogs]);
  };

  // Clear logs
  const handleClearLogs = () => {
    Modal.confirm({
      title: 'Clear Logs',
      icon: <DeleteOutlined style={{ color: '#ff4d4f' }} />,
      content: 'Are you sure you want to clear all logs? This action cannot be undone.',
      okText: 'Yes, Clear All',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        setLogs([]);
        message.success('All logs have been cleared successfully');
      },
    });
  };

  // Filter logs based on status and search text
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesFilter = logHistoryFilter === 'all' || log.status === logHistoryFilter;
      const matchesSearch = log.message ? log.message.toLowerCase().includes(logHistorySearch.toLowerCase()) : false;
      return matchesFilter && matchesSearch;
    });
  }, [logs, logHistoryFilter, logHistorySearch]);

  // Handle start/stop
  const handleStart = () => {
    setIsRunning(true);
    generateXML();
  };

  const handleStop = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Effect to handle interval
    useEffect(() => {
    if (isRunning && !isGenerating) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Set new interval
      intervalRef.current = setInterval(generateXML, 5000);
    }
  }, [isRunning, isGenerating]);

  // Cleanup on unmount
    useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

    return (
    <div className="h-[calc(98vh-32px)] w-full bg-gradient-to-br from-gray-50 to-white">
      <div className="h-full flex flex-col">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                Automatic Test Data XML Generator
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                Automatically generates XML files from test data
              </p>
            </div>
              </div>
        </div>

        {/* Control Panel Section */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={handleStart}
                className="start-button"
                size="large"
                disabled={isRunning}
              >
                Start
              </Button>
              <Button
                type="primary"
                icon={<PauseCircleOutlined />}
                onClick={handleStop}
                className="stop-button"
                size="large"
                disabled={!isRunning}
              >
                Stop
              </Button>
              <Button
                type="primary"
                icon={<HistoryOutlined />}
                onClick={() => setShowLogHistory(true)}
                className="history-button"
                size="large"
              >
                History
              </Button>
                <Button
                type="primary"
                  icon={<DeleteOutlined />}
                  onClick={handleClearLogs}
                className="clear-button"
                size="large"
                >
                  Clear Logs
                </Button>
            </div>
            <div className="flex items-center gap-4">
              <Input.Search
                placeholder="Search logs..."
                value={logHistorySearch}
                onChange={e => setLogHistorySearch(e.target.value)}
                className="w-72"
                allowClear
                size="large"
              />
              <Select
                value={logHistoryFilter}
                onChange={setLogHistoryFilter}
                className="w-36"
                size="large"
                options={[
                  { value: 'all', label: 'All Logs' },
                  { value: 'success', label: 'Success' },
                  { value: 'error', label: 'Error' },
                  { value: 'info', label: 'Info' },
                  { value: 'pending', label: 'Pending' }
                ]}
              />
              <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap bg-gray-50 px-4 py-2 rounded-lg">
                <FileTextOutlined className="text-blue-500" />
                <span>Total: {filteredLogs.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid Section */}
        <div className="flex-1 bg-white p-6 min-h-0">
          <div className="w-full h-full flex flex-col bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
            <div className="w-full h-full overflow-auto custom-scrollbar">
              {filteredLogs.length > 0 ? (
              <DataEditor
                {...cellProps}
                ref={gridRef}
                columns={columns}
                getCellContent={getData}
                rows={filteredLogs.length}
                rowMarkers="both"
                width="100%"
                height="100%"
                headerHeight={40}
                rowHeight={36}
                rowSelect="multi"
                getCellsForSelection={true}
                trailingRowOptions={{
                  hint: ' ',
                  sticky: true,
                  tint: true
                }}
                freezeColumns={0}
                getRowThemeOverride={(i) =>
                  i === hoverRow
                    ? {
                        bgCell: '#f8fafc',
                        bgCellMedium: '#f1f5f9'
                      }
                    : i % 2 === 0
                      ? undefined
                      : {
                          bgCell: '#f8fafc'
                        }
                }
                overscrollY={0}
                overscrollX={0}
                smoothScrollY={true}
                smoothScrollX={true}
                onItemHovered={onItemHovered}
                className="modern-grid"
                />
              ) : (
                <div className="h-full flex items-center justify-center">
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No logs available"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Log History Modal */}
        <Modal
          title={
            <div className="flex items-center gap-2">
              <HistoryOutlined className="text-blue-500" />
              <span>Log History</span>
            </div>
          }
          open={showLogHistory}
          onCancel={() => setShowLogHistory(false)}
          width={1000}
          footer={null}
          className="log-history-modal"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DatePicker
                  value={selectedDate}
                  onChange={setSelectedDate}
                  format="YYYY-MM-DD"
                  className="w-40"
                />
                <Select
                  value={logHistoryFilter}
                  onChange={setLogHistoryFilter}
                  className="w-36"
                  options={[
                    { value: 'all', label: 'All Logs' },
                    { value: 'success', label: 'Success' },
                    { value: 'error', label: 'Error' },
                    { value: 'info', label: 'Info' },
                    { value: 'pending', label: 'Pending' }
                  ]}
                />
              </div>
              <Input.Search
                placeholder="Search logs..."
                value={logHistorySearch}
                onChange={e => setLogHistorySearch(e.target.value)}
                className="w-72"
                allowClear
              />
            </div>

            <div className="border rounded-lg overflow-hidden">
              <DataEditor
                {...cellProps}
                columns={columns}
                getCellContent={getData}
                rows={filteredLogs.length}
                rowMarkers="both"
                width="100%"
                height={400}
                headerHeight={40}
                rowHeight={36}
                rowSelect="multi"
                getCellsForSelection={true}
                trailingRowOptions={{
                  hint: ' ',
                  sticky: true,
                  tint: true
                }}
                freezeColumns={0}
                getRowThemeOverride={(i) =>
                  i === hoverRow
                    ? {
                        bgCell: '#f8fafc',
                        bgCellMedium: '#f1f5f9'
                      }
                    : i % 2 === 0
                      ? undefined
                      : {
                          bgCell: '#f8fafc'
                        }
                }
                overscrollY={0}
                overscrollX={0}
                smoothScrollY={true}
                smoothScrollX={true}
                onItemHovered={onItemHovered}
                className="modern-grid"
              />
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <FileTextOutlined className="text-blue-500" />
                <span>Total: {filteredLogs.length}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span>Success: {filteredLogs.filter(log => log.status === 'success').length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span>Error: {filteredLogs.filter(log => log.status === 'error').length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span>Info: {filteredLogs.filter(log => log.status === 'info').length}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>

        {/* Add custom styles */}
        <style jsx>{`
          .modern-grid .gdg-header {
            background: #f8fafc;
            color: #1e293b;
            font-weight: 600;
            font-size: 13px;
            border-bottom: 1px solid #e2e8f0;
          }

          .modern-grid .gdg-cell {
            padding: 8px 12px;
            font-size: 13px;
            border-bottom: 1px solid #e2e8f0;
          }

          .modern-grid .gdg-cell:hover {
            background: #f1f5f9;
          }

          .modern-grid .gdg-selected {
            background: #e0f2fe !important;
          }

          .modern-grid .gdg-selected:hover {
            background: #bae6fd !important;
          }

          .custom-scrollbar::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }

          .custom-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 4px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 4px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }

          .start-button {
            background: #10b981 !important;
            border: none !important;
          }

          .start-button:hover {
            background: #059669 !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
          }

          .stop-button {
            background: #f59e0b !important;
            border: none !important;
          }

          .stop-button:hover {
            background: #d97706 !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(245, 158, 11, 0.2);
          }

          .history-button {
            background: #3b82f6 !important;
            border: none !important;
          }

          .history-button:hover {
            background: #2563eb !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
          }

          .clear-button {
            background: #ef4444 !important;
            border: none !important;
          }

          .clear-button:hover {
            background: #dc2626 !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
          }

          .start-button:disabled,
          .stop-button:disabled {
            background: #9ca3af !important;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
          }

          .log-history-modal .ant-modal-content {
            border-radius: 12px;
            overflow: hidden;
          }

          .log-history-modal .ant-modal-header {
            background: #f8fafc;
            border-bottom: 1px solid #e2e8f0;
            padding: 16px 24px;
          }

          .log-history-modal .ant-modal-title {
            font-size: 18px;
            font-weight: 600;
            color: #1e293b;
          }

          .log-history-modal .ant-modal-body {
            padding: 24px;
          }

          .log-history-modal .ant-modal-close {
            top: 16px;
            right: 16px;
          }

          .log-history-modal .ant-modal-close:hover {
            background: #f1f5f9;
            border-radius: 6px;
          }
        `}</style>
      </div>
    </div>
  );
};

export default Tabletest;
