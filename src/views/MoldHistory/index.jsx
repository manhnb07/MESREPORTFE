import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import axios from 'axios';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import TableMold from './Table/TableMold';
import LoadingBlur from 'component/Loader/LoadingBlur';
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

const MoldHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const [lotNumber, setLotNumber] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [pcbid, setPcbid] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Fetch model options from backend lazily when dropdown opens
  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/allmodel`);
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

  // Do not auto-fetch options; load on dropdown open
  useEffect(() => {
    // intentionally blank to avoid auto loading
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('MODEL'),
      id: 'DEVICE_STYPE',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEVICE'),
      id: 'DEVICE',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BCR ID'),
      id: 'BCR_ID',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR MOLD'),
      id: 'QR_MOLD',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MK HEADER'),
      id: 'MARKING_HEADER',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR LASER'),
      id: 'QR_LASER',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOCATION'),
      id: 'LOCATION',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TIME SEND PCB'),
      id: 'TIME_SEND_PCB',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('STRIP NO'),
      id: 'STRIP_NO',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CHASE NO'),
      id: 'CHASE_NO',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('ITEMCODE'),
      id: 'ERP_ITEMCODE',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOTNO'),
      id: 'ERP_LOTNO',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('AG IN TIME'),
      id: 'AG_IN_TIME',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('AG OUT TIME'),
      id: 'AG_OUT_TIME',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CHANGE TIME'),
      id: 'CHANGE_TIME',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('USE TIME'),
      id: 'USE_TIME',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP PLASMA'),
      id: 'EQP_PLASMA',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PLAS TIME START'),
      id: 'PLAS_TIME_START',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PLAS TIME END'),
      id: 'PLAS_TIME_END',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP MOLD'),
      id: 'EQP_MOLD',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MOLD TIME START'),
      id: 'MOLD_TIME_START',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MOLD TIME END'),
      id: 'MOLD_TIME_END',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP PMC'),
      id: 'EQP_PMC',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PMC TIME START'),
      id: 'PMC_TIME_START',
      kind: 'DateTime',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PMC TIME END'),
      id: 'PMC_TIME_END',
      kind: 'DateTime',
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
  // Query data from backend
  const handleQuery = async () => {
    try {
      // Validate required fields
      if (!model?.length && !lotNumber?.trim()) {
        message.error('Please select at least one Model or enter a Lot Number');
        return;
      }

      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        pcbid: pcbid || undefined,
        offset: 0,
        limit: pageSize
      };
  
  
      const response = await axios.post(`${API_BASE_URL}/api/MoldHistory`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        starttime: item.starttime ? dayjs(item.starttime).format('YYYYMMDDHHmmss') : '',
        endtime: item.endtime ? dayjs(item.endtime).format('YYYYMMDDHHmmss') : ''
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
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        pcbid: pcbid || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/MoldHistory`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        starttime: item.starttime ? dayjs(item.starttime).format('YYYY-MM-DD HH:mm:ss') : '',
        endtime: item.endtime ? dayjs(item.endtime).format('YYYY-MM-DD HH:mm:ss') : ''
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
      if (!gridData || !Array.isArray(gridData) || gridData.length === 0) {
        message.warning('No data available to export!');
        return;
      }

      setIsExporting(true);
      message.loading('Preparing Excel file...', 0);

      // Prepare data for export with proper formatting
      const exportData = gridData.map(item => {
        if (!item) return {};
        
        return {
          'Model': item.DEVICE_STYPE || '',
          'Device': item.DEVICE || '',
          'Lot Number': item.LOT_NUMBER || '',
          'BCR ID': item.BCR_ID || '',
          'QR Mold': item.QR_MOLD || '',
          'MK Header': item.MARKING_HEADER || '',
          'QR Laser': item.QR_LASER || '',
          'Location': item.LOCATION || '',
          'Time Send PCB': item.TIME_SEND_PCB ? dayjs(item.TIME_SEND_PCB).format('YYYY-MM-DD HH:mm:ss') : '',
          'Strip No': item.STRIP_NO || '',
          'Chase No': item.CHASE_NO || '',
          'Item Code': item.ERP_ITEMCODE || '',
          'Lot No': item.ERP_LOTNO || '',
          'AG In Time': item.AG_IN_TIME ? dayjs(item.AG_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
          'AG Out Time': item.AG_OUT_TIME ? dayjs(item.AG_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
          'Change Time': item.CHANGE_TIME ? dayjs(item.CHANGE_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
          'Use Time': item.USE_TIME ? dayjs(item.USE_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
          'EQP Plasma': item.EQP_PLASMA || '',
          'Plas Time Start': item.PLAS_TIME_START ? dayjs(item.PLAS_TIME_START).format('YYYY-MM-DD HH:mm:ss') : '',
          'Plas Time End': item.PLAS_TIME_END ? dayjs(item.PLAS_TIME_END).format('YYYY-MM-DD HH:mm:ss') : '',
          'EQP Mold': item.EQP_MOLD || '',
          'Mold Time Start': item.MOLD_TIME_START ? dayjs(item.MOLD_TIME_START).format('YYYY-MM-DD HH:mm:ss') : '',
          'Mold Time End': item.MOLD_TIME_END ? dayjs(item.MOLD_TIME_END).format('YYYY-MM-DD HH:mm:ss') : '',
          'EQP PMC': item.EQP_PMC || '',
          'PMC Time Start': item.PMC_TIME_START ? dayjs(item.PMC_TIME_START).format('YYYY-MM-DD HH:mm:ss') : '',
          'PMC Time End': item.PMC_TIME_END ? dayjs(item.PMC_TIME_END).format('YYYY-MM-DD HH:mm:ss') : ''
        };
      });

      // Use setTimeout to prevent UI blocking
      setTimeout(() => {
        try {
          // Create worksheet
          const worksheet = XLSX.utils.json_to_sheet(exportData);

          // Set column widths based on content
          const columnWidths = [
            { wch: 15 }, // Model
            { wch: 15 }, // Device
            { wch: 15 }, // Lot Number
            { wch: 20 }, // BCR ID
            { wch: 15 }, // QR Mold
            { wch: 15 }, // MK Header
            { wch: 15 }, // QR Laser
            { wch: 12 }, // Location
            { wch: 20 }, // Time Send PCB
            { wch: 12 }, // Strip No
            { wch: 12 }, // Chase No
            { wch: 15 }, // Item Code
            { wch: 15 }, // Lot No
            { wch: 20 }, // AG In Time
            { wch: 20 }, // AG Out Time
            { wch: 20 }, // Change Time
            { wch: 20 }, // Use Time
            { wch: 12 }, // EQP Plasma
            { wch: 20 }, // Plas Time Start
            { wch: 20 }, // Plas Time End
            { wch: 12 }, // EQP Mold
            { wch: 20 }, // Mold Time Start
            { wch: 20 }, // Mold Time End
            { wch: 12 }, // EQP PMC
            { wch: 20 }, // PMC Time Start
            { wch: 20 }  // PMC Time End
          ];
          worksheet['!cols'] = columnWidths;

          // Add header style
          const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
          for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = XLSX.utils.encode_cell({ r: 0, c: C });
            if (!worksheet[address]) continue;
            worksheet[address].s = {
              font: { bold: true, color: { rgb: "FFFFFF" } },
              fill: { fgColor: { rgb: "4472C4" } },
              alignment: { horizontal: "center", vertical: "center" },
              border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } }
              }
            };
          }

          // Add alternating row colors and cell styles
          for (let R = range.s.r + 1; R <= range.e.r; ++R) {
            for (let C = range.s.c; C <= range.e.c; ++C) {
              const address = XLSX.utils.encode_cell({ r: R, c: C });
              if (!worksheet[address]) continue;
              
              // Add cell style
              worksheet[address].s = {
                fill: { fgColor: { rgb: R % 2 === 0 ? "F2F2F2" : "FFFFFF" } },
                alignment: { horizontal: "left", vertical: "center" },
                border: {
                  top: { style: "thin", color: { rgb: "000000" } },
                  bottom: { style: "thin", color: { rgb: "000000" } },
                  left: { style: "thin", color: { rgb: "000000" } },
                  right: { style: "thin", color: { rgb: "000000" } }
                }
              };

              // Add number format for date columns
              const headerCell = worksheet[XLSX.utils.encode_cell({ r: 0, c: C })];
              if (headerCell && ['Time Send PCB', 'AG In Time', 'AG Out Time', 'Change Time', 'Use Time', 
                   'Plas Time Start', 'Plas Time End', 'Mold Time Start', 'Mold Time End',
                   'PMC Time Start', 'PMC Time End'].includes(headerCell.v)) {
                worksheet[address].z = 'yyyy-mm-dd hh:mm:ss';
              }
            }
          }

          // Create workbook
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Mold History');

          // Generate filename with timestamp
          const timestamp = dayjs().format('YYYYMMDD_HHmmss');
          const filename = `Mold_History_${timestamp}.xlsx`;

          // Convert workbook to binary string
          const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });

          // Convert binary string to ArrayBuffer
          const buf = new ArrayBuffer(wbout.length);
          const view = new Uint8Array(buf);
          for (let i = 0; i < wbout.length; i++) {
            view[i] = wbout.charCodeAt(i) & 0xFF;
          }

          // Create Blob and download
          const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          message.destroy();
          message.success('Excel file exported successfully!');
        } catch (error) {
          console.error('Error in Excel generation:', error);
          message.destroy();
          message.error('Failed to generate Excel file. Please try again.');
        } finally {
          setIsExporting(false);
        }
      }, 0);

    } catch (error) {
      console.error('Error in data preparation:', error);
      message.destroy();
      message.error('Failed to prepare data for export. Please try again.');
      setIsExporting(false);
    }
  };

  // Reset all input fields
  const handleReset = () => {
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setModel([]);
    setLotNumber('');
    setQrCode('');
    setPcbid('');
    setGridData([]);
    setNumRows(0);
    setCurrentPage(1);
    setHasMore(true);
    message.info('Form reset');
  };


  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT MOLD HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze mold history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0 || isExporting}
              searchText="Query"
              resetText="Reset"
              exportText={isExporting ? 'Exporting...' : 'Export Excel'}
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
            <Col span={3}>
              <FloatingLabel label="Từ ngày">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Từ ngày" showTime format={dateFmt} value={fromDate} onChange={setFromDate} />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Đến ngày">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Đến ngày" showTime format={dateFmt} value={toDate} onChange={setToDate} />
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
                  placeholder="Chọn Model"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Number">
                <Input.TextArea
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Enter Lot Number"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="QR Code">
                <Input.TextArea
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập QR CODE"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="PCB ID">
                <Input.TextArea
                  value={pcbid}
                  onChange={(e) => setPcbid(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập PCB ID"
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section */}
      <Card size="small" style={{ height: 'calc(102vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        <div style={{ position: 'relative', height: '100%' }}>
          {loading && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(1px)', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />} size="large" />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <TableMold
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

export default MoldHistory;