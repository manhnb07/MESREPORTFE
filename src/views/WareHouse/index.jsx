import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Tabs, 
  Space, 
  Button, 
  Typography, 
  Row, 
  Col,
  Statistic,
  Progress,
  Alert
} from 'antd';
import { 
  DatabaseOutlined, 
  InboxOutlined, 
  ExportOutlined, 
  HistoryOutlined,
  AlertOutlined,
  BarChartOutlined,
  SettingOutlined
} from '@ant-design/icons';

// Import các component con
import MaterialList from './components/MaterialList';
import StockIn from './components/StockIn';
import StockOut from './components/StockOut';
import Inventory from './components/Inventory';
import StockHistory from './components/StockHistory';
import StockAlerts from './components/StockAlerts';
import StockReports from './components/StockReports';
import WarehouseSettings from './components/WarehouseSettings';

const { Title, Text } = Typography;
// const { TabPane } = Tabs; // Deprecated

const WarehouseManagement = () => {
  const [activeTab, setActiveTab] = useState('1');
  const [warehouseStats, setWarehouseStats] = useState({
    totalMaterials: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalValue: 0,
    utilizationRate: 0
  });

  useEffect(() => {
    // Fetch warehouse statistics
    fetchWarehouseStats();
  }, []);

  const fetchWarehouseStats = async () => {
    try {
      // Mock data - replace with actual API call
      const mockStats = {
        totalMaterials: 1250,
        lowStockCount: 23,
        outOfStockCount: 5,
        totalValue: 1250000,
        utilizationRate: 78
      };
      setWarehouseStats(mockStats);
    } catch (error) {
      console.error('Error fetching warehouse stats:', error);
    }
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case '1':
        return <MaterialList />;
      case '2':
        return <StockIn />;
      case '3':
        return <StockOut />;
      case '4':
        return <Inventory />;
      case '5':
        return <StockHistory />;
      case '6':
        return <StockAlerts />;
      case '7':
        return <StockReports />;
      case '8':
        return <WarehouseSettings />;
      default:
        return <MaterialList />;
    }
  };

  return (
    <div style={{ padding: '20px 0px' }}>
      <Row gutter={[12, 12]}>
        <Col span={24}>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <Title level={3} style={{ margin: 0 }}>
              <DatabaseOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              Quản Lý Kho Nguyên Vật Liệu
            </Title>
            <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Hệ thống quản lý kho NVL tích hợp với đầy đủ tính năng theo dõi, nhập xuất và báo cáo
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Thống kê tổng quan
      <Row gutter={[12, 12]} style={{ margin: '1px -5px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <Statistic
              title="Tổng NVL"
              value={warehouseStats.totalMaterials}
              prefix={<InboxOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <Statistic
              title="Sắp hết hàng"
              value={warehouseStats.lowStockCount}
              prefix={<AlertOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <Statistic
              title="Hết hàng"
              value={warehouseStats.outOfStockCount}
              prefix={<AlertOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small" styles={{ body: { padding: 12 } }}>
            <Statistic
              title="Tổng giá trị"
              value={warehouseStats.totalValue}
              prefix="₫"
              formatter={(value) => `${(value / 1000000).toFixed(1)}M`}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row> */}

      {/* Tỷ lệ sử dụng kho */}
      {/* <Row gutter={[12, 12]} style={{ marginBottom: '12px' }}>
        <Col span={24}>
          <Card size="small" title="Tỷ lệ sử dụng kho" styles={{ body: { padding: 12 } }}>
            <Progress
              percent={warehouseStats.utilizationRate}
              status="active"
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
              Kho đang sử dụng {warehouseStats.utilizationRate}% công suất
            </Text>
          </Card>
        </Col>
      </Row> */}

      {/* Cảnh báo
      {warehouseStats.lowStockCount > 0 || warehouseStats.outOfStockCount > 0 ? (
        <Row gutter={[12, 12]} style={{ marginBottom: '12px' }}>
          <Col span={24}>
            <Alert
              message="Cảnh báo tồn kho"
              description={`Có ${warehouseStats.lowStockCount} NVL sắp hết hàng và ${warehouseStats.outOfStockCount} NVL đã hết hàng. Vui lòng kiểm tra và bổ sung.`}
              type="warning"
              showIcon
              action={
                <Button size="small" type="primary">
                  Xem chi tiết
                </Button>
              }
            />
          </Col>
        </Row>
      ) : null} */}

      {/* Tabs chính */}
      <Card size="small" styles={{ body: { padding: 10, marginTop: 0 } }}>
        <Tabs 
          activeKey={activeTab} 
          onChange={handleTabChange}
          type="line"
          size="small"
          destroyInactiveTabPane={false}
          items={[
            { key: '1', label: (<span><InboxOutlined /> Danh sách NVL</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <MaterialList />
              </div>
            )},
            { key: '2', label: (<span><ExportOutlined /> Nhập kho</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <StockIn />
              </div>
            )},
            { key: '3', label: (<span><ExportOutlined /> Xuất kho</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <StockOut />
              </div>
            )},
            { key: '4', label: (<span><BarChartOutlined /> Kiểm kê</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <Inventory />
              </div>
            )},
            { key: '5', label: (<span><HistoryOutlined /> Lịch sử</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <StockHistory />
              </div>
            )},
            { key: '6', label: (<span><AlertOutlined /> Cảnh báo</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <StockAlerts />
              </div>
            )},
            { key: '7', label: (<span><BarChartOutlined /> Báo cáo</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <StockReports />
              </div>
            )},
            { key: '8', label: (<span><SettingOutlined /> Cài đặt</span>), children: (
              <div style={{ marginTop: '-10px', height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <WarehouseSettings />
              </div>
            )},
          ]}
        />
      </Card>
    </div>
  );
};

export default WarehouseManagement;
