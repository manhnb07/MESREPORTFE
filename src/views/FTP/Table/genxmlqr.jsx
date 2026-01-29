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

const GenXMLQR = () => {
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
      width: 150,
      hasMenu: false,
      icon: "time",
      headerAlign: "left"
    },
    {
      title: "TRẠNG THÁI",
      id: "status",
      width: 130,
      hasMenu: true,
      icon: "status",
      headerAlign: "center"
    },
    {
      title: "THÔNG BÁO",
      id: "message",
      width: 640,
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
        if (response.data.details && response.data.details.length > 0) {
          for (const result of response.data.details) {
            if (result.success) {
              addLog('success', result.message);
            } else {
              addLog('error', result.message);
            }
          }
        } else {
          addLog('info', 'No data available');
        }
      } else {
        addLog('error', `Failed to generate XML: ${response.data.message}`);
        message.error('Failed to generate XML file');
      }
    } catch (error) {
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
      id: Date.now(), // Use timestamp as unique ID
      timestamp: new Date().toISOString(),
      status,
      message,
    };
    setLogs(prevLogs => [newLog, ...prevLogs].slice(0, 1000)); // Keep last 1000 logs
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
    intervalRef.current = setInterval(generateXML, 5000); // Call every 5 seconds
  };

  const handleStop = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="h-full w-full bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="h-full flex flex-col">
        {/* Control Panel Section */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 py-2 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={handleStart}
                className="start-button"
                size="small"
                disabled={isRunning}
              >
                Start
              </Button>
              <Button
                type="primary"
                icon={<PauseCircleOutlined />}
                onClick={handleStop}
                className="stop-button"
                size="small"
                disabled={!isRunning}
              >
                Stop
              </Button>
              <Button
                type="primary"
                icon={<HistoryOutlined />}
                onClick={() => setShowLogHistory(true)}
                className="history-button"
                size="small"
              >
                History
              </Button>
              <Button
                type="primary"
                icon={<DeleteOutlined />}
                onClick={handleClearLogs}
                className="clear-button"
                size="small"
              >
                Clear
              </Button>
            </div>
            <Divider type="vertical" className="h-6" />
            <Input.Search
              placeholder="Search logs..."
              value={logHistorySearch}
              onChange={e => setLogHistorySearch(e.target.value)}
              className="w-48"
              allowClear
              size="small"
            />
            <Select
              value={logHistoryFilter}
              onChange={setLogHistoryFilter}
              className="w-28"
              size="small"
              options={[
                { value: 'all', label: 'All Logs' },
                { value: 'success', label: 'Success' },
                { value: 'error', label: 'Error' },
                { value: 'info', label: 'Info' },
                { value: 'pending', label: 'Pending' }
              ]}
            />
            <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap bg-white/50 backdrop-blur-sm px-2 py-1 rounded border border-gray-200/50">
              <FileTextOutlined className="text-blue-500" />
              <span>Total: {filteredLogs.length}</span>
            </div>
          </div>
        </div>

        {/* Grid Section */}
        <div className="flex-1 bg-white/80 backdrop-blur-sm p-2 min-h-0">
          <div className="w-full h-full flex flex-col bg-white/90 backdrop-blur-sm rounded-lg overflow-hidden border border-gray-200/50 shadow-sm">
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
                  headerHeight={32}
                  rowHeight={28}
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
                          bgCell: 'rgba(241, 245, 249, 0.8)',
                          bgCellMedium: 'rgba(226, 232, 240, 0.8)'
                        }
                      : i % 2 === 0
                        ? undefined
                        : {
                            bgCell: 'rgba(248, 250, 252, 0.8)'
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
          width={900}
          footer={null}
          className="log-history-modal"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <DatePicker
                value={selectedDate}
                onChange={setSelectedDate}
                format="YYYY-MM-DD"
                className="w-32"
                size="small"
              />
              <Select
                value={logHistoryFilter}
                onChange={setLogHistoryFilter}
                className="w-28"
                size="small"
                options={[
                  { value: 'all', label: 'All Logs' },
                  { value: 'success', label: 'Success' },
                  { value: 'error', label: 'Error' },
                  { value: 'info', label: 'Info' },
                  { value: 'pending', label: 'Pending' }
                ]}
              />
              <Input.Search
                placeholder="Search logs..."
                value={logHistorySearch}
                onChange={e => setLogHistorySearch(e.target.value)}
                className="w-48"
                allowClear
                size="small"
              />
            </div>

            <div className="border rounded-lg overflow-hidden bg-white/90 backdrop-blur-sm">
              <DataEditor
                {...cellProps}
                columns={columns}
                getCellContent={getData}
                rows={filteredLogs.length}
                rowMarkers="both"
                width="100%"
                height={400}
                headerHeight={32}
                rowHeight={28}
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
                        bgCell: 'rgba(241, 245, 249, 0.8)',
                        bgCellMedium: 'rgba(226, 232, 240, 0.8)'
                      }
                    : i % 2 === 0
                      ? undefined
                      : {
                          bgCell: 'rgba(248, 250, 252, 0.8)'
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
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Success: {filteredLogs.filter(log => log.status === 'success').length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span>Error: {filteredLogs.filter(log => log.status === 'error').length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span>Info: {filteredLogs.filter(log => log.status === 'info').length}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>

        {/* Add custom styles */}
        <style jsx>{`
          .modern-grid .gdg-header {
            background: rgba(248, 250, 252, 0.9);
            color: #1e293b;
            font-weight: 600;
            font-size: 12px;
            border-bottom: 1px solid rgba(226, 232, 240, 0.5);
          }

          .modern-grid .gdg-cell {
            padding: 4px 8px;
            font-size: 12px;
            border-bottom: 1px solid rgba(226, 232, 240, 0.5);
          }

          .modern-grid .gdg-cell:hover {
            background: rgba(241, 245, 249, 0.8);
          }

          .modern-grid .gdg-selected {
            background: rgba(224, 242, 254, 0.8) !important;
          }

          .modern-grid .gdg-selected:hover {
            background: rgba(186, 230, 253, 0.8) !important;
          }

          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }

          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(241, 245, 249, 0.5);
            border-radius: 3px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(203, 213, 225, 0.5);
            border-radius: 3px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(148, 163, 184, 0.5);
          }

          .start-button {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
            border: none !important;
          }

          .start-button:hover {
            background: linear-gradient(135deg, #059669 0%, #047857 100%) !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
          }

          .stop-button {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
            border: none !important;
          }

          .stop-button:hover {
            background: linear-gradient(135deg, #d97706 0%, #b45309 100%) !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(245, 158, 11, 0.2);
          }

          .history-button {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
            border: none !important;
          }

          .history-button:hover {
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
          }

          .clear-button {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
            border: none !important;
          }

          .clear-button:hover {
            background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
          }

          .start-button:disabled,
          .stop-button:disabled {
            background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%) !important;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
          }

          .log-history-modal .ant-modal-content {
            border-radius: 12px;
            overflow: hidden;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
          }

          .log-history-modal .ant-modal-header {
            background: rgba(248, 250, 252, 0.9);
            border-bottom: 1px solid rgba(226, 232, 240, 0.5);
            padding: 16px 20px;
          }

          .log-history-modal .ant-modal-title {
            font-size: 16px;
            font-weight: 600;
            color: #1e293b;
          }

          .log-history-modal .ant-modal-body {
            padding: 20px;
          }

          .log-history-modal .ant-modal-close {
            top: 16px;
            right: 16px;
          }

          .log-history-modal .ant-modal-close:hover {
            background: rgba(241, 245, 249, 0.8);
            border-radius: 6px;
          }
        `}</style>
      </div>
    </div>
  );
};

export default GenXMLQR; 