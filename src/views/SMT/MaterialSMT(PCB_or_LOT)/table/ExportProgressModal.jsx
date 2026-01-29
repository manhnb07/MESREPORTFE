import React, { useState, useEffect } from 'react';
import { Modal, Progress, Steps, Card, Typography, Space, Divider, Tag, Spin, message } from 'antd';
import { 
  FileExcelOutlined, 
  DownloadOutlined, 
  CheckCircleOutlined, 
  LoadingOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  CompressOutlined,
  CloudDownloadOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

const ExportProgressModal = ({ 
  visible, 
  onCancel, 
  exportKey, 
  exportCurrentStep = 0,
  totalSteps = 2,
  progress = 0,
  stepDetails = {},
  error = null,
  success = false
}) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);

  useEffect(() => {
    let timer;
    if (visible && !success && !error) {
      timer = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [visible, success, error]);

  useEffect(() => {
    if (progress > 0 && elapsedTime > 0) {
      const remainingProgress = 100 - progress;
      const timePerPercent = elapsedTime / progress;
      const estimated = Math.ceil(remainingProgress * timePerPercent);
      setEstimatedTime(estimated);
    }
  }, [progress, elapsedTime]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStepIcon = (stepIndex, exportCurrentStep, success) => {
    if (success) return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
    if (stepIndex < exportCurrentStep) return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
    if (stepIndex === exportCurrentStep) return <LoadingOutlined spin />;
    return <ClockCircleOutlined style={{ color: '#d9d9d9' }} />;
  };

  const getStepStatus = (stepIndex, exportCurrentStep, success) => {
    if (success) return 'finish';
    if (stepIndex < exportCurrentStep) return 'finish';
    if (stepIndex === exportCurrentStep) return 'process';
    return 'wait';
  };

  const steps = [
    {
      title: 'Chuẩn bị dữ liệu',
      description: 'Đang xử lý thông tin và chuẩn bị truy vấn',
      icon: <DatabaseOutlined />,
      details: stepDetails.prepare || {}
    },
    {
      title: 'Tải về máy',
      description: 'Đang tải file về máy của bạn',
      icon: <DownloadOutlined />,
      details: stepDetails.download || {}
    }
  ];

  const getProgressColor = () => {
    if (error) return '#ff4d4f';
    if (success) return '#52c41a';
    return '#1890ff';
  };

  const getProgressText = () => {
    if (error) return 'Lỗi xuất file';
    if (success) return 'Hoàn thành xuất file';
    return `Đang xử lý... ${progress}%`;
  };

  // Xử lý khi người dùng muốn đóng modal
  const handleCancel = () => {
    // Nếu đang trong quá trình xuất file (chưa hoàn thành và chưa lỗi)
    if (!success && !error && progress > 0) {
      Modal.confirm({
        title: 'Xác nhận hủy xuất file',
        icon: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
        content: (
          <div>
            <p>Bạn có chắc chắn muốn hủy quá trình xuất file?</p>
            <p style={{ color: '#666', fontSize: '12px' }}>
              • Quá trình xuất file sẽ bị dừng lại<br/>
              • File đang tạo sẽ bị hủy<br/>
              • Thời gian đã chờ sẽ bị mất
            </p>
          </div>
        ),
        okText: 'Hủy xuất file',
        cancelText: 'Tiếp tục',
        okType: 'danger',
        onOk() {
          message.warning('Đã hủy quá trình xuất file');
          onCancel();
        },
        onCancel() {
          // Không làm gì, tiếp tục xuất file
        }
      });
    } else {
      // Nếu đã hoàn thành hoặc có lỗi thì cho phép đóng
      onCancel();
    }
  };

  // Ngăn đóng modal khi click ra ngoài nếu đang xuất file
  const handleMaskClick = () => {
    if (!success && !error && progress > 0) {
      message.warning('Vui lòng chờ quá trình xuất file hoàn thành hoặc click nút "Hủy" để dừng');
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <FileExcelOutlined className="text-blue-500 text-lg" />
            <Title level={5} className="!mb-0">
              {error ? 'Lỗi xuất file Excel' : success ? 'Xuất file thành công' : 'Đang xuất file Excel'}
            </Title>
          </div>
          {!error && !success && (
            <Tag color="processing" icon={<LoadingOutlined spin />} size="small">
              Đang xử lý
            </Tag>
          )}
          {success && (
            <Tag color="success" icon={<CheckCircleOutlined />} size="small">
              Hoàn thành
            </Tag>
          )}
          {error && (
            <Tag color="error" icon={<CheckCircleOutlined />} size="small">
              Lỗi
            </Tag>
          )}
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      onMaskClick={handleMaskClick}
      footer={null}
      width={600}
      centered
      className="export-progress-modal"
      styles={{
        body: {
          padding: '16px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
        }
      }}
    >
      <div className="space-y-4">
        {/* Progress Bar */}
        <Card className="shadow-sm border-0">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Text strong className="text-base">
                {getProgressText()}
              </Text>
              <div className="flex items-center gap-2">
                <ClockCircleOutlined className="text-gray-500 text-sm" />
                <Text type="secondary" className="text-sm">
                  {formatTime(elapsedTime)}
                  {estimatedTime > 0 && ` / ~${formatTime(estimatedTime)}`}
                </Text>
              </div>
            </div>
            
            <Progress
              percent={progress}
              strokeColor={getProgressColor()}
              trailColor="#f0f0f0"
              size="small"
              showInfo={false}
              className="mb-1"
            />
            
            <div className="flex justify-between text-xs text-gray-500">
              <span>Bắt đầu</span>
              <span>Hoàn thành</span>
            </div>
            
            {/* Total Records Info */}
            {stepDetails.prepare?.records && (
              <div className="flex items-center justify-center gap-2 bg-blue-50 p-2 rounded-lg border border-blue-200">
                <DatabaseOutlined className="text-blue-500 text-sm" />
                <Text strong className="text-blue-700 text-sm">
                  Tổng số dòng: {stepDetails.prepare.records.toLocaleString()}
                </Text>
              </div>
            )}
          </div>
        </Card>

        {/* Steps */}
        <Card className="shadow-sm border-0">
          <Steps
            current={exportCurrentStep}
            direction="vertical"
            size="small"
            className="custom-steps"
          >
            {steps.map((step, index) => (
              <Step
                key={index}
                title={
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{step.title}</span>
                    {step.details.status && (
                      <Tag 
                        color={step.details.status === 'success' ? 'success' : 
                               step.details.status === 'error' ? 'error' : 'processing'}
                        size="small"
                      >
                        {step.details.status === 'success' ? 'Hoàn thành' :
                         step.details.status === 'error' ? 'Lỗi' : 'Đang xử lý'}
                      </Tag>
                    )}
                  </div>
                }
                description={
                  <div className="space-y-1">
                    <Text type="secondary" className="text-xs">{step.description}</Text>
                    {step.details.message && (
                      <div className="bg-blue-50 p-1.5 rounded text-xs">
                        <Text type="secondary" className="text-xs">{step.details.message}</Text>
                      </div>
                    )}
                    {step.details.records && (
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <DatabaseOutlined className="text-xs" />
                        <span>{step.details.records.toLocaleString()} bản ghi</span>
                      </div>
                    )}
                    {step.details.files && (
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <FileExcelOutlined className="text-xs" />
                        <span>{step.details.files} file Excel</span>
                      </div>
                    )}
                  </div>
                }
                icon={getStepIcon(index, exportCurrentStep, success)}
                status={getStepStatus(index, exportCurrentStep, success)}
              />
            ))}
          </Steps>
        </Card>

        {/* Error Details */}
        {error && (
          <Card className="shadow-sm border-0 border-l-4 border-red-500 bg-red-50">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircleOutlined className="text-red-500 text-sm" />
                <Text strong className="text-red-600 text-sm">Lỗi xuất file</Text>
              </div>
              <Paragraph className="text-xs text-red-600 mb-0">
                {error}
              </Paragraph>
            </div>
          </Card>
        )}

        {/* Success Details */}
        {success && (
          <Card className="shadow-sm border-0 border-l-4 border-green-500 bg-gradient-to-r from-green-50 to-emerald-50">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                  <CheckCircleOutlined className="text-green-600 text-base" />
                </div>
                <div className="flex-1">
                  <Text strong className="text-green-700 text-base">
                    🎉 Xuất file thành công!
                  </Text>
                  <br />
                  <Text className="text-green-600 text-sm">
                    File Excel đã được tải về máy của bạn
                  </Text>
                </div>
              </div>
              <div className="bg-white/70 p-2 rounded border border-green-200">
                <div className="flex items-center gap-1 text-xs text-green-700">
                  <DownloadOutlined className="text-xs" />
                  <span>📁 Vui lòng kiểm tra thư mục <strong>Downloads</strong></span>
                </div>
                <div className="flex items-center gap-1 text-xs text-green-600 mt-0.5">
                  <FileExcelOutlined className="text-xs" />
                  <span>File đã sẵn sàng để sử dụng</span>
                </div>
                {stepDetails.download?.files && stepDetails.download.files > 1 && (
                  <div className="flex items-center gap-1 text-xs text-green-600 mt-0.5">
                    <CompressOutlined className="text-xs" />
                    <span>Đã tạo {stepDetails.download.files} file Excel</span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* File Information */}
        {stepDetails.create?.files && stepDetails.create.files > 1 && (
          <Card className="shadow-sm border-0 bg-blue-50">
            <div className="flex items-center gap-2">
              <CompressOutlined className="text-blue-500 text-sm" />
              <div>
                <Text strong className="text-blue-600 text-sm">
                  Nhiều file được tạo ({stepDetails.create.files} files)
                </Text>
                <br />
                <Text type="secondary" className="text-xs">
                  Các file sẽ được nén thành file ZIP để tải về
                </Text>
              </div>
            </div>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-3 border-t">
          {error && (
            <button
              onClick={onCancel}
              className="px-3 py-1.5 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
            >
              Đóng
            </button>
          )}
          {success && (
            <button
              onClick={onCancel}
              className="px-3 py-1.5 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors flex items-center gap-1"
            >
              <CloudDownloadOutlined className="text-xs" />
              Hoàn thành
            </button>
          )}
          {!success && !error && progress > 0 && (
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors flex items-center gap-1"
            >
              <ExclamationCircleOutlined className="text-xs" />
              Hủy xuất file
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .export-progress-modal .ant-modal-content {
          border-radius: 12px;
          overflow: hidden;
        }
        
        .custom-steps .ant-steps-item-icon {
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .custom-steps .ant-steps-item-process .ant-steps-item-icon {
          background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
          border-color: #1890ff;
        }
        
        .custom-steps .ant-steps-item-finish .ant-steps-item-icon {
          background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
          border-color: #52c41a;
        }
        
        .custom-steps .ant-steps-item-wait .ant-steps-item-icon {
          background: #f5f5f5;
          border-color: #d9d9d9;
        }
      `}</style>
    </Modal>
  );
};

export default ExportProgressModal; 