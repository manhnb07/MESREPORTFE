import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  Modal, 
  Button, 
  Typography, 
  Tag, 
  Space, 
  Input, 
  Select, 
  DatePicker, 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Divider, 
  Tooltip, 
  Badge,
  Empty,
  Spin,
  message
} from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  DownloadOutlined, 
  ClearOutlined, 
  ReloadOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import moment from 'moment';
import axios from 'axios';
import LogTable from '../Table/LogTable';
import { HOST_API_SERVER } from 'services/config';

const API_BASE_URL = HOST_API_SERVER;

const { Search } = Input;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text, Title } = Typography;

const SeachLog = ({ 
  visible, 
  onClose, 
  onClearAll
}) => {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState(null);
  const [sortBy, setSortBy] = useState('newest');
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [apiLogs, setApiLogs] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, success: 0, error: 0, successRate: 0 });
  
  // LogTable states
  const [logTableSelection, setLogTableSelection] = useState(undefined);
  const [logTableShowSearch, setLogTableShowSearch] = useState(false);
  const [logTableEditedRows, setLogTableEditedRows] = useState([]);
  const [logTableOpenHelp, setLogTableOpenHelp] = useState(false);
  const [logTableOnSelectRow, setLogTableOnSelectRow] = useState(null);
  const [logTableCols, setLogTableCols] = useState([]);

  // Default columns for LogTable
  const logTableDefaultCols = useMemo(() => [
    { title: 'Status', id: 'status', kind: 'Text', width: 120, visible: true, readonly: true, hasMenu: true },
    { title: 'File Name', id: 'fileName', kind: 'Text', width: 200, visible: true, readonly: true, hasMenu: true },
    { title: 'Connection', id: 'connection', kind: 'Text', width: 150, visible: true, readonly: true, hasMenu: true },
    { title: 'LOT', id: 'lot', kind: 'Text', width: 80, visible: true, readonly: true, hasMenu: true },
    { title: 'MODEL', id: 'model', kind: 'Text', width: 80, visible: true, readonly: true, hasMenu: true },
    { title: 'CUSTOMER', id: 'customerCode', kind: 'Text', width: 100, visible: true, readonly: true, hasMenu: true },
    { title: 'PCB Count', id: 'pcbCount', kind: 'Number', width: 80, visible: true, readonly: true, hasMenu: true },
    { title: 'QR Count', id: 'qrCount', kind: 'Number', width: 80, visible: true, readonly: true, hasMenu: true },
    { title: 'Timestamp', id: 'timestamp', kind: 'Text', width: 150, visible: true, readonly: true, hasMenu: true },
    { title: 'Message', id: 'message', kind: 'Text', width: 450, visible: true, readonly: true, hasMenu: true }
  ], []);

  // Initialize LogTable columns
  useEffect(() => {
    if (logTableCols.length === 0) {
      setLogTableCols(logTableDefaultCols);
    }
  }, [logTableDefaultCols, logTableCols.length]);

  // Load logs from API
  const loadLogsFromAPI = useCallback(async () => {
    try {
      setApiLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/processing-logs`);
      if (response.data.success) {
        setApiLogs(response.data.data);
      }
    } catch (error) {
      console.error('Error loading logs from API:', error);
      message.error('Failed to load logs from server');
    } finally {
      setApiLoading(false);
    }
  }, []);

  // Load statistics from API
  const loadStatsFromAPI = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/processing-logs/statistics`);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  }, []);

  // Search logs via API
  const searchLogsFromAPI = useCallback(async (filters) => {
    try {
      setApiLoading(true);
      const response = await axios.post(`${API_BASE_URL}/api/processing-logs/search`, filters);
      if (response.data.success) {
        setApiLogs(response.data.data);
      }
    } catch (error) {
      console.error('Error searching logs:', error);
      message.error('Failed to search logs');
    } finally {
      setApiLoading(false);
    }
  }, []);

  // Load logs when modal opens
  useEffect(() => {
    if (visible) {
      loadLogsFromAPI();
      loadStatsFromAPI();
    }
  }, [visible, loadLogsFromAPI, loadStatsFromAPI]);

  // Use API logs
  const allLogs = apiLogs;

  // Filter and search logs
  const filteredLogs = useMemo(() => {
    let filtered = [...allLogs];

    // Search filter
    if (searchText) {
      filtered = filtered.filter(log => 
        log.fileName?.toLowerCase().includes(searchText.toLowerCase()) ||
        log.lot?.toLowerCase().includes(searchText.toLowerCase()) ||
        log.model?.toLowerCase().includes(searchText.toLowerCase()) ||
        log.customerCode?.toLowerCase().includes(searchText.toLowerCase()) ||
        log.message?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(log => 
        statusFilter === 'success' ? log.ok : !log.ok
      );
    }

    // Date range filter
    if (dateRange && dateRange.length === 2) {
      const [start, end] = dateRange;
      filtered = filtered.filter(log => {
        if (!log.timestamp) return false;
        const logDate = moment(log.timestamp);
        return logDate.isBetween(start, end, 'day', '[]');
      });
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.timestamp || 0) - new Date(a.timestamp || 0);
      } else if (sortBy === 'oldest') {
        return new Date(a.timestamp || 0) - new Date(b.timestamp || 0);
      } else if (sortBy === 'filename') {
        return (a.fileName || '').localeCompare(b.fileName || '');
      }
      return 0;
    });

    return filtered;
  }, [allLogs, searchText, statusFilter, dateRange, sortBy]);

  // Format logs for LogTable
  const formattedLogs = useMemo(() => {
    return filteredLogs.map(log => ({
      status: log.ok ? 'SUCCESS' : 'ERROR',
      fileName: log.fileName || '',
      connection: log.connection || '',
      lot: log.lot || '',
      model: log.model || '',
      customerCode: log.customerCode || '',
      pcbCount: log.pcbCount || 0,
      qrCount: log.qrCount || 0,
      timestamp: log.timestamp ? moment(log.timestamp).format('YYYY-MM-DD HH:mm:ss') : '',
      message: log.message || ''
    }));
  }, [filteredLogs]);

  // Handle log selection
  const handleLogSelect = useCallback((logId, selected) => {
    if (selected) {
      setSelectedLogs(prev => [...prev, logId]);
    } else {
      setSelectedLogs(prev => prev.filter(id => id !== logId));
    }
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedLogs.length === formattedLogs.length) {
      setSelectedLogs([]);
    } else {
      setSelectedLogs(formattedLogs.map((_, index) => index));
    }
  }, [formattedLogs, selectedLogs.length]);

  // Export selected logs
  const handleExport = useCallback(() => {
    if (selectedLogs.length === 0) {
      message.warning('Please select logs to export');
      return;
    }

    const selectedLogData = selectedLogs.map(index => formattedLogs[index]);
    const exportData = selectedLogData.map(log => ({
      status: log.status,
      fileName: log.fileName,
      connection: log.connection,
      lot: log.lot,
      model: log.model,
      customerCode: log.customerCode,
      pcbCount: log.pcbCount,
      qrCount: log.qrCount,
      timestamp: log.timestamp,
      message: log.message
    }));

    // Create CSV content
    const headers = Object.keys(exportData[0]);
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `processing_logs_${moment().format('YYYY-MM-DD_HH-mm-ss')}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    message.success(`Exported ${selectedLogs.length} logs`);
  }, [selectedLogs, formattedLogs]);

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setSearchText('');
    setStatusFilter('all');
    setDateRange(null);
    setSortBy('newest');
    setSelectedLogs([]);
  }, []);

  // Clear all logs via API
  const handleClearAllLogs = useCallback(async () => {
    try {
      setApiLoading(true);
      const response = await axios.delete(`${API_BASE_URL}/api/processing-logs`);
      if (response.data.success) {
        setApiLogs([]);
        setStats({ total: 0, success: 0, error: 0, successRate: 0 });
        message.success('All logs cleared successfully');
        if (onClearAll) onClearAll();
      } else {
        message.error('Failed to clear logs');
      }
    } catch (error) {
      console.error('Error clearing logs:', error);
      message.error('Failed to clear logs');
    } finally {
      setApiLoading(false);
    }
  }, [onClearAll]);

  // Refresh logs
  const handleRefresh = useCallback(async () => {
    await loadLogsFromAPI();
    await loadStatsFromAPI();
    message.success('Logs refreshed successfully');
  }, [loadLogsFromAPI, loadStatsFromAPI]);

  return (
    <Modal
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',marginTop: 15 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <InfoCircleOutlined style={{ color: '#1890ff', fontSize: 20 }} />
            <div>
              <Title level={4} style={{ margin: 0, color: '#262626' }}>
                Processing Logs
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                View and manage all processing logs
              </Text>
            </div>
          </div>
          <Badge count={stats.total} style={{ backgroundColor: '#52c41a' }}>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleRefresh}
              loading={apiLoading}
              size="small"
            >
              Refresh
            </Button>
          </Badge>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={1600}
      style={{ top: 60 }}
      styles={{ body: { padding: 0, maxHeight: '80vh' } }}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
        // <Button 
        //   key="clear" 
        //   icon={<ClearOutlined />} 
        //   onClick={handleClearAllLogs}
        //   loading={apiLoading}
        //   danger
        // >
        //   Clear All Logs
        // </Button>,
        <Button 
          key="export" 
          type="primary" 
          icon={<DownloadOutlined />} 
          onClick={handleExport}
          disabled={selectedLogs.length === 0}
        >
          Export Selected ({selectedLogs.length})
        </Button>
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: '70vh' }}>
        {/* Statistics Cards */}
        <div style={{ padding: 16, background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
          <Row gutter={16}>
            <Col span={6}>
              <Card size="small" style={{ textAlign: 'center' }}>
                <Statistic 
                  title="Total Logs" 
                  value={stats.total} 
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" style={{ textAlign: 'center' }}>
                <Statistic 
                  title="Success" 
                  value={stats.success} 
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" style={{ textAlign: 'center' }}>
                <Statistic 
                  title="Errors" 
                  value={stats.error} 
                  valueStyle={{ color: '#ff4d4f' }}
                  prefix={<CloseCircleOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small" style={{ textAlign: 'center' }}>
                <Statistic 
                  title="Success Rate" 
                  value={stats.successRate} 
                  suffix="%" 
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>
        </div>

        {/* Filters and Search */}
        <div style={{ padding: 16, background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} sm={8} md={6}>
              <Search
                placeholder="Search logs..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
                style={{ width: '100%' }}
              />
            </Col>
            <Col xs={12} sm={4} md={3}>
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: '100%' }}
                placeholder="Status"
              >
                <Option value="all">All Status</Option>
                <Option value="success">Success Only</Option>
                <Option value="error">Error Only</Option>
              </Select>
            </Col>
            <Col xs={12} sm={4} md={3}>
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: '100%' }}
                placeholder="Sort By"
              >
                <Option value="newest">Newest First</Option>
                <Option value="oldest">Oldest First</Option>
                <Option value="filename">File Name</Option>
              </Select>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                style={{ width: '100%' }}
                placeholder={['Start Date', 'End Date']}
                format="YYYY-MM-DD"
              />
            </Col>
            <Col xs={24} sm={24} md={6}>
              <Space>
                <Button 
                  icon={<FilterOutlined />} 
                  onClick={handleClearFilters}
                  size="small"
                >
                  Clear Filters
                </Button>
                <Button 
                  onClick={handleSelectAll}
                  size="small"
                >
                  {selectedLogs.length === filteredLogs.length ? 'Deselect All' : 'Select All'}
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        {/* Logs Table */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {apiLoading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <Spin size="large" />
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">Loading logs...</Text>
              </div>
            </div>
          ) : formattedLogs.length > 0 ? (
            <div style={{ flex: 1, height: '100%' }}>
              <LogTable
                setSelection={setLogTableSelection}
                selection={logTableSelection}
                setShowSearch={setLogTableShowSearch}
                onCellClicked={() => {}}
                showSearch={logTableShowSearch}
                setEditedRows={setLogTableEditedRows}
                setOnSelectRow={setLogTableOnSelectRow}
                setOpenHelp={setLogTableOpenHelp}
                openHelp={logTableOpenHelp}
                setGridData={() => {}}
                gridData={formattedLogs}
                handleRestSheet={() => {}}
                numRows={formattedLogs.length}
                handleRowAppend={() => {}}
                setCols={setLogTableCols}
                cols={logTableCols}
                defaultCols={logTableDefaultCols}
                canEdit={false}
                onLoadMore={null}
              />
            </div>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <Text type="secondary">No logs found</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {searchText || statusFilter !== 'all' || dateRange ? 'Try adjusting your filters' : 'Run some operations to generate logs'}
                  </Text>
                </div>
              }
            />
          )}
        </div>
      </div>
    </Modal>
  );
};

export default SeachLog;
