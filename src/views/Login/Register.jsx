import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, message, Card, Typography, Table, Popconfirm, Modal, Space, Tag, Divider } from 'antd';
import { UserOutlined, LockOutlined, EditOutlined, DeleteOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons';
import { HOST_API_SERVER } from 'services/config';

const { Title } = Typography;

const Register = ({ onRegisterSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [editUser, setEditUser] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Fetch user list
  const fetchUsers = async () => {
    setFetching(true);
    try {
      const res = await fetch(`${HOST_API_SERVER}/api/perm-users`);
      const data = await res.json();
      const arr = Object.keys(data).map(username => ({
        key: username,
        username,
        role: data[username].role
      }));
      setUsers(arr);
    } catch {
      setUsers([]);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Register new user
  const onFinish = async (values) => {
    if (values.password !== values.confirm) {
      message.error('Mật khẩu xác nhận không khớp!');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://192.168.60.118:8001/api/perm-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: values.username,
          password: values.password,
          role: values.role
        })
      });
      if (!res.ok) {
        const err = await res.json();
        message.error(err.detail || 'Tạo tài khoản thất bại!');
        setLoading(false);
        return;
      }
      message.success('Tạo tài khoản thành công!');
      fetchUsers();
      if (onRegisterSuccess) onRegisterSuccess(values.username, values.password);
    } catch (e) {
      message.error('Tạo tài khoản thất bại!');
    } finally {
      setLoading(false);
    }
  };

  // Xóa user (cần API backend, tạm thời chỉ xóa trên frontend)
  const handleDelete = async (username) => {
    // TODO: Gọi API backend để xóa user
    message.info('Chức năng xóa user cần backend API.');
  };

  // Sửa user (chỉ sửa role, password)
  const handleEdit = (user) => {
    setEditUser(user);
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (values) => {
    // TODO: Gọi API backend để cập nhật user
    message.info('Chức năng sửa user cần backend API.');
    setEditModalOpen(false);
  };

  const columns = [
    {
      title: 'Tên đăng nhập',
      dataIndex: 'username',
      key: 'username',
      render: (text) => <b>{text}</b>,
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color={role === 'admin' ? 'red' : role === 'psg' ? 'blue' : role === 'semi' ? 'green' : 'default'} style={{ fontWeight: 600, fontSize: 13 }}>{(role || '').toUpperCase()}</Tag>
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
            disabled={record.username === 'admin'}
            onClick={() => handleEdit(record)}
            style={{ background: '#e6f7ff', color: '#1677ff', border: 'none', fontWeight: 600, boxShadow: '0 1px 4px #1677ff11', padding: '0 10px' }}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn xóa user này?"
            onConfirm={() => handleDelete(record.username)}
            okText="Xóa"
            cancelText="Hủy"
            disabled={record.username === 'admin'}
          >
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              disabled={record.username === 'admin'}
              style={{ fontWeight: 600, boxShadow: '0 1px 4px #ff4d4f11', padding: '0 10px' }}
            >
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Card
      style={{
        maxWidth: 500,
        borderRadius: 13,
        boxShadow: '0 2px 12px #1677ff22',
        width: '100%',
        background: 'linear-gradient(135deg,rgb(178, 208, 228) 0%,rgb(235, 200, 177) 100%)',
        border: '1.5px solid #1677ff22',
        padding: 0
      }}
      styles={{ body: { padding: 16, paddingBottom: 10 } }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
        <TeamOutlined style={{ fontSize: 22, color: '#1677ff', marginRight: 8 }} />
        <Title level={4} style={{ margin: 0, color: '#1677ff', letterSpacing: 0.5, fontWeight: 700, fontSize: 20 }}>Đăng ký tài khoản</Title>
      </div>
      <Divider style={{ margin: '6px 0 16px 0' }} />
      <Form layout="vertical" onFinish={onFinish} style={{ marginBottom: 18 }}>
        <Form.Item
          name="username"
          label={<span style={{ fontWeight: 600, fontSize: 14 }}>Tên đăng nhập</span>}
          rules={[{ required: true, message: 'Nhập tên đăng nhập!' }]}
        >
          <Input prefix={<UserOutlined />} placeholder="Tên đăng nhập" size="middle" autoComplete="username" style={{ borderRadius: 8, fontSize: 14 }} />
        </Form.Item>
        <Form.Item
          name="password"
          label={<span style={{ fontWeight: 600, fontSize: 14 }}>Mật khẩu</span>}
          rules={[{ required: true, message: 'Nhập mật khẩu!' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" size="middle" autoComplete="new-password" style={{ borderRadius: 8, fontSize: 14 }} />
        </Form.Item>
        <Form.Item
          name="confirm"
          label={<span style={{ fontWeight: 600, fontSize: 14 }}>Xác nhận mật khẩu</span>}
          dependencies={["password"]}
          rules={[{ required: true, message: 'Xác nhận lại mật khẩu!' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Xác nhận mật khẩu" size="middle" autoComplete="new-password" style={{ borderRadius: 8, fontSize: 14 }} />
        </Form.Item>
        <Form.Item
          name="role"
          label={<span style={{ fontWeight: 600, fontSize: 14 }}>Vai trò</span>}
          initialValue="user"
          rules={[{ required: true, message: 'Chọn vai trò!' }]}
        >
          <Select size="middle" style={{ borderRadius: 8, fontSize: 14 }}>
            <Select.Option value="user">User</Select.Option>
            <Select.Option value="psg">PSG</Select.Option>
            <Select.Option value="semi">SEMI</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item style={{ marginBottom: 8 }}>
          <Button type="primary" htmlType="submit" block size="middle" loading={loading} style={{ borderRadius: 8, fontWeight: 700, fontSize: 15, boxShadow: '0 1px 4px #1677ff22', letterSpacing: 0.5 }} icon={<PlusOutlined />}>
            Đăng ký
          </Button>
        </Form.Item>
      </Form>
      <Title level={5} style={{ marginBottom: 8, color: '#1677ff', fontWeight: 700, letterSpacing: 0.5, fontSize: 15 }}>Danh sách tài khoản</Title>
      <Table
        columns={columns}
        dataSource={users}
        loading={fetching}
        pagination={false}
        size="small"
        bordered
        rowKey="username"
        style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 4px #1677ff11', fontSize: 13 }}
        rowClassName={() => 'user-row'}
        scroll={{ x: 320 }}
      />
      {/* Modal sửa user */}
      <Modal
        open={editModalOpen}
        title={<span><EditOutlined /> Sửa tài khoản</span>}
        onCancel={() => setEditModalOpen(false)}
        footer={null}
        destroyOnHidden
        styles={{ body: { padding: 16 } }}
      >
        {editUser && (
          <Form layout="vertical" onFinish={handleEditSubmit} initialValues={{ username: editUser.username, role: editUser.role }}>
            <Form.Item label={<span style={{ fontWeight: 600, fontSize: 14 }}>Tên đăng nhập</span>}>
              <Input value={editUser.username} disabled style={{ borderRadius: 7, fontSize: 14 }} />
            </Form.Item>
            <Form.Item name="role" label={<span style={{ fontWeight: 600, fontSize: 14 }}>Vai trò</span>} rules={[{ required: true, message: 'Chọn vai trò!' }]}> 
              <Select style={{ borderRadius: 7, fontSize: 14 }}>
                <Select.Option value="user">User</Select.Option>
                <Select.Option value="psg">PSG</Select.Option>
                <Select.Option value="semi">SEMI</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="password" label={<span style={{ fontWeight: 600, fontSize: 14 }}>Mật khẩu mới (nếu muốn đổi)</span>}>
              <Input.Password placeholder="Để trống nếu không đổi" style={{ borderRadius: 7, fontSize: 14 }} />
            </Form.Item>
            <Form.Item style={{ marginBottom: 8 }}>
              <Button type="primary" htmlType="submit" block icon={<EditOutlined />} style={{ borderRadius: 7, fontWeight: 600, fontSize: 14 }}>
                Lưu thay đổi
              </Button>
            </Form.Item>
          </Form>
        )}
      </Modal>
      <style>{`
        .user-row:hover {
          background: #e6f0ff !important;
          transition: background 0.2s;
        }
        .ant-table-thead > tr > th {
          background: #e6f7ff !important;
          color: #1677ff !important;
          font-weight: 700;
          font-size: 13px;
        }
        .ant-btn-primary:hover, .ant-btn-dangerous:hover {
          filter: brightness(1.08);
          box-shadow: 0 2px 8px #1677ff22;
        }
      `}</style>
    </Card>
  );
};

export default Register;
