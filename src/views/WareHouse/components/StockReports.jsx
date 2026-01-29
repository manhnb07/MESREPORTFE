import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';

const StockReports = () => {
  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic title="Tổng NVL" value={0} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Giá trị kho" value={0} suffix="₫" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Sắp hết" value={0} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Hết hàng" value={0} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default StockReports;


