import React from 'react';
import { Card, Row, Col, Progress, Statistic, Tooltip } from 'antd';
import {
  WifiOutlined,
  DisconnectOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

const DeviceStats = ({ devices }) => {
  const total = devices.length;
  const online = devices.filter(d => d.pingStatus === 'online').length;
  const offline = devices.filter(d => d.pingStatus === 'offline').length;
  const warning = devices.filter(d => d.pingStatus === 'warning').length;
  const unknown = total - online - offline - warning;
  const uptimePercentage = total > 0 ? Math.round((online / total) * 100) : 0;
  const getUptimeColor = () => {
    if (uptimePercentage >= 95) return '#52c41a';
    if (uptimePercentage >= 80) return '#faad14';
    return '#ff4d4f';
  };

  return (
    <div className="device-stats" style={{ padding: '12px' }}>
      <Row gutter={[12, 12]}>
        {/* Uptime Progress */}
        <Col xs={24} sm={24} md={12} lg={8}>
          <Card className="stats-card" styles={{ body: { padding: '12px' } }}>
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <h4 style={{ margin: 0, color: '#1890ff', fontSize: '14px' }}>Tỷ lệ hoạt động</h4>
            </div>
            <Progress
              type="circle"
              percent={uptimePercentage}
              strokeColor={getUptimeColor()}
              format={percent => `${percent}%`}
              size={80}
              strokeWidth={8}
            />
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <p style={{ margin: 0, color: '#666', fontSize: '12px' }}>
                {online}/{total} thiết bị online
              </p>
            </div>
          </Card>
        </Col>
        {/* Status Distribution */}
        <Col xs={24} sm={24} md={12} lg={8}>
          <Card className="stats-card" styles={{ body: { padding: '12px' } }}>
            <h4 style={{ margin: 0, marginBottom: 12, color: '#1890ff', fontSize: '14px' }}>Phân bố trạng thái</h4>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6, fontSize: '12px' }} />
                  Online
                </span>
                <span style={{ fontWeight: 'bold', fontSize: '12px' }}>{online}</span>
              </div>
              <Progress
                percent={total > 0 ? Math.round((online / total) * 100) : 0}
                strokeColor="#52c41a"
                showInfo={false}
                size="small"
                strokeWidth={6}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                  <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 6, fontSize: '12px' }} />
                  Warning
                </span>
                <span style={{ fontWeight: 'bold', fontSize: '12px' }}>{warning}</span>
              </div>
              <Progress
                percent={total > 0 ? Math.round((warning / total) * 100) : 0}
                strokeColor="#faad14"
                showInfo={false}
                size="small"
                strokeWidth={6}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                  <DisconnectOutlined style={{ color: '#ff4d4f', marginRight: 6, fontSize: '12px' }} />
                  Offline
                </span>
                <span style={{ fontWeight: 'bold', fontSize: '12px' }}>{offline}</span>
              </div>
              <Progress
                percent={total > 0 ? Math.round((offline / total) * 100) : 0}
                strokeColor="#ff4d4f"
                showInfo={false}
                size="small"
                strokeWidth={6}
              />
            </div>
            {unknown > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                    <ClockCircleOutlined style={{ color: '#d9d9d9', marginRight: 6, fontSize: '12px' }} />
                    Unknown
                  </span>
                  <span style={{ fontWeight: 'bold', fontSize: '12px' }}>{unknown}</span>
                </div>
                <Progress
                  percent={total > 0 ? Math.round((unknown / total) * 100) : 0}
                  strokeColor="#d9d9d9"
                  showInfo={false}
                  size="small"
                  strokeWidth={6}
                />
              </div>
            )}
          </Card>
        </Col>
        {/* Quick Stats */}
        <Col xs={24} sm={24} md={24} lg={8}>
          <Card className="stats-card" styles={{ body: { padding: '12px' } }}>
            <h4 style={{ margin: 0, marginBottom: 12, color: '#1890ff', fontSize: '14px' }}>Thống kê nhanh</h4>
            <Row gutter={[8, 8]}>
              <Col span={12}>
                <Tooltip title="Tổng số thiết bị được giám sát">
                  <Statistic
                    title="Tổng thiết bị"
                    value={total}
                    prefix={<WifiOutlined style={{ fontSize: '14px' }} />}
                    valueStyle={{ fontSize: '16px' }}
                    titleStyle={{ fontSize: '11px' }}
                  />
                </Tooltip>
              </Col>
              <Col span={12}>
                <Tooltip title="Thiết bị hoạt động bình thường">
                  <Statistic
                    title="Online"
                    value={online}
                    prefix={<CheckCircleOutlined style={{ fontSize: '14px' }} />}
                    valueStyle={{ color: '#52c41a', fontSize: '16px' }}
                    titleStyle={{ fontSize: '11px' }}
                  />
                </Tooltip>
              </Col>
              <Col span={12}>
                <Tooltip title="Thiết bị có vấn đề về hiệu suất">
                  <Statistic
                    title="Warning"
                    value={warning}
                    prefix={<ExclamationCircleOutlined style={{ fontSize: '14px' }} />}
                    valueStyle={{ color: '#faad14', fontSize: '16px' }}
                    titleStyle={{ fontSize: '11px' }}
                  />
                </Tooltip>
              </Col>
              <Col span={12}>
                <Tooltip title="Thiết bị không thể kết nối">
                  <Statistic
                    title="Offline"
                    value={offline}
                    prefix={<DisconnectOutlined style={{ fontSize: '14px' }} />}
                    valueStyle={{ color: '#ff4d4f', fontSize: '16px' }}
                    titleStyle={{ fontSize: '11px' }}
                  />
                </Tooltip>
              </Col>
            </Row>
            {total > 0 && (
              <div style={{ marginTop: 12, padding: 8, backgroundColor: '#f6f6f6', borderRadius: 4 }}>
                <div style={{ fontSize: '10px', color: '#666', marginBottom: 2 }}>
                  Tỷ lệ sẵn sàng
                </div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: getUptimeColor() }}>
                  {uptimePercentage}%
                </div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DeviceStats; 