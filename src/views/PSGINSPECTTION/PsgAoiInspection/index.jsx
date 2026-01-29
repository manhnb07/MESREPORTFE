import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Modal, Tag, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, SettingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import PsgAoiInspecTable from './Table/PsgAoiInspecTable';
import EquipmentTable from './Table/EquipmentTable';
import LoadingBlur from 'component/Loader/LoadingBlur';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ExportProgressModal from '../../TestFunTionHis/components/ExportProgressModal';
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

const PsgAoiInspection = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  // 1. State for new/renamed filters
  const [equipmentId, setEquipmentId] = useState(''); // Equipment Id (was typeTool)
  // State cho equipment options
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [inspResult, setInspResult] = useState([]); // Insp.Result (was pcbResult)
  const inspResultOptions = [
    { value: 'GOOD', label: 'GOOD' },
    { value: 'PASS', label: 'PASS' },
    { value: 'NG', label: 'NG' },
    { value: 'UNUSED', label: 'UNUSED' },
  ];
  const [lotNumber, setLotNumber] = useState(''); // Lot Number (was barcodeTool)
  const [pcbId, setPcbId] = useState(''); // Pcb_Id (was masterBarcodePcb)
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000; // Hỗ trợ tối đa 1 triệu dòng
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Equipment management states
  const [isEquipmentModalVisible, setIsEquipmentModalVisible] = useState(false);

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Get current user role
  const getCurrentUserRole = () => {
    try {
      const role = localStorage.getItem('role');
      return role ? JSON.parse(role) : null;
    } catch (error) {
      console.error('Error parsing user role:', error);
      return null;
    }
  };

  const isAdmin = getCurrentUserRole() === 'admin';

  // Default columns
  const defaultCols = useMemo(() => [
    { title: t('Eqm_nm'), id: 'Eqm_nm', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Device'), id: 'Device', kind: 'Text', readonly: false, width: 180, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Lot_Number'), id: 'Lot_Number', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Pcb_Id'), id: 'Pcb_Id', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PanelBarcode'), id: 'PanelBarcode', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('DateTime'), id: 'DateTime', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Pad_Tot'), id: 'Pad_Tot', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('No'), id: 'No', kind: 'Text', readonly: false, width: 70, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Insp.Result'), id: 'Insp.Result', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('ModuleID'), id: 'ModuleID', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('ModuleName'), id: 'ModuleName', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('LocationName'), id: 'LocationName', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('ComponentCode'), id: 'ComponentCode', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('SubCode'), id: 'SubCode', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Comp.Barcode'), id: 'Comp.Barcode', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('SizeX'), id: 'SizeX', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('SizeY'), id: 'SizeY', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Defects'), id: 'Defects', kind: 'Text', readonly: false, width: 90, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('OffsetX'), id: 'OffsetX', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('OffsetY'), id: 'OffsetY', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('M.OffsetX'), id: 'M.OffsetX', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('M.OffsetY'), id: 'M.OffsetY', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('T.OffsetX'), id: 'T.OffsetX', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('T.OffsetY'), id: 'T.OffsetY', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Rotation'), id: 'Rotation', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('BodyLift'), id: 'BodyLift', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('BodyLiftAngle'), id: 'BodyLiftAngle', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Height'), id: 'Height', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Height(%)'), id: 'Height(%)', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Area'), id: 'Area', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Area(%)'), id: 'Area(%)', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Volume'), id: 'Volume', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Volume(%)'), id: 'Volume(%)', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Coplanarity'), id: 'Coplanarity', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('TopGray'), id: 'TopGray', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('BridgeComponents'), id: 'BridgeComponents', kind: 'Text', readonly: false, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('IPC'), id: 'IPC', kind: 'Text', readonly: false, width: 80, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
  ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  // Fetch equipment options
  const fetchEquipmentOptions = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/psgaoiinspec/equipment-list`);
      if (response.data.success) {
        setEquipmentOptions(response.data.data);
      } else {
        message.error('Failed to fetch equipment options');
      }
    } catch (error) {
      console.error('Error fetching equipment options:', error);
      message.error('Failed to fetch equipment options. Please try again.');
    }
  };

  useEffect(() => {
    fetchEquipmentOptions();
  }, []);

  // Query data from backend
  const handleQuery = async () => {
    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      if (!equipmentId) {
        message.warning('Bạn phải chọn Equipment Id!');
        setLoading(false);
        return;
      }
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        equipmentId,
        inspResult: inspResult?.length ? inspResult : undefined,
        lotNumber: lotNumber || undefined,
        Pcb_Id: pcbId || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/psgaoiinspec`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || '',
        TO_TRANS_TIME: item.TO_TRANS_TIME || ''
      }));
  
      setGridData(formattedData);
      setNumRows(formattedData.length);
      setHasMore(formattedData.length === pageSize);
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
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        equipmentId,
        inspResult: inspResult?.length ? inspResult : undefined,
        lotNumber: lotNumber || undefined,
        Pcb_Id: pcbId || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/psgaoiinspec`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || '',
        TO_TRANS_TIME: item.TO_TRANS_TIME || ''
      }));
      
      if (newData.length === 0) {
        setHasMore(false);
      } else {
        setGridData(prev => [...prev, ...newData]);
        setNumRows(prev => prev + newData.length);
        setCurrentPage(nextPage);
        setHasMore(newData.length === pageSize);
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
      if (!equipmentId) {
        message.warning('Bạn phải chọn Equipment Id!');
        return;
      }

      // Reset export states
      setExportModalVisible(true);
      setExportProgress(0);
      setExportCurrentStep(0);
      setExportStepDetails({});
      setExportError(null);
      setExportSuccess(false);

      // Step 1: Prepare data
      setExportCurrentStep(0);
      setExportProgress(10);
      setExportStepDetails({
        prepare: {
          status: 'processing',
          message: 'Đang chuẩn bị thông tin xuất file...'
        }
      });

      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        equipmentId,
        inspResult: inspResult?.length ? inspResult : undefined,
        lotNumber: lotNumber || undefined,
        Pcb_Id: pcbId || undefined
      };

      // Gọi API metadata trước
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/psgaoiinspec/export-metadata`,
        { params }
      );

      if (!metadataResponse.data.success) {
        throw new Error(metadataResponse.data.message || 'Failed to get export metadata');
      }

      const metadata = metadataResponse.data.metadata;
      const totalRecords = metadata.totalRecords;
      const numFiles = metadata.numFiles;
      const recordsPerFile = metadata.recordsPerFile;

      // Cập nhật thông tin với metadata chính xác
      setExportStepDetails(prev => ({
        ...prev,
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin',
          records: totalRecords
        },
        download: {
          status: 'processing',
          message: 'Đang tải file về máy...',
          files: numFiles
        }
      }));

      // Step 2: Download file
      setExportCurrentStep(1);
      setExportProgress(70);
      setExportStepDetails({
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin'
        },
        download: {
          status: 'processing',
          message: 'Đang tải file về máy...'
        }
      });

      const response = await axios.post(
        `${API_BASE_URL}/api/psgaoiinspec/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      // Lấy tên file từ header Content-Disposition
      const contentDisposition = response.headers['content-disposition'] || 
                                response.headers['Content-Disposition'] ||
                                response.headers['content-disposition'] ||
                                '';
      let fileName = 'psgaoiinspec_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }
      
      // Fallback: dựa vào Content-Type để xác định loại file
      const contentType = response.headers['content-type'] || response.headers['Content-Type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `psg_aoi_export_${Date.now()}.zip`;
      }
      
      const fileType = fileName.endsWith('.zip')
        ? 'application/zip'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const blob = new Blob([response.data], { type: fileType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Download complete
      setExportCurrentStep(1);
      setExportProgress(100);
      setExportSuccess(true);
      setExportStepDetails(prev => ({
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin',
          records: totalRecords
        },
        download: {
          status: 'success',
          message: 'Đã tải file về máy thành công',
          files: numFiles
        }
      }));

    } catch (error) {
      console.error('Error exporting to Excel:', error);
      
      setExportError(error.response?.data?.message || error.message || 'Lỗi xuất file không xác định');
      setExportProgress(0);
    }
  };

  // Close export modal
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
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setEquipmentId('');
    setInspResult([]);
    setLotNumber('');
    setPcbId('');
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
      {/* Header Section styled similar to AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              DATA PSG AOI INSPECTION HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze psg Aoi inspection history data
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
            {isAdmin && (
              <Button
                type="primary"
                icon={<SettingOutlined />}
                onClick={() => setIsEquipmentModalVisible(true)}
                style={{ borderRadius: '4px', padding: '4px 10px', height: '28px' }}
              >
                <span className="font-medium text-xs">Quản lý Equipment</span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Search Filters Section */}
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
              <FloatingLabel label="Equipment Id">
                <Select
                  value={equipmentId}
                  onChange={setEquipmentId}
                  options={equipmentOptions}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Select Equipment Id"
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Lot Number">
                <Input.TextArea
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT NUMBER"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Pcb Id">
                <Input.TextArea
                  value={pcbId}
                  onChange={(e) => setPcbId(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập PCB ID"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Insp Result">
                <Select
                  mode="multiple"
                  value={inspResult}
                  onChange={setInspResult}
                  options={inspResultOptions}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Select Insp.Result"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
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
              <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />} size="large" />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <PsgAoiInspecTable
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

      {/* Professional Equipment Management Modal */}
      {isAdmin && (
        <Modal
          title={
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SettingOutlined className="text-blue-500" />
                <span className="text-lg font-semibold">Quản lý Equipment</span>
                {/* <Tag color="blue" className="ml-2">
                  {equipmentOptions.length} Equipment
                </Tag> */}
              </div>
            </div>
          }
          open={isEquipmentModalVisible}
          onCancel={() => setIsEquipmentModalVisible(false)}
          footer={null}
          width="60vw"
          style={{ top: 150 }}
          bodyStyle={{ 
            maxHeight: 'calc(100vh - 120px)', 
            overflow: 'auto',
            padding: '16px'
          }}
          className="equipment-management-modal"
        >
          <EquipmentTable
            equipmentOptions={equipmentOptions}
            onEquipmentChange={fetchEquipmentOptions}
            API_BASE_URL={API_BASE_URL}
          />
        </Modal>
      )}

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

export default PsgAoiInspection;