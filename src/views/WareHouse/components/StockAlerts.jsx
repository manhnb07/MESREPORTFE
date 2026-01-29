import React from 'react';
import { Card, Alert, List } from 'antd';

const StockAlerts = () => {
  const alerts = [
    // ví dụ: { code: 'NVL001', message: 'Sắp hết hàng' }
  ];

  return (
    <Card title="Cảnh báo tồn kho">
      {alerts.length === 0 ? (
        <Alert type="success" message="Không có cảnh báo" showIcon />
      ) : (
        <List
          dataSource={alerts}
          renderItem={(item) => (
            <List.Item>
              {item.code} - {item.message}
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default StockAlerts;


