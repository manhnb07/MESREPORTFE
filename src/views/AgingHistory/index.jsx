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
import TestbobcadTable from './table/AgingTable';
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

const AgingHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [typematerial, setTypematerial] = useState([]);
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';
  const typematerialOptions = [
    { value: 'SOLDER', label: 'Solder' },
    { value: 'EPOXY', label: 'Epoxy' },
    { value: 'EMC', label: 'Emc' }
  ];
  const [matbarcode, setMatBarcode] = useState('');
  const [material, setMaterial] = useState('');
  const [lotno, setLotno] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Default columns
  const defaultCols = useMemo(() => [
    {
        title: t('STATUS'),
        id: 'STATUS',
        kind: 'Custom',
        readonly: false,
        width: 120,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_ID'),
      id: 'EQP_ID',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FRIDGE_EQP'),
      id: 'FRIDGE_EQP',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MAT_KIND'),
      id: 'MAT_KIND',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
        title: t('MAT_BARCODE'),
        id: 'MAT_BARCODE',
        kind: 'Custom',
        readonly: false,
        width: 300,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('MATERIAL'),
      id: 'MATERIAL',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT_NO'),
      id: 'LOT_NO',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QTY'),
      id: 'QTY',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNIT_NO'),
      id: 'UNIT_NO',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TIME_FRIDGE_OUT'),
      id: 'TIME_FRIDGE_OUT',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('AG_IN_TIME'),
      id: 'AG_IN_TIME',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('AG_OUT_TIME'),
      id: 'AG_OUT_TIME',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('USE_TIME'),
      id: 'USE_TIME',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPEC_TIME_AGING'),
      id: 'SPEC_TIME_AGING',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPEC_USE_TIME'),
      id: 'SPEC_USE_TIME',
      kind: 'Custom',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TIME_SCAN'),
      id: 'TIME_SCAN',
      kind: 'Custom',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
        title: t('TO_TIME_SCAN'),
        id: 'TO_TIME_SCAN',
        kind: 'Custom',
        readonly: false,
        width: 180,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_USE_TIME'),
      id: 'EQP_USE_TIME',
      kind: 'Custom',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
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
      const hasTypeMaterial = Array.isArray(typematerial) && typematerial.length > 0;
      const hasMatBarcode = !!(matbarcode && matbarcode.trim());
      const hasMaterial = !!(material && material.trim());
      const hasLotNo = !!(lotno && lotno.trim());

      if (!hasTimeRange && !hasTypeMaterial && !hasMatBarcode && !hasMaterial && !hasLotNo) {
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
        typematerial: typematerial?.length ? typematerial : undefined,
        matbarcode: matbarcode || undefined,
        material: material || undefined,
        lotno: lotno || undefined,
        offset: 0,
        limit: 50000
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/aging`, {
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
      const hasTypeMaterial = Array.isArray(typematerial) && typematerial.length > 0;
      const hasMatBarcode = !!(matbarcode && matbarcode.trim());
      const hasMaterial = !!(material && material.trim());
      const hasLotNo = !!(lotno && lotno.trim());

      if (!hasTimeRange && !hasTypeMaterial && !hasMatBarcode && !hasMaterial && !hasLotNo) {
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
        typematerial: typematerial?.length ? typematerial : undefined,
        matbarcode: matbarcode || undefined,
        material: material || undefined,
        lotno: lotno || undefined
      };

      // Step 1: Metadata
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/aging/export-metadata`,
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
        `${API_BASE_URL}/api/aging/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      const contentDisposition = response.headers['content-disposition'] || '';
      let fileName = 'aging_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }
      const contentType = response.headers['content-type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `aging_export_${Date.now()}.zip`;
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
    setTypematerial([]);
    setMatBarcode('');
    setMaterial('');
    setLotno('');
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
              REPORT AGING HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze aging history data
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
              <FloatingLabel label="Type Material">
                <Select
                  mode="multiple"
                  size="small"
                  value={typematerial}
                  onChange={setTypematerial}
                  options={typematerialOptions}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Chọn Loại NVL"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={6}>
              <FloatingLabel label="Mat Barcode">
                <Input.TextArea
                  value={matbarcode}
                  onChange={(e) => setMatBarcode(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', height: '32px', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập BARCODE NVL"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Material">
                <Input.TextArea
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', height: '32px', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập MATERIAL"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Lot No">
                <Input.TextArea
                  value={lotno}
                  onChange={(e) => setLotno(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', height: '32px', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT NO"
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
          <TestbobcadTable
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

export default AgingHistory;