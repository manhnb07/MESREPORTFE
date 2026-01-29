import React from 'react';
import { Card, Typography, Tag, Tooltip } from 'antd';
import { WifiOutlined, ReloadOutlined, ApiOutlined, ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const HeaderCard = ({ checkRadioService, runAllTests, loading, autoRefreshStatus, lastRefreshTime }) => {
  const buttonStyle = (gradient) => ({
    background: gradient,
    border: 'none',
    height: '28px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.6 : 1
  });

  const getAutoRefreshIcon = () => {
    switch (autoRefreshStatus) {
      case 'refreshing':
        return <ReloadOutlined className="animate-spin text-blue-500" />;
      case 'success':
        return <CheckCircleOutlined className="text-green-500" />;
      case 'error':
        return <ExclamationCircleOutlined className="text-red-500" />;
      default:
        return <ClockCircleOutlined className="text-gray-400" />;
    }
  };

  const getAutoRefreshText = () => {
    switch (autoRefreshStatus) {
      case 'refreshing':
        return 'Refreshing...';
      case 'success':
        return 'Refreshed';
      case 'error':
        return 'Refresh failed';
      default:
        return 'Auto-refresh every 30s';
    }
  };

  return (
    <Card className="mb-1 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
            <WifiOutlined className="text-white text-xl" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Title level={2} className="!mb-0 !text-gray-800 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Radio Service Monitor
              </Title>
              <Tooltip title={lastRefreshTime ? `Last refresh: ${lastRefreshTime}` : 'No refresh yet'}>
                <Tag 
                  color="blue" 
                  className="flex items-center gap-1 text-xs font-medium"
                  icon={getAutoRefreshIcon()}
                >
                  {getAutoRefreshText()}
                </Tag>
              </Tooltip>
            </div>
            <Text className="text-gray-600 text-sm font-medium">Real-time status monitoring & API health check</Text>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={checkRadioService}
            disabled={loading}
            className="flex items-center gap-1 px-3 py-1 rounded text-white font-medium text-xs shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-1"
            style={buttonStyle('linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)')}
          >
            <ReloadOutlined style={{ fontSize: '12px' }} />
            <span>Refresh Status</span>
          </button>
          
          <button
            onClick={runAllTests}
            disabled={loading}
            className="flex items-center gap-1 px-3 py-1 rounded text-white font-medium text-xs shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            style={buttonStyle('linear-gradient(135deg, #059669 0%, #10b981 100%)')}
          >
            <ApiOutlined style={{ fontSize: '12px' }} />
            <span>Test All APIs</span>
          </button>
        </div>
      </div>
    </Card>
  );
};

export default HeaderCard; 