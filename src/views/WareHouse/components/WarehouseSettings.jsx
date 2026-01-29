import React from 'react';
import { Card, Form, InputNumber, Switch } from 'antd';

const WarehouseSettings = () => {
  return (
    <Card title="Cài đặt kho">
      <Form layout="vertical">
        <Form.Item label="Ngưỡng cảnh báo sắp hết (%)">
          <InputNumber min={0} max={100} defaultValue={20} />
        </Form.Item>
        <Form.Item label="Bật thông báo email">
          <Switch defaultChecked />
        </Form.Item>
      </Form>
    </Card>
  );
};

export default WarehouseSettings;


