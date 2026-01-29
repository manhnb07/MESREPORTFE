import React, { useState, useEffect } from 'react';
import { Row, Col, Alert, Typography, Button, Card, Space, Badge } from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  WifiOutlined,
  DatabaseOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  BarChartOutlined,
  ReloadOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { CustomButton } from '../../component/Buttons';
import { HOST_API_SERVER } from 'services/config';

// Import child components
import {
  StatusCard,
  HeaderCard,
  ServiceInfoCard,
  EquipmentInfoCard
} from './components';

const { Text, Title } = Typography;

const TempStatus = () => {
  // State management
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({
    radioService: false,
    database: false,
    lastCheck: null,
    responseTime: null,
    error: null
  });
  const [equipmentData, setEquipmentData] = useState([]);
  const [equipmentLoading, setEquipmentLoading] = useState(false);
  const [autoRefreshStatus, setAutoRefreshStatus] = useState('idle'); // 'idle', 'refreshing', 'success', 'error'
  const [lastRefreshTime, setLastRefreshTime] = useState(null);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);

  const API_BASE_URL = HOST_API_SERVER;
  const RADIO_API_BASE_URL = 'http://192.168.60.118:8010';

  // Fetch equipment data from API
  const fetchEquipmentData = async () => {
    setEquipmentLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/eqptemp/all`, {
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.data?.success && response.data?.data) {
        setEquipmentData(response.data.data);
      } else if (response.data?.data?.length > 0) {
        setEquipmentData(response.data.data);
      } else {
        setEquipmentData([{
          EQUIPMENT_ID: 'EPO_F001',
          IP: '192.168.75.209',
          GWID: '608a1081b168',
          SD1: '-43.14',
          SD2: '0',
          SPEC_UPPER: '-35',
          SPEC_LOW: '-45',
          JUDGEMENT: 'OK',
          TRANS_TIME: new Date().toISOString()
        }]);
      }
    } catch (error) {
      console.error('Error fetching equipment data:', error);
      setEquipmentData([{
        EQUIPMENT_ID: 'EPO_F001',
        IP: '192.168.75.209',
        GWID: '608a1081b168',
        SD1: '-43.14',
        SD2: '0',
        SPEC_UPPER: '-35',
        SPEC_LOW: '-45',
        JUDGEMENT: 'OK',
        TRANS_TIME: new Date().toISOString()
      }]);
    } finally {
      setEquipmentLoading(false);
    }
  };

  // Main business logic - Only check health endpoint
  const checkRadioService = async () => {
    setLoading(true);
    setStatus(prev => ({ ...prev, error: null }));

    try {
      const startTime = Date.now();
      const healthResponse = await axios.get(`${RADIO_API_BASE_URL}/health`, { timeout: 5000 });
      const responseTime = Date.now() - startTime;
      
      if (healthResponse.status === 200 && healthResponse.data.status === 'healthy') {
        setStatus({
          radioService: true,
          database: healthResponse.data.database === 'connected',
          lastCheck: new Date(),
          responseTime,
          error: null
        });
      } else {
        throw new Error('Service is unhealthy');
      }
    } catch (error) {
      console.error('Radio service check failed:', error);
      setStatus({
        radioService: false,
        database: false,
        lastCheck: new Date(),
        responseTime: null,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    await checkRadioService();
    setLoading(false);
  };

  const toggleAutoRefresh = () => {
    setAutoRefreshEnabled(!autoRefreshEnabled);
  };

  // Lifecycle management
  useEffect(() => {
    const initialLoad = async () => {
      await checkRadioService();
      await fetchEquipmentData();
      setLastRefreshTime(new Date().toLocaleTimeString());
    };
    
    initialLoad();
    
    // Auto-refresh every 30 seconds
    const autoRefreshInterval = setInterval(async () => {
      if (!autoRefreshEnabled) return;
      
      setAutoRefreshStatus('refreshing');
      
      try {
        await Promise.all([
          checkRadioService(),
          fetchEquipmentData()
        ]);
        setAutoRefreshStatus('success');
        setLastRefreshTime(new Date().toLocaleTimeString());
        
        // Reset status after 2 seconds
        setTimeout(() => setAutoRefreshStatus('idle'), 2000);
      } catch (error) {
        console.error('Auto-refresh failed:', error);
        setAutoRefreshStatus('error');
        
        // Reset status after 3 seconds
        setTimeout(() => setAutoRefreshStatus('idle'), 3000);
      }
    }, 30000);

    return () => clearInterval(autoRefreshInterval);
  }, [autoRefreshEnabled]);

  // Utility functions
  const getStatusColor = (isOnline) => isOnline ? '#52c41a' : '#ff4d4f';
  const formatResponseTime = (time) => time ? `${time}ms` : 'N/A';
  
  const getPerformanceLevel = (responseTime) => {
    if (!responseTime) return 'unknown';
    if (responseTime < 200) return 'excellent';
    if (responseTime < 500) return 'good';
    if (responseTime < 1000) return 'fair';
    return 'poor';
  };

  const getPerformanceColor = (level) => {
    switch (level) {
      case 'excellent': return '#52c41a';
      case 'good': return '#1890ff';
      case 'fair': return '#faad14';
      case 'poor': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };

  const getAutoRefreshBadge = () => {
    switch (autoRefreshStatus) {
      case 'refreshing':
        return (
          <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 border border-blue-200 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-blue-700 text-xs font-medium">Refreshing...</span>
          </div>
        );
      case 'success':
        return (
          <div className="flex items-center gap-1 px-2 py-1 bg-green-100 border border-green-200 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-green-700 text-xs font-medium">Updated</span>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center gap-1 px-2 py-1 bg-red-100 border border-red-200 rounded-lg">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span className="text-red-700 text-xs font-medium">Error</span>
          </div>
        );
      default:
        return autoRefreshEnabled ? (
          <div className="flex items-center gap-1 px-2 py-1 bg-emerald-100 border border-emerald-200 rounded-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-emerald-700 text-xs font-medium">Auto-refresh ON</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 border border-gray-200 rounded-lg">
            <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
            <span className="text-gray-700 text-xs font-medium">Auto-refresh OFF</span>
          </div>
        );
    }
  };

  // Main render
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Compact Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-3 shadow-md">
        <div className="max-w-1xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <BarChartOutlined className="text-xl" />
              </div>
              <div>
                <Title level={3} className="!text-white !mb-0">
                  Temperature Status Monitor
                </Title>
                <Text className="text-blue-100 text-xs">
                  Real-time equipment monitoring
                </Text>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {getAutoRefreshBadge()}
              <CustomButton
                onClick={toggleAutoRefresh}
                disabled={false}
                variant={autoRefreshEnabled ? "danger" : "success"}
                size="small"
                icon={autoRefreshEnabled ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              >
                {autoRefreshEnabled ? 'Disable' : 'Enable'}
              </CustomButton>
              <CustomButton
                onClick={runAllTests}
                disabled={false}
                loading={loading}
                variant="purple"
                size="small"
                icon={<ReloadOutlined />}
              >
                Refresh
              </CustomButton>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-1xl mx-auto p-2">
        {/* Compact Status Cards */}
        <Row gutter={[6, 6]} className="mb-2">
          <Col xs={12} sm={6}>
            <Card 
              className="h-full border-0 shadow-sm"
              bodyStyle={{ padding: '12px' }}
            >
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-lg ${status.radioService ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-red-400 to-pink-500'}`}>
                  <ThunderboltOutlined className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <Text className="text-gray-500 text-xs font-medium">Service Status</Text>
                  <div className={`text-xs font-bold ${status.radioService ? 'text-green-600' : 'text-red-600'}`}>
                    {status.radioService ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          <Col xs={12} sm={6}>
            <Card 
              className="h-full border-0 shadow-sm"
              bodyStyle={{ padding: '12px' }}
            >
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-lg ${status.database ? 'bg-gradient-to-br from-blue-400 to-cyan-500' : 'bg-gradient-to-br from-red-400 to-pink-500'}`}>
                  <DatabaseOutlined className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <Text className="text-gray-500 text-xs font-medium">Database</Text>
                  <div className={`text-xs font-bold ${status.database ? 'text-blue-600' : 'text-red-600'}`}>
                    {status.database ? 'Connected' : 'Disconnected'}
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          <Col xs={12} sm={6}>
            <Card 
              className="h-full border-0 shadow-sm"
              bodyStyle={{ padding: '12px' }}
            >
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500">
                  <ClockCircleOutlined className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <Text className="text-gray-500 text-xs font-medium">Response Time</Text>
                  <div className="text-xs font-bold text-purple-600">
                    {formatResponseTime(status.responseTime)}
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          <Col xs={12} sm={6}>
            <Card 
              className="h-full border-0 shadow-sm"
              bodyStyle={{ padding: '12px' }}
            >
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-400 to-yellow-500">
                  <GlobalOutlined className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <Text className="text-gray-500 text-xs font-medium">Last Updated</Text>
                  <div className="text-xs font-bold text-orange-600">
                    {status.lastCheck ? status.lastCheck.toLocaleTimeString() : 'Never'}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Compact Error Alert */}
        {status.error && (
          <Alert
            message="Connection Error"
            description={status.error}
            type="error"
            showIcon
            className="mb-3 shadow-sm"
            action={
              <Button size="small" danger onClick={checkRadioService}>
                Retry
              </Button>
            }
          />
        )}

        {/* Compact Main Content */}
        <Row gutter={[12, 12]}>
          <Col xs={24} lg={5}>
            <ServiceInfoCard
              API_BASE_URL={API_BASE_URL}
              RADIO_API_BASE_URL={RADIO_API_BASE_URL}
              status={status}
              getPerformanceLevel={getPerformanceLevel}
              getPerformanceColor={getPerformanceColor}
              formatResponseTime={formatResponseTime}
            />
          </Col>
          <Col xs={24} lg={19}>
            <EquipmentInfoCard 
              equipmentData={equipmentData} 
              loading={equipmentLoading}
            />
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default TempStatus;
