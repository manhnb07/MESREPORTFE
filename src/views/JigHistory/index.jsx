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
import JigTable from './table/JigTable';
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

const JigHistory = ({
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
  const [typeLoader, setTypeLoader] = useState('');
  const [jigId, setJigId] = useState('');
  const [pcbid, setPcbid] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';
  const typeLoaderOptions = [
    { value: 'USE LOADER', label: 'USE LOADER' },
    { value: 'NOT USE LOADER', label: 'NOT USE LOADER' }
  ];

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

  // Remove auto-fetch; load on first dropdown open
  useEffect(() => {
    // Intentionally left blank to avoid auto-loading options
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    // {
    //   title: 'STT',
    //   id: 'rowIndex',
    //   kind: 'Number',
    //   readonly: true,
    //   width: 50,
    //   hasMenu: true,
    //   visible: true,
    //   icon: GridColumnIcon.HeaderRowID,
    //   trailingRowOptions: { disabled: true }
    // },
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
      id: 'DEVICE_STYPE',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BCR ID'),
      id: 'BCR_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('JIG ID'),
      id: 'JIG_ID',
      kind: 'Text',
      readonly: false,
      width: 350,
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
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRANS TIME'),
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
      title: t('RESULT'),
      id: 'RESULT',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MESSAGE'),
      id: 'MESSAGE',
      kind: 'Text',
      readonly: false,
      width: 340,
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
      // Validate: must select Type and enter at least one of Lot/Jig/PCB
      if (!typeLoader || String(typeLoader).trim() === '') {
        message.warning('Vui lòng chọn Type (USE LOADER / NOT USE LOADER)');
        setLoading(false);
        return;
      }
      const hasLot = !!(lotNumber && lotNumber.trim());
      const hasJig = !!(jigId && jigId.trim());
      const hasPcb = !!(pcbid && pcbid.trim());
      if (!hasLot && !hasJig && !hasPcb) {
        message.warning('Vui lòng nhập Lot Number hoặc PCB ID hoặc Jig Id');
        setLoading(false);
        return;
      }
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        typeLoader: typeLoader || undefined,
        lotNumber: lotNumber || undefined,
        jigId: jigId || undefined,
        pcbid: pcbid || undefined,
        offset: 0,
        limit: pageSize
      };
  
  
      const response = await axios.post(`${API_BASE_URL}/api/Jighistory`, {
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
      // Validate type remains selected during pagination
      if (!typeLoader || String(typeLoader).trim() === '') {
        setIsLoadingMore(false);
        return;
      }
      const nextPage = currentPage + 1;
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        typeLoader: typeLoader || undefined,
        lotNumber: lotNumber || undefined,
        jigId: jigId || undefined,
        pcbid: pcbid || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/Jighistory`, { params });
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
      if (!gridData.length) {
        message.warning('No data available to export!');
        return;
      }

      setLoading(true);
      message.loading('Preparing Excel file...', 0);

      // Prepare data for export
      const exportData = gridData.map(item => ({
        'Device Type': item.DEVICE_STYPE || '',
        'Lot Number': item.LOT_NUMBER || '',
        'BCR ID': item.BCR_ID || '',
        'JIG ID': item.JIG_ID || '',
        'Transfer Time': item.TRANS_TIME ? dayjs(item.TRANS_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Result': item.RESULT || '',
        'Message': item.MESSAGE || ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 20 }, // Device Type
        { wch: 15 }, // Lot Number
        { wch: 20 }, // BCR ID
        { wch: 20 }, // JIG ID
        { wch: 20 }, // Transfer Time
        { wch: 15 }, // Result
        { wch: 40 }  // Message
      ];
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

      // Add alternating row colors and conditional formatting for Result column
      for (let R = range.s.r + 1; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: R, c: C });
          if (!worksheet[address]) continue;

          // Get the result value for this row
          const resultCell = XLSX.utils.encode_cell({ r: R, c: 5 }); // Column F (Result)
          const resultValue = worksheet[resultCell]?.v;

          // Set cell style based on result
          let fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";
          if (C === 5) { // Result column
            fillColor = resultValue === 'OK' ? "C6EFCE" : resultValue === 'NG' ? "FFC7CE" : fillColor;
          }

          worksheet[address].s = {
            fill: { fgColor: { rgb: fillColor } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Jig History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Jig_History_${timestamp}.xlsx`;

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
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setModel([]);
    setTypeLoader('');
    setLotNumber('');
    setJigId('');
    setPcbid('');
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
              REPORT JIG HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze jig history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Query"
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
              <FloatingLabel label="Type">
                <Select
                  size="small"
                  value={typeLoader}
                  onChange={setTypeLoader}
                  options={typeLoaderOptions}
                  placeholder="USE/NOT USE LOADER"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={2}>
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
                  placeholder="Nhập LOT NUMBER"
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
            <Col span={6}>
              <FloatingLabel label="Jig Id">
                <Input.TextArea
                  value={jigId}
                  onChange={(e) => setJigId(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập JIG ID"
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
          <JigTable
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

export default JigHistory;