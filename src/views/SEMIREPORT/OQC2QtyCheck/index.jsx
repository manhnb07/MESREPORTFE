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
import OQC2Table from './table/OQC2Table';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

// Floating label component (module scope)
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

// ==============================|| OPERATION PAGE ||============================== //

const OQC2History = ({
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
  const [reelNo, setReelNo] = useState('');
  const [packingId, setPackingId] = useState('');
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

  // Fetch model options from backend lazily when dropdown opens
  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/modelsemi`);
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
    {
      title: t('MODEL'),
      id: 'DEVICE_STYPE',
      kind: 'Text',
      readonly: false,
      width: 90,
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
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PACKING_LOT'),
      id: 'PACKING_LOT',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    // Cai id mới là cái a trả ra, cái title là tên cột a OK

    {
      title: t('LOT_NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PACKING_QTY'),
      id: 'PACKING_QTY',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL_LOT1'),
      id: 'REEL_LOT1',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL_QTY1'),
      id: 'REEL_QTY1',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL_LOT2'),
      id: 'REEL_LOT2',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REEL_QTY2'),
      id: 'REEL_QTY2',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIRST_2DID_QR_CODE'),
      id: 'FIRST_2DID_QR_CODE',
      kind: 'Text',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIRST_2DID_RESULT'),
      id: 'FIRST_2DID_RESULT',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR_CODE'),
      id: 'QR_CODE',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRAY_QR_CODE'),
      id: 'TRAY_QR_CODE',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SECOND_2DID_QR_CODE'),
      id: 'SECOND_2DID_QR_CODE',
      kind: 'Text',
      readonly: false,
      width: 190,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SECOND_2DID_RESULT'),
      id: 'SECOND_2DID_RESULT',
      kind: 'Text',
      readonly: false,
      width: 190,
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
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIRST_2DID_TIME'),
      id: 'FIRST_2DID_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SECOND_2DID_TIME'),
      id: 'SECOND_2DID_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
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

  // Check if at least one search field is filled
  const hasSearchCriteria = useMemo(() => {
    return (
      (model && model.length > 0) ||
      (lotNumber && lotNumber.trim()) ||
      (qrCode && qrCode.trim()) ||
      (reelNo && reelNo.trim()) ||
      (packingId && packingId.trim())
    );
  }, [model, lotNumber, qrCode, reelNo, packingId]);

  // Query data from backend
  const handleQuery = async () => {
    // Validation: require at least one search criteria
    if (!hasSearchCriteria) {
      message.warning('Vui lòng nhập ít nhất một trong các thông tin: Model, Lot Number, QR Code, Reel No, hoặc Packing Id');
      return;
    }

    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        reelNo: reelNo || undefined,
        packingId: packingId || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/oqc2qtycheck`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        START_TIME: item.START_TIME ? dayjs(item.START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        END_TIME: item.END_TIME ? dayjs(item.END_TIME).format('YYYY-MM-DD HH:mm:ss') : ''
      }));
  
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
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        reelNo: reelNo || undefined,
        packingId: packingId || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/oqc2qtycheck`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        START_TIME: item.START_TIME ? dayjs(item.START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        END_TIME: item.END_TIME ? dayjs(item.END_TIME).format('YYYY-MM-DD HH:mm:ss') : ''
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

      // Prepare data for export - map according to column order
      const exportData = gridData.map(item => ({
        'Model': item.DEVICE_STYPE || '',
        'Device': item.DEVICE || '',
        'Packing Lot': item.PACKING_LOT || '',
        'Lot Number': item.LOT_NUMBER || '',
        'Packing Qty': item.PACKING_QTY || '',
        'Reel Lot1': item.REEL_LOT1 || '',
        'Reel Qty1': item.REEL_QTY1 || '',
        'Reel Lot2': item.REEL_LOT2 || '',
        'Reel Qty2': item.REEL_QTY2 || '',
        'First 2DID QR Code': item.FIRST_2DID_QR_CODE || '',
        'First 2DID Result': item.FIRST_2DID_RESULT || '',
        'QR Code': item.QR_CODE || '',
        'Tray QR Code': item.TRAY_QR_CODE || '',
        'Second 2DID QR Code': item.SECOND_2DID_QR_CODE || '',
        'Second 2DID Result': item.SECOND_2DID_RESULT || '',
        'Result': item.RESULT || '',
        'Message': item.MESSAGE || '',
        'First 2DID Time': item.FIRST_2DID_TIME || '',
        'Second 2DID Time': item.SECOND_2DID_TIME || '',
        'Trans Time': item.TRANS_TIME || ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 15 }, // Model
        { wch: 20 }, // Device
        { wch: 18 }, // Packing Lot
        { wch: 18 }, // Lot Number
        { wch: 15 }, // Packing Qty
        { wch: 15 }, // Reel Lot1
        { wch: 15 }, // Reel Qty1
        { wch: 15 }, // Reel Lot2
        { wch: 15 }, // Reel Qty2
        { wch: 22 }, // First 2DID QR Code
        { wch: 20 }, // First 2DID Result
        { wch: 20 }, // QR Code
        { wch: 20 }, // Tray QR Code
        { wch: 24 }, // Second 2DID QR Code
        { wch: 22 }, // Second 2DID Result
        { wch: 12 }, // Result
        { wch: 25 }, // Message
        { wch: 20 }, // First 2DID Time
        { wch: 20 }, // Second 2DID Time
        { wch: 20 }  // Trans Time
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

      // Add alternating row colors
      for (let R = range.s.r + 1; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: R, c: C });
          if (!worksheet[address]) continue;
          worksheet[address].s = {
            fill: { fgColor: { rgb: R % 2 === 0 ? "F2F2F2" : "FFFFFF" } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'OQC2 Qty Check History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `OQC2_Qty_Check_History_${timestamp}.xlsx`;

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
    setLotNumber('');
    setQrCode('');
    setReelNo('');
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
      {/* Header Section styled similar to warehouse/AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT 1ST, 2ND and OQC2 Qty Check HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze 1st, 2nd and OQC2 Qty Check history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              searchDisabled={!hasSearchCriteria || loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Truy vấn"
              resetText="Reset"
              exportText="Export Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section (styled like MaterialList/AgingHistory) */}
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
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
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
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT NUMBER"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="QR Code">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập QR CODE"
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Reel No">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập Reel No"
                  value={reelNo}
                  onChange={(e) => setReelNo(e.target.value)}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Packing Id">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập Packing Id"
                  value={packingId}
                  onChange={(e) => setPackingId(e.target.value)}
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section styled similar to warehouse/AgingHistory */}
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
          <OQC2Table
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

export default OQC2History;