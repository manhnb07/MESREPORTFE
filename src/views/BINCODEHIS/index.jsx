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
import BincodeTable from './table/BincodeTable';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ViewBincode from './table/ViewBincode';
import { HOST_API_SERVER } from 'services/config';

// ==============================|| OPERATION PAGE ||============================== //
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
const BINCODEHIS = ({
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
  const [pcbid, setPcbid] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [viewBincodeVisible, setViewBincodeVisible] = useState(false);
  const [selectedBincodeData, setSelectedBincodeData] = useState(null);
  const pageSize = 1000000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Fetch model options from backend
  const fetchModelOptions = useCallback(async () => {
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
      width: 180,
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
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_TYPE'),
      id: 'EQP_TYPE',
      kind: 'Custom',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQP_ID'),
      id: 'EQUIPMENT_ID',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT'),
      id: 'LOT_NUMBER',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BCR_ID'),
      id: 'BCR_ID',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TIME_UNPACKING'),
      id: 'TIME_UNPACKING',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BIN_CODE'),
      id: 'BIN_CODE',
      kind: 'Text',
      readonly: false,
      width: 500,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TOTAL_QTY'),
      id: 'TOTAL_QTY',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('GOOD_QTY'),
      id: 'GOOD_QTY',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BAD_QTY'),
      id: 'BAD_QTY',
      kind: 'Text',
      readonly: false,
      width: 130,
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
      title: t('REVISION_NO'),
      id: 'REVISION_NO',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOCATION_NO'),
      id: 'LOCATION_NO',
      kind: 'Text',
      readonly: false,
      width: 130,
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
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('Actions'),
      id: 'actions',
      kind: 'Custom',
      readonly: true,
      width: 100,
      hasMenu: false,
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
      // Require at least one of Lot Number or Pcb Id
      const lot = (lotNumber || '').trim();
      const pcb = (pcbid || '').trim();
      if (!lot && !pcb) {
        message.warning('Vui lòng nhập Lot Number hoặc Pcb Id trước khi truy vấn');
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
        pcbid: pcbid || undefined,
        offset: 0,
        limit: pageSize
      };
  
  
      const response = await axios.post(`${API_BASE_URL}/api/Bincodehistory`, {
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
      // Require at least one of Lot Number or Pcb Id for subsequent loads as well
      const lot = (lotNumber || '').trim();
      const pcb = (pcbid || '').trim();
      if (!lot && !pcb) {
        message.warning('Vui lòng nhập Lot Number hoặc Pcb Id trước khi tải thêm dữ liệu');
        setIsLoadingMore(false);
        return;
      }
      const nextPage = currentPage + 1;
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        pcbid: pcbid || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/Bincodehistory`, { params });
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
        'Device': item.DEVICE || '',
        'Model': item.MODEL || '',
        'EQP Type': item.EQP_TYPE || '',
        'EQP ID': item.EQUIPMENT_ID || '',
        'LOT': item.LOT_NUMBER || '',
        'Time Unpacking': item.TIME_UNPACKING ? dayjs(item.TIME_UNPACKING).format('YYYY-MM-DD HH:mm:ss') : '',
        'Bincode ID': item.BIN_CODE || '',
        'Total Qty': item.TOTAL_QTY || '',
        'Good Qty': item.GOOD_QTY || '',
        'Bad Qty': item.BAD_QTY || '',
        'Operation': item.OPERATION || '',
        'Revision No': item.REVISION_NO || '',
        'Location No': item.LOCATION_NO || '',
        'Transfer Time': item.TRANS_TIME ? dayjs(item.TRANS_TIME).format('YYYY-MM-DD HH:mm:ss') : ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 20 }, // Device
        { wch: 15 }, // Model
        { wch: 20 }, // EQP Type
        { wch: 20 }, // EQP ID
        { wch: 20 }, // Lot
        { wch: 20 }, // Time Unpacking
        { wch: 20 }, // Bincode ID
        { wch: 20 }, // Total Qty
        { wch: 20 }, // Good Qty
        { wch: 20 }, // Bad Qty
        { wch: 20 }, // Operation
        { wch: 20 }, // Revision No
        { wch: 20 }, // Location No
        { wch: 20 }  // Transfer Time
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

          // Set cell style based on row index
          let fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";

          worksheet[address].s = {
            fill: { fgColor: { rgb: fillColor } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Bincode History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Bincode_History_${timestamp}.xlsx`;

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
    setLotNumber('');
    setPcbid('');
    setGridData([]);
    setNumRows(0);
    setCurrentPage(1);
    setHasMore(true);
    message.info('Form reset');
  };

  // Handle view bincode details
  const handleViewBincode = (bincodeData) => {
    setSelectedBincodeData(bincodeData);
    setViewBincodeVisible(true);
  };

  // Handle close view bincode popup
  const handleCloseViewBincode = () => {
    setViewBincodeVisible(false);
    setSelectedBincodeData(null);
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
              REPORT BINCODES HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze bincode history data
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
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <BincodeTable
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
            onViewBincode={handleViewBincode}
          />
        </div>
      </Card>

      {/* View Bincode Popup */}
      <ViewBincode
        visible={viewBincodeVisible}
        onCancel={handleCloseViewBincode}
        bincodeData={selectedBincodeData}
      />
    </div>
  );
};

export default BINCODEHIS;