import React, { useState, useEffect } from 'react';
import { Layout, Typography, Button, message, Tabs } from 'antd';
import {
  WifiOutlined,
  TableOutlined,
  BarChartOutlined,
  CheckCircleTwoTone,
  SyncOutlined,
  CloseCircleTwoTone
} from '@ant-design/icons';
import DeviceTable from './Table/DeviceTable';
import DeviceModal from './components/DeviceModal';
import DeviceStats from './components/DeviceStats';
import './index.css';
import { io } from 'socket.io-client';
import { HOST_API_SERVER } from 'services/config';

const { Content } = Layout;
const { Paragraph } = Typography;

const MonitorDevice = () => {
  const [devices, setDevices] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [wsStatus, setWsStatus] = useState('connecting');

  // WebSocket kết nối backend
  useEffect(() => {
    const socket = io(`${HOST_API_SERVER}/ws/devicesmcserver`);
    setWsStatus('connecting');
    socket.on('connect', () => setWsStatus('open'));
    socket.on('disconnect', (reason) => {
      setWsStatus('closed');
      console.log('Socket disconnected:', reason);
    });
    socket.on('init', (data) => setDevices(data.devices || []));
    socket.on('update', (data) => setDevices(data.devices || []));
    socket.on('connect_error', (err) => {
      setWsStatus('closed');
      console.log('Socket connect_error:', err);
    });
    return () => socket.disconnect();
  }, []);

  const handleAddDevice = () => {
    setEditingDevice(null);
    setModalVisible(true);
  };

  const handleEditDevice = (device) => {
    setEditingDevice(device);
    setModalVisible(true);
  };

  const handleDeleteDevice = async (id) => {
    try {
      const res = await fetch(`${HOST_API_SERVER}/api/devicesmcserver/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Lỗi khi xóa thiết bị');
      message.success('Đã xóa thiết bị');
    } catch {
      message.error('Có lỗi xảy ra khi xóa thiết bị');
    }
  };

  const handleModalOk = async (deviceData) => {
    setModalLoading(true);
    try {
      if (editingDevice) {
        const res = await fetch(`${HOST_API_SERVER}/api/devicesmcserver/${editingDevice.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(deviceData)
        });
        if (!res.ok) throw new Error('Lỗi khi cập nhật thiết bị');
        message.success('Đã cập nhật thiết bị thành công');
      } else {
        const res = await fetch(`${HOST_API_SERVER}/api/devicesmcserver`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(deviceData)
        });
        if (!res.ok) throw new Error('Lỗi khi thêm thiết bị');
        message.success('Đã thêm thiết bị mới thành công');
      }
      setModalVisible(false);
    } catch {
      message.error('Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setModalLoading(false);
    }
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    setEditingDevice(null);
  };

  // Hàm reload mềm cho DeviceTable
  const reloadDevices = () => {
    // Nếu dùng WebSocket realtime thì không cần làm gì, chỉ cần setDevices để trigger render lại
    setDevices(devices => [...devices]);
  };

  return (
    <Layout className="monitor-device-layout">
      <Content className="monitor-device-content">
        <div className="monitor-device-header">
          <div className="header-content">
            <div className="header-title">
              <WifiOutlined className="header-icon" />
              <div>
                <div className="header-title-text">Giám sát thiết bị Mc Server</div>
                <div className="header-underline"></div>
              </div>
            </div>
            <Paragraph style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>Theo dõi trạng thái kết nối ping của các thiết bị Mc Server</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 13, fontWeight: 500, gap: 4 }}>
                {wsStatus === 'open' && <CheckCircleTwoTone twoToneColor="#52c41a" style={{ fontSize: 16 }} />}
                {wsStatus === 'connecting' && <SyncOutlined spin style={{ color: '#faad14', fontSize: 16 }} />}
                {wsStatus === 'closed' && <CloseCircleTwoTone twoToneColor="#ff4d4f" style={{ fontSize: 16 }} />}
                <span style={{ color: wsStatus === 'open' ? '#52c41a' : wsStatus === 'connecting' ? '#faad14' : '#ff4d4f', fontWeight: 500, fontSize: 13 }}>
                  {wsStatus === 'open' && 'Đã kết nối realtime'}
                  {wsStatus === 'connecting' && 'Đang kết nối...'}
                  {wsStatus === 'closed' && 'Mất kết nối realtime'}
                </span>
              </span>
            </Paragraph>
          </div>
        </div>
        <Tabs
          defaultActiveKey="table"
          size="small"
          style={{ marginBottom: 16 }}
          tabBarStyle={{ marginBottom: 8 }}
          items={[
            {
              key: 'table',
              label: (
                <span style={{ fontSize: '13px' }}>
                  <TableOutlined />
                  Danh sách thiết bị
                </span>
              ),
              children: (
                <DeviceTable
                  devices={devices}
                  onAddDevice={handleAddDevice}
                  onEditDevice={handleEditDevice}
                  onDeleteDevice={handleDeleteDevice}
                  onReloadDevices={reloadDevices}
                />
              ),
            },
            {
              key: 'stats',
              label: (
                <span style={{ fontSize: '13px' }}>
                  <BarChartOutlined />
                  Thống kê
                </span>
              ),
              children: <DeviceStats devices={devices} />,
            },
          ]}
        />
        <DeviceModal
          visible={modalVisible}
          device={editingDevice}
          loading={modalLoading}
          onOk={handleModalOk}
          onCancel={handleModalCancel}
        />
      </Content>
    </Layout>
  );
};

export default MonitorDevice;
