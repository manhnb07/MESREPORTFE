import React, { useEffect, useState } from 'react';
import { Form, Select, Checkbox, Button, message, Card, Typography, Row, Col, Spin, Tooltip, Divider, Input, Space } from 'antd';
import { UserOutlined, AppstoreOutlined, SearchOutlined, InfoCircleOutlined } from '@ant-design/icons';
import menuItems from '../../menu-item';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

const { Title, Text, Paragraph } = Typography;

const flattenMenu = (items) => {
  let result = [];
  items.forEach(item => {
    if (item.children) {
      result.push({ key: item.key, label: item.label });
      result = result.concat(flattenMenu(item.children));
    } else {
      result.push({ key: item.key, label: item.label });
    }
  });
  return result;
};

const menuOptions = flattenMenu(menuItems);

const PermissionForm = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userMenus, setUserMenus] = useState({});
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState('');
  const [userSelectError, setUserSelectError] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // Lấy quyền từ backend khi load form
    const fetchPermissions = async () => {
      setFetching(true);
      try {
        const res = await axios.get(`${HOST_API_SERVER}/api/permissions`);
        setUserMenus(res.data);
      } catch (err) {
        setUserMenus({});
      } finally {
        setFetching(false);
      }
    };
    fetchPermissions();
    // Lấy danh sách user động
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${HOST_API_SERVER}/api/perm-users`);
        const data = res.data;
        // Chuyển thành mảng { username, label }
        const userArr = Object.keys(data).map(username => ({
          username,
          label: username.charAt(0).toUpperCase() + username.slice(1),
          role: data[username].role
        }));
        setUsers(userArr);
      } catch (err) {
        setUsers([]);
      }
    };
    fetchUsers();
  }, []);

  const handleUserChange = (username) => {
    setUserSelectError(false);
    form.setFieldsValue({
      menus: userMenus[username] || []
    });
  };

  const handleMenuChange = (checkedValues) => {
    if (!form.getFieldValue('username')) {
      setUserSelectError(true);
      message.warning('Vui lòng chọn người dùng!');
      form.setFieldsValue({ menus: [] });
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Gửi quyền lên backend
      await axios.post(`${HOST_API_SERVER}/api/permissions`, {
        username: values.username,
        menus: values.menus
      });
      message.success('Cập nhật quyền thành công!');
      setUserMenus({ ...userMenus, [values.username]: values.menus });
    } catch (err) {
      message.error('Cập nhật quyền thất bại!');
    } finally {
      setLoading(false);
    }
  };

  // Lọc menu theo search
  const filteredMenuOptions = search
    ? menuOptions.filter(m => m.label.toLowerCase().includes(search.toLowerCase()))
    : menuOptions;

  return (
    <Card
      style={{
        width: '100%',
        maxWidth: 1400,
        minWidth: 320,
        // margin: '0 auto',
        boxShadow: '0 8px 32px #1677ff22',
        borderRadius: 15,
        background: 'linear-gradient(135deg,rgb(240, 202, 202) 0%,rgb(99, 245, 245) 100%)',
        border: 'none',
        minHeight: 'auto',
        transition: 'all 0.3s',
      }}
      styles={{ body: { padding: 4 } }}
      bordered={false}
    >
      <Space direction="vertical" style={{ width: '100%' }} size={0}>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 0, color: '#1677ff', letterSpacing: 1 }}>
          <AppstoreOutlined style={{ color: '#1677ff', marginRight: 10 }} />Phân quyền Menu
        </Title>
        <Paragraph type="secondary" style={{ textAlign: 'center', marginBottom: 12, fontSize: 16 }}>
          <InfoCircleOutlined style={{ color: '#1677ff', marginRight: 6 }} />
          Chọn tài khoản và các menu được phép truy cập.<br />
          <Text strong type="danger">Lưu ý:</Text> <Text type="secondary">Tài khoản <b>admin</b> luôn có toàn quyền và không thể chỉnh sửa.</Text>
        </Paragraph>
      </Space>
      <Divider style={{ margin: '18px 0 24px 0' }} />
      {fetching ? (
        <Spin tip="Đang tải dữ liệu quyền..." size="large">
          <div style={{ height: 120, width: '100%' }} />
        </Spin>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ username: '', menus: [] }}
        >
          <Row gutter={[16, 16]} align="middle" justify="center" style={{ marginBottom: 12 }}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="username"
                rules={[{ required: true, message: 'Chọn người dùng!' }]}
                style={{ marginBottom: 0, width: '100%' }}
              >
                <Select
                  onChange={handleUserChange}
                  placeholder="Chọn người dùng"
                  size="large"
                  style={{
                    borderRadius: 10,
                    width: '100%',
                    borderColor: userSelectError ? '#ff4d4f' : undefined,
                    boxShadow: userSelectError ? '0 0 0 2px #ff4d4f33' : undefined,
                    background: '#fafdff',
                  }}
                  suffixIcon={<UserOutlined style={{ color: '#1677ff' }} />}
                >
                  {users.map(u => (
                    <Select.Option key={u.username} value={u.username} disabled={u.username === 'admin'}>
                      <UserOutlined style={{ marginRight: 6, color: '#1677ff' }} />
                      {u.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={10}>
              <Input
                allowClear
                placeholder="Tìm kiếm menu..."
                prefix={<SearchOutlined style={{ color: '#1677ff' }} />}
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ borderRadius: 10, width: '100%', background: '#fafdff' }}
                size="large"
              />
            </Col>
            <Col xs={24} sm={6} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                size="large"
                style={{
                  borderRadius: 10,
                  minWidth: 180,
                  fontWeight: 600,
                  boxShadow: '0 2px 8px #1677ff33',
                  background: 'linear-gradient(90deg, #1677ff 60%, #69b1ff 100%)',
                  border: 'none',
                  letterSpacing: 1,
                  width: '100%'
                }}
              >
                Lưu phân quyền
              </Button>
            </Col>
          </Row>
          <Form.Item
            name="menus"
            label={<span><AppstoreOutlined style={{ color: '#1677ff', marginRight: 6 }} />Chọn menu được phép truy cập</span>}
            rules={[{ required: true, message: 'Chọn ít nhất 1 menu!' }]}
            style={{ marginTop: 8 }}
          >
            <Checkbox.Group style={{ width: '100%' }} onChange={handleMenuChange}>
              <Row gutter={[8, 8]}>
                {filteredMenuOptions.map(m => (
                  <Col xs={24} sm={12} key={m.key}>
                    <Tooltip title={m.key} placement="right">
                      <Checkbox
                        value={m.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: 8,
                          borderRadius: 8,
                          background: '#f6f8fa',
                          fontWeight: 500,
                          transition: 'background 0.2s',
                          border: '1px solid #e6eaf0',
                        }}
                        className="menu-checkbox"
                      >
                        <AppstoreOutlined style={{ color: '#1677ff', marginRight: 8 }} />{m.label}
                      </Checkbox>
                    </Tooltip>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
        </Form>
      )}
      <style>{`
        .menu-checkbox:hover {
          background: #e6f0ff !important;
          border-color: #1677ff !important;
        }
        .ant-select-selector {
          transition: box-shadow 0.2s;
        }
        .ant-select-focused .ant-select-selector {
          box-shadow: 0 0 0 2px #1677ff33 !important;
          border-color: #1677ff !important;
        }
        .ant-input:focus, .ant-input-focused {
          box-shadow: 0 0 0 2px #1677ff33 !important;
          border-color: #1677ff !important;
        }
      `}</style>
    </Card>
  );
};

export default PermissionForm;