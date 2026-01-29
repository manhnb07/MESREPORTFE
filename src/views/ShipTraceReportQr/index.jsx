import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Input, Button, Select, message, Spin, Card, Typography, Row, Col } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import ShipTraceReportQrTabel from './Table/ShipTraceReportQrTabel';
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

const ShipTraceReportQr = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const [qrCode, setQrCode] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000000; // Maximum page size
  const maxRows = 1_000_000; // Maximum number of rows to display
  const [modelSip, setModelSip] = useState([]);
  const [modelSipOptions, setModelSipOptions] = useState([]);
  const [modelSipOptionsLoaded, setModelSipOptionsLoaded] = useState(false);
  const [modelSipOptionsLoading, setModelSipOptionsLoading] = useState(false);
  const [bmuModel, setBmuModel] = useState([]);
  const [bmuModelOptions, setBmuModelOptions] = useState([]);
  const [bmuModelOptionsLoaded, setBmuModelOptionsLoaded] = useState(false);
  const [bmuModelOptionsLoading, setBmuModelOptionsLoading] = useState(false);
  const [lotSip, setLotSip] = useState('');
  const [lotBmu, setLotBmu] = useState('');
  const [bmuSn, setBmuSn] = useState('');
  const [inputTouched, setInputTouched] = useState(false);
  const [outBox, setOutBox] = useState('');
  const [reelNo, setReelNo] = useState('');
  const [inBox, setInBox] = useState('');
  const [packingId, setPackingId] = useState('');

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Fetch Model Sip options lazily on first dropdown open
  const fetchModelSipOptions = useCallback(async () => {
    if (modelSipOptionsLoaded || modelSipOptionsLoading) return;
    try {
      setModelSipOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/sipmodel`);
      const options = response.data.map(item => ({
        value: item.value,
        label: item.label
      }));
      setModelSipOptions(options);
      setModelSipOptionsLoaded(true);
    } catch (error) {
      message.error(error.response?.data?.detail || 'Failed to fetch model options');
    } finally {
      setModelSipOptionsLoading(false);
    }
  }, [API_BASE_URL, modelSipOptionsLoaded, modelSipOptionsLoading]);

  // Fetch Bmu Model options lazily on first dropdown open
  const fetchBmuModelOptions = useCallback(async () => {
    if (bmuModelOptionsLoaded || bmuModelOptionsLoading) return;
    try {
      setBmuModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/bmumodel`);
      const options = response.data.map(item => ({
        value: item.value,
        label: item.label
      }));
      setBmuModelOptions(options);
      setBmuModelOptionsLoaded(true);
    } catch (error) {
      message.error(error.response?.data?.detail || 'Failed to fetch model options');
    } finally {
      setBmuModelOptionsLoading(false);
    }
  }, [API_BASE_URL, bmuModelOptionsLoaded, bmuModelOptionsLoading]);

  // Remove auto-fetch; load on first dropdown open
  useEffect(() => {
    // Intentionally left blank to avoid auto-loading options
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('CUSTOMER NAME'),
      id: 'customer_name',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU MODEL'),
      id: 'bmu_model',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP LOT'),
      id: 'sip_lot',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP PCB'),
      id: 'sip_pcb',
      kind: 'Text',
      readonly: true,
      width: 205,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR CODE'),
      id: 'qr_code',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU LOT'),
      id: 'bmu_lot',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU PCB'),
      id: 'bmu_pcb',
      kind: 'Text',
      readonly: true,
      width: 205,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU SN'),
      id: 'bmu_sn',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('INBOX ID'),
      id: 'inbox_id',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OUTBOX ID'),
      id: 'outbox_id',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PACKING LOT'),
      id: 'packing_lot',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL LOT1'),
      id: 'reel_lot1',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL QTY1'),
      id: 'reel_qty1',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL LOT2'),
      id: 'reel_lot2',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL QTY2'),
      id: 'reel_qty2',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL LOT3'),
      id: 'reel_lot3',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL QTY3'),
      id: 'reel_qty3',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TOTAL QTY'),
      id: 'total_qty',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRAY QR CODE'),
      id: 'tray_qr_code',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PACKING TIME'),
      id: 'packing_time',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRANS TIME'),
      id: 'trans_time',
      kind: 'Text',
      readonly: true,
      width: 150,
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
    // Kiểm tra nếu tất cả các input đều rỗng
    const isEmpty =
      (!modelSip || modelSip.length === 0) &&
      (!bmuModel || bmuModel.length === 0) &&
      !lotSip &&
      !lotBmu &&
      !bmuSn &&
      !qrCode &&
      !outBox &&
      !reelNo &&
      !inBox &&
      !packingId;
    if (isEmpty) {
      setInputTouched(true);
      message.warning('Vui lòng nhập ít nhất một điều kiện tìm kiếm!\nPlease enter at least one search condition!');
      return;
    }
    setInputTouched(false);
    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        modelSip: modelSip && modelSip.length > 0 ? modelSip : undefined,
        bmuModel: bmuModel && bmuModel.length > 0 ? bmuModel : undefined,
        lotSip: lotSip || undefined,
        lotBmu: lotBmu || undefined,
        bmuSn: bmuSn || undefined,
        qrCode: qrCode || undefined,
        outBox: outBox || undefined,
        reelNo: reelNo || undefined,
        inBox: inBox || undefined,
        packingId: packingId || undefined,
        offset: 0,
        limit: pageSize
      };
      // Xóa các field undefined/null
      const cleanParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null));
      // console.log('Body gửi lên:', JSON.stringify({ params: cleanParams }));
      const response = await axios.post(`${API_BASE_URL}/api/shptraceability`, {
        params: cleanParams
      });
  
      const formattedData = response.data.data.map(item => ({
        customer_name: item.CUSTOMER_NAME || '',
        bmu_model: item.BMU_MODEL || '',
        sip_lot: item.SIP_LOT || '',
        sip_pcb: item.SIP_PCB || '',
        qr_code: item.QR_CODE || '',
        bmu_lot: item.BMU_LOT || '',
        bmu_pcb: item.BMU_PCB || '',
        bmu_sn: item.BMU_SN || '',
        inbox_id: item.INBOX_ID || '',
        outbox_id: item.OUTBOX_ID || '',
        packing_lot: item.PACKING_LOT || '',
        reel_lot1: item.REEL_LOT1 || '',
        reel_qty1: item.REEL_QTY1 || '',
        reel_lot2: item.REEL_LOT2 || '',
        reel_qty2: item.REEL_QTY2 || '',
        reel_lot3: item.REEL_LOT3 || '',
        reel_qty3: item.REEL_QTY3 || '',
        total_qty: item.TOTAL_QTY || '',
        tray_qr_code: item.TRAY_QR_CODE || '',
        packing_time: item.PACKING_TIME || '',
        trans_time: item.TRANS_TIME || ''
      }));
  
      // console.log('API Response:', response.data);
      // console.log('Formatted Data:', formattedData);
      setGridData(formattedData);
      setNumRows(Math.min(formattedData.length, maxRows));
      setHasMore(formattedData.length === pageSize && formattedData.length < maxRows);
      // console.log('Data fetched:', formattedData);
      message.success(`Fetched ${formattedData.length} records successfully`);
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Load more data when scrolling
  const loadMoreData = async () => {
    if (!hasMore || isLoadingMore) return;
    
    try {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      const params = {
        modelSip: modelSip && modelSip.length > 0 ? modelSip : undefined,
        bmuModel: bmuModel && bmuModel.length > 0 ? bmuModel : undefined,
        lotSip: lotSip || undefined,
        lotBmu: lotBmu || undefined,
        bmuSn: bmuSn || undefined,
        qrCode: qrCode || undefined,
        outBox: outBox || undefined,
        reelNo: reelNo || undefined,
        inBox: inBox || undefined,
        packingId: packingId || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      const cleanParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null));
      const response = await axios.post(`${API_BASE_URL}/api/shptraceability`, { params: cleanParams });
      const newData = response.data.data.map(item => ({
        customer_name: item.CUSTOMER_NAME || '',
        bmu_model: item.BMU_MODEL || '',
        sip_lot: item.SIP_LOT || '',
        sip_pcb: item.SIP_PCB || '',
        qr_code: item.QR_CODE || '',
        bmu_lot: item.BMU_LOT || '',
        bmu_pcb: item.BMU_PCB || '',
        bmu_sn: item.BMU_SN || '',
        inbox_id: item.INBOX_ID || '',
        outbox_id: item.OUTBOX_ID || '',
        packing_lot: item.PACKING_LOT || '',
        reel_lot1: item.REEL_LOT1 || '',
        reel_qty1: item.REEL_QTY1 || '',
        reel_lot2: item.REEL_LOT2 || '',
        reel_qty2: item.REEL_QTY2 || '',
        reel_lot3: item.REEL_LOT3 || '',
        reel_qty3: item.REEL_QTY3 || '',
        total_qty: item.TOTAL_QTY || '',
        tray_qr_code: item.TRAY_QR_CODE || '',
        packing_time: item.PACKING_TIME || '',
        trans_time: item.TRANS_TIME || ''
      }));
      
      if (newData.length === 0) {
        setHasMore(false);
      } else {
        const totalRows = gridData.length + newData.length;
        if (totalRows >= maxRows) {
          setHasMore(false);
          setGridData(prev => [...prev, ...newData.slice(0, maxRows - prev.length)]);
          setNumRows(maxRows);
        } else {
          setGridData(prev => [...prev, ...newData]);
          setNumRows(totalRows);
          setHasMore(newData.length === pageSize);
        }
        setCurrentPage(nextPage);
      }
    } catch (error) {
      console.error('Error loading more data:', error);
      message.error('Failed to load more data');
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Export to Excel with progress modal
  const handleExportExcel = async () => {
    try {
      // Kiểm tra nếu tất cả các input đều rỗng
      const isEmpty =
        (!modelSip || modelSip.length === 0) &&
        (!bmuModel || bmuModel.length === 0) &&
        !lotSip &&
        !lotBmu &&
        !bmuSn &&
        !qrCode &&
        !outBox &&
        !reelNo &&
        !inBox &&
        !packingId;
      if (isEmpty) {
        message.warning('Vui lòng nhập ít nhất một điều kiện tìm kiếm!\nPlease enter at least one search condition!');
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
        modelSip: modelSip && modelSip.length > 0 ? modelSip : undefined,
        bmuModel: bmuModel && bmuModel.length > 0 ? bmuModel : undefined,
        lotSip: lotSip || undefined,
        lotBmu: lotBmu || undefined,
        bmuSn: bmuSn || undefined,
        qrCode: qrCode || undefined,
        outBox: outBox || undefined,
        reelNo: reelNo || undefined,
        inBox: inBox || undefined,
        packingId: packingId || undefined
      };

      // Step 1: Metadata
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/shptraceability/export-metadata`,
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
        `${API_BASE_URL}/api/shptraceability/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      const contentDisposition = response.headers['content-disposition'] || '';
      let fileName = 'shiptraceability_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }
      const contentType = response.headers['content-type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `shiptraceability_export_${Date.now()}.zip`;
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
        ...prev,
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
    setModelSip([]);
    setBmuModel([]);
    setLotSip('');
    setLotBmu('');
    setBmuSn('');
    setQrCode('');
    setOutBox('');
    setReelNo('');
    setInBox('');
    setPackingId('');
    setGridData([]);
    setNumRows(0);
    setCurrentPage(1);
    setHasMore(true);
    message.info('Form reset');
  };

  // if (loading) {
  //   return <LoadingBlur />;
  // }

  return (
    <div style={{ padding: '20px 0px' }}>
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              SHIP TRACEABILITY REPORT QR MAPPING
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze ship traceability QR mapping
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

      {/* Search Filters Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
          <Col span={3}>
              <FloatingLabel label="Model Sip">
                <Select
                  mode="multiple"
                  size="small"
                  value={modelSip}
                  onChange={setModelSip}
                  options={modelSipOptions}
                  loading={modelSipOptionsLoading}
                  suffixIcon={modelSipOptionsLoading ? <LoadingOutlined spin /> : undefined}
                  notFoundContent={modelSipOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                  onDropdownVisibleChange={(open) => { if (open) fetchModelSipOptions(); }}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Select Model Sip"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  style={{ width: '100%', height: '32px', marginTop: 0, borderColor: inputTouched && (!modelSip || modelSip.length === 0) ? 'red' : undefined, boxShadow: inputTouched && (!modelSip || modelSip.length === 0) ? '0 0 0 2px #ff4d4f33' : undefined }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Bmu Model">
                <Select
                  mode="multiple"
                  size="small"
                  value={bmuModel}
                  onChange={setBmuModel}
                  options={bmuModelOptions}
                  loading={bmuModelOptionsLoading}
                  suffixIcon={bmuModelOptionsLoading ? <LoadingOutlined spin /> : undefined}
                  notFoundContent={bmuModelOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                  onDropdownVisibleChange={(open) => { if (open) fetchBmuModelOptions(); }}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Select Bmu Model"
                  maxTagCount="responsive"
                  maxTagTextLength={5}
                  style={{ width: '100%', height: '32px', marginTop: 0, borderColor: inputTouched && (!bmuModel || bmuModel.length === 0) ? 'red' : undefined, boxShadow: inputTouched && (!bmuModel || bmuModel.length === 0) ? '0 0 0 2px #ff4d4f33' : undefined }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Sip">
                <Input.TextArea
                  value={lotSip}
                  onChange={(e) => setLotSip(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !lotSip ? 'red' : undefined, boxShadow: inputTouched && !lotSip ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập LOT SIP"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Bmu">
                <Input.TextArea
                  value={lotBmu}
                  onChange={(e) => setLotBmu(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !lotBmu ? 'red' : undefined, boxShadow: inputTouched && !lotBmu ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập LOT BMU"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Bmu SN">
                <Input.TextArea
                  value={bmuSn}
                  onChange={(e) => setBmuSn(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !bmuSn ? 'red' : undefined, boxShadow: inputTouched && !bmuSn ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập BMU SN"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Qr Code">
                <Input.TextArea
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !qrCode ? 'red' : undefined, boxShadow: inputTouched && !qrCode ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập QR CODE"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Out Box">
                <Input.TextArea
                  value={outBox}
                  onChange={(e) => setOutBox(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !outBox ? 'red' : undefined, boxShadow: inputTouched && !outBox ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập OUT BOX"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Reel No">
                <Input.TextArea
                  value={reelNo}
                  onChange={(e) => setReelNo(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !reelNo ? 'red' : undefined, boxShadow: inputTouched && !reelNo ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập REEL NO"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="In Box">
                <Input.TextArea
                  value={inBox}
                  onChange={(e) => setInBox(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !inBox ? 'red' : undefined, boxShadow: inputTouched && !inBox ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập IN BOX"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Packing Id">
                <Input.TextArea
                  value={packingId}
                  onChange={(e) => setPackingId(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical', borderColor: inputTouched && !packingId ? 'red' : undefined, boxShadow: inputTouched && !packingId ? '0 0 0 2px #ff4d4f33' : undefined }}
                  placeholder="Nhập PACKING ID"
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section styled similar to warehouse page */}
      <Card size="small" style={{ height: 'calc(97vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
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
          <ShipTraceReportQrTabel
            defaultCols={defaultCols}
            gridData={gridData}
            setGridData={setGridData}
            cols={cols}
            setCols={setCols}
            numRows={numRows}
            setNumRows={setNumRows}
            onLoadMore={loadMoreData}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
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

export default ShipTraceReportQr;