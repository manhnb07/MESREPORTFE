import React, { useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  InputNumber,
  message,
  Button,
  Space
} from 'antd';
import {
  SettingOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import * as XLSX from 'xlsx';

const { TextArea } = Input;

const DeviceModal = ({ visible, onCancel, onOk, device, loading }) => {
  const [form] = Form.useForm();
  const fileInputRef = React.useRef();

  useEffect(() => {
    if (visible) {
      if (device) {
        form.setFieldsValue({
          name: device.name,
          ip: device.ip,
          port: device.port,
          description: device.description,
          equp_model: device.equp_model,
          server_no: device.server_no,
          ip_server: device.ip_server
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          equp_model: '',
          server_no: '',
          ip_server: ''
        });
      }
    }
  }, [visible, device, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (!ipRegex.test(values.ip)) {
        message.error('Địa chỉ IP không hợp lệ');
        return;
      }
      if (values.port < 1 || values.port > 65535) {
        message.error('Port phải trong khoảng 1-65535');
        return;
      }
      const deviceData = {
        ...values,
        id: device?.id || Date.now(),
        createdAt: device?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      onOk(deviceData);
      form.resetFields();
    } catch {}
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  // Hàm xử lý import Excel
  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
      let invalidRows = 0;
      let validDevices = [];
      const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      json.forEach((row) => {
        const device = {
          name: String(row.name || row['Tên thiết bị'] || '').trim(),
          ip: String(row.ip || row['Địa chỉ IP'] || '').trim(),
          port: String(row.port || row['Port'] || '').trim(),
          equp_model: String(row.equp_model || row['Model thiết bị'] || '').trim(),
          server_no: String(row.server_no || row['Server No'] || '').trim(),
          ip_server: String(row.ip_server || row['IP Server'] || '').trim(),
          description: String(row.description || row['Mô tả'] || '').trim()
        };
        if (!device.name || !device.ip || !device.port) {
          invalidRows++;
          return;
        }
        if (!ipRegex.test(device.ip)) {
          invalidRows++;
          return;
        }
        const portNum = Number(device.port);
        if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
          invalidRows++;
          return;
        }
        device.port = portNum;
        validDevices.push(device);
      });
      if (validDevices.length === 0) {
        message.error('Không có thiết bị hợp lệ trong file!');
        return;
      }
      let successCount = 0;
      let failCount = 0;
      for (const device of validDevices) {
        try {
          const res = await fetch('http://192.168.60.118:8001/api/devicesmcserver', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(device)
          });
          if (res.ok) {
            successCount++;
          } else {
            failCount++;
          }
        } catch {
          failCount++;
        }
      }
      if (successCount > 0) {
        message.success(`Đã thêm thành công ${successCount} thiết bị từ file Excel!`);
      }
      if (failCount > 0 || invalidRows > 0) {
        message.warning(`Có ${failCount} thiết bị lỗi khi gửi lên backend và ${invalidRows} dòng dữ liệu không hợp lệ bị bỏ qua.`);
      }
      if (successCount > 0) {
        onCancel();
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <Modal
      title={
        <Space>
          <SettingOutlined />
          {device ? 'Sửa thiết bị' : 'Thêm thiết bị mới'}
        </Space>
      }
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
      width={500}
      okText={device ? 'Cập nhật' : 'Thêm'}
      cancelText="Hủy"
      destroyOnHidden
      styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
      footer={[
        <input
          key="import"
          type="file"
          accept=".xlsx,.xls"
          style={{ display: 'none' }}
          ref={fileInputRef}
          onChange={handleImportExcel}
        />,
        <Button
          key="importBtn"
          onClick={() => fileInputRef.current.click()}
          style={{ marginRight: 8 }}
        >
          Import Excel
        </Button>,
        <Button
          key="ok"
          type="primary"
          onClick={handleOk}
          loading={loading}
        >
          {device ? 'Cập nhật' : 'Thêm'}
        </Button>,
        <Button
          key="cancel"
          onClick={handleCancel}
        >
          Hủy
        </Button>
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        size="small"
      >
        <div style={{ marginBottom: 12 }}>
          <h4 style={{ marginBottom: 12, color: '#1890ff', fontSize: '14px' }}>
            <InfoCircleOutlined style={{ marginRight: 6, fontSize: '12px' }} />
            Thông tin cơ bản
          </h4>
          <Form.Item
            name="name"
            label="Tên thiết bị"
            rules={[
              { required: true, message: 'Vui lòng nhập tên thiết bị' },
              { max: 100, message: 'Tên thiết bị không được quá 100 ký tự' }
            ]}
          >
            <Input placeholder="Nhập tên thiết bị" size="small" />
          </Form.Item>
          <Form.Item
            name="ip"
            label="Địa chỉ IP"
            rules={[
              { required: true, message: 'Vui lòng nhập địa chỉ IP' },
              { pattern: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/, message: 'Địa chỉ IP không hợp lệ' }
            ]}
          >
            <Input placeholder="192.168.1.100" size="small" />
          </Form.Item>
          <Form.Item
            name="port"
            label="Port"
            rules={[
              { required: true, message: 'Vui lòng nhập port' },
              { type: 'number', min: 1, max: 65535, message: 'Port phải trong khoảng 1-65535' }
            ]}
          >
            <InputNumber min={1} max={65535} style={{ width: '100%' }} placeholder="80" size="small" />
          </Form.Item>
          <Form.Item
            name="equp_model"
            label="Model thiết bị"
            rules={[
              { max: 100, message: 'Model không được quá 100 ký tự' }
            ]}
          >
            <Input placeholder="Model thiết bị (tùy chọn)" size="small" />
          </Form.Item>
          <Form.Item
            name="server_no"
            label="Server No"
            rules={[
              { max: 100, message: 'Server No không được quá 100 ký tự' }
            ]}
          >
            <Input placeholder="Server No (tùy chọn)" size="small" />
          </Form.Item>
          <Form.Item
            name="ip_server"
            label="IP Server"
            rules={[
              { max: 100, message: 'IP Server không được quá 100 ký tự' }
            ]}
          >
            <Input placeholder="IP Server (tùy chọn)" size="small" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Mô tả"
          >
            <TextArea
              rows={2}
              placeholder="Nhập mô tả thiết bị (tùy chọn)"
              maxLength={200}
              showCount
              size="small"
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default DeviceModal; 