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
import SemiSpiInspecTable from './Table/SemiSpiInspecTable';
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

const SemiSpiInspec = ({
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
  const [equipmentId, setEquipmentId] = useState([]); // Equipment Id (was typeTool)
  // Định nghĩa trực tiếp các lựa chọn Equipment Id
  const equipmentOptions = [
    { value: 'SMT001VN', label: 'SMT001VN' },
    { value: 'SMT002VN', label: 'SMT002VN' },
    { value: 'SMT003VN', label: 'SMT003VN' },
  ];
  const [pcbResult, setPcbResult] = useState([]); // PCB Result (was equipment)
  const pcbResultOptions = [
    { value: 'GOOD', label: 'GOOD' },
    { value: 'PASS', label: 'PASS' },
    { value: 'NG', label: 'NG' },
    { value: 'UNUSED', label: 'UNUSED' },
  ];
  const [lotNumber, setLotNumber] = useState(''); // Lot Number (was barcodeTool)
  const [padResult, setPadResult] = useState([]); // Pad Result (new)
  const padResultOptions = [
    { value: 'GOOD', label: 'GOOD' },
    { value: 'PASS', label: 'PASS' },
    { value: 'NG', label: 'NG' },
    { value: 'UNUSED', label: 'UNUSED' },
  ];
  const [masterBarcodePcb, setMasterBarcodePcb] = useState(''); // Master Barcode PCB (new)
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 10000; // Hỗ trợ tối đa 1 triệu dòng
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Default columns
  const defaultCols = useMemo(() => [
    { title: t('Eqm_Nm'), id: 'Eqm_Nm', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Lot_Number'), id: 'Lot_Number', kind: 'Text', readonly: false, width: 110, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Pad_Id'), id: 'Pad_Id', kind: 'Text', readonly: false, width: 190, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Jig_Id'), id: 'Jig_Id', kind: 'Text', readonly: false, width: 190, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('DateTime'), id: 'DateTime', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('MasterBarcode'), id: 'MasterBarcode', kind: 'Text', readonly: false, width: 190, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PCBResult'), id: 'PCBResult', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PadResult'), id: 'PadResult', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Device'), id: 'Device', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('LineNo'), id: 'LineNo', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PCBID'), id: 'PCBID', kind: 'Text', readonly: false, width: 80, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('InspectionEndTime'), id: 'InspectionEndTime', kind: 'Text', readonly: false, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('InspectionTestTime'), id: 'InspectionTestTime', kind: 'Text', readonly: false, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('JobName'), id: 'JobName', kind: 'Text', readonly: false, width: 250, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('UserID'), id: 'UserID', kind: 'Text', readonly: false, width: 80, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Lane'), id: 'Lane', kind: 'Text', readonly: false, width: 80, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('LotInfo'), id: 'LotInfo', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('StencilID'), id: 'StencilID', kind: 'Text', readonly: false, width: 90, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Barcode'), id: 'Barcode', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PanelNumber'), id: 'PanelNumber', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PinNumber'), id: 'PinNumber', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('ComponentID'), id: 'ComponentID', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PadNo'), id: 'PadNo', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Volume'), id: 'Volume', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Height'), id: 'Height', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Area'), id: 'Area', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('OffsetX'), id: 'OffsetX', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('OffsetY'), id: 'OffsetY', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PadDefectType'), id: 'PadDefectType', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PadTypeName'), id: 'PadTypeName', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('Pad_Tot'), id: 'Pad_Tot', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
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
        equipmentId: equipmentId?.length ? equipmentId : undefined,
        pcbResult: pcbResult?.length ? pcbResult : undefined,
        lotNumber: lotNumber || undefined,
        padResult: padResult?.length ? padResult : undefined,
        MasterBarcode: masterBarcodePcb || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/semispiinspec`, {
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
        equipmentId: equipmentId?.length ? equipmentId : undefined,
        pcbResult: pcbResult?.length ? pcbResult : undefined,
        lotNumber: lotNumber || undefined,
        padResult: padResult?.length ? padResult : undefined,
        MasterBarcode: masterBarcodePcb || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/semispiinspec`, { params });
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

      // Lấy danh sách cột đang hiển thị và thứ tự
      const exportCols = cols;
      // Chuẩn bị dữ liệu export
      const exportData = gridData.map(item => {
        const row = {};
        exportCols.forEach(col => {
          let val = item[col.id];
          // Format ngày giờ cho các cột DateTime, InspectionEndTime
          if (["DateTime", "InspectionEndTime"].includes(col.id) && val) {
            val = dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD HH:mm:ss') : val;
          }
          row[col.title] = val ?? '';
        });
        return row;
      });

      // Tạo worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths tự động theo độ dài tiêu đề/cột
      worksheet['!cols'] = exportCols.map(col => ({ wch: Math.max(10, col.title.length + 4, col.width ? Math.floor(col.width/8) : 12) }));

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
      XLSX.utils.book_append_sheet(workbook, worksheet, 'SemiSpiInspec');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `SemiSpiInspec_${timestamp}.xlsx`;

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
    setEquipmentId([]);
    setPcbResult([]);
    setLotNumber('');
    setPadResult([]);
    setMasterBarcodePcb('');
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
              DATA SEMI SPI INSPECTION HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze semi inspection history data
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
                  mode="multiple"
                  value={equipmentId}
                  onChange={setEquipmentId}
                  options={equipmentOptions}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select Equipment Id"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ 
                    width: '100%',
                    height: '32px',
                    marginTop: 0
                  }}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Lot Number">
                <Input.TextArea
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ 
                    width: '100%',
                    marginTop: 0,
                    resize: 'vertical'
                  }}
                  placeholder="Nhập LOT NUMBER"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Master Barcode PCB">
                <Input.TextArea
                  value={masterBarcodePcb}
                  onChange={(e) => setMasterBarcodePcb(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ 
                    width: '100%',
                    marginTop: 0,
                    resize: 'vertical'
                  }}
                  placeholder="Nhập MASTER BARCODE PCB"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="PCB Result">
                <Select
                  mode="multiple"
                  value={pcbResult}
                  onChange={setPcbResult}
                  options={pcbResultOptions}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select PCB Result"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ 
                    width: '100%',
                    height: '32px',
                    marginTop: 0
                  }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Pad Result">
                <Select
                  mode="multiple"
                  value={padResult}
                  onChange={setPadResult}
                  options={padResultOptions}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select Pad Result"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ 
                    width: '100%',
                    height: '32px',
                    marginTop: 0
                  }}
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
          <SemiSpiInspecTable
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

export default SemiSpiInspec;