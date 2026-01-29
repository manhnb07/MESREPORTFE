import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Tag,
  message,
  Typography,
  Tooltip,
  Badge,
  Alert,
  InputNumber,
  Statistic,
  Progress,
  Select,
  DatePicker,
  Switch,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  CloudOutlined,
  BarChartOutlined,
  FileTextOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  EditOutlined,
} from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import dayjs from 'dayjs';

const { Title } = Typography;

// Common FTP ports
const COMMON_PORTS = [
  { label: 'FTP (21)', value: 21 },
  { label: 'SFTP (2121)', value: 2121 },
  { label: 'FTPS (990)', value: 990 },
];

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'http://192.168.60.118:8001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

const FtpConnect = () => {
  const [connections, setConnections] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPort, setSelectedPort] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [showLogHistory, setShowLogHistory] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [logHistory, setLogHistory] = useState([]);
  const [logFilter, setLogFilter] = useState('all');
  const [logSearch, setLogSearch] = useState('');
  const [showFtpList, setShowFtpList] = useState(false);
  const [ftpConfigs, setFtpConfigs] = useState([]);
  const [editingConfig, setEditingConfig] = useState(null);
  const [activeFtpConfigs, setActiveFtpConfigs] = useState(new Set());
  const [stats, setStats] = useState({
    totalConnections: 0,
    activeConnections: 0,
    failedConnections: 0,
    averageUptime: 0,
    lastCheck: null,
  });
  const [logs, setLogs] = useState([]);

  const API_BASE_URL = '/api/ftp';

  const gridRef = useRef(null);
  const cellProps = useExtraCells();
  const [hoverRow, setHoverRow] = useState(undefined);

  // Add function to save logs to localStorage
  const saveLogsToStorage = (newLogs) => {
    try {
      localStorage.setItem('ftp_logs', JSON.stringify(newLogs));
    } catch (error) {
      console.error('Failed to save logs to storage:', error);
    }
  };

  // Add function to load logs from localStorage
  const loadLogsFromStorage = () => {
    try {
      const savedLogs = localStorage.getItem('ftp_logs');
      return savedLogs ? JSON.parse(savedLogs) : [];
    } catch (error) {
      console.error('Failed to load logs from storage:', error);
      return [];
    }
  };

  const fetchConnections = async () => {
    try {
      const [connectionsResponse, logsResponse] = await Promise.all([
        api.get(`${API_BASE_URL}/connections`),
        api.get(`${API_BASE_URL}/logs`)
      ]);

      setConnections(Array.isArray(connectionsResponse.data) ? connectionsResponse.data : []);
      setLogs(logsResponse.data.logs || []);
      setError(null);
      updateStats(connectionsResponse.data);
    } catch (error) {
      setError('Failed to fetch connections');
      message.error('Failed to fetch connections');
      setConnections([]);
      setLogs([]);
    }
  };

  const updateStats = (data) => {
    const active = data.filter(conn => conn.status === 'connected').length;
    const failed = data.filter(conn => conn.status === 'error').length;
    setStats({
      totalConnections: data.length,
      activeConnections: active,
      failedConnections: failed,
      averageUptime: active > 0 ? (active / data.length) * 100 : 0,
      lastCheck: new Date().toISOString(),
    });
  };

  useEffect(() => {
    fetchConnections();
    const interval = setInterval(fetchConnections, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAddConnection = async (values) => {
    setLoading(true);
    try {
      const response = await api.post(`${API_BASE_URL}/connections`, values);
      message.success('Connection added successfully');
      setIsModalVisible(false);
      form.resetFields();
      
      if (response.data && response.data.id) {
        // Add to connections list
        setConnections(prev => [...prev, { ...values, id: response.data.id, status: 'connected' }]);
        
        // Update activeFtpConfigs
        setActiveFtpConfigs(prev => new Set([...prev, response.data.id]));
        
        // Update FTP configs list
        setFtpConfigs(prev => [...prev, { ...values, id: response.data.id, is_active: true }]);
      }
      fetchConnections();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 'Failed to add connection';
      message.error(errorMessage);
      setError(errorMessage);
    }
    setLoading(false);
  };

  const handleDeleteConnection = async (id) => {
    try {
      const connectionToDelete = connections.find(conn => conn.id === id);
      // First try to delete the active connection
      try {
        await api.delete(`${API_BASE_URL}/connections/${id}`);
      } catch (error) {
        // If active connection deletion fails, try to delete the configuration
        await api.delete(`${API_BASE_URL}/config/${id}`);
      }
      
      message.success('Connection removed successfully');
      setConnections(prev => prev.filter(conn => conn.id !== id));
      
      // Also update FTP configs list if it exists
      if (ftpConfigs.length > 0) {
        setFtpConfigs(prev => prev.filter(config => config.id !== id));
        setActiveFtpConfigs(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
      
      fetchConnections();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 'Failed to remove connection';
      message.error(errorMessage);
    }
  };

  const handleReconnect = async (id) => {
    try {
      await api.post(`${API_BASE_URL}/connections/${id}/reconnect`);
      message.success('Reconnection initiated');
      
      setConnections(prev => prev.map(conn => 
        conn.id === id ? { ...conn, status: 'connected' } : conn
      ));
      fetchConnections();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 'Failed to reconnect';
      message.error(errorMessage);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'success';
      case 'disconnected':
        return 'default';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const handlePortChange = (value) => {
    setSelectedPort(value);
    form.setFieldsValue({ port: value });
  };

  const handleCustomPortChange = (value) => {
    if (value) {
      setSelectedPort(null);
    }
  };

  const columns = useMemo(() => [
    {
      title: "THỜI GIAN CHUYỂN",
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

  // Stats Modal Component
  const StatsModal = () => (
    <Modal
      title="Connection Statistics"
      open={showStats}
      onCancel={() => setShowStats(false)}
      footer={null}
      width={800}
      className="rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-2 gap-4 p-4">
        <Card className="shadow-sm">
          <Statistic
            title="Total Connections"
            value={stats.totalConnections}
            prefix={<DatabaseOutlined />}
          />
        </Card>
        <Card className="shadow-sm">
          <Statistic
            title="Active Connections"
            value={stats.activeConnections}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#3f8600' }}
          />
        </Card>
        <Card className="shadow-sm">
          <Statistic
            title="Failed Connections"
            value={stats.failedConnections}
            prefix={<CloseCircleOutlined />}
            valueStyle={{ color: '#cf1322' }}
          />
        </Card>
        <Card className="shadow-sm">
          <Statistic
            title="Average Uptime"
            value={stats.averageUptime}
            suffix="%"
            prefix={<ClockCircleOutlined />}
          />
        </Card>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-medium mb-4">Connection Health</h3>
        <Progress
          percent={stats.averageUptime}
          status={stats.averageUptime >= 90 ? 'success' : 'exception'}
          format={percent => `${percent}% Uptime`}
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-medium mb-4">Last Check</h3>
        <p className="text-gray-600">
          {stats.lastCheck ? new Date(stats.lastCheck).toLocaleString() : 'No data available'}
        </p>
      </div>
    </Modal>
  );

  // Log History Modal Component
  const LogHistoryModal = () => (
    <Modal
      title="Connection History"
      open={showLogHistory}
      onCancel={() => setShowLogHistory(false)}
      footer={null}
      width={1000}
      className="rounded-xl overflow-hidden"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <DatePicker
            value={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            className="w-64"
          />
          <Input.Search
            placeholder="Search in history..."
            value={logSearch}
            onChange={e => setLogSearch(e.target.value)}
            className="w-64"
            allowClear
          />
          <Select
            value={logFilter}
            onChange={setLogFilter}
            className="w-32"
            options={[
              { value: 'all', label: 'All' },
              { value: 'connected', label: 'Connected' },
              { value: 'disconnected', label: 'Disconnected' },
              { value: 'error', label: 'Error' }
            ]}
          />
          <Button
            type="primary"
            onClick={() => fetchConnections()}
            icon={<ReloadOutlined />}
          >
            Refresh
          </Button>
          <Button
            onClick={() => {
              const content = connections.map(conn => 
                `${conn.name} - ${conn.status} - ${conn.last_check}`
              ).join('\n');
              const blob = new Blob([content], { type: 'text/plain' });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `ftp_history_${selectedDate.format('YYYY-MM-DD')}.txt`;
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              document.body.removeChild(a);
            }}
            icon={<DownloadOutlined />}
          >
            Export
          </Button>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          {connections.map((conn, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg mb-2 ${
                conn.status === 'connected' ? 'bg-green-50' :
                conn.status === 'error' ? 'bg-red-50' :
                'bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">{conn.name}</h4>
                  <p className="text-sm text-gray-500">
                    {conn.host}:{conn.port}
                  </p>
                </div>
                <div className="text-right">
                  <Tag color={getStatusColor(conn.status)}>
                    {conn.status.toUpperCase()}
                  </Tag>
                  <p className="text-sm text-gray-500">
                    {conn.last_check ? moment(conn.last_check).fromNow() : 'Never'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );

  // Load saved FTP configs
  const loadFtpConfigs = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/configs`);
      if (response.data.success) {
        setFtpConfigs(response.data.configs);
        // Select first active config if none selected
        if (activeFtpConfigs.size === 0 && response.data.configs.length > 0) {
          const activeConfig = response.data.configs.find(c => c.is_active);
          if (activeConfig) {
            setActiveFtpConfigs(new Set([activeConfig.id]));
          }
        }
      }
    } catch (error) {
      message.error('Failed to load FTP configurations');
    }
  };

  // Load configs when component mounts
  useEffect(() => {
    loadFtpConfigs();
  }, []);

  // Handle FTP settings
  const handleFtpSettings = async (values) => {
    try {
      setLoading(true);
      // Test connection first
      try {
        await api.post(`${API_BASE_URL}/test-connection`, values);
      } catch (error) {
        message.error('Connection test failed. Please check your settings.');
        setLoading(false);
        return;
      }

      // Save configuration
      const configToSave = {
        ...values,
        id: editingConfig?.id,
        is_active: activeFtpConfigs.has(editingConfig?.id) || false
      };

      const response = await api.post(`${API_BASE_URL}/config`, configToSave);
      
      if (response.data.success) {
        message.success('FTP configuration saved successfully');
        setShowFtpList(false);
        setEditingConfig(null);
        form.resetFields();
        loadFtpConfigs();
      }
    } catch (error) {
      message.error('Failed to save FTP configuration');
    }
    setLoading(false);
  };

  // Handle delete FTP config
  const handleDeleteFtpConfig = async (configId) => {
    try {
      const response = await api.delete(`${API_BASE_URL}/config/${configId}`);
      if (response.data.success) {
        message.success('FTP configuration deleted successfully');
        setFtpConfigs(prev => prev.filter(c => c.id !== configId));
        setActiveFtpConfigs(prev => {
          const newSet = new Set(prev);
          newSet.delete(configId);
          return newSet;
        });
      }
    } catch (error) {
      message.error('Failed to delete FTP configuration');
    }
  };

  // Handle edit config
  const handleEditConfig = (config) => {
    setEditingConfig(config);
    form.setFieldsValue(config);
    setShowFtpList(false);
    setIsModalVisible(true);
  };

  // FTP Configs List Modal
  const FtpConfigsListModal = () => (
    <Modal
      title="FTP Configurations"
      open={showFtpList}
      onCancel={() => setShowFtpList(false)}
      footer={null}
      width={600}
      className="rounded-xl overflow-hidden"
    >
      <div className="space-y-4">
        {ftpConfigs.map((config) => (
          <div
            key={config.id}
            className={`p-4 rounded-lg border ${
              activeFtpConfigs.has(config.id)
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">{config.name}</h3>
                <p className="text-sm text-gray-500">
                  {config.host}:{config.port}
                </p>
                <p className="text-sm text-gray-500">
                  Status: {activeFtpConfigs.has(config.id) ? 'Connected' : 'Disconnected'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type={activeFtpConfigs.has(config.id) ? 'primary' : 'default'}
                  onClick={() => {
                    if (activeFtpConfigs.has(config.id)) {
                      setActiveFtpConfigs(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(config.id);
                        return newSet;
                      });
                    } else {
                      setActiveFtpConfigs(prev => new Set([...prev, config.id]));
                    }
                  }}
                >
                  {activeFtpConfigs.has(config.id) ? 'Disconnect' : 'Connect'}
                </Button>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => handleEditConfig(config)}
                />
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteFtpConfig(config.id)}
                />
              </div>
            </div>
          </div>
        ))}
        <Button
          type="dashed"
          block
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingConfig(null);
            form.resetFields();
            setShowFtpList(false);
            setIsModalVisible(true);
          }}
        >
          Add New Configuration
        </Button>
      </div>
    </Modal>
  );

  // Add function to clear logs
  const handleClearLogs = async () => {
    try {
      await api.delete(`${API_BASE_URL}/logs`);
      message.success('Logs cleared successfully');
      setLogs([]);
    } catch (error) {
      message.error('Failed to clear logs');
    }
  };

  return (
    <div className="h-[calc(99vh-32px)] w-full bg-gradient-to-br from-gray-50 to-white">
      <div className="h-full flex flex-col">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                FTP Connection Monitor
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                Monitor and manage your FTP connections in real-time
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className={`ftp-status ${activeFtpConfigs.size > 0 ? 'connected' : 'disconnected'} px-4 py-2`}>
                <Badge
                  status={activeFtpConfigs.size > 0 ? 'success' : 'error'}
                  text={`FTP Status: ${activeFtpConfigs.size > 0 ? 'CONNECTED' : 'DISCONNECTED'} (${activeFtpConfigs.size} active)`}
                  className="text-sm font-medium"
                />
              </div>
              <Button
                icon={<BarChartOutlined />}
                onClick={() => setShowStats(true)}
                className="btn-primary h-10 rounded-lg font-medium flex items-center gap-2 px-4"
              >
                Statistics
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => setShowLogHistory(true)}
                className="btn-success h-10 rounded-lg font-medium flex items-center gap-2 px-4"
              >
                History
              </Button>
              <Button
                icon={<SettingOutlined />}
                onClick={() => setShowFtpList(true)}
                className="btn-warning h-10 rounded-lg font-medium flex items-center gap-2 px-4"
              >
                Manage FTP
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-auto">
          <Card className="shadow-sm">
            {error && (
              <Alert
                message="Error"
                description={error}
                type="error"
                showIcon
                style={{ marginBottom: '16px' }}
              />
            )}

            <div className="w-full h-[calc(100vh-300px)] flex flex-col bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
              <div className="w-full h-full overflow-auto custom-scrollbar">
                <DataEditor
                  {...cellProps}
                  ref={gridRef}
                  columns={columns}
                  getCellContent={getData}
                  rows={logs.length}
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
              </div>
            </div>
          </Card>
        </div>

        {/* Add Connection Modal */}
        <Modal
          title="Add FTP Connection"
          open={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
            setSelectedPort(null);
          }}
          footer={null}
          className="rounded-xl overflow-hidden"
        >
          <Form
            form={form}
            onFinish={handleAddConnection}
            layout="vertical"
            initialValues={{ port: 21 }}
          >
            <Form.Item
              name="name"
              label="Connection Name"
              rules={[{ required: true, message: 'Please input connection name!' }]}
            >
              <Input placeholder="Enter connection name" />
            </Form.Item>

            <Form.Item
              name="host"
              label="Host"
              rules={[{ required: true, message: 'Please input host!' }]}
            >
              <Input placeholder="Enter host address" />
            </Form.Item>

            <Form.Item
              name="port"
              label="Port"
              rules={[
                { required: true, message: 'Please input port!' },
                { 
                  validator: (_, value) => {
                    if (!value) {
                      return Promise.reject('Please input port!');
                    }
                    const port = Number(value);
                    if (isNaN(port)) {
                      return Promise.reject('Port must be a number!');
                    }
                    if (port < 1 || port > 65535) {
                      return Promise.reject('Port must be between 1 and 65535');
                    }
                    return Promise.resolve();
                  }
                }
              ]}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space wrap>
                  {COMMON_PORTS.map(port => (
                    <Button
                      key={port.value}
                      type={selectedPort === port.value ? 'primary' : 'default'}
                      onClick={() => handlePortChange(port.value)}
                    >
                      {port.label}
                    </Button>
                  ))}
                </Space>
                <InputNumber
                  style={{ width: '100%' }}
                  min={1}
                  max={65535}
                  placeholder="Or enter custom port (1-65535)"
                  onChange={handleCustomPortChange}
                  addonBefore="Port"
                  controls={false}
                />
              </Space>
            </Form.Item>

            <Form.Item
              name="username"
              label="Username"
              rules={[{ required: true, message: 'Please input username!' }]}
            >
              <Input placeholder="Enter username" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please input password!' }]}
            >
              <Input.Password placeholder="Enter password" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                Add Connection
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        {/* Stats Modal */}
        <StatsModal />

        {/* Log History Modal */}
        <LogHistoryModal />

        {/* Add FTP Configs List Modal */}
        <FtpConfigsListModal />

        {/* Custom Styles */}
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

          .modern-grid .gdg-header-menu {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
          }

          .modern-grid .gdg-header-menu-item {
            padding: 8px 12px;
            font-size: 13px;
            color: #1e293b;
          }

          .modern-grid .gdg-header-menu-item:hover {
            background: #f1f5f9;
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

          .modern-table .ant-table-thead > tr > th {
            background: #f8fafc;
            color: #1e293b;
            font-weight: 600;
            font-size: 13px;
            border-bottom: 1px solid #e2e8f0;
          }

          .modern-table .ant-table-tbody > tr > td {
            padding: 12px 16px;
            font-size: 13px;
            border-bottom: 1px solid #e2e8f0;
          }

          .modern-table .ant-table-tbody > tr:hover > td {
            background: #f1f5f9;
          }

          .btn-primary {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            border: none;
            color: white;
          }

          .btn-primary:hover {
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
          }

          .btn-success {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            border: none;
            color: white;
          }

          .btn-success:hover {
            background: linear-gradient(135deg, #059669 0%, #047857 100%);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
          }

          .btn-warning {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            border: none;
            color: white;
          }

          .btn-warning:hover {
            background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(217, 158, 11, 0.2);
          }

          .ftp-status {
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
          }

          .ftp-status.connected {
            background: rgba(16, 185, 129, 0.1);
            color: #059669;
            border: 1px solid rgba(16, 185, 129, 0.2);
          }

          .ftp-status.disconnected {
            background: rgba(239, 68, 68, 0.1);
            color: #dc2626;
            border: 1px solid rgba(239, 68, 68, 0.2);
          }

          .ftp-status:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }

          @media (max-width: 768px) {
            .header-actions {
              flex-direction: column;
              gap: 1rem;
            }

            .header-actions > * {
              width: 100%;
            }
          }
        `}</style>
      </div>
    </div>
  );
};

export default FtpConnect;
