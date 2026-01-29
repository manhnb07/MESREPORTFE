import React from 'react';
import { Card, Typography, Badge } from 'antd';
import { ApiOutlined } from '@ant-design/icons';
import EndpointCard from './EndpointCard';

const { Text } = Typography;

const EndpointsCard = ({ 
  testResults, 
  getEndpointStatus, 
  getPerformanceLevel, 
  getPerformanceColor, 
  formatResponseTime 
}) => {
  return (
    <Card 
      title={
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <ApiOutlined className="text-white text-sm" />
          </div>
          <div>
            <Text strong className="text-gray-800">API Endpoints</Text>
            <Text className="text-xs text-gray-500 block">Real-time endpoint status</Text>
          </div>
          <Badge count={Object.keys(testResults).length} size="small" style={{ backgroundColor: '#52c41a' }} />
        </div>
      }
      size="small"
      className="h-full shadow-lg border-0"
    >
      <div className="space-y-3">
        {Object.entries(testResults).map(([endpoint, result]) => (
          <EndpointCard
            key={endpoint}
            endpoint={endpoint}
            result={result}
            getEndpointStatus={getEndpointStatus}
            getPerformanceLevel={getPerformanceLevel}
            getPerformanceColor={getPerformanceColor}
            formatResponseTime={formatResponseTime}
          />
        ))}
      </div>
    </Card>
  );
};

export default EndpointsCard; 