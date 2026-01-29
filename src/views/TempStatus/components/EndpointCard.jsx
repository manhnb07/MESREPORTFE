import React from 'react';
import { Typography, Tag, Tooltip } from 'antd';

const { Text } = Typography;

const EndpointCard = ({ 
  endpoint, 
  result, 
  getEndpointStatus, 
  getPerformanceLevel, 
  getPerformanceColor, 
  formatResponseTime 
}) => {
  const status = getEndpointStatus(endpoint);
  const performanceLevel = getPerformanceLevel(result?.responseTime);

  return (
    <div className="flex items-center justify-between p-2 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-300 bg-white">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${status.color === '#52c41a' ? 'bg-green-500' : status.color === '#ff4d4f' ? 'bg-red-500' : 'bg-gray-400'} animate-pulse`}></div>
        <div>
          <Text strong className="capitalize text-gray-800">{endpoint}</Text>
          <Text className="text-xs text-gray-500 block">/{endpoint}</Text>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {result?.responseTime && (
          <Tooltip title={`Response time: ${formatResponseTime(result.responseTime)}`}>
            <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: getPerformanceColor(performanceLevel) }}
              ></div>
              <Text className="text-xs text-gray-600 font-medium">
                {formatResponseTime(result.responseTime)}
              </Text>
            </div>
          </Tooltip>
        )}
        <Tag 
          color={status.color === '#52c41a' ? 'success' : status.color === '#ff4d4f' ? 'error' : 'default'}
          className="font-medium"
        >
          {status.text}
        </Tag>
      </div>
    </div>
  );
};

export default EndpointCard; 