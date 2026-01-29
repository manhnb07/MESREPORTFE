import React, { useState, useEffect, useRef } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Progress, 
  Table, 
  Space, 
  Typography, 
  Tag, 
  Input, 
  Select, 
  Button, 
  Modal, 
  notification,
  Tooltip,
  Badge,
  Switch,
  DatePicker,
  Menu,
  Dropdown,
  message
} from 'antd';
import { Line, Area } from '@ant-design/plots';
import { 
  DesktopOutlined, 
  DashboardOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  DisconnectOutlined,
  SyncOutlined,
  SearchOutlined,
  ReloadOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
  DownloadOutlined,
  HistoryOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  MoreOutlined
} from '@ant-design/icons';
import styled from 'styled-components';
import io from 'socket.io-client';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { HOST_API_SERVER } from 'services/config';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

const StyledCard = styled(Card)`
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  .ant-card-head {
    border-bottom: 1px solid #f0f0f0;
  }
`;

const ServerMonitor = () => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [serverData, setServerData] = useState({
    cpu: 45,
    ram: 60,
    servers: [
      { 
        id: 1, 
        name: 'Máy chủ Sản xuất', 
        status: 'active', 
        connection: 'connected',
        cpu: 45, 
        ram: 60,
        ip: '192.168.1.100',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      },
      { 
        id: 2, 
        name: 'Máy chủ Staging', 
        status: 'active', 
        connection: 'connected',
        cpu: 30, 
        ram: 45,
        ip: '192.168.1.101',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      },
      { 
        id: 3, 
        name: 'Máy chủ Development', 
        status: 'warning', 
        connection: 'connected',
        cpu: 75, 
        ram: 80,
        ip: '192.168.1.102',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      },
      { 
        id: 4, 
        name: 'Máy chủ Backup', 
        status: 'active', 
        connection: 'disconnected',
        cpu: 20, 
        ram: 35,
        ip: '192.168.1.103',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      },
      { 
        id: 5, 
        name: 'Máy chủ Database', 
        status: 'active', 
        connection: 'connected',
        cpu: 65, 
        ram: 70,
        ip: '192.168.1.104',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      },
      { 
        id: 6, 
        name: 'Máy chủ Cache', 
        status: 'warning', 
        connection: 'connecting',
        cpu: 55, 
        ram: 65,
        ip: '192.168.1.105',
        history: Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      }
    ],
    history: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      cpu: Math.floor(Math.random() * 100),
      ram: Math.floor(Math.random() * 100),
    })),
  });

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [connectionFilter, setConnectionFilter] = useState('all');
  const [selectedServer, setSelectedServer] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [realtimeMode, setRealtimeMode] = useState(false);
  const [dateRange, setDateRange] = useState(null);
  const [storedHistory, setStoredHistory] = useState([]);
  const realtimeChartRef = useRef(null);

  // Lưu lịch sử dữ liệu
  useEffect(() => {
    const saveHistory = () => {
      const timestamp = new Date().toISOString();
      const historyEntry = {
        timestamp,
        data: serverData.servers.map(server => ({
          id: server.id,
          name: server.name,
          cpu: server.cpu,
          ram: server.ram,
          status: server.status,
          connection: server.connection
        }))
      };
      setStoredHistory(prev => [...prev, historyEntry]);
      // Lưu vào localStorage
      localStorage.setItem('serverHistory', JSON.stringify([...storedHistory, historyEntry]));
    };

    if (realtimeMode) {
      const interval = setInterval(saveHistory, 60000); // Lưu mỗi phút
      return () => clearInterval(interval);
    }
  }, [realtimeMode, serverData]);

  // Tải lịch sử đã lưu
  useEffect(() => {
    const savedHistory = localStorage.getItem('serverHistory');
    if (savedHistory) {
      setStoredHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Cấu hình biểu đồ thời gian thực với validation
  const realtimeChartConfig = {
    data: [],
    xField: 'time',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
    slider: {
      start: 0.8,
      end: 1,
    },
    xAxis: {
      type: 'time',
      tickCount: 5,
    },
    yAxis: {
      label: {
        formatter: (v) => `${v}%`,
      },
    },
    height: 300, // Thêm height cố định
    width: '100%', // Thêm width
  };

  // Validate và clean chart data
  const getValidChartData = (data) => {
    if (!Array.isArray(data)) return [];
    
    return data.map(item => ({
      ...item,
      value: isNaN(item.value) ? 0 : Math.max(0, Math.min(100, item.value)), // Đảm bảo value trong khoảng 0-100
      time: item.time || new Date().toISOString(),
      type: item.type || 'Unknown'
    })).filter(item => item.value !== null && item.value !== undefined); // Lọc bỏ null/undefined
  };

  // Safe chart render function
  const renderChart = (ChartComponent, config, data) => {
    try {
      const validData = getValidChartData(data);
      if (validData.length === 0) {
        return (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <div className="text-2xl mb-2">📊</div>
              <p>Không có dữ liệu để hiển thị</p>
            </div>
          </div>
        );
      }
      
      return <ChartComponent {...config} data={validData} />;
    } catch (error) {
      console.error('Chart render error:', error);
      return (
        <div className="flex items-center justify-center h-64 text-red-500">
          <div className="text-center">
            <div className="text-2xl mb-2">❌</div>
            <p>Lỗi hiển thị biểu đồ</p>
            <p className="text-sm text-gray-500">{error.message}</p>
          </div>
        </div>
      );
    }
  };

  // Xuất báo cáo Excel
  const exportToExcel = () => {
    const data = serverData.servers.map(server => ({
      'Tên máy chủ': server.name,
      'IP': server.ip,
      'Trạng thái': server.status === 'active' ? 'Hoạt động' : 'Cảnh báo',
      'Kết nối': server.connection,
      'CPU (%)': server.cpu,
      'RAM (%)': server.ram,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo máy chủ');
    XLSX.writeFile(wb, 'bao-cao-may-chu.xlsx');
  };

  // Xuất báo cáo PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Tiêu đề
    doc.setFontSize(16);
    doc.text('Báo cáo giám sát máy chủ', 14, 15);
    
    // Thời gian
    doc.setFontSize(10);
    doc.text(`Thời gian: ${new Date().toLocaleString()}`, 14, 25);
    
    // Bảng dữ liệu
    const tableData = serverData.servers.map(server => [
      server.name,
      server.ip,
      server.status === 'active' ? 'Hoạt động' : 'Cảnh báo',
      server.connection,
      `${server.cpu}%`,
      `${server.ram}%`
    ]);

    doc.autoTable({
      head: [['Tên máy chủ', 'IP', 'Trạng thái', 'Kết nối', 'CPU', 'RAM']],
      body: tableData,
      startY: 35,
    });

    doc.save('bao-cao-may-chu.pdf');
  };

  // Menu xuất báo cáo
  const exportMenu = (
    <Menu>
      <Menu.Item key="excel" icon={<FileExcelOutlined />} onClick={exportToExcel}>
        Xuất Excel
      </Menu.Item>
      <Menu.Item key="pdf" icon={<FilePdfOutlined />} onClick={exportToPDF}>
        Xuất PDF
      </Menu.Item>
    </Menu>
  );

  // Kết nối WebSocket
  useEffect(() => {
    const newSocket = io(HOST_API_SERVER); // Backend WebSocket server

    newSocket.on('connect', () => {
      setIsConnected(true);
      notification.success({
        message: 'Kết nối thành công',
        description: 'Đã kết nối với server giám sát',
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      notification.error({
        message: 'Mất kết nối',
        description: 'Đã mất kết nối với server giám sát',
      });
    });

    newSocket.on('serverUpdate', (data) => {
      if (realtimeMode) {
        setServerData(prevData => ({
          ...prevData,
          servers: prevData.servers.map(server => {
            const updatedServer = data.find(s => s.id === server.id);
            if (updatedServer) {
              return {
                ...server,
                ...updatedServer,
                history: [
                  ...server.history.slice(1),
                  {
                    time: new Date().toLocaleTimeString(),
                    cpu: updatedServer.cpu,
                    ram: updatedServer.ram,
                  }
                ]
              };
            }
            return server;
          })
        }));
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [realtimeMode]);

  // Tự động làm mới dữ liệu
  useEffect(() => {
    let interval;
    if (autoRefresh && !realtimeMode) {
      interval = setInterval(() => {
        refreshData();
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, realtimeMode]);

  // Kiểm tra và hiển thị thông báo khi có sự cố
  useEffect(() => {
    serverData.servers.forEach(server => {
      if (server.cpu > 80 || server.ram > 80) {
        notification.warning({
          message: 'Cảnh báo tài nguyên',
          description: `Máy chủ ${server.name} đang sử dụng quá nhiều tài nguyên (CPU: ${server.cpu}%, RAM: ${server.ram}%)`,
          duration: 5,
        });
      }
      if (server.connection === 'disconnected') {
        notification.error({
          message: 'Mất kết nối',
          description: `Máy chủ ${server.name} đã mất kết nối`,
          duration: 5,
        });
      }
    });
  }, [serverData]);

  const refreshData = () => {
    if (socket && isConnected) {
      socket.emit('requestUpdate');
    } else {
      // Fallback to mock data if not connected
      setServerData(prevData => ({
        ...prevData,
        servers: prevData.servers.map(server => ({
          ...server,
          cpu: Math.floor(Math.random() * 100),
          ram: Math.floor(Math.random() * 100),
        }))
      }));
    }
  };

  const getConnectionStatus = (status) => {
    switch(status) {
      case 'connected':
        return <Tag icon={<CheckCircleOutlined />} color="success">Đã kết nối</Tag>;
      case 'disconnected':
        return <Tag icon={<DisconnectOutlined />} color="error">Mất kết nối</Tag>;
      case 'connecting':
        return <Tag icon={<SyncOutlined spin />} color="processing">Đang kết nối</Tag>;
      default:
        return <Tag color="default">Không xác định</Tag>;
    }
  };

  const columns = [
    {
      title: 'Tên máy chủ',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <a onClick={() => {
            setSelectedServer(record);
            setIsModalVisible(true);
          }}>
            {text}
          </a>
          {record.cpu > 80 || record.ram > 80 ? (
            <Tooltip title="Cảnh báo: Sử dụng tài nguyên cao">
              <WarningOutlined style={{ color: '#faad14' }} />
            </Tooltip>
          ) : null}
        </Space>
      ),
    },
    {
      title: 'Địa chỉ IP',
      dataIndex: 'ip',
      key: 'ip',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Space>
          {status === 'active' ? (
            <CheckCircleOutlined style={{ color: '#52c41a' }} />
          ) : (
            <AlertOutlined style={{ color: '#faad14' }} />
          )}
          {status === 'active' ? 'Hoạt động' : 'Cảnh báo'}
        </Space>
      ),
    },
    {
      title: 'Kết nối',
      dataIndex: 'connection',
      key: 'connection',
      render: (connection) => getConnectionStatus(connection),
    },
    {
      title: 'Sử dụng CPU',
      dataIndex: 'cpu',
      key: 'cpu',
      render: (cpu) => (
        <Progress 
          percent={cpu} 
          size="small" 
          status={cpu > 80 ? 'exception' : 'normal'}
        />
      ),
    },
    {
      title: 'Sử dụng RAM',
      dataIndex: 'ram',
      key: 'ram',
      render: (ram) => (
        <Progress 
          percent={ram} 
          size="small" 
          status={ram > 80 ? 'exception' : 'normal'}
        />
      ),
    },
  ];

  const filteredServers = serverData.servers.filter(server => {
    const matchesSearch = server.name.toLowerCase().includes(searchText.toLowerCase()) ||
                         server.ip.includes(searchText);
    const matchesStatus = statusFilter === 'all' || server.status === statusFilter;
    const matchesConnection = connectionFilter === 'all' || server.connection === connectionFilter;
    return matchesSearch && matchesStatus && matchesConnection;
  });

  const chartConfig = {
    data: serverData.history || [],
    xField: 'time',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
    height: 300, // Thêm height cố định
    width: '100%', // Thêm width
  };

  const serverDetailConfig = {
    data: selectedServer?.history || [],
    xField: 'time',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
    height: 300, // Thêm height cố định
    width: '100%', // Thêm width
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <DashboardOutlined /> Bảng Giám Sát Máy Chủ
        <Space style={{ marginLeft: '16px' }}>
          <Tag color={isConnected ? 'success' : 'error'}>
            {isConnected ? 'Đã kết nối' : 'Mất kết nối'}
          </Tag>
          <Switch
            checkedChildren={<ThunderboltOutlined />}
            unCheckedChildren={<SyncOutlined />}
            checked={realtimeMode}
            onChange={setRealtimeMode}
          />
          <span>{realtimeMode ? 'Chế độ realtime' : 'Chế độ thủ công'}</span>
          <Dropdown overlay={exportMenu}>
            <Button icon={<DownloadOutlined />}>
              Xuất báo cáo
            </Button>
          </Dropdown>
        </Space>
      </Title>

      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={8}>
          <Search
            placeholder="Tìm kiếm theo tên hoặc IP"
            allowClear
            enterButton={<SearchOutlined />}
            onChange={e => setSearchText(e.target.value)}
          />
        </Col>
        <Col span={4}>
          <Select
            style={{ width: '100%' }}
            placeholder="Lọc theo trạng thái"
            onChange={value => setStatusFilter(value)}
          >
            <Option value="all">Tất cả trạng thái</Option>
            <Option value="active">Hoạt động</Option>
            <Option value="warning">Cảnh báo</Option>
          </Select>
        </Col>
        <Col span={4}>
          <Select
            style={{ width: '100%' }}
            placeholder="Lọc theo kết nối"
            onChange={value => setConnectionFilter(value)}
          >
            <Option value="all">Tất cả kết nối</Option>
            <Option value="connected">Đã kết nối</Option>
            <Option value="disconnected">Mất kết nối</Option>
            <Option value="connecting">Đang kết nối</Option>
          </Select>
        </Col>
        <Col span={8}>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={refreshData}
            >
              Làm mới
            </Button>
            <Button 
              type={autoRefresh ? 'primary' : 'default'}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? 'Tắt tự động làm mới' : 'Bật tự động làm mới'}
            </Button>
            <RangePicker
              onChange={setDateRange}
              showTime
            />
          </Space>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={8}>
          <StyledCard>
            <Statistic
              title="Tổng sử dụng CPU"
              value={serverData.cpu}
              suffix="%"
              prefix={<DesktopOutlined />}
            />
            <Progress percent={serverData.cpu} status={serverData.cpu > 80 ? 'exception' : 'normal'} />
          </StyledCard>
        </Col>
        <Col span={8}>
          <StyledCard>
            <Statistic
              title="Tổng sử dụng RAM"
              value={serverData.ram}
              suffix="%"
              prefix={<DesktopOutlined />}
            />
            <Progress percent={serverData.ram} status={serverData.ram > 80 ? 'exception' : 'normal'} />
          </StyledCard>
        </Col>
        <Col span={8}>
          <StyledCard>
            <Statistic
              title="Máy chủ đang hoạt động"
              value={serverData.servers.filter(s => s.status === 'active').length}
              suffix={`/ ${serverData.servers.length}`}
              prefix={<CheckCircleOutlined />}
            />
          </StyledCard>
        </Col>
      </Row>

      <Row style={{ marginTop: '24px' }}>
        <Col span={24}>
          <StyledCard title="Lịch sử sử dụng tài nguyên">
            {renderChart(Line, chartConfig, serverData.history)}
          </StyledCard>
        </Col>
      </Row>

      <Row style={{ marginTop: '24px' }}>
        <Col span={24}>
          <StyledCard title="Trạng thái máy chủ">
            <Table
              columns={columns}
              dataSource={filteredServers}
              rowKey="id"
              pagination={false}
            />
          </StyledCard>
        </Col>
      </Row>

      <Row style={{ marginTop: '24px' }}>
        <Col span={24}>
          <StyledCard title="Biểu đồ thời gian thực">
            {renderChart(Area, realtimeChartConfig, serverData.servers.flatMap(server => [
                {
                  time: new Date().toISOString(),
                  value: server.cpu || 0,
                  type: `${server.name} - CPU`,
                },
                {
                  time: new Date().toISOString(),
                  value: server.ram || 0,
                  type: `${server.name} - RAM`,
                },
              ]))}
          </StyledCard>
        </Col>
      </Row>

      <Modal
        title={`Chi tiết máy chủ: ${selectedServer?.name}`}
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedServer && (
          <>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card title="Thông tin cơ bản">
                  <p><strong>IP:</strong> {selectedServer.ip}</p>
                  <p><strong>Trạng thái:</strong> {selectedServer.status === 'active' ? 'Hoạt động' : 'Cảnh báo'}</p>
                  <p><strong>Kết nối:</strong> {selectedServer.connection}</p>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Tài nguyên hiện tại">
                  <Progress percent={selectedServer.cpu} status={selectedServer.cpu > 80 ? 'exception' : 'normal'}>
                    CPU: {selectedServer.cpu}%
                  </Progress>
                  <Progress percent={selectedServer.ram} status={selectedServer.ram > 80 ? 'exception' : 'normal'}>
                    RAM: {selectedServer.ram}%
                  </Progress>
                </Card>
              </Col>
            </Row>
            <Card title="Lịch sử sử dụng tài nguyên" style={{ marginTop: '16px' }}>
              {renderChart(Line, serverDetailConfig, [
                  ...selectedServer.history.map(item => ({ ...item, type: 'CPU', value: item.cpu })),
                  ...selectedServer.history.map(item => ({ ...item, type: 'RAM', value: item.ram })),
                ])}
            </Card>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ServerMonitor;
