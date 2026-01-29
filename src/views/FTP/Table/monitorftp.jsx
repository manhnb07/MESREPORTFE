import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  message,
  Popconfirm,
  Tag,
  Tooltip,
  Card,
  Typography,
  Row,
  Col,
  Statistic,
  Tabs,
  Empty,
  Switch,
  Descriptions,
  Badge,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CloudServerOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  ReloadOutlined,
  SearchOutlined,
  EyeOutlined,
  EyeInvisibleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

// Configure axios with base URL
const api = axios.create({
  baseURL: HOST_API_SERVER,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

const MonitorFTP = () => {
  const [state, setState] = useState({
    ftpList: [],
    loading: false,
    searchText: '',
    activeTab: 'all',
    autoRefresh: true,
    isModalVisible: false,
    showDetails: false
  });

  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [selectedFtp, setSelectedFtp] = useState(null);

  const fetchFtpList = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const response = await api.get('/api/connectftp');
      const data = Array.isArray(response.data) ? response.data : [];
      setState(prev => ({ ...prev, ftpList: data }));
    } catch (error) {
      console.error('Error fetching FTP list:', error);
      message.error('Không thể tải danh sách FTP');
      setState(prev => ({ ...prev, ftpList: [] }));
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetchFtpList();
    
    let interval;
    if (state.autoRefresh) {
      interval = setInterval(fetchFtpList, 30000);
    }
    return () => clearInterval(interval);
  }, [state.autoRefresh, fetchFtpList]);

  const handleAdd = useCallback(() => {
    setEditingId(null);
    form.resetFields();
    setState(prev => ({ ...prev, isModalVisible: true }));
  }, [form]);

  const handleEdit = useCallback((record) => {
    setEditingId(record.id);
    form.setFieldsValue(record);
    setState(prev => ({ ...prev, isModalVisible: true }));
  }, [form]);

  const handleDelete = useCallback(async (id) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      await api.delete(`/api/connectftp/${id}`);
      message.success('Đã xóa FTP thành công');
      fetchFtpList();
    } catch (error) {
      console.error('Error deleting FTP:', error);
      message.error('Không thể xóa FTP');
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [fetchFtpList]);

  const handleSubmit = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const values = await form.validateFields();
      if (editingId) {
        await api.put(`/api/connectftp/${editingId}`, values);
        message.success('Đã cập nhật FTP thành công');
      } else {
        await api.post('/api/connectftp', values);
        message.success('Đã thêm FTP thành công');
      }
      setState(prev => ({ ...prev, isModalVisible: false }));
      fetchFtpList();
    } catch (error) {
      console.error('Error saving FTP:', error);
      message.error('Không thể lưu FTP');
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [editingId, form, fetchFtpList]);

  const getStatusColor = (status) => {
    if (status.includes('Đang kết nối')) return 'success';
    if (status.includes('Lỗi')) return 'error';
    return 'default';
  };

  const getStatusIcon = (status) => {
    if (status.includes('Đang kết nối')) return <CheckCircleOutlined />;
    if (status.includes('Lỗi')) return <CloseCircleOutlined />;
    return <SyncOutlined spin />;
  };

  const filteredFtpList = useMemo(() => {
    return state.ftpList.filter(ftp => {
      const matchesSearch = Object.values(ftp).some(value => 
        String(value).toLowerCase().includes(state.searchText.toLowerCase())
      );
      if (state.activeTab === 'all') return matchesSearch;
      if (state.activeTab === 'connected') return matchesSearch && ftp.status?.includes('Đang kết nối');
      if (state.activeTab === 'error') return matchesSearch && ftp.status?.includes('Lỗi');
      return matchesSearch;
    });
  }, [state.ftpList, state.searchText, state.activeTab]);

  const connectedCount = state.ftpList.filter(ftp => ftp.status?.includes('Đang kết nối')).length;
  const errorCount = state.ftpList.filter(ftp => ftp.status?.includes('Lỗi')).length;
  const connectionRate = state.ftpList.length ? Math.round((connectedCount / state.ftpList.length) * 100) : 0;

  const columns = [
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
      render: (text, record) => (
        <Space>
          <CloudServerOutlined />
          <Text strong>{text}</Text>
          {record.status?.includes('Đang kết nối') && (
            <Badge status="success" text="Online" />
          )}
        </Space>
      ),
    },
    {
      title: 'Host',
      dataIndex: 'host',
      key: 'host',
      width: '10%',
    },
    {
      title: 'Port',
      dataIndex: 'port',
      key: 'port',
      width: '7%',
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
      width: '10%',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: '10%',
      render: (status, record) => (
        <Tooltip title={`Cập nhật lúc: ${record.last_check}`}>
          <Tag icon={getStatusIcon(status)} color={getStatusColor(status)}>
            {status}
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: '10%',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button 
              type="text"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedFtp(record);
                setState(prev => ({ ...prev, showDetails: true }));
              }}
            />
          </Tooltip>
          <Tooltip title="Sửa">
            <Button 
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa FTP này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Có"
            cancelText="Không"
          >
            <Tooltip title="Xóa">
              <Button 
                type="text"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} align="middle" style={{ marginBottom: '16px' }}>
        <Col span={12}>
          <Input
            placeholder="Tìm kiếm..."
            prefix={<SearchOutlined style={{ color: '#1890ff' }} />}
            value={state.searchText}
            onChange={e => setState(prev => ({ ...prev, searchText: e.target.value }))}
            style={{ width: '100%', borderRadius: '6px' }}
          />
        </Col>
        <Col span={12} style={{ textAlign: 'right' }}>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchFtpList}
              loading={state.loading}
              style={{ borderRadius: '6px' }}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              style={{ 
                borderRadius: '6px',
                background: '#1890ff',
                borderColor: '#1890ff'
              }}
            >
              Thêm FTP
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
        <Col span={8}>
          <Card 
            size="small"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)'
            }}
          >
            <Statistic
              title={<Text type="secondary" style={{ fontSize: '14px' }}>Tổng số kết nối</Text>}
              value={state.ftpList.length}
              prefix={<CloudServerOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1a1a1a', fontSize: '20px' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            size="small"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)'
            }}
          >
            <Statistic
              title={<Text type="secondary" style={{ fontSize: '14px' }}>Đang kết nối</Text>}
              value={connectedCount}
              valueStyle={{ color: '#52c41a', fontSize: '20px' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            size="small"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)'
            }}
          >
            <Statistic
              title={<Text type="secondary" style={{ fontSize: '14px' }}>Lỗi kết nối</Text>}
              value={errorCount}
              valueStyle={{ color: '#ff4d4f', fontSize: '20px' }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card 
        style={{ 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}
      >
        <Tabs 
          activeKey={state.activeTab} 
          onChange={(key) => setState(prev => ({ ...prev, activeTab: key }))}
          tabBarExtraContent={
            <Space>
              <Switch
                checkedChildren="Tự động cập nhật"
                unCheckedChildren="Tắt cập nhật"
                checked={state.autoRefresh}
                onChange={(checked) => setState(prev => ({ ...prev, autoRefresh: checked }))}
                size="small"
              />
            </Space>
          }
        >
          <TabPane tab="Tất cả" key="all" />
          <TabPane tab="Đang kết nối" key="connected" />
          <TabPane tab="Lỗi kết nối" key="error" />
        </Tabs>

        {filteredFtpList.length === 0 ? (
          <Empty 
            description="Không tìm thấy kết nối FTP nào" 
            style={{ margin: '32px 0' }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredFtpList}
            rowKey="id"
            loading={state.loading}
            pagination={false}
            size="small"
            scroll={{ x: '100%', y: 'calc(100vh - 400px)' }}
            bordered
            style={{ 
              border: '1px solid #f0f0f0',
              borderRadius: '8px',
              overflow: 'hidden'
            }}
            className="ftp-table"
          />
        )}
      </Card>

      <Modal
        title={
          <Space>
            <CloudServerOutlined style={{ color: '#1890ff' }} />
            {editingId ? 'Sửa Kết Nối FTP' : 'Thêm Kết Nối FTP Mới'}
          </Space>
        }
        open={state.isModalVisible}
        onOk={handleSubmit}
        onCancel={() => setState(prev => ({ ...prev, isModalVisible: false }))}
        confirmLoading={state.loading}
        width={500}
        style={{ borderRadius: '12px' }}
      >
        <Form
          form={form}
          layout="vertical"
          size="small"
        >
          <Form.Item
            name="name"
            label={<Text strong>Tên</Text>}
            rules={[{ required: true, message: 'Vui lòng nhập tên FTP!' }]}
          >
            <Input prefix={<CloudServerOutlined style={{ color: '#1890ff' }} />} placeholder="Nhập tên kết nối" />
          </Form.Item>
          <Form.Item
            name="host"
            label={<Text strong>Host</Text>}
            rules={[{ required: true, message: 'Vui lòng nhập host!' }]}
          >
            <Input placeholder="Nhập địa chỉ host" />
          </Form.Item>
          <Form.Item
            name="port"
            label={<Text strong>Port</Text>}
            rules={[{ required: true, message: 'Vui lòng nhập port!' }]}
          >
            <Input type="number" placeholder="Nhập số port" />
          </Form.Item>
          <Form.Item
            name="username"
            label={<Text strong>Username</Text>}
            rules={[{ required: true, message: 'Vui lòng nhập username!' }]}
          >
            <Input placeholder="Nhập tên đăng nhập" />
          </Form.Item>
          <Form.Item
            name="password"
            label={<Text strong>Mật khẩu</Text>}
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password 
              placeholder="Nhập mật khẩu"
              iconRender={(visible) => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>
          <Form.Item
            name="path"
            label={<Text strong>Đường dẫn</Text>}
            initialValue="/"
          >
            <Input placeholder="Nhập đường dẫn" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Chi tiết kết nối FTP"
        open={state.showDetails}
        onCancel={() => setState(prev => ({ ...prev, showDetails: false }))}
        footer={null}
        width={600}
        style={{ borderRadius: '12px' }}
      >
        {selectedFtp && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card size="small" style={{ borderRadius: '8px' }}>
                  <Statistic
                    title={<Text strong>Trạng thái</Text>}
                    value={selectedFtp.status}
                    valueStyle={{ color: getStatusColor(selectedFtp.status) }}
                    prefix={getStatusIcon(selectedFtp.status)}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small" style={{ borderRadius: '8px' }}>
                  <Statistic
                    title={<Text strong>Cập nhật lần cuối</Text>}
                    value={selectedFtp.last_check}
                  />
                </Card>
              </Col>
            </Row>
            <Divider style={{ margin: '16px 0' }} />
            <Card size="small" title={<Text strong>Thông tin kết nối</Text>} style={{ borderRadius: '8px' }}>
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label={<Text strong>Tên</Text>}>{selectedFtp.name}</Descriptions.Item>
                <Descriptions.Item label={<Text strong>Host</Text>}>{selectedFtp.host}</Descriptions.Item>
                <Descriptions.Item label={<Text strong>Port</Text>}>{selectedFtp.port}</Descriptions.Item>
                <Descriptions.Item label={<Text strong>Username</Text>}>{selectedFtp.username}</Descriptions.Item>
                <Descriptions.Item label={<Text strong>Đường dẫn</Text>}>{selectedFtp.path}</Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default React.memo(MonitorFTP);
