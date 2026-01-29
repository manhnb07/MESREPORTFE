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
import MatchingLotBmuLotSipTable from './Table/MatchingLotBmuLotSipTable';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';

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

const MatchingLotBmuLotSip = ({
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [lotSip, setLotSip] = useState('');
  const [lotBmu, setLotBmu] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 1000000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display

  // Base API URL (use Vite dev proxy for /api to avoid CORS preflight)
  const API_BASE_URL = '';
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  const parseLots = useCallback((value) => {
    if (!value || typeof value !== 'string') return [];
    return value
      .split(/[\s,;]+/g) // newline/space/tab/comma/semicolon
      .map((s) => s.trim())
      .filter(Boolean);
  }, []);

  const normalizeRow = useCallback((item) => {
    if (!item) return {};
    const trans =
      item.TRANS_TIME ??
      item.trans_time ??
      item.transTime ??
      item.trans_time_str ??
      item.trans_timeStr ??
      '';
    return {
      BMU_MODEL: item.BMU_MODEL ?? item.bmuModel ?? item.bmu_model ?? '',
      BMU_DEVICE: item.BMU_DEVICE ?? item.bmuDevice ?? item.bmu_device ?? '',
      BMU_LOT: item.BMU_LOT ?? item.bmuLot ?? item.bmu_lot ?? '',
      TRANS_TIME: trans ? dayjs(trans).format('YYYY-MM-DD HH:mm:ss') : '',
      SIP_MODEL: item.SIP_MODEL ?? item.sipModel ?? item.sip_model ?? '',
      SIP_DEVICE: item.SIP_DEVICE ?? item.sipDevice ?? item.sip_device ?? '',
      SIP_LOT: item.SIP_LOT ?? item.sipLot ?? item.sip_lot ?? '',
      EQUIPMENT_ID: item.EQUIPMENT_ID ?? item.equipmentId ?? item.equipment_id ?? '',
      BMU_EQUIPMENT_ID: item.BMU_EQUIPMENT_ID ?? item.bmuEquipmentId ?? item.bmu_equipment_id ?? '',
      // keep original for debugging/export if needed
      ...item
    };
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('BMU_MODEL'),
      id: 'BMU_MODEL',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU_DEVICE'),
      id: 'BMU_DEVICE',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU_LOT'),
      id: 'BMU_LOT',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TRANS_TIME'),
      id: 'TRANS_TIME',
      kind: 'DateTime',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP_MODEL'),
      id: 'SIP_MODEL',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP_DEVICE'),
      id: 'SIP_DEVICE',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP_LOT'),
      id: 'SIP_LOT',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('EQUIPMENT_ID'),
      id: 'EQUIPMENT_ID',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BMU_EQUIPMENT_ID'),
      id: 'BMU_EQUIPMENT_ID',
      kind: 'Text',
      readonly: true,
      width: 180,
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
      const lotSipArr = parseLots(lotSip);
      const lotBmuArr = parseLots(lotBmu);

      // Validate required fields
      if (lotSipArr.length === 0 && lotBmuArr.length === 0) {
        message.error('Please enter at least one LOT SIP or LOT BMU');
        return;
      }

      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        lotSip: lotSipArr,
        lotBmu: lotBmuArr,
        offset: 0,
        limit: pageSize
      };
  
  
      const response = await axios.post(`${API_BASE_URL}/api/matchingBMUSIPLOT`, { params });
  
      const formattedData = (response.data.data || []).map(normalizeRow);
  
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
      const lotSipArr = parseLots(lotSip);
      const lotBmuArr = parseLots(lotBmu);
      const params = {
        lotSip: lotSipArr,
        lotBmu: lotBmuArr,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/matchingBMUSIPLOT`, { params });
      const newData = (response.data.data || []).map(normalizeRow);
      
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
          'BMU_MODEL': item.BMU_MODEL || '',
          'BMU_DEVICE': item.BMU_DEVICE || '',
          'BMU_LOT': item.BMU_LOT || '',
          'TRANS_TIME': item.TRANS_TIME ? dayjs(item.TRANS_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
          'SIP_MODEL': item.SIP_MODEL || '',
          'SIP_DEVICE': item.SIP_DEVICE || '',
          'SIP_LOT': item.SIP_LOT || '',
          'EQUIPMENT_ID': item.EQUIPMENT_ID || '',
          'BMU_EQUIPMENT_ID': item.BMU_EQUIPMENT_ID || '',
        };
      });

      // Use setTimeout to prevent UI blocking
      setTimeout(() => {
        try {
          // Create worksheet
          const worksheet = XLSX.utils.json_to_sheet(exportData);

          // Set column widths based on content
          const columnWidths = [
            { wch: 15 }, // BMU_MODEL
            { wch: 15 }, // BMU_DEVICE
            { wch: 15 }, // BMU_LOT
            { wch: 20 }, // TRANS_TIME
            { wch: 15 }, // SIP_MODEL
            { wch: 15 }, // SIP_DEVICE
            { wch: 15 }, // SIP_LOT
            { wch: 12 }, // EQUIPMENT_ID
            { wch: 20 }, // BMU_EQUIPMENT_ID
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
              if (headerCell && ['TRANS_TIME'].includes(headerCell.v)) {
                worksheet[address].z = 'yyyy-mm-dd hh:mm:ss';
              }
            }
          }

          // Create workbook
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Matching Lot Bmu Lot Sip');

          // Generate filename with timestamp
          const timestamp = dayjs().format('YYYYMMDD_HHmmss');
          const filename = `Matching_Lot_Bmu_Lot_Sip_${timestamp}.xlsx`;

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
    setLotSip('');
    setLotBmu('');
    setGridData([]);
    setNumRows(0);
    setCurrentPage(1);
    setHasMore(true);
    message.info('Reset form');
  };


  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT MATCHING LOT BMU LOT SIP
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze matching lot bmu lot sip data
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
              <FloatingLabel label="From Date">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Từ ngày" showTime format={dateFmt} value={fromDate} onChange={setFromDate} />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="To Date">
                <DatePicker size="small" style={{ width: '100%', height: '32px', marginTop: 0 }} placeholder="Đến ngày" showTime format={dateFmt} value={toDate} onChange={setToDate} />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Sip">
                <Input.TextArea
                  value={lotSip}
                  onChange={(e) => setLotSip(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT SIP"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Lot Bmu">
                <Input.TextArea
                  value={lotBmu}
                  onChange={(e) => setLotBmu(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT BMU"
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
          <MatchingLotBmuLotSipTable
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

export default MatchingLotBmuLotSip;