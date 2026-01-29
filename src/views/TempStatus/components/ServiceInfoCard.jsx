import React from 'react';
import { Card, Typography, Tag, Progress } from 'antd';
import { DatabaseOutlined } from '@ant-design/icons';

const { Text } = Typography;

const ServiceInfoCard = ({ 
  RADIO_API_BASE_URL, 
  status, 
  getPerformanceLevel, 
  getPerformanceColor, 
  formatResponseTime
}) => {
  const renderStatusTag = (isActive, successText, errorText) => (
    <Tag 
      color={isActive ? 'success' : 'error'}
      className="text-sm px-3 py-1 font-medium"
    >
      {isActive ? `🟢 ${successText}` : `🔴 ${errorText}`}
    </Tag>
  );

  return (
    <Card 
      title={
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <DatabaseOutlined className="text-white text-sm" />
          </div>
          <div>
            <Text strong className="text-gray-800">Service Information</Text>
            <Text className="text-xs text-gray-500 block">System details & performance</Text>
          </div>
        </div>
      }
      size="small"
      className="h-full shadow-lg border-0"
    >
      <div className="space-y-3">
        <div>
          <Text strong className="text-sm text-gray-700">Service URL</Text>
          <div className="mt-2 p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200">
            <Text code className="text-xs break-all text-blue-600">{RADIO_API_BASE_URL}</Text>
          </div>
        </div>
        
        <div>
          <Text strong className="text-sm text-gray-700">Service Status</Text>
          <div className="mt-2">
            {renderStatusTag(status.radioService, 'Running', 'Stopped')}
          </div>
        </div>
        
        <div>
          <Text strong className="text-sm text-gray-700">Database Status</Text>
          <div className="mt-2">
            {renderStatusTag(status.database, 'Connected', 'Disconnected')}
          </div>
        </div>
        
        {status.responseTime && (
          <div>
            <Text strong className="text-sm text-gray-700">Performance Metrics</Text>
            <div className="mt-3">
              <Progress 
                percent={Math.min((status.responseTime / 1000) * 100, 100)} 
                size="small"
                showInfo={false}
                strokeColor={getPerformanceColor(getPerformanceLevel(status.responseTime))}
                className="mb-2"
              />
              <div className="flex justify-between text-xs text-gray-600">
                <span className="font-medium">{formatResponseTime(status.responseTime)}</span>
                <span className="font-medium text-blue-600">{getPerformanceLevel(status.responseTime).toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ServiceInfoCard; 