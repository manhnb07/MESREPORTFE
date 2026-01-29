import React from 'react';
import { Card, Table, Tag } from 'antd';

const StockHistory = () => {
  const columns = [
    { title: 'Thời gian', dataIndex: 'time', key: 'time' },
    { title: 'Mã NVL', dataIndex: 'code', key: 'code' },
    { title: 'Số lượng', dataIndex: 'qty', key: 'qty' },
    { title: 'Loại', dataIndex: 'type', key: 'type', render: (t) => <Tag color={t === 'in' ? 'green' : 'red'}>{t === 'in' ? 'Nhập' : 'Xuất'}</Tag> },
    { title: 'Người thực hiện', dataIndex: 'user', key: 'user' }
  ];

  const data = [];

  return (
    <Card title="Lịch sử nhập/xuất kho">
      <Table columns={columns} dataSource={data} rowKey="time" />
    </Card>
  );
};

export default StockHistory;


