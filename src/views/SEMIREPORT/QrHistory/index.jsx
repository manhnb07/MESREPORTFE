import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, TagOutlined, ExperimentOutlined, BarcodeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import QrHistoryTable from './Table/QrHistoryTable';
import QrHistoryMarking from './components/QrHistoryMarking';
import LoadingBlur from 'component/Loader/LoadingBlur';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import Qr1stHistory from './components/Qr1stHistory';
import Qr2ndHistory from './components/Qr2ndHistory';
import QrFpcbHistory from './components/QrFpcbHistory';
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

const QrHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [qrCode, setQrCode] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [markingData, setMarkingData] = useState([]);
  const [markingNumRows, setMarkingNumRows] = useState(0);
  const [test1stData, setTest1stData] = useState([]);
  const [test1stNumRows, setTest1stNumRows] = useState(0);
  const [test2ndData, setTest2ndData] = useState([]);
  const [test2ndNumRows, setTest2ndNumRows] = useState(0);
  const [fpcbData, setFpcbData] = useState([]);
  const [fpcbNumRows, setFpcbNumRows] = useState(0);
  const pageSize = 10000;

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  

  // Do not auto-fetch options; load on dropdown open
  useEffect(() => {
    // intentionally blank to avoid auto loading
  }, []);

  const renderCardTitle = (icon, text, gradientFrom = '#0958d9', gradientTo = '#52c41a') => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {icon}
      <span
        style={{
          fontWeight: 700,
          background: `linear-gradient(90deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontSize: 14
        }}
      >
        {text}
      </span>
      <span
        style={{
          marginLeft: 8,
          padding: '1px 8px',
          borderRadius: 999,
          background: '#f0f5ff',
          border: '1px solid #d6e4ff',
          color: '#0958d9',
          fontSize: 12,
          fontWeight: 600
        }}
      >
        Table
      </span>
    </div>
  );

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('DEVICE'),
      id: 'DEVICE',
      kind: 'Text',
      readonly: false,
      width: 140,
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
      width: 100,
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
      width: 125,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
        title: t('TRANS_TIME'),
        id: 'TRANS_TIME',
        kind: 'Text',
        readonly: false,
        width: 150,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRANSACTION'),
      id: 'TRANSACTION',
      kind: 'Text',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPERATION'),
      id: 'OPERATION',
      kind: 'Text',
      readonly: false,
      width: 170,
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
      width: 90,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QTY_UNIT'),
      id: 'QTY_UNIT',
      kind: 'Text',
      readonly: false,
      width: 100,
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
      width: 350,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('USER_ID'),
      id: 'USER_ID',
      kind: 'Text',
      readonly: false,
      width: 250,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MAGAZINE'),
      id: 'MAGAZINE',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CUSTOMER'),
      id: 'CUSTOMER',
      kind: 'Text',
      readonly: false,
      width: 300,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('HIST_OPT_1'),
      id: 'HIST_OPT_1',
      kind: 'Text',
      readonly: false,
      width: 300,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('USER_COMMENT'),
      id: 'USER_COMMENT',
      kind: 'Text',
      readonly: false,
      width: 250,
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

  // Marking table columns
  const markingDefaultCols = useMemo(() => [
    { title: t('DEVICE'), 
      id: 'DEVICE', 
      kind: 'Text', 
      readonly: false, 
      width: 140, 
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: t('MODEL'), 
      id: 'DEVICE_STYPE', 
      kind: 'Text', 
      readonly: false, 
      width: 100, 
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: t('LOT_NUMBER'), 
      id: 'LOT_NUMBER', 
      kind: 'Text', 
      readonly: false, 
      width: 150, 
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'MARKING_ID',
      id: 'MARKING_ID',
      kind: 'Text', 
      readonly: false, 
      width: 150, 
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'TOP_BCR_ID', 
      id: 'TOP_BCR_ID', 
      kind: 'Text', readonly: false, 
      width: 200, 
      hasMenu: true, visible: 
      true, icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'POSITION', 
      id: 'POSITION', 
      kind: 'Text', 
      readonly: false, 
      width: 120, 
      hasMenu: true, 
      visible: true, icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'SPI_EQP', 
      id: 'SPI_EQP_1', 
      kind: 'Text', 
      readonly: false, 
      width: 110,
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'SPI_TRANS_TIME', 
      id: 'SPI_TRANS_TIME_1', 
      kind: 'Text', 
      readonly: false, 
      width: 160, hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'AOI_EQP', 
      id: 'AOI_EQP_1', 
      kind: 'Text', 
      readonly: false, 
      width: 110, 
      hasMenu: true, 
      visible: true, 
      icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
    { title: 'AOI_TRANS_TIME', 
      id: 'AOI_TRANS_TIME_1',
      kind: 'Text', 
      readonly: false, 
      width: 160, 
      hasMenu: true, 
      visible: true, icon: GridColumnIcon.HeaderRowID, 
      trailingRowOptions: { disabled: true } },
  ], [t]);
  const [markingCols, setMarkingCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_QRHISTORY_MARKING_LIST',
      markingDefaultCols.filter((col) => col.visible)
    )
  );

  // Query data from backend
  const handleQuery = async () => {
    try {
      if (!qrCode && (!fromDate || !toDate)) {
        message.error('Vui lòng nhập khoảng thời gian hoặc QR Code để tìm kiếm');
        return;
      }
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate ? fromDate.format('YYYYMMDD000000') : undefined,
        toDate: toDate ? toDate.format('YYYYMMDD235959') : undefined,
        qrCode: qrCode || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/qrhistory`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || ''
      }));
  
      setGridData(formattedData);
      setNumRows(formattedData.length);
      setHasMore(formattedData.length === pageSize);
      // console.log('Data fetched:', formattedData);
      message.success(`Fetched ${formattedData.length} records successfully`);

      // Fetch marking data (second table)
      if (qrCode) {
        const mRes = await axios.post(`${API_BASE_URL}/api/qrhistory/marking`, { params: { qrCode, offset: 0, limit: pageSize } });
        const mData = Array.isArray(mRes.data.data) ? mRes.data.data : [];
        setMarkingData(mData);
        setMarkingNumRows(mData.length);
        const t1Res = await axios.post(`${API_BASE_URL}/api/qrhistory/test1st`, { params: { qrCode, offset: 0, limit: pageSize } });
        const t1Data = Array.isArray(t1Res.data.data) ? t1Res.data.data : [];
        setTest1stData(t1Data);
        setTest1stNumRows(t1Data.length);
        // Fetch Test 2nd data (fourth table)
        const t2Res = await axios.post(`${API_BASE_URL}/api/qrhistory/test2nd`, { params: { qrCode, offset: 0, limit: pageSize } });
        const t2Data = Array.isArray(t2Res.data.data) ? t2Res.data.data : [];
        setTest2ndData(t2Data);
        setTest2ndNumRows(t2Data.length);
        // Fetch FPCB data (fifth table)
        const fpcbRes = await axios.post(`${API_BASE_URL}/api/qrhistory/fpcb`, { params: { qrCode, offset: 0, limit: pageSize } });
        const fpcb = Array.isArray(fpcbRes.data.data) ? fpcbRes.data.data : [];
        setFpcbData(fpcb);
        setFpcbNumRows(fpcb.length);
      } else {
        setMarkingData([]);
        setMarkingNumRows(0);
        setTest1stData([]);
        setTest1stNumRows(0);
        setTest2ndData([]);
        setTest2ndNumRows(0);
        setFpcbData([]);
        setFpcbNumRows(0);
      }
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?. detail || 'Failed to fetch data');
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
        fromDate: fromDate ? fromDate.format('YYYYMMDD000000') : undefined,
        toDate: toDate ? toDate.format('YYYYMMDD235959') : undefined,
        qrCode: qrCode || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/qrhistory`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || '',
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

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      if (!gridData.length && !markingData.length && !test1stData.length && !test2ndData.length && !fpcbData.length) {
        message.warning('No data available to export!');
        return;
      }

      setLoading(true);
      message.loading('Preparing Excel file...', 0);

      // Create workbook
      const workbook = XLSX.utils.book_new();

      // Helper function to create worksheet with styling
      const createWorksheet = (data, sheetName, columns) => {
        if (!data.length) return;

        const exportData = data.map(item => {
          const row = {};
          columns.forEach(col => {
            row[col.title] = item[col.id] || '';
          });
          return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);

        // Set column widths
        const columnWidths = columns.map(col => ({
          wch: Math.max(col.title.length + 2, 15)
        }));
        worksheet['!cols'] = columnWidths;

        // Add header style
        const range = XLSX.utils.decode_range(worksheet['!ref']);
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: 0, c: C });
          if (!worksheet[address]) continue;
          worksheet[address].s = {
            font: { bold: true, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "4472C4" } },
            alignment: { horizontal: "center", vertical: "center" }
          };
        }

        // Add alternating row colors
        for (let R = range.s.r + 1; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
            const address = XLSX.utils.encode_cell({ r: R, c: C });
            if (!worksheet[address]) continue;

            const fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";
            worksheet[address].s = {
              fill: { fgColor: { rgb: fillColor } },
              alignment: { horizontal: "left", vertical: "center" }
            };
          }
        }

        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      };

      // Export main QR History data
      if (gridData.length) {
        createWorksheet(gridData, 'QR History', defaultCols);
      }

      // Export Marking data
      if (markingData.length) {
        createWorksheet(markingData, 'PCB History', markingDefaultCols);
      }

      // Export Test 1st data
      if (test1stData.length) {
        const test1stCols = [
          { title: 'DEVICE', id: 'DEVICE' },
          { title: 'MODEL', id: 'MODEL' },
          { title: 'LOT_NUMBER', id: 'LOT_NUMBER' },
          { title: 'QR_CODE', id: 'QR_CODE' },
          { title: 'JIG_ID', id: 'JIG_ID' },
          { title: 'CHANNEL', id: 'CHANNEL' },
          { title: 'EQUIPMENT_ID', id: 'EQUIPMENT_ID' },
          { title: 'TEST_START_TIME', id: 'TEST_START_TIME' },
          { title: 'TEST_STOP_TIME', id: 'TEST_STOP_TIME' },
          { title: 'TOTAL_JUDGMENT', id: 'TOTAL_JUDGMENT' },
          { title: 'MODEL_CODE', id: 'MODEL_CODE' },
          { title: 'STATION_ID', id: 'STATION_ID' }
        ];
        createWorksheet(test1stData, 'Test 1st QR History', test1stCols);
      }

      // Export Test 2nd data
      if (test2ndData.length) {
        const test2ndCols = [
          { title: 'DEVICE', id: 'DEVICE' },
          { title: 'MODEL', id: 'MODEL' },
          { title: 'LOT_NUMBER', id: 'LOT_NUMBER' },
          { title: 'QR_CODE', id: 'QR_CODE' },
          { title: 'JIG_ID', id: 'JIG_ID' },
          { title: 'CHANNEL', id: 'CHANNEL' },
          { title: 'EQUIPMENT_ID', id: 'EQUIPMENT_ID' },
          { title: 'TEST_START_TIME', id: 'TEST_START_TIME' },
          { title: 'TEST_STOP_TIME', id: 'TEST_STOP_TIME' },
          { title: 'TOTAL_JUDGMENT', id: 'TOTAL_JUDGMENT' },
          { title: 'MODEL_CODE', id: 'MODEL_CODE' },
          { title: 'STATION_ID', id: 'STATION_ID' }
        ];
        createWorksheet(test2ndData, 'Test 2nd QR History', test2ndCols);
      }

      // Export FPCB data
      if (fpcbData.length) {
        const fpcbCols = [
          { title: 'DEVICE', id: 'DEVICE' },
          { title: 'MODEL', id: 'DEVICE_STYPE' },
          { title: 'LOT_NUMBER', id: 'LOT_NUMBER' },
          { title: 'MARKING_ID', id: 'MARKING_ID' },
          { title: 'TOP_BCR_ID', id: 'TOP_BCR_ID' },
          { title: 'POSITION', id: 'POSITION' },
          { title: 'SPI_EQP', id: 'SPI_EQP_1' },
          { title: 'SPI_TRANS_TIME', id: 'SPI_TRANS_TIME_1' },
          { title: 'AOI_EQP', id: 'AOI_EQP_1' },
          { title: 'AOI_TRANS_TIME', id: 'AOI_TRANS_TIME_1' }
        ];
        createWorksheet(fpcbData, 'FPCB History', fpcbCols);
      }

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `QR_History_Report_${timestamp}.xlsx`;

      // Save file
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
    // console.log('Resetting form fields');
    setFromDate(null);
    setToDate(null);
    setQrCode('');
    setGridData([]);
    setNumRows(0);
    setCurrentPage(1);
    setHasMore(true);
    setMarkingData([]);
    setMarkingNumRows(0);
    setTest1stData([]);
    setTest1stNumRows(0);
    setTest2ndData([]);
    setTest2ndNumRows(0);
    setFpcbData([]);
    setFpcbNumRows(0);
    message.info('Form reset');
  };

  // if (loading) {
  //   return <LoadingBlur />;
  // }

  

  return (
    <div style={{ padding: '0px', background: '#f5f7fa', minHeight: '100vh' }}>
      {/* Header Section */}
      <Card 
        size="small" 
        styles={{ body: { padding: 16, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } }} 
        style={{ 
          marginBottom: 0,
          position: 'sticky',
          top: 20,
          zIndex: 100,
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          border: 'none'
        }}
      >
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={2} style={{ margin: 0, color: 'white', fontWeight: 700 }}>
              <TableOutlined style={{ marginRight: '16px', color: '#ffd700' }} />
              QR HISTORY REPORT
            </Typography.Title>
            <Typography.Text style={{ display: 'block', marginTop: 0, color: 'rgba(255,255,255,0.9)', fontSize: 16 }}>
              📊 Comprehensive QR tracking and analysis dashboard
            </Typography.Text>
          </div>
          <div className="flex items-center gap-2">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || (gridData.length === 0 && markingData.length === 0 && test1stData.length === 0 && test2ndData.length === 0 && fpcbData.length === 0)}
              searchText="🔍 Tìm kiếm"
              resetText="🔄 Reset"
              exportText="📊 Xuất Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section */}
      <Card 
        size="small" 
        styles={{ body: { padding: 10 } }}
        style={{ 
          marginBottom: 16,
          position: 'sticky', 
          top: 120, 
          zIndex: 95,
          borderRadius: 16, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: '1px solid #e8f4fd',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fbff 100%)'
        }}
      >
        <div style={{ marginBottom: 0 }}>
        </div>
        <Row gutter={[20, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <FloatingLabel label="📅 From Date">
              <DatePicker 
                value={fromDate} 
                onChange={setFromDate} 
                showTime 
                allowClear 
                placeholder="Start time" 
                style={{ width: '100%', height: 40, marginTop: 0, borderRadius: 8 }} 
                size="large"
              />
            </FloatingLabel>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <FloatingLabel label="📅 To Date">
              <DatePicker 
                value={toDate} 
                onChange={setToDate} 
                showTime 
                allowClear 
                placeholder="End time" 
                style={{ width: '100%', height: 40, marginTop: 0, borderRadius: 8 }} 
                size="large"
              />
            </FloatingLabel>
          </Col>
          <Col xs={24} sm={24} md={8} lg={12}>
            <FloatingLabel label="🏷️ QR Codes">
              <Input.TextArea 
                value={qrCode} 
                onChange={(e) => setQrCode(e.target.value)} 
                autoSize={{ minRows: 1, maxRows: 2 }} 
                style={{ width: '100%', marginTop: 0, resize: 'vertical', borderRadius: 8 }} 
                placeholder="Enter QR codes (comma or line separated)" 
                size="large"
              />
            </FloatingLabel>
          </Col>
        </Row>
      </Card>

      {/* Data Tables Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0px' }}>
        
        {/* Main QR History Table */}
        <Card
          size="small"
          title={renderCardTitle(<BarcodeOutlined style={{ color: '#1890ff' }} />, 'Main QR History', '#1890ff', '#52c41a')}
          style={{ 
            borderRadius: 16, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            border: '1px solid #e8f4fd'
          }}
          styles={{ 
            body: { 
              height: 'calc(45vh - 80px)', 
              padding: 0,
              background: 'linear-gradient(135deg, #f8fbff 0%, #ffffff 100%)'
            } 
          }}
        >
          <div style={{ position: 'relative', height: '100%' }}>
            {loading && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(255,255,255,0.8)',
                  backdropFilter: 'blur(2px)',
                  zIndex: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  borderRadius: 16
                }}
              >
                <Spin
                  indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1890ff' }} spin />}
                  size="large"
                />
                <span style={{ color: '#1890ff', fontWeight: 600, marginTop: 12, fontSize: 16 }}>
                  🔍 Đang truy vấn dữ liệu...
                </span>
              </div>
            )}
            <QrHistoryTable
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

        {/* Secondary Tables Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(600px, 1fr))', gap: '5px' }}>
          
          {/* PCB History */}
          <Card
            size="small"
            title={renderCardTitle(<TagOutlined style={{ color: '#722ed1' }} />, 'PCB History', '#722ed1', '#ff7a45')}
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid #f0e6ff'
            }}
            styles={{ 
              body: { 
                height: 'calc(20vh - 80px)', 
                padding: 0,
                background: 'linear-gradient(135deg, #faf5ff 0%, #ffffff 100%)'
              } 
            }}
          >
            <div style={{ position: 'relative', height: '100%' }}>
              {loading && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(255,255,255,0.8)',
                    backdropFilter: 'blur(2px)',
                    zIndex: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    borderRadius: 16
                  }}
                >
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 32, color: '#722ed1' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#722ed1', fontWeight: 600, marginTop: 8, fontSize: 14 }}>
                    🔍 Loading...
                  </span>
                </div>
              )}
              <QrHistoryMarking
                data={markingData}
                setData={setMarkingData}
                numRows={markingNumRows}
                setNumRows={setMarkingNumRows}
              />
            </div>
          </Card>

          {/* FPCB History */}
          <Card
            size="small"
            title={renderCardTitle(<ExperimentOutlined style={{ color: '#52c41a' }} />, 'FPCB History', '#52c41a', '#13c2c2')}
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid #e6f7ff'
            }}
            styles={{ 
              body: { 
                height: 'calc(20vh - 80px)', 
                padding: 0,
                background: 'linear-gradient(135deg, #f6ffed 0%, #ffffff 100%)'
              } 
            }}
          >
            <div style={{ position: 'relative', height: '100%' }}>
              {loading && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(255,255,255,0.8)',
                    backdropFilter: 'blur(2px)',
                    zIndex: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    borderRadius: 16
                  }}
                >
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 32, color: '#52c41a' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#52c41a', fontWeight: 600, marginTop: 8, fontSize: 14 }}>
                    🔍 Loading...
                  </span>
                </div>
              )}
              <QrFpcbHistory
                data={fpcbData}
                setData={setFpcbData}
                numRows={fpcbNumRows}
                setNumRows={setFpcbNumRows}
              />
            </div>
          </Card>

          {/* Test 1st History */}
          <Card
            size="small"
            title={renderCardTitle(<ExperimentOutlined style={{ color: '#13c2c2' }} />, 'Test 1st History', '#13c2c2', '#2f54eb')}
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid #e6fffb'
            }}
            styles={{ 
              body: { 
                height: 'calc(23vh - 80px)', 
                padding: 0,
                background: 'linear-gradient(135deg, #e6fffb 0%, #ffffff 100%)'
              } 
            }}
          >
            <div style={{ position: 'relative', height: '100%' }}>
              {loading && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(255,255,255,0.8)',
                    backdropFilter: 'blur(2px)',
                    zIndex: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    borderRadius: 16
                  }}
                >
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 32, color: '#13c2c2' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#13c2c2', fontWeight: 600, marginTop: 8, fontSize: 14 }}>
                    🔍 Loading...
                  </span>
                </div>
              )}
              <Qr1stHistory
                data={test1stData}
                setData={setTest1stData}
                numRows={test1stNumRows}
                setNumRows={setTest1stNumRows}
              />
            </div>
          </Card>

          {/* Test 2nd History */}
          <Card
            size="small"
            title={renderCardTitle(<ExperimentOutlined style={{ color: '#fa8c16' }} />, 'Test 2nd History', '#fa8c16', '#eb2f96')}
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid #fff7e6'
            }}
            styles={{ 
              body: { 
                height: 'calc(23vh - 80px)', 
                padding: 0,
                background: 'linear-gradient(135deg, #fff7e6 0%, #ffffff 100%)'
              } 
            }}
          >
            <div style={{ position: 'relative', height: '100%' }}>
              {loading && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(255,255,255,0.8)',
                    backdropFilter: 'blur(2px)',
                    zIndex: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    borderRadius: 16
                  }}
                >
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 32, color: '#fa8c16' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#fa8c16', fontWeight: 600, marginTop: 8, fontSize: 14 }}>
                    🔍 Loading...
                  </span>
                </div>
              )}
              <Qr2ndHistory
                data={test2ndData}
                setData={setTest2ndData}
                numRows={test2ndNumRows}
                setNumRows={setTest2ndNumRows}
              />
            </div>
          </Card>

        </div>
      </div>

    </div>
  );
};

export default QrHistory;