import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography, Tabs } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, BarChartOutlined, ToolOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import TestFuntionTable from './Table/TestFuntionTablebk';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import columnsA16_1ST from './columns/A16_1ST';
import columnsA16 from './columns/A16';
import columnsB6_SIP from './columns/B6_SIP';
import columnsB6 from './columns/B6';
import columnsB7_1ST from './columns/B7_1ST';
import columnsB7 from './columns/B7';
import columnsQ7M from './columns/Q7M';
import columnsS26_1ST from './columns/S26_1ST';
import columnsS26_2ND from './columns/S26_2ND';
import TestDataSummary from './components/TestDataSummary';
import SumJig from './components/SumJig';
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

const TestFuntionHis = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [modelTest, setModelTest] = useState([]);
  const [modelTestTouched, setModelTestTouched] = useState(false);
  const modelTestOptions = [
    { value: 'ITM_TEST_PARA_HST_MISUM_B6', label: 'TEST B6 ASSY' },
    { value: 'ITM_TEST_PARA_HST_MISUM_B6_SIP', label: 'TEST B6 SIP' },
    { value: 'ITM_TEST_PARA_HST_MISUM_A16_1ST', label: 'TEST A16 100%' },
    { value: 'ITM_TEST_PARA_HST_MISUM_A16', label: 'TEST A16 200%' },
    { value: 'ITM_TEST_PARA_HST_MISUM_B7_1ST', label: 'TEST B7 100%' },
    { value: 'ITM_TEST_PARA_HST_MISUM_B7', label: 'TEST B7 200%' },
    { value: 'ITM_TEST_PARA_HST_MISUM_Q7M', label: 'TEST Q7' },
    { value: 'ITM_TEST_PARA_HST_MISUM_S26_1ST', label: 'TEST S26 1ST' },
    { value: 'ITM_TEST_PARA_HST_MISUM_S26_2ND', label: 'TEST S26 2ND' },
  ];
  const [lotNumber, setLotNumber] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const pageSize = 1000000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display
  const [dynamicCols, setDynamicCols] = useState([]);
  const [activeTab, setActiveTab] = useState('data');
  const [summaryData, setSummaryData] = useState([]);
  const [retestData, setRetestData] = useState([]);
  const [finalTestData, setFinalTestData] = useState([]);
  const [sumJigData, setSumJigData] = useState([]);
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Default columns
  const defaultCols = useMemo(() => [
    { title: 'DEVICE', id: 'DEVICE', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true },
    { title: 'LOT NUMBER', id: 'LOT_NUMBER', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true },
    { title: 'QR CODE', id: 'QR_CODE', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true },
    { title: 'TEST START TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true },
    { title: 'TEST TOP TIME', id: 'TEST_STOP_TIME', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true },
    { title: 'EQUIPMENT ID', id: 'EQUIPMENT_ID', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'JIG ID', id: 'JIG_ID', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true },
    { title: 'CHANNEL', id: 'CHANNEL', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true },
    { title: 'MODEL CODE', id: 'MODEL_CODE', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true },
    { title: 'TOTAL JUDGMENT', id: 'TOTAL_JUDGMENT', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true },
    { title: 'STATION_ID', id: 'STATION_ID', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
  ], []);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  const getColumnsByModelTest = (modelTest) => {
    switch (modelTest) {
      case 'ITM_TEST_PARA_HST_MISUM_A16_1ST':
        return columnsA16_1ST;
      case 'ITM_TEST_PARA_HST_MISUM_A16':
        return columnsA16;
      case 'ITM_TEST_PARA_HST_MISUM_B6_SIP':
        return columnsB6_SIP;
      case 'ITM_TEST_PARA_HST_MISUM_B6':
        return columnsB6;
      case 'ITM_TEST_PARA_HST_MISUM_B7_1ST':
        return columnsB7_1ST;
      case 'ITM_TEST_PARA_HST_MISUM_B7':
        return columnsB7;
      case 'ITM_TEST_PARA_HST_MISUM_Q7M':
        return columnsQ7M;
      case 'ITM_TEST_PARA_HST_MISUM_S26_1ST':
        return columnsS26_1ST;
      case 'ITM_TEST_PARA_HST_MISUM_S26_2ND':
        return columnsS26_2ND;
      default:
        return defaultCols;
    }
  };

  // Khi chọn modelTest, lấy columns từ file JS tương ứng và reset toàn bộ data
  useEffect(() => {
    if (!modelTest) {
      setCols(defaultCols);
      setGridData([]);
      setNumRows(0);
      setLotNumber('');
      setQrCode('');
      setEquipmentId('');
      setActiveTab('data');
      return;
    }
    const selected = Array.isArray(modelTest) ? modelTest[0] : modelTest;
    setCols(getColumnsByModelTest(selected));
    setGridData([]);
    setNumRows(0);
    setLotNumber('');
    setQrCode('');
    setEquipmentId('');
    setSumJigData([]);
    
    // Reset về tab data khi chuyển model test
    setActiveTab('data');
  }, [modelTest, defaultCols]);

  // Query data from backend
  const handleQuery = async () => {
    setModelTestTouched(true);
    if (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) {
      message.warning('Bạn phải chọn Model Test!');
      return;
    }
    try {
      setLoading(true);
      // Lấy danh sách cột cần lấy, luôn UPPERCASE
      const columns = (cols || []).map(col => col.id.toUpperCase());
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        modelTest: Array.isArray(modelTest) ? modelTest[0] : modelTest,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        equipmentId: equipmentId || undefined,
        columns,
        offset: 0,
        limit: pageSize
      };

      // Chuẩn bị params cho summary API
      const summaryParams = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        modelTest: Array.isArray(modelTest) ? modelTest[0] : modelTest,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        equipmentId: equipmentId || undefined,
        columns: ['QR_CODE', 'X31_RST', 'X3C_OCV_VALUE', 'XE2_IRP_VALUE', 'XE2_IRN_VALUE', 'XE2_IRTL_VALUE', 'XE5_POS_SEN_VALUE', 'XE5_NAG_SEN_VALUE'],
        offset: 0,
        limit: 1000000
      };

      // Gọi đồng thời cả hai API
      const selectedTests = (Array.isArray(modelTest) ? modelTest : [modelTest]);
      const shouldCallSummary = selectedTests.some(test => (
        test === 'ITM_TEST_PARA_HST_MISUM_S26_2ND' ||
        test === 'ITM_TEST_PARA_HST_MISUM_A16' ||
        test === 'ITM_TEST_PARA_HST_MISUM_B7'
      ));

      // Always fetch main data first
      const dataResponse = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/bk`, { params });

      setGridData(dataResponse.data.data);
      setNumRows(dataResponse.data.data.length);

      // Fetch Sum Jig (pivot) when S26 2ND or S26 1ST
      const shouldCallSumJig = selectedTests.some(test => test === 'ITM_TEST_PARA_HST_MISUM_S26_2ND' || test === 'ITM_TEST_PARA_HST_MISUM_S26_1ST');
      if (shouldCallSumJig) {
        try {
          const sumJigParams = {
            fromDate: fromDate.format('YYYYMMDD000000'),
            toDate: toDate.format('YYYYMMDD235959'),
            modelTest: Array.isArray(modelTest) ? modelTest[0] : modelTest,
            lotNumber: lotNumber || undefined,
            qrCode: qrCode || undefined,
            equipmentId: equipmentId || undefined
          };
          const jigResponse = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/sumjig`, { params: sumJigParams });
          setSumJigData(jigResponse.data?.data || []);
        } catch (err) {
          setSumJigData([]);
          message.error('Jig summary NG: lỗi truy vấn');
        }
      } else {
        setSumJigData([]);
      }

      // Fetch summary separately; if NG, don't block main data
      if (shouldCallSummary) {
        try {
          const summaryResponse = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/summary`, { params: summaryParams });
          if (summaryResponse.data && summaryResponse.data.success) {
            setSummaryData(summaryResponse.data.data || []);
            setRetestData(summaryResponse.data.retestData || []);
            setFinalTestData(summaryResponse.data.finalTestData || []);
          } else {
            setSummaryData([]);
            setRetestData([]);
            setFinalTestData([]);
            message.warning('Summary NG: không có dữ liệu phù hợp');
          }
        } catch (err) {
          setSummaryData([]);
          setRetestData([]);
          setFinalTestData([]);
          message.error('Summary API NG: lỗi truy vấn');
        }
      } else {
        setSummaryData([]);
        setRetestData([]);
        setFinalTestData([]);
      }
      
      message.success(`Fetched ${dataResponse.data.data.length} records successfully`);
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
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

      // Lấy danh sách cột đang hiển thị
      const exportCols = cols;
      // Chuẩn bị dữ liệu export
      const exportData = gridData.map(item => {
        const row = {};
        exportCols.forEach(col => {
          row[col.title] = item[col.id] ?? '';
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

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'TestFunctionSemi');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `TestFunctionSemi_${timestamp}.xlsx`;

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
    setModelTest([]);
    setModelTestTouched(false);
    setLotNumber('');
    setQrCode('');
    setEquipmentId('');
    setGridData([]);
    setNumRows(0);
    setSummaryData([]);
    setRetestData([]);
    setFinalTestData([]);
    setSumJigData([]);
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
              TEST PARAMETER SEMI HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze test parameter semi history data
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
            <Col span={4}>
              <FloatingLabel label="Model Test">
                <Select
                  value={modelTest}
                  onChange={value => { setModelTest(value); setModelTestTouched(true); }}
                  options={modelTestOptions}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Select Model Test"
                  styles={{
                    popup: {
                      root: {
                        maxHeight: 300,
                        overflow: 'auto'
                      }
                    }
                  }}
                  style={{ 
                    width: '100%',
                    height: '32px',
                    marginTop: 0,
                    borderColor: modelTestTouched && (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) ? 'red' : undefined,
                    boxShadow: modelTestTouched && (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) ? '0 0 0 2px rgba(252, 1, 1, 0.2)' : undefined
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
              <FloatingLabel label="Qr Code">
                <Input.TextArea
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ 
                    width: '100%',
                    marginTop: 0,
                    resize: 'vertical'
                  }}
                  placeholder="Nhập QR CODE"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="Equipment Id">
                <Input.TextArea
                  value={equipmentId}
                  onChange={(e) => setEquipmentId(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ 
                    width: '100%',
                    marginTop: 0,
                    resize: 'vertical'
                  }}
                  placeholder="Nhập EQUIPMENT ID"
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Tab Section */}
      <Card size="small" style={{ height: 'calc(100vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'data',
              label: (
                <span>
                  <TableOutlined />
                  Dữ liệu Test
                </span>
              ),
              children: (
                <div style={{ position: 'relative', height: 'calc(101vh - 280px)' }}>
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
                  <TestFuntionTable
                    defaultCols={defaultCols}
                    gridData={gridData}
                    setGridData={setGridData}
                    cols={cols}
                    setCols={setCols}
                    numRows={numRows}
                    setNumRows={setNumRows}
                  />
                </div>
              )
            },
            // Chỉ hiển thị tab summary khi chọn S26 2ND, A16, hoặc B7
            ...(Array.isArray(modelTest) ? modelTest : [modelTest]).some(test => 
              test === 'ITM_TEST_PARA_HST_MISUM_S26_2ND' || test === 'ITM_TEST_PARA_HST_MISUM_A16' || test === 'ITM_TEST_PARA_HST_MISUM_B7'
            ) ? [{
              key: 'summary',
              label: (
                <span>
                  <BarChartOutlined />
                  Thông Tin Chi Tiết
                </span>
              ),
              children: (
                <TestDataSummary
                  modelTest={modelTest}
                  fromDate={fromDate}
                  toDate={toDate}
                  lotNumber={lotNumber}
                  qrCode={qrCode}
                  equipmentId={equipmentId}
                  summaryData={summaryData}
                  retestData={retestData}
                  finalTestData={finalTestData}
                  loading={loading}
                />
              )
            }] : [],
            // Chỉ hiển thị tab Summer Jig Information khi chọn S26 2ND hoặc S26 1ST
            ...(Array.isArray(modelTest) ? modelTest : [modelTest]).some(test => 
              test === 'ITM_TEST_PARA_HST_MISUM_S26_2ND' || test === 'ITM_TEST_PARA_HST_MISUM_S26_1ST'
            ) ? [{
              key: 'sumJig',
              label: (
                <span>
                  <ToolOutlined />
                  Summary NG
                </span>
              ),
              children: (
                <SumJig
                  modelTest={modelTest}
                  fromDate={fromDate}
                  toDate={toDate}
                  lotNumber={lotNumber}
                  qrCode={qrCode}
                  equipmentId={equipmentId}
                  gridData={sumJigData}
                  loading={loading}
                />
              )
            }] : []
          ]}
        />
      </Card>
    </div>
  );
};

export default TestFuntionHis;