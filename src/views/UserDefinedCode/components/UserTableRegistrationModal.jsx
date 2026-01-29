import React from 'react';
import { Modal, Form, Input, Select, InputNumber, message } from 'antd';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

const UserTableRegistrationModal = ({
  visible,
  onOk,
  onCancel,
  form,
  plant,
  userTable,
  description
}) => {
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      
      // Format REG_TIME as yyyymmddhhmmss
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
      
      const payload = {
        ...values,
        REG_TIME: ymdhms
      };
      
      console.log('User Table Registration:', payload);
      
      // Call the API to register the user table
      const response = await axios.post(`${HOST_API_SERVER}/api/user-defined-code/register-table`, payload);
      
      if (response.data.success) {
        message.success(response.data.message || 'Đăng ký USER TABLE thành công!');
        onOk(payload);
      } else {
        message.error(response.data.message || 'Đăng ký USER TABLE thất bại!');
      }
    } catch (error) {
      console.error('Registration failed:', error);
      const errorMessage = error?.response?.data?.message || 'Đăng ký USER TABLE thất bại!';
      message.error(errorMessage);
    }
  };

  return (
    <Modal
      title="Đăng ký USER TABLE"
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      width={600}
      okText="Đăng ký"
      cancelText="Hủy"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          PLANT: plant,
          TABLE_NAME: userTable,
          DESCRIPTION: description,
          TABLE_TYPE: 'N',
          FORMAT_TYPE: 'A',
          DECIMAL_LENGTH: 0,
          SIZE_LIMIT: 20,
          REG_TIME: (() => {
            const now = new Date();
            const pad2 = (n) => String(n).padStart(2, '0');
            return `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
          })(),
          REG_USER: 'ADMIN'
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            label="PLANT"
            name="PLANT"
            rules={[{ required: true, message: 'Vui lòng chọn PLANT' }]}
          >
            <Select placeholder="Chọn PLANT" allowClear>
              <Select.Option value="ITMVPSG">ITMVPSG</Select.Option>
              <Select.Option value="ITMVIET">ITMVIET</Select.Option>
              <Select.Option value="ITMVSNR">ITMVSNR</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            label="TABLE_NAME"
            name="TABLE_NAME"
            rules={[{ required: true, message: 'Vui lòng nhập TABLE_NAME' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            label="DESCRIPTION"
            name="DESCRIPTION"
            rules={[{ required: true, message: 'Vui lòng nhập DESCRIPTION' }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item
            label="TABLE_TYPE"
            name="TABLE_TYPE"
            rules={[{ required: true, message: 'Vui lòng chọn TABLE_TYPE' }]}
          >
            <Select>
              <Select.Option value="N">Normal</Select.Option>
              <Select.Option value="L">Loss</Select.Option>
              <Select.Option value="B">Bonus</Select.Option>
              <Select.Option value="R">Rework</Select.Option>
              <Select.Option value="P">Repair</Select.Option>
              <Select.Option value="C">CV</Select.Option>
              <Select.Option value="O">OptionalField</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            label="FORMAT_TYPE"
            name="FORMAT_TYPE"
            rules={[{ required: true, message: 'Vui lòng chọn FORMAT_TYPE' }]}
          >
            <Select>
              <Select.Option value="A">A</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            label="DECIMAL_LENGTH"
            name="DECIMAL_LENGTH"
            rules={[{ required: true, message: 'Vui lòng nhập DECIMAL_LENGTH' }]}
          >
            <InputNumber min={0} max={10} style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            label="SIZE_LIMIT"
            name="SIZE_LIMIT"
            rules={[{ required: true, message: 'Vui lòng nhập SIZE_LIMIT' }]}
          >
            <InputNumber min={1} max={1000} style={{ width: '100%' }} />
          </Form.Item>
          
          <Form.Item
            label="REG_TIME"
            name="REG_TIME"
          >
            <Input disabled />
          </Form.Item>
          
          <Form.Item
            label="REG_USER"
            name="REG_USER"
          >
            <Input disabled />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default UserTableRegistrationModal;
