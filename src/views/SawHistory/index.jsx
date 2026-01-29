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
import SawTable from './table/SawTable';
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

const SawHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [result, setResult] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [equipmentOptionsLoaded, setEquipmentOptionsLoaded] = useState(false);
  const [equipmentOptionsLoading, setEquipmentOptionsLoading] = useState(false);
  const resultOptions = [
    { value: 'OK', label: 'OK' },
    { value: 'NG', label: 'NG' },
  ];
  const [LotNumber, setLotNumber] = useState('');
  const [pcbId, setPcbId] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000000; // Maximum page size
  const maxRows = 1_000_000; // Maximum number of rows to display

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Lazy load equipment options when dropdown opens first time
  const fetchEquipment = useCallback(async () => {
    if (equipmentOptionsLoaded || equipmentOptionsLoading) return;
    try {
      setEquipmentOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/equipmentsaw`);
      setEquipmentOptions(response.data);
      setEquipmentOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching equipment:', error);
      message.error('Failed to fetch equipment data');
    } finally {
      setEquipmentOptionsLoading(false);
    }
  }, [API_BASE_URL, equipmentOptionsLoaded, equipmentOptionsLoading]);

  useEffect(() => {
    // no auto fetch
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('MODEL'),
      id: 'device_stype',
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
      id: 'device',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQUIPMENT'),
      id: 'equipment_id',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPERATION'),
      id: 'operation',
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
      id: 'lot_number',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEVICE_BUILD'),
      id: 'device_build',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BCR ID'),
      id: 'bcr_id',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('QR_CODE'),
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
      title: t('SLOT_NO'),
      id: 'slot_no',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CHANNEL'),
      id: 'Channel',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRANS_TIME'),
      id: 'trans_time',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('RESULT'),
      id: 'result',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MESSAGE'),
      id: 'message',
      kind: 'Text',
      readonly: true,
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

  // Query data from backend
  const handleQuery = async () => {
    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        result: result?.length ? result : undefined,
        equipment: equipment?.length ? equipment : undefined,
        LotNumber: LotNumber || undefined,
        pcbId: pcbId || undefined,
        qrCode: qrCode || undefined,
        offset: 0,
        limit: pageSize
      };
  
  
      const response = await axios.post(`${API_BASE_URL}/api/saw`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        device_stype: item.DEVICE_STYPE || '',
        device: item.DEVICE || '',
        equipment_id: item.EQUIPMENT_ID || '',
        operation: item.OPERATION || '',
        lot_number: item.LOT_NUMBER || '',
        device_build: item.DEVICE_BUILD || '',
        bcr_id: item.BCR_ID || '',
        qr_code: item.QR_CODE || '',
        slot_no: item.SLOT_NO || '',
        Channel: item.CHANNEL || '',
        trans_time: item.TRANS_TIME || '',
        result: item.RESULT || '',
        message: item.MESSAGE || ''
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
        result: result?.length ? result : undefined,
        equipment: equipment?.length ? equipment : undefined,
        LotNumber: LotNumber || undefined,
        pcbId: pcbId || undefined,
        qrCode: qrCode || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/saw`, { params });
      const newData = response.data.data.map(item => ({
        device_stype: item.DEVICE_STYPE || '',
        device: item.DEVICE || '',
        equipment_id: item.EQUIPMENT_ID || '',
        operation: item.OPERATION || '',
        lot_number: item.LOT_NUMBER || '',
        device_build: item.DEVICE_BUILD || '',
        bcr_id: item.BCR_ID || '',
        qr_code: item.QR_CODE || '',
        slot_no: item.SLOT_NO || '',
        Channel: item.CHANNEL || '',
        trans_time: item.TRANS_TIME || '',
        result: item.RESULT || '',
        message: item.MESSAGE || ''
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
        'Model': item.device_stype || '',
        'Device': item.device || '',
        'Equipment': item.equipment_id || '',
        'Operation': item.operation || '',
        'Lot Number': item.lot_number || '',
        'Device Build': item.device_build || '',
        'BCR ID': item.bcr_id || '',
        'QR Code': item.qr_code || '',
        'Slot No': item.slot_no || '',
        'Channel': item.Channel || '',
        'Transaction Time': item.trans_time ? dayjs(item.trans_time).format('YYYY-MM-DD HH:mm:ss') : '',
        'Result': item.result || '',
        'Message': item.message || ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 15 }, // Model
        { wch: 20 }, // Device
        { wch: 15 }, // Equipment
        { wch: 15 }, // Operation
        { wch: 15 }, // Lot Number
        { wch: 15 }, // Device Build
        { wch: 20 }, // BCR ID
        { wch: 20 }, // QR Code
        { wch: 10 }, // Slot No
        { wch: 10 }, // Channel
        { wch: 20 }, // Transaction Time
        { wch: 10 }, // Result
        { wch: 30 }  // Message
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
          const resultCell = XLSX.utils.encode_cell({ r: R, c: 11 }); // Column K (Result)
          const resultValue = worksheet[resultCell]?.v;

          // Set cell style based on result
          let fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";
          if (C === 11) { // Result column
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
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Saw History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Saw_History_${timestamp}.xlsx`;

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
    setResult([]);
    setEquipment([]);
    setLotNumber([]);
    setPcbId('');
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
              REPORT SAW HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze saw history data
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
              <FloatingLabel label="Từ ngày">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Từ ngày" showTime format={dateFmt} value={fromDate} onChange={setFromDate} />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Đến ngày">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Đến ngày" showTime format={dateFmt} value={toDate} onChange={setToDate} />
              </FloatingLabel>
            </Col>
            <Col span={2}>
              <FloatingLabel label="Result">
                <Select mode="multiple" size="small" value={result} onChange={setResult} options={resultOptions} showSearch filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())} placeholder="Select Result" maxTagCount="responsive" maxTagTextLength={10} style={{ width: '100%', height: '32px', marginTop: 0 }} />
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
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Number">
                <Input.TextArea
                  value={LotNumber}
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
            <Col span={4}>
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
          <SawTable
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

export default SawHistory;