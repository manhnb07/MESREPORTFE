import React, { useState } from 'react';
import { Card, Form, Input, Select, InputNumber, Button, Row, Col, message } from 'antd';

const { Option } = Select;

const StockIn = () => {
  const [form] = Form.useForm();

  const onFinish = (values) => {
    message.success('Nhập kho thành công!');
    form.resetFields();
  };

  return (
    <Card title="Nhập kho NVL">
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="materialCode" label="Mã NVL" rules={[{ required: true }]}>
              <Input placeholder="Nhập mã NVL" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="quantity" label="Số lượng" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} placeholder="Nhập số lượng" min={0} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="unit" label="Đơn vị" rules={[{ required: true }]}>
              <Select placeholder="Chọn đơn vị">
                <Option value="Kg">Kg</Option>
                <Option value="Tấn">Tấn</Option>
                <Option value="Cái">Cái</Option>
                <Option value="Mét">Mét</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="supplier" label="Nhà cung cấp" rules={[{ required: true }]}>
              <Input placeholder="Nhập nhà cung cấp" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="batchNumber" label="Số lô">
              <Input placeholder="Nhập số lô" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ marginTop: 30 }}>
                Nhập kho
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default StockIn;

