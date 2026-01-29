import React, { useState, useMemo } from 'react';
import { 
  Table, 
  Input, 
  Button, 
  Card, 
  Tag, 
  Tooltip, 
  Popconfirm, 
  message,
  Modal,
  Form,
  Select
} from 'antd';
import { 
  SearchOutlined, 
  ReloadOutlined, 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  SettingOutlined
} from '@ant-design/icons';
import axios from 'axios';

const EquipmentTable = ({ 
  equipmentOptions, 
  onEquipmentChange,
  API_BASE_URL 
}) => {
  // States
  const [equipmentSearchText, setEquipmentSearchText] = useState('');
  const [equipmentTableLoading, setEquipmentTableLoading] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [equipmentForm] = Form.useForm();
  
  const [equipmentSorting, setEquipmentSorting] = useState({
    field: 'label',
    order: 'ascend'
  });

  // Computed values
  const filteredEquipmentOptions = useMemo(() => {
    if (!equipmentSearchText) return equipmentOptions;
    
    return equipmentOptions.filter(equipment => 
      equipment.label.toLowerCase().includes(equipmentSearchText.toLowerCase()) ||
      equipment.value.toLowerCase().includes(equipmentSearchText.toLowerCase())
    );
  }, [equipmentOptions, equipmentSearchText]);

  const sortedEquipmentOptions = useMemo(() => {
    const sorted = [...filteredEquipmentOptions];
    sorted.sort((a, b) => {
      const aValue = a[equipmentSorting.field];
      const bValue = b[equipmentSorting.field];
      
      if (equipmentSorting.order === 'ascend') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });
    return sorted;
  }, [filteredEquipmentOptions, equipmentSorting]);

  // Event handlers
  const handleEquipmentTableChange = (pagination, filters, sorter) => {
    if (sorter.field) {
      setEquipmentSorting({
        field: sorter.field,
        order: sorter.order
      });
    }
  };

  const handleEquipmentSearch = (value) => {
    setEquipmentSearchText(value);
  };

  const handleEquipmentReset = () => {
    setEquipmentSearchText('');
    setEquipmentSorting({ field: 'label', order: 'ascend' });
  };

  const handleEditEquipment = (equipment) => {
    setEditingEquipment(equipment);
    equipmentForm.setFieldsValue({
      value: equipment.value,
      label: equipment.label,
      type: equipment.type
    });
    setIsFormModalVisible(true);
  };

  const handleDeleteEquipment = async (equipment) => {
    try {
      setEquipmentTableLoading(true);
      const response = await axios.delete(`${API_BASE_URL}/api/psgspiinspec/equipment/${equipment.value}`);
      if (response.data.success) {
        message.success('Equipment deleted successfully');
        onEquipmentChange(); // Refresh parent component
      } else {
        message.error(response.data.message || 'Failed to delete equipment');
      }
    } catch (error) {
      console.error('Error deleting equipment:', error);
      message.error('Failed to delete equipment');
    } finally {
      setEquipmentTableLoading(false);
    }
  };

  const handleEquipmentSubmit = async (values) => {
    try {
      setEquipmentTableLoading(true);
      if (editingEquipment) {
        // Update existing equipment
        const response = await axios.put(`${API_BASE_URL}/api/psgspiinspec/equipment/${editingEquipment.value}`, {
          value: values.value,
          label: values.label,
          type: values.type
        });
        if (response.data.success) {
          message.success('Equipment updated successfully');
          setEditingEquipment(null);
          equipmentForm.resetFields();
          setIsFormModalVisible(false);
          onEquipmentChange(); // Refresh parent component
        } else {
          message.error(response.data.message || 'Failed to update equipment');
        }
      } else {
        // Add new equipment
        const response = await axios.post(`${API_BASE_URL}/api/psgspiinspec/equipment`, values);
        if (response.data.success) {
          message.success('Equipment added successfully');
          equipmentForm.resetFields();
          setIsFormModalVisible(false);
          onEquipmentChange(); // Refresh parent component
        } else {
          message.error(response.data.message || 'Failed to add equipment');
        }
      }
    } catch (error) {
      console.error('Error saving equipment:', error);
      message.error('Failed to save equipment');
    } finally {
      setEquipmentTableLoading(false);
    }
  };

  const showAddForm = () => {
    setEditingEquipment(null);
    equipmentForm.resetFields();
    // Set default type for new equipment
    equipmentForm.setFieldsValue({
      type: 'SPI' // Default to SPI for new equipment
    });
    setIsFormModalVisible(true);
  };

  // Table columns
  const columns = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      render: (_, __, index) => {
        return index + 1;
      }
    },
    {
      title: 'Equipment ID',
      dataIndex: 'value',
      key: 'value',
      sorter: true,
      width: 200,
      render: (value) => (
        <Tooltip title={value}>
          <div className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
            {value}
          </div>
        </Tooltip>
      )
    },
    {
      title: 'Equipment Name',
      dataIndex: 'label',
      key: 'label',
      sorter: true,
      width: 150,
      render: (label) => (
        <div className="font-medium text-blue-600">{label}</div>
      )
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => {
        const colorMap = {
          'AOI': 'blue',
          'SPI': 'green',
          'AOI_IMG': 'purple'
        };
        return (
          <Tag color={colorMap[type] || 'orange'}>
            {type}
          </Tag>
        );
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <div className="flex items-center gap-1">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEditEquipment(record)}
              className="text-green-500 hover:text-green-700"
            />
          </Tooltip>
          <Popconfirm
            title="Xác nhận xóa"
            description="Bạn có chắc chắn muốn xóa equipment này?"
            onConfirm={() => handleDeleteEquipment(record)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa">
              <Button
                type="text"
                icon={<DeleteOutlined />}
                size="small"
                className="text-red-500 hover:text-red-700"
              />
            </Tooltip>
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <>
      {/* Search and Filter Section */}
      <Card size="small" className="bg-gray-50 mb-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Input.Search
              placeholder="Tìm kiếm Equipment ID hoặc Name..."
              value={equipmentSearchText}
              onChange={(e) => handleEquipmentSearch(e.target.value)}
              prefix={<SearchOutlined />}
              allowClear
              className="max-w-md"
            />
          </div>
          <div className="flex items-center gap-2">
            <Tooltip title="Reset bộ lọc">
              <Button
                icon={<ReloadOutlined />}
                onClick={handleEquipmentReset}
                size="small"
              />
            </Tooltip>
            <Tag color="green">
              {filteredEquipmentOptions.length} kết quả
            </Tag>
          </div>
        </div>
      </Card>

      {/* Equipment Table */}
      <Card size="small" className="equipment-table-card">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <SettingOutlined className="text-blue-500" />
            <span className="font-medium">Danh sách Equipment</span>
            <Tag color="blue">
              {equipmentOptions.length} Equipment
            </Tag>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={showAddForm}
            size="small"
          >
            Thêm mới
          </Button>
        </div>
        
        <Table
          dataSource={sortedEquipmentOptions}
          columns={columns}
          onChange={handleEquipmentTableChange}
          loading={equipmentTableLoading}
          size="small"
          rowKey="value"
          className="equipment-table"
          scroll={{ y: 400 }}
          pagination={false}
        />
      </Card>

      {/* Equipment Form Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <EditOutlined className="text-green-500" />
            <span>{editingEquipment ? 'Chỉnh sửa Equipment' : 'Thêm Equipment mới'}</span>
            {editingEquipment && (
              <Tag color="orange">Đang chỉnh sửa</Tag>
            )}
          </div>
        }
        open={isFormModalVisible}
        onCancel={() => {
          setIsFormModalVisible(false);
          setEditingEquipment(null);
          equipmentForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={equipmentForm}
          layout="vertical"
          onFinish={handleEquipmentSubmit}
          className="equipment-form"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="value"
              label={
                <div className="flex items-center gap-1">
                  <span>Equipment ID</span>
                  <Tag color="red" size="small">*</Tag>
                </div>
              }
              rules={[
                { required: true, message: 'Vui lòng nhập Equipment ID!' },
                { pattern: /^[A-Z0-9_]+$/, message: 'Equipment ID chỉ được chứa chữ hoa, số và dấu gạch dưới!' }
              ]}
            >
              <Input 
                placeholder="VD: NSMT001_SPI01_CSV" 
                className="font-mono"
              />
            </Form.Item>
            
            <Form.Item
              name="label"
              label={
                <div className="flex items-center gap-1">
                  <span>Equipment Name</span>
                  <Tag color="red" size="small">*</Tag>
                </div>
              }
              rules={[
                { required: true, message: 'Vui lòng nhập Equipment Name!' }
              ]}
            >
              <Input placeholder="VD: NSMT001" />
            </Form.Item>
          </div>
          
          <Form.Item
            name="type"
            label={
              <div className="flex items-center gap-1">
                <span>Type</span>
                <Tag color="red" size="small">*</Tag>
              </div>
            }
            rules={[
              { required: true, message: 'Vui lòng chọn Type!' }
            ]}
          >
            <Select
              placeholder="Chọn Type"
              options={[
                { value: 'AOI', label: 'AOI' },
                { value: 'SPI', label: 'SPI' },
                { value: 'AOI_IMG', label: 'AOI_IMG' },
                { value: 'SPI_IMG', label: 'SPI_IMG' }
              ]}
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <div className="flex justify-end gap-2">
              <Button 
                onClick={() => {
                  setIsFormModalVisible(false);
                  setEditingEquipment(null);
                  equipmentForm.resetFields();
                }}
              >
                Hủy
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                icon={editingEquipment ? <EditOutlined /> : <PlusOutlined />}
                loading={equipmentTableLoading}
              >
                {editingEquipment ? 'Cập nhật' : 'Thêm'}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default EquipmentTable; 