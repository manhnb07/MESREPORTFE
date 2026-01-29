import React from 'react';
import { Card, Table } from 'antd';

const Inventory = () => {
  const columns = [
    { title: 'Mã NVL', dataIndex: 'code', key: 'code' },
    { title: 'Tên NVL', dataIndex: 'name', key: 'name' },
    { title: 'Tồn hệ thống', dataIndex: 'systemQty', key: 'systemQty' },
    { title: 'Tồn thực tế', dataIndex: 'actualQty', key: 'actualQty' },
    { title: 'Chênh lệch', dataIndex: 'diff', key: 'diff' }
  ];

  const data = [];

  return (
    <Card title="Kiểm kê kho">
      <Table columns={columns} dataSource={data} rowKey="code" />
    </Card>
  );
};

export default Inventory;


