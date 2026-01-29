import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Spin, Card, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import RptMaterialTable from './Table/RptMaterialTable';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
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

const RptMaterialHis = ({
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
      title: t('BMU DEVICE'),
      id: 'bmu_device',
      kind: 'Text',
      readonly: true,
      width: 170,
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
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP MODEL'),
      id: 'sip_model',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP DEVICE'),
      id: 'sip_device',
      kind: 'Text',
      readonly: true,
      width: 180,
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
      width: 200,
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
      width: 160,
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
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU LOT'),
      id: 'bmu_lot_2',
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
      id: 'bmu_pcb_2',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('ITEM CODE BMU'),
      id: 'item_code_bmu',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('ITEM LOT BMU'),
      id: 'item_lot_bmu',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('P DATE BMU'),
      id: 'p_date_bmu',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL NO BMU'),
      id: 'reel_no_bmu',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('APPL PART NO BMU'),
      id: 'appl_part_no_bmu',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('VENDOR NAME BMU'),
      id: 'vendor_name_bmu',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REF DES BMU'),
      id: 'ref_des_bmu',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP LOT'),
      id: 'sip_lot_2',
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
      id: 'sip_pcb_2',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('ITEM CODE SIP'),
      id: 'item_code_sip',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('ITEM LOT SIP'),
      id: 'item_lot_sip',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('P DATE SIP'),
      id: 'p_date_sip',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL NO SIP'),
      id: 'reel_no_sip',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('APPL PART NO SIP'),
      id: 'appl_part_no_sip',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('VENDOR NAME SIP'),
      id: 'vendor_name_sip',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REF DES SIP'),
      id: 'ref_des_sip',
      kind: 'Text',
      readonly: true,
      width: 120,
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
      !qrCode;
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
        offset: 0,
        limit: pageSize
      };
      // Xóa các field undefined/null
      const cleanParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null));
      const response = await axios.post(`${API_BASE_URL}/api/rptmaterialsmt`, {
        params: cleanParams
      });
  
      const formattedData = response.data.data.map(item => ({
        bmu_model: item.BMU_MODEL || '',
        bmu_device: item.BMU_DEVICE || '',
        bmu_lot: item.BMU_LOT || '',
        bmu_pcb: item.BMU_PCB || '',
        sip_model: item.SIP_MODEL || '',
        sip_device: item.SIP_DEVICE || '',
        sip_lot: item.SIP_LOT || '',
        sip_pcb: item.SIP_PCB || '',
        qr_code: item.QR_CODE || '',
        bmu_sn: item.BMU_SN || '',
        bmu_lot_2: item.BMU_LOT || '',
        bmu_pcb_2: item.BMU_PCB || '',
        item_code_bmu: item.ITEM_CODE_BMU || '',
        item_lot_bmu: item.ITEM_LOT_BMU || '',
        p_date_bmu: item.P_DATE_BMU || '',
        reel_no_bmu: item.REEL_NO_BMU || '',
        appl_part_no_bmu: item.APPL_PART_NO_BMU || '',
        vendor_name_bmu: item.VENDOR_NAME_BMU || '',
        ref_des_bmu: item.REF_DES_BMU || '',
        sip_lot_2: item.SIP_LOT || '',
        sip_pcb_2: item.SIP_PCB || '',
        item_code_sip: item.ITEM_CODE_SIP || '',
        item_lot_sip: item.ITEM_LOT_SIP || '',
        p_date_sip: item.P_DATE_SIP || '',
        reel_no_sip: item.REEL_NO_SIP || '',
        appl_part_no_sip: item.APPL_PART_NO_SIP || '',
        vendor_name_sip: item.VENDOR_NAME_SIP || '',
        ref_des_sip: item.REF_DES_SIP || ''
      }));
  
      setGridData(formattedData);
      setNumRows(Math.min(formattedData.length, maxRows));
      setHasMore(formattedData.length === pageSize && formattedData.length < maxRows);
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
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      const cleanParams = Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null));
      const response = await axios.post(`${API_BASE_URL}/api/rptmaterialsmt`, { params: cleanParams });
      const newData = response.data.data.map(item => ({
        bmu_model: item.BMU_MODEL || '',
        bmu_device: item.BMU_DEVICE || '',
        bmu_lot: item.BMU_LOT || '',
        bmu_pcb: item.BMU_PCB || '',
        sip_model: item.SIP_MODEL || '',
        sip_device: item.SIP_DEVICE || '',
        sip_lot: item.SIP_LOT || '',
        sip_pcb: item.SIP_PCB || '',
        qr_code: item.QR_CODE || '',
        bmu_sn: item.BMU_SN || '',
        bmu_lot_2: item.BMU_LOT || '',
        bmu_pcb_2: item.BMU_PCB || '',
        item_code_bmu: item.ITEM_CODE_BMU || '',
        item_lot_bmu: item.ITEM_LOT_BMU || '',
        p_date_bmu: item.P_DATE_BMU || '',
        reel_no_bmu: item.REEL_NO_BMU || '',
        appl_part_no_bmu: item.APPL_PART_NO_BMU || '',
        vendor_name_bmu: item.VENDOR_NAME_BMU || '',
        ref_des_bmu: item.REF_DES_BMU || '',
        sip_lot_2: item.SIP_LOT || '',
        sip_pcb_2: item.SIP_PCB || '',
        item_code_sip: item.ITEM_CODE_SIP || '',
        item_lot_sip: item.ITEM_LOT_SIP || '',
        p_date_sip: item.P_DATE_SIP || '',
        reel_no_sip: item.REEL_NO_SIP || '',
        appl_part_no_sip: item.APPL_PART_NO_SIP || '',
        vendor_name_sip: item.VENDOR_NAME_SIP || '',
        ref_des_sip: item.REF_DES_SIP || ''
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

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      if (!gridData.length) {
        message.warning('No data available to export!');
        return;
      }
      setLoading(true);
      message.loading('Preparing Excel file...', 0);

      // Lấy các cột đang hiển thị
      const exportCols = cols.filter(col => col.visible !== false);
      // Chuẩn bị header
      const headers = exportCols.map(col => col.title);
      const keys = exportCols.map(col => col.id);

      // Chuẩn bị data
      const exportData = gridData.map(row => {
        const obj = {};
        keys.forEach((key, idx) => {
          let value = row[key];
          // Format ngày nếu là cột Date
          if (exportCols[idx].kind === 'Date' && value) {
            value = dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : value;
          }
          obj[headers[idx]] = value ?? '';
        });
        return obj;
      });

      // Tạo worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });

      // Set column widths tự động dựa trên độ dài header
      worksheet['!cols'] = headers.map(h => ({ wch: Math.max(15, h.length + 5) }));

      // Style header
      const range = XLSX.utils.decode_range(worksheet['!ref']);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const address = XLSX.utils.encode_cell({ r: 0, c: C });
        if (!worksheet[address]) continue;
        worksheet[address].s = {
          font: { bold: true, color: { rgb: 'FFFFFF' } },
          fill: { fgColor: { rgb: '4472C4' } },
          alignment: { horizontal: 'center', vertical: 'center' }
        };
      }

      // Tạo workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Rpt Material Smt History');

      // Tạo tên file
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Rpt_Material_Smt_History_${timestamp}.xlsx`;

      // Xuất file
      XLSX.writeFile(workbook, filename);
      message.destroy();
      message.success('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      message.destroy();
      message.error('Failed to export Excel file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset all input fields
  const handleReset = () => {
    setModelSip([]);
    setBmuModel([]);
    setLotSip('');
    setLotBmu('');
    setBmuSn('');
    setQrCode('');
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
              RPT MATERIAL SMT HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze rpt material smt history data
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
                <Select mode="multiple" size="small" value={modelSip} onChange={setModelSip} options={modelSipOptions} loading={modelSipOptionsLoading} suffixIcon={modelSipOptionsLoading ? <LoadingOutlined spin /> : undefined} notFoundContent={modelSipOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null} onDropdownVisibleChange={(open) => { if (open) fetchModelSipOptions(); }} showSearch filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())} placeholder="Select Model Sip" maxTagCount="responsive" maxTagTextLength={10} style={{ width: '100%', height: '32px', marginTop: 0, borderColor: inputTouched && (!modelSip || modelSip.length === 0) ? 'red' : undefined, boxShadow: inputTouched && (!modelSip || modelSip.length === 0) ? '0 0 0 2px #ff4d4f33' : undefined }} />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Bmu Model">
                <Select mode="multiple" size="small" value={bmuModel} onChange={setBmuModel} options={bmuModelOptions} loading={bmuModelOptionsLoading} suffixIcon={bmuModelOptionsLoading ? <LoadingOutlined spin /> : undefined} notFoundContent={bmuModelOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null} onDropdownVisibleChange={(open) => { if (open) fetchBmuModelOptions(); }} showSearch filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())} placeholder="Select Bmu Model" maxTagCount="responsive" maxTagTextLength={5} style={{ width: '100%', height: '32px', marginTop: 0, borderColor: inputTouched && (!bmuModel || bmuModel.length === 0) ? 'red' : undefined, boxShadow: inputTouched && (!bmuModel || bmuModel.length === 0) ? '0 0 0 2px #ff4d4f33' : undefined }} />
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
          <RptMaterialTable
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
    </div>
  );
};

export default RptMaterialHis;