import React, { useState, useEffect, useCallback } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  Switch, 
  message, 
  Popconfirm, 
  Space, 
  Tag, 
  Typography,
  Row,
  Col,
  Divider,
  Tooltip
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SettingOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

const API_BASE_URL = HOST_API_SERVER;

const FtpConnectionManager = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConnection, setEditingConnection] = useState(null);
  const [form] = Form.useForm();
  const [testLoading, setTestLoading] = useState({});

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <Typography.Text strong>{text}</Typography.Text>
          {record.isDefault && <Tag color="blue">Default</Tag>}
        </Space>
      ),
    },
    {
      title: 'Host',
      dataIndex: 'host',
      key: 'host',
    },
    {
      title: 'Port',
      dataIndex: 'port',
      key: 'port',
      width: 80,
    },
    {
      title: 'User',
      dataIndex: 'user',
      key: 'user',
    },
    {
      title: 'Path',
      dataIndex: 'path',
      key: 'path',
      render: (text) => <Typography.Text code>{text}</Typography.Text>,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (text) => new Date(text).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tooltip title="Test Connection">
            <Button 
              size="small" 
              icon={<CheckCircleOutlined />}
              loading={testLoading[record.id]}
              onClick={() => handleTestConnection(record)}
            >
              Test
            </Button>
          </Tooltip>
          <Button 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this connection?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              size="small" 
              danger 
              icon={<DeleteOutlined />}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const loadConnections = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/ftp-connections`);
      if (response.data.success) {
        setConnections(response.data.data);
      } else {
        message.error('Failed to load connections');
      }
    } catch (error) {
      console.error('Error loading connections:', error);
      message.error('Error loading connections');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTestConnection = async (connection) => {
    try {
      setTestLoading(prev => ({ ...prev, [connection.id]: true }));
      const response = await axios.post(`${API_BASE_URL}/api/ftp-connections/test`, {
        host: connection.host,
        port: connection.port,
        user: connection.user,
        password: connection.password,
        path: connection.path
      });
      
      if (response.data.success) {
        message.success(`Connection test successful! Found ${response.data.data.filesCount} files`);
      } else {
        message.error(`Connection test failed: ${response.data.message}`);
      }
    } catch (error) {
      console.error('Connection test error:', error);
      message.error(`Connection test failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setTestLoading(prev => ({ ...prev, [connection.id]: false }));
    }
  };

  const handleAdd = () => {
    setEditingConnection(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (connection) => {
    setEditingConnection(connection);
    form.setFieldsValue(connection);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/ftp-connections/${id}`);
      if (response.data.success) {
        message.success('Connection deleted successfully');
        loadConnections();
      } else {
        message.error('Failed to delete connection');
      }
    } catch (error) {
      console.error('Error deleting connection:', error);
      message.error('Error deleting connection');
    }
  };

  const handleSubmit = async (values) => {
    try {
      const response = editingConnection
        ? await axios.put(`${API_BASE_URL}/api/ftp-connections/${editingConnection.id}`, values)
        : await axios.post(`${API_BASE_URL}/api/ftp-connections`, values);

      if (response.data.success) {
        message.success(`Connection ${editingConnection ? 'updated' : 'created'} successfully`);
        setModalVisible(false);
        form.resetFields();
        loadConnections();
      } else {
        message.error(`Failed to ${editingConnection ? 'update' : 'create'} connection`);
      }
    } catch (error) {
      console.error('Error saving connection:', error);
      message.error(`Error ${editingConnection ? 'updating' : 'creating'} connection`);
    }
  };

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  return (
    <div style={{ padding: 16 }}>
      <Card
        title={
          <Space>
            <SettingOutlined />
            <span>FTP Connection Manager</span>
          </Space>
        }
        extra={
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={loadConnections}
              loading={loading}
            >
              Refresh
            </Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={handleAdd}
            >
              Add Connection
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={connections}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} connections`,
          }}
        />
      </Card>

      <Modal
        title={editingConnection ? 'Edit FTP Connection' : 'Add FTP Connection'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            port: 21,
            path: '/',
            isDefault: false
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Connection Name"
                rules={[{ required: true, message: 'Please enter connection name' }]}
              >
                <Input placeholder="e.g., Production FTP Server" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="host"
                label="Host"
                rules={[{ required: true, message: 'Please enter host' }]}
              >
                <Input placeholder="e.g., 192.168.1.100" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="port"
                label="Port"
                rules={[{ required: true, message: 'Please enter port' }]}
              >
                <InputNumber min={1} max={65535} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="user"
                label="Username"
                rules={[{ required: true, message: 'Please enter username' }]}
              >
                <Input placeholder="FTP username" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="password"
                label="Password"
              >
                <Input.Password placeholder="FTP password" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="path"
            label="Remote Path"
            help="Remote directory path on FTP server"
          >
            <Input placeholder="/" />
          </Form.Item>

          <Form.Item
            name="isDefault"
            label="Set as Default"
            valuePropName="checked"
            help="Default connection will be used when no specific connection is selected"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FtpConnectionManager;