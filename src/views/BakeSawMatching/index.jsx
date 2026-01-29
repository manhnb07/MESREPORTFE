import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
// import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import axios from 'axios';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import BakeSawMatchingTable from './table/BakeSawMatchingTable';
import LoadingBlur from 'component/Loader/LoadingBlur';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ExportProgressModal from '../TestFunTionHis/components/ExportProgressModal';
import { HOST_API_SERVER } from 'services/config';

// ==============================|| OPERATION PAGE ||============================== //
// Floating label component (module scope for stable identity)
const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 4px',
        fontSize: 12,
        color: '#1677ff',
        lineHeight: 1,
        zIndex: 2,
        pointerEvents: 'none',
        borderRadius: 4,
        border: '1px solid #e6f4ff'
      }}
    >
      {label}
    </span>
    {children}
  </div>
);

const BakeSawMatching = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const [lotNumber, setLotNumber] = useState('');
  const [pcbId, setpcbId] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Fetch model options from backend lazily when dropdown opens
  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/sipmodel`);
      const options = response.data.map(item => ({
        value: item.value,
        label: item.label
      }));
      setModelOptions(options);
      setModelOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching model options:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch model options');
    } finally {
      setModelOptionsLoading(false);
    }
  }, [API_BASE_URL, modelOptionsLoaded, modelOptionsLoading]);

  // Default columns
  const defaultCols = useMemo(() => [
    {
        title: t('PCB_BARCODE'),
        id: 'PCB_BARCODE',
        kind: 'Custom',
        readonly: false,
        width: 200,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEVICE'),
      id: 'DEVICE',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MODEL'),
      id: 'MODEL',
      kind: 'Text',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT_NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
        title: t('TIME_UNPACKING'),
        id: 'TIME_UNPACKING',
        kind: 'Custom',
        readonly: false,
        width: 170,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRAY_ID'),
      id: 'TRAY_ID',
      kind: 'Custom',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR_CODE'),
      id: 'QR_CODE',
      kind: 'Custom',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TIME_MATCHING'),
      id: 'TIME_MATCHING',
      kind: 'Text',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOCATION'),
      id: 'LOCATION',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_MATCHING'),
      id: 'EQP_MATCHING',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('START_TIME'),
      id: 'START_TIME',
      kind: 'Text',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('END_TIME'),
      id: 'END_TIME',
      kind: 'Text',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PROCESS_TIME'),
      id: 'PROCESS_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_BAKESAW'),
      id: 'EQP_BAKESAW',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  // Query data from backend
  const handleQuery = async () => {
    try {
      setLoading(true);
      const hasTimeRange = !!fromDate && !!toDate;
      const hasModel = Array.isArray(model) && model.length > 0;
      const hasLotNumber = !!(lotNumber && lotNumber.trim());
      const hasPcbId = !!(pcbId && pcbId.trim());
      const hasQrCode = !!(qrCode && qrCode.trim());

      if (!hasTimeRange && !hasModel && !hasLotNumber && !hasPcbId && !hasQrCode) {
        message.warning('Vui lòng chọn thời gian hoặc nhập ít nhất một thông tin tìm kiếm');
        setLoading(false);
        return;
      }

      if ((fromDate && !toDate) || (!fromDate && toDate)) {
        message.warning('Vui lòng chọn đủ Từ ngày và Đến ngày');
        setLoading(false);
        return;
      }

      const params = {
        fromDate: hasTimeRange ? fromDate.format('YYYYMMDDHHmmss') : undefined,
        toDate: hasTimeRange ? toDate.format('YYYYMMDDHHmmss') : undefined,
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        pcbId: pcbId || undefined,
        qrCode: qrCode || undefined,
        offset: 0,
        limit: 50000
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/bakesawmatching`, {
        params
      });
  
      setGridData(response.data.data);
      setNumRows(response.data.data.length);
      // console.log('Data fetched:', response.data.data);
      message.success(`Fetched ${response.data.data.length} records successfully`);
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Export to Excel with progress modal
  const handleExportExcel = async () => {
    try {
      const hasTimeRange = !!fromDate && !!toDate;
      const hasModel = Array.isArray(model) && model.length > 0;
      const hasLotNumber = !!(lotNumber && lotNumber.trim());
      const hasPcbId = !!(pcbId && pcbId.trim());
      const hasQrCode = !!(qrCode && qrCode.trim());

      if (!hasTimeRange && !hasModel && !hasLotNumber && !hasPcbId && !hasQrCode) {
        message.warning('Vui lòng chọn thời gian hoặc nhập ít nhất một thông tin tìm kiếm');
        return;
      }

      if ((fromDate && !toDate) || (!fromDate && toDate)) {
        message.warning('Vui lòng chọn đủ Từ ngày và Đến ngày');
        return;
      }

      // Reset export states
      setExportModalVisible(true);
      setExportProgress(10);
      setExportCurrentStep(0);
      setExportStepDetails({
        prepare: { status: 'processing', message: 'Đang chuẩn bị thông tin xuất file...' }
      });
      setExportError(null);
      setExportSuccess(false);

      const params = {
        fromDate: hasTimeRange ? fromDate.format('YYYYMMDDHHmmss') : undefined,
        toDate: hasTimeRange ? toDate.format('YYYYMMDDHHmmss') : undefined,
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        pcbId: pcbId || undefined,
        qrCode: qrCode || undefined
      };

      // Step 1: Metadata
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/bakesawmatching/export-metadata`,
        { params }
      );
      if (!metadataResponse.data.success) {
        throw new Error(metadataResponse.data.message || 'Failed to get export metadata');
      }
      const metadata = metadataResponse.data.metadata;
      setExportStepDetails(prev => ({
        ...prev,
        prepare: { status: 'success', message: 'Đã chuẩn bị xong thông tin', records: metadata.totalRecords },
        download: { status: 'processing', message: 'Đang tải file về máy...', files: metadata.numFiles }
      }));

      // Step 2: Download
      setExportCurrentStep(1);
      setExportProgress(70);
      const response = await axios.post(
        `${API_BASE_URL}/api/bakesawmatching/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      const contentDisposition = response.headers['content-disposition'] || '';
      let fileName = 'bakesawmatching_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }
      const contentType = response.headers['content-type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `bakesawmatching_export_${Date.now()}.zip`;
      }
      const fileType = fileName.endsWith('.zip') ? 'application/zip' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const blob = new Blob([response.data], { type: fileType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportProgress(100);
      setExportSuccess(true);
      setExportStepDetails(prev => ({
        prepare: { status: 'success', message: 'Đã chuẩn bị xong thông tin' },
        download: { status: 'success', message: 'Đã tải file về máy thành công' }
      }));
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      setExportError(error.response?.data?.message || error.message || 'Lỗi xuất file không xác định');
      setExportProgress(0);
    }
  };

  const handleCloseExportModal = () => {
    setExportModalVisible(false);
    setExportProgress(0);
    setExportCurrentStep(0);
    setExportStepDetails({});
    setExportError(null);
    setExportSuccess(false);
  };

  // Reset all input fields
  const handleReset = () => {
    // console.log('Resetting form fields');
    setFromDate(null);
    setToDate(null);
    setModel([]);
    setLotNumber('');
    setPcbId('');
    setQrCode('');
    setGridData([]);
    setNumRows(0);
    message.info('Form reset');
  };

  // if (loading) {
  //   return <LoadingBlur />;
  // }

  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to warehouse/index.jsx */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT BAKESAW MATCHING
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze bake saw matching data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Truy vấn"
              resetText="Reset"
              exportText="Export Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section (styled like MaterialList) */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
            <Col span={3}>
              <FloatingLabel label="Từ ngày">
                <DatePicker
                  size="small"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Từ ngày"
                  showTime
                  format={dateFmt}
                  value={fromDate}
                  onChange={setFromDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Đến ngày">
                <DatePicker
                  size="small"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Đến ngày"
                  showTime
                  format={dateFmt}
                  value={toDate}
                  onChange={setToDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
            <FloatingLabel label="Model">
              <Select
                mode="multiple"
                size="small"
                value={model}
                onChange={setModel}
                options={modelOptions}
                loading={modelOptionsLoading}
                suffixIcon={modelOptionsLoading ? <LoadingOutlined spin /> : undefined}
                notFoundContent={modelOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                onDropdownVisibleChange={(open) => { if (open) fetchModelOptions(); }}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                placeholder="Select Model"
                maxTagCount="responsive"
                maxTagTextLength={5}
                styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                style={{ width: '100%', height: 32, marginTop: 0 }}
              />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="Lot Number">
              <Input.TextArea value={lotNumber} onChange={(e) => setLotNumber(e.target.value)} 
              autoSize={{ minRows: 1, maxRows: 1 }} 
              style={{ width: '100%', marginTop: 0, resize: 'vertical' }} 
              placeholder="Nhập LOT NUMBER"
              />
            </FloatingLabel>
          </Col>
          <Col span={4}>
            <FloatingLabel label="PCB ID">
              <Input.TextArea value={pcbId} onChange={(e) => setpcbId(e.target.value)} 
              autoSize={{ minRows: 1, maxRows: 1 }} 
              style={{ width: '100%', marginTop: 0, resize: 'vertical' }} 
              placeholder="Nhập PCB ID"
              />
            </FloatingLabel>
          </Col>
          <Col span={5}>
            <FloatingLabel label="Qr Code">
              <Input.TextArea
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                autoSize={{ minRows: 1, maxRows: 1 }}
                style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                placeholder="Nhập QR CODE"
              />
            </FloatingLabel>
          </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section styled similar to warehouse page */}
      <Card size="small" style={{ height: 'calc(102vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        <div style={{ position: 'relative', height: '100%' }}>
          {loading && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(255,255,255,0.5)',
                backdropFilter: 'blur(1px)',
                zIndex: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}
            >
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <BakeSawMatchingTable
            defaultCols={defaultCols}
            gridData={gridData}
            setGridData={setGridData}
            cols={cols}
            setCols={setCols}
            numRows={numRows}
            setNumRows={setNumRows}
          />
        </div>
      </Card>

      {/* Export Progress Modal */}
      <ExportProgressModal
        visible={exportModalVisible}
        onCancel={handleCloseExportModal}
        exportKey="export-progress"
        currentStep={exportCurrentStep}
        totalSteps={2}
        progress={exportProgress}
        stepDetails={exportStepDetails}
        error={exportError}
        success={exportSuccess}
      />
    </div>
  );
};

export default BakeSawMatching;