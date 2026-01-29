import React from 'react';
import { Card, Statistic, Typography } from 'antd';

const { Text } = Typography;

const StatusCard = ({ 
  title, 
  value, 
  icon: Icon, 
  status, 
  gradient, 
  color, 
  loading = false 
}) => {
  return (
    <Card 
      size="small" 
      className={`text-center shadow-md hover:shadow-lg transition-all duration-300 border-0 ${gradient}`}
    >
      <div className="flex items-center justify-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${color} animate-pulse shadow-lg`}></div>
        <Text strong className="text-sm text-gray-700">{title}</Text>
      </div>
      <Statistic
        value={value}
        valueStyle={{ 
          color: color,
          fontSize: '16px',
          fontWeight: 'bold'
        }}
        prefix={Icon && <Icon className="text-lg" />}
        loading={loading}
      />
    </Card>
  );
};

export default StatusCard; 