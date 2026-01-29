import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import TestbobcadTable from './table/TableTool';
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

const ToolHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [typeTool, setTypeTool] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [equipmentOptionsLoaded, setEquipmentOptionsLoaded] = useState(false);
  const [equipmentOptionsLoading, setEquipmentOptionsLoading] = useState(false);
  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const typeToolOptions = [
    { value: 'T0002', label: 'SQUEEGEE' },
    { value: 'T0004', label: 'STENCIL' },
  ];
  const [barcodeTool, setBarcodeTool] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 10000;

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Lazy load equipment options on first dropdown open
  const fetchEquipment = useCallback(async () => {
    if (equipmentOptionsLoaded || equipmentOptionsLoading) return;
    try {
      setEquipmentOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/equipment`);
      setEquipmentOptions(response.data);
      setEquipmentOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching equipment:', error);
      message.error('Failed to fetch equipment data');
    } finally {
      setEquipmentOptionsLoading(false);
    }
  }, [API_BASE_URL, equipmentOptionsLoaded, equipmentOptionsLoading]);

  // Lazy load model options on first dropdown open
  const fetchModels = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/allmodel`);
      setModelOptions(response.data);
      setModelOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching models:', error);
      message.error('Failed to fetch model data');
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
      title: t('TYPE_TOOL'),
      id: 'TYPE_TOOL',
      kind: 'Text',
      readonly: false,
      width: 120,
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
        title: t('LOT_NUMBER'),
        id: 'LOT_NUMBER',
        kind: 'Text',
        readonly: false,
        width: 150,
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
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('NAME_OPER'),
      id: 'NAME_OPER',
      kind: 'Text',
      readonly: false,
      width: 150,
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
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BARCODE_TOOL'),
      id: 'BARCODE_TOOL',
      kind: 'Text',
      readonly: false,
      width: 300,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SQG_FR_SIDE'),
      id: 'SQG_FR_SIDE',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PARTS_IN_TIME'),
      id: 'PARTS_IN_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IN_TRANS_TIME'),
      id: 'IN_TRANS_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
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
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        typeTool: typeTool?.length ? typeTool : undefined,
        equipment: equipment?.length ? equipment : undefined,
        lotNumber: lotNumber || undefined,
        barcodeTool: barcodeTool || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/tool`, {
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
        model: model?.length ? model : undefined,
        typeTool: typeTool?.length ? typeTool : undefined,
        equipment: equipment?.length ? equipment : undefined,
        lotNumber: lotNumber || undefined,
        barcodeTool: barcodeTool || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/tool`, { params });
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

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      if (!gridData.length) {
        message.warning('No data available to export!');
        return;
      }

      setLoading(true);
      message.loading('Preparing Excel file...', 0);

      // Prepare data for export
      const exportData = gridData.map(item => ({
        'Type Tool': item.TYPE_TOOL || '',
        'Model': item.MODEL || '',
        'Device': item.DEVICE || '',
        'Lot Number': item.LOT_NUMBER || '',
        'Operation': item.OPERATION || '',
        'Operation Name': item.NAME_OPER || '',
        'Equipment ID': item.EQP_ID || '',
        'Barcode Tool': item.BARCODE_TOOL || '',
        'Squeegee Front Side': item.SQG_FR_SIDE || '',
        'Parts In Time': item.PARTS_IN_TIME || '',
        'In Trans Time': item.IN_TRANS_TIME || '',
        'Trans Time': item.TRANS_TIME || ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = Object.keys(exportData[0]).map(key => ({
        wch: Math.max(key.length + 2, 20) // Minimum width of 20 characters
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

          // Set cell style
          const fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";
          worksheet[address].s = {
            fill: { fgColor: { rgb: fillColor } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Tool History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Tool_History_${timestamp}.xlsx`;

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
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setModel([]);
    setTypeTool([]);
    setEquipment([]);
    setLotNumber('');
    setBarcodeTool('');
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
              REPORT TOOL HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze tool history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Tìm"
              resetText="Reset"
              exportText="Xuất Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section (match AgingHistory shell) */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
          <Col span={3}>
            <FloatingLabel label="From Date">
              <DatePicker value={fromDate} onChange={setFromDate} showTime style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="To Date">
              <DatePicker value={toDate} onChange={setToDate} showTime style={{ width: '100%', height: 32, marginTop: 0 }} />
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
                onDropdownVisibleChange={(open) => { if (open) fetchModels(); }}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                placeholder="Select Model"
                maxTagCount="responsive"
                maxTagTextLength={10}
                styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                style={{ width: '100%', height: 32, marginTop: 0 }}
              />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="Type Tool">
              <Select mode="multiple" size="small" value={typeTool} onChange={setTypeTool} options={typeToolOptions} showSearch filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())} placeholder="Select Type Tool" maxTagCount="responsive" maxTagTextLength={10} styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="Equipment">
              <Select
                mode="multiple"
                size="small"
                value={equipment}
                onChange={setEquipment}
                options={equipmentOptions}
                loading={equipmentOptionsLoading}
                suffixIcon={equipmentOptionsLoading ? <LoadingOutlined spin /> : undefined}
                notFoundContent={equipmentOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                onDropdownVisibleChange={(open) => { if (open) fetchEquipment(); }}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                placeholder="Select Equipment"
                maxTagCount="responsive"
                maxTagTextLength={10}
                styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                style={{ width: '100%', height: 32, marginTop: 0 }}
              />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="Lot Number">
              <Input.TextArea value={lotNumber} onChange={(e) => setLotNumber(e.target.value)} autoSize={{ minRows: 1, maxRows: 1 }} style={{ width: '100%', marginTop: 0, resize: 'vertical' }} placeholder="Nhập LOT NUMBER" />
            </FloatingLabel>
          </Col>
          <Col span={5}>
            <FloatingLabel label="Barcode Tool">
              <Input.TextArea value={barcodeTool} onChange={(e) => setBarcodeTool(e.target.value)} autoSize={{ minRows: 1, maxRows: 1 }} style={{ width: '100%', marginTop: 0, resize: 'vertical' }} placeholder="Nhập BARCODE TOOL" />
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
            onLoadMore={loadMoreData}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
          />
        </div>
      </Card>
    </div>
  );
};

export default ToolHistory;