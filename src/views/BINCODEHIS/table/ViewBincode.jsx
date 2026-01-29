import React, { useState } from 'react';
import { Modal, Descriptions, Tag, Divider, Typography, Space, Row, Col, Card, Statistic, Badge } from 'antd';
import { 
  BarcodeOutlined, 
  QrcodeOutlined, 
  FileTextOutlined, 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined,
  InfoCircleOutlined,
  DatabaseOutlined,
  SettingOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const ViewBincode = ({ visible, onCancel, bincodeData }) => {
  const [loading, setLoading] = useState(false);

  if (!bincodeData) return null;

  const formatDateTime = (dateTimeStr) => {
    if (!dateTimeStr) return 'N/A';
    try {
      return dayjs(dateTimeStr).format('DD/MM/YYYY HH:mm:ss');
    } catch {
      return dateTimeStr;
    }
  };

  const getQualityStatus = (goodQty, badQty, totalQty) => {
    if (!totalQty || totalQty === 0) return { status: 'N/A', color: 'default' };
    
    const goodPercentage = (goodQty / totalQty) * 100;
    
    if (goodPercentage >= 95) return { status: 'Excellent', color: 'success' };
    if (goodPercentage >= 85) return { status: 'Good', color: 'processing' };
    if (goodPercentage >= 70) return { status: 'Fair', color: 'warning' };
    return { status: 'Poor', color: 'error' };
  };

  const qualityStatus = getQualityStatus(
    parseInt(bincodeData.GOOD_QTY) || 0,
    parseInt(bincodeData.BAD_QTY) || 0,
    parseInt(bincodeData.TOTAL_QTY) || 0
  );

  return (
    <Modal
      title={
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <BarcodeOutlined className="text-blue-500 text-xl" />
            <span className="text-lg font-semibold">Bincode Details</span>
          </div>
          <Tag color="blue" className="text-xs">
            ID: {bincodeData.BCR_ID || 'N/A'}
          </Tag>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={1200}
      centered
      destroyOnClose
      className="bincode-view-modal"
    >
      <div className="space-y-6">
        {/* Header Information */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-0">
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Statistic
                title="Total Quantity"
                value={bincodeData.TOTAL_QTY || 0}
                prefix={<DatabaseOutlined className="text-blue-500" />}
                valueStyle={{ color: '#1890ff', fontSize: '24px' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Good Quantity"
                value={bincodeData.GOOD_QTY || 0}
                prefix={<CheckCircleOutlined className="text-green-500" />}
                valueStyle={{ color: '#52c41a', fontSize: '24px' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Bad Quantity"
                value={bincodeData.BAD_QTY || 0}
                prefix={<CloseCircleOutlined className="text-red-500" />}
                valueStyle={{ color: '#ff4d4f', fontSize: '24px' }}
              />
            </Col>
          </Row>
          
          <Divider className="my-4" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge 
                status={qualityStatus.color} 
                text={
                  <Text strong className="text-lg">
                    Quality Status: {qualityStatus.status}
                  </Text>
                }
              />
            </div>
            <Tag color={qualityStatus.color} className="text-sm px-3 py-1">
              {qualityStatus.status}
            </Tag>
          </div>
        </Card>

        {/* Main Information */}
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Card 
              title={
                <div className="flex items-center gap-2">
                  <InfoCircleOutlined className="text-blue-500" />
                  <span>Basic Information</span>
                </div>
              }
              size="small"
              className="h-full"
            >
              <Descriptions column={1} size="small" colon={false}>
                <Descriptions.Item label="Device">
                  <Text strong>{bincodeData.DEVICE || 'N/A'}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Model">
                  <Tag color="blue">{bincodeData.DEVICE_STYPE || 'N/A'}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Equipment Type">
                  <Text>{bincodeData.EQP_TYPE || 'N/A'}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Equipment ID">
                  <Text code>{bincodeData.EQUIPMENT_ID || 'N/A'}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Operation">
                  <Tag color="green">{bincodeData.OPERATION || 'N/A'}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Time Unpacking">
                  <div className="flex items-center gap-2">
                    <ClockCircleOutlined className="text-orange-500" />
                    <Text>{formatDateTime(bincodeData.TIME_UNPACKING)}</Text>
                  </div>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          
          <Col span={12}>
            <Card 
              title={
                <div className="flex items-center gap-2">
                  <FileTextOutlined className="text-green-500" />
                  <span>Production Details</span>
                </div>
              }
              size="small"
              className="h-full"
            >
              <Descriptions column={1} size="small" colon={false}>
                <Descriptions.Item label="Lot Number">
                  <Text strong className="text-lg">{bincodeData.LOT_NUMBER || 'N/A'}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Revision No">
                  <Text code>{bincodeData.REVISION_NO || 'N/A'}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Location No">
                  <div className="flex items-center gap-2">
                    <EnvironmentOutlined className="text-blue-500" />
                    <Text>{bincodeData.LOCATION_NO || 'N/A'}</Text>
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Transfer Time">
                  <div className="flex items-center gap-2">
                    <ClockCircleOutlined className="text-orange-500" />
                    <Text>{formatDateTime(bincodeData.TRANS_TIME)}</Text>
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Time Unpacking">
                  <div className="flex items-center gap-2">
                    <ClockCircleOutlined className="text-orange-500" />
                    <Text>{formatDateTime(bincodeData.TIME_UNPACKING)}</Text>
                  </div>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
        </Row>

        {/* Bincode Display */}
        <Card 
          title={
            <div className="flex items-center gap-1">
              <QrcodeOutlined className="text-purple-500" />
              <span>Bincode Data</span>
            </div>
          }
          className="bg-gradient-to-r from-purple-50 to-pink-50 border-0"
        >
          <div className="bg-white p-4 rounded-lg border-2 border-dashed border-purple-200">
            <div className="text-center">
              <Text className="text-xs text-gray-500 block mb-2">BIN CODE</Text>
              <div className="bg-white p-3 rounded border border-gray-300 inline-block">
                <Text 
                  className="text-lg font-mono font-bold text-purple-600 break-all"
                  style={{ 
                    wordBreak: 'break-all',
                    maxWidth: '1000px',
                    display: 'inline-block'
                  }}
                >
                  {bincodeData.BIN_CODE || 'N/A'}
                </Text>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Modal>
  );
};

export default ViewBincode;
