import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import axios from 'axios';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import TestFunTionTable from './Table/TestFunTionTable';
import columnsITM_TEST_PARA_BMU_CYG_HST_X23XX from './columns/ITM_TEST_PARA_BMU_CYG_HST_X23XX';
import columnsITM_TEST_PARA_BMU_HST_X23XX from './columns/ITM_TEST_PARA_BMU_HST_X23XX';
import columnsITM_TEST_PARA_BMU_HST_X28XX from './columns/ITM_TEST_PARA_BMU_HST_X28XX';
import columnsITM_TEST_PARA_BMU_HST_X33XX from './columns/ITM_TEST_PARA_BMU_HST_X33XX';
import columnsITM_TEST_PARA_BMU_HST_X282X from './columns/ITM_TEST_PARA_BMU_HST_X282X';
import columnsITM_TEST_PARA_BMU_HST_X2823 from './columns/ITM_TEST_PARA_BMU_HST_X2823';
import columnsITM_TEST_PARA_BMU_HST_X3300 from './columns/ITM_TEST_PARA_BMU_HST_X3300';
import columnsITM_TEST_PARA_BMU_HST_X3353 from './columns/ITM_TEST_PARA_BMU_HST_X3353';
import columnsITM_TEST_PARA_BMU_HST_X3357 from './columns/ITM_TEST_PARA_BMU_HST_X3357';
import columnsITM_TEST_PARA_BMU_HST_X3553 from './columns/ITM_TEST_PARA_BMU_HST_X3553';
import columnsITM_TEST_PARA_HST_X15XX from './columns/ITM_TEST_PARA_HST_X15XX';
import columnsITM_TEST_PARA_HST_X1806 from './columns/ITM_TEST_PARA_HST_X1806';
import columnsITM_TEST_PARA_HST_X1835 from './columns/ITM_TEST_PARA_HST_X1835';
import columnsITM_TEST_PARA_HST_X2199 from './columns/ITM_TEST_PARA_HST_X2199';
import columnsITM_TEST_PARA_HST_X2908 from './columns/ITM_TEST_PARA_HST_X2908';
import columnsITM_TEST_PARA_HST_X2909 from './columns/ITM_TEST_PARA_HST_X2909';
import columnsITM_TEST_PARA_HST_X2943 from './columns/ITM_TEST_PARA_HST_X2943';
import columnsITM_TEST_PARA_HST_X3300 from './columns/ITM_TEST_PARA_HST_X3300';
import columnsITM_TEST_PARA_HST_X3309 from './columns/ITM_TEST_PARA_HST_X3309';
import columnsITM_TEST_PARA_HST from './columns/ITM_TEST_PARA_HST';
import columnsITM_TEST_PARA_SIP_CYG_HST_X23XX from './columns/ITM_TEST_PARA_SIP_CYG_HST_X23XX';
import columnsITM_TEST_PARA_SIP_HST_X23XX from './columns/ITM_TEST_PARA_SIP_HST_X23XX';
import columnsITM_TEST_PARA_SIP_HST_X28XX from './columns/ITM_TEST_PARA_SIP_HST_X28XX';
import columnsITM_TEST_PARA_SIP_HST_X33XX from './columns/ITM_TEST_PARA_SIP_HST_X33XX';
import columnsITM_TEST_PARA_SIP_HST_X282X from './columns/ITM_TEST_PARA_SIP_HST_X282X';
import columnsITM_TEST_PARA_SIP_HST_X2823 from './columns/ITM_TEST_PARA_SIP_HST_X2823';
import columnsITM_TEST_PARA_SIP_HST_X3300 from './columns/ITM_TEST_PARA_SIP_HST_X3300';
import columnsITM_TEST_PARA_SIP_HST_X3353 from './columns/ITM_TEST_PARA_SIP_HST_X3353';
import columnsITM_TEST_PARA_SIP_HST_X3357 from './columns/ITM_TEST_PARA_SIP_HST_X3357';
import columnsITM_TEST_PARA_SIP_HST_X3553 from './columns/ITM_TEST_PARA_SIP_HST_X3553';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ExportProgressModal from './components/ExportProgressModal';
import { HOST_API_SERVER } from 'services/config';


// ==============================|| OPERATION PAGE ||============================== //

const TestFunTionHis = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [modelTest, setModelTest] = useState([]);
  const [modelTestTouched, setModelTestTouched] = useState(false);
  const [modelTestOptions, setModelTestOptions] = useState([]);
  const [modelTestOptionsLoaded, setModelTestOptionsLoaded] = useState(false);
  const [modelTestOptionsLoading, setModelTestOptionsLoading] = useState(false);
  const [lotNumber, setLotNumber] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 10000; // Reduced page size for better performance
  const maxRows = 1_000_000; // Maximum number of rows to display
  const [dynamicCols, setDynamicCols] = useState([]);
  
  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Default columns
  const defaultCols = useMemo(() => [
    { title: 'DEVICE', id: 'DEVICE', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'LOT NUMBER', id: 'LOT_NUMBER', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'QR CODE', id: 'QR_CODE', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'TEST START TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true },
    { title: 'TEST TOP TIME', id: 'TEST_STOP_TIME', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true },
    { title: 'EQUIPMENT ID', id: 'EQUIPMENT_ID', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'JIG ID', id: 'JIG_ID', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'CHANNEL', id: 'CHANNEL', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true },
    { title: 'MODEL CODE', id: 'MODEL_CODE', kind: 'Text', readonly: false, width: 130, hasMenu: true, visible: true },
    { title: 'TOTAL JUDGMENT', id: 'TOTAL_JUDGMENT', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true },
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
      case 'ITM_TEST_PARA_BMU_CYG_HST_X23XX':
        return columnsITM_TEST_PARA_BMU_CYG_HST_X23XX;
      case 'ITM_TEST_PARA_BMU_HST_X23XX':
        return columnsITM_TEST_PARA_BMU_HST_X23XX;
      case 'ITM_TEST_PARA_BMU_HST_X28XX':
        return columnsITM_TEST_PARA_BMU_HST_X28XX;
      case 'ITM_TEST_PARA_BMU_HST_X33XX':
        return columnsITM_TEST_PARA_BMU_HST_X33XX;
      case 'ITM_TEST_PARA_BMU_HST_X282X':
        return columnsITM_TEST_PARA_BMU_HST_X282X;
      case 'ITM_TEST_PARA_BMU_HST_X2823':
        return columnsITM_TEST_PARA_BMU_HST_X2823;
      case 'ITM_TEST_PARA_BMU_HST_X3300':
        return columnsITM_TEST_PARA_BMU_HST_X3300;
      case 'ITM_TEST_PARA_BMU_HST_X3353':
        return columnsITM_TEST_PARA_BMU_HST_X3353;
      case 'ITM_TEST_PARA_BMU_HST_X3357':
        return columnsITM_TEST_PARA_BMU_HST_X3357;
      case 'ITM_TEST_PARA_BMU_HST_X3553':
        return columnsITM_TEST_PARA_BMU_HST_X3553;
      case 'ITM_TEST_PARA_HST_X15XX':
        return columnsITM_TEST_PARA_HST_X15XX;
      case 'ITM_TEST_PARA_HST_X1806':
        return columnsITM_TEST_PARA_HST_X1806;
      case 'ITM_TEST_PARA_HST_X1835':
        return columnsITM_TEST_PARA_HST_X1835;
      case 'ITM_TEST_PARA_HST_X2199':
        return columnsITM_TEST_PARA_HST_X2199;
      case 'ITM_TEST_PARA_HST_X2908':
        return columnsITM_TEST_PARA_HST_X2908;
      case 'ITM_TEST_PARA_HST_X2909':
        return columnsITM_TEST_PARA_HST_X2909;
      case 'ITM_TEST_PARA_HST_X2943':
        return columnsITM_TEST_PARA_HST_X2943;
      case 'ITM_TEST_PARA_HST_X3300':
        return columnsITM_TEST_PARA_HST_X3300;
      case 'ITM_TEST_PARA_HST_X3309':
        return columnsITM_TEST_PARA_HST_X3309;
      case 'ITM_TEST_PARA_HST':
        return columnsITM_TEST_PARA_HST;
      case 'ITM_TEST_PARA_SIP_CYG_HST_X23XX':
        return columnsITM_TEST_PARA_SIP_CYG_HST_X23XX;
      case 'ITM_TEST_PARA_SIP_HST_X23XX':
        return columnsITM_TEST_PARA_SIP_HST_X23XX;
      case 'ITM_TEST_PARA_SIP_HST_X28XX':
        return columnsITM_TEST_PARA_SIP_HST_X28XX;
      case 'ITM_TEST_PARA_SIP_HST_X33XX':
        return columnsITM_TEST_PARA_SIP_HST_X33XX;
      case 'ITM_TEST_PARA_SIP_HST_X282X':
        return columnsITM_TEST_PARA_SIP_HST_X282X;
      case 'ITM_TEST_PARA_SIP_HST_X2823':
        return columnsITM_TEST_PARA_SIP_HST_X2823;
      case 'ITM_TEST_PARA_SIP_HST_X3300':
        return columnsITM_TEST_PARA_SIP_HST_X3300;
      case 'ITM_TEST_PARA_SIP_HST_X3353':
        return columnsITM_TEST_PARA_SIP_HST_X3353;
      case 'ITM_TEST_PARA_SIP_HST_X3357':
        return columnsITM_TEST_PARA_SIP_HST_X3357;
      case 'ITM_TEST_PARA_SIP_HST_X3553':
        return columnsITM_TEST_PARA_SIP_HST_X3553;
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
      return;
    }
    const selected = Array.isArray(modelTest) ? modelTest[0] : modelTest;
    if (!selected || typeof selected !== 'string' || !selected.includes('__')) {
      setCols(defaultCols);
      setGridData([]);
      setNumRows(0);
      setLotNumber('');
      setQrCode('');
      setEquipmentId('');
      return;
    }
    const tableTest = selected.split('__')[1];
    setCols(getColumnsByModelTest(tableTest));
    setGridData([]);
    setNumRows(0);
    setLotNumber('');
    setQrCode('');
    setEquipmentId('');
  }, [modelTest, defaultCols]);

  // Lazy load Model Test options on first dropdown open
  const fetchModelTestOptions = useCallback(async () => {
    if (modelTestOptionsLoaded || modelTestOptionsLoading) return;
    try {
      setModelTestOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/Testfuntionpsg`);
      const options = (response.data || []).map(item => ({
        label: item.MODEL,
        value: `${item.MODEL}__${item.TABLETEST}`
      }));
      setModelTestOptions(options);
      setModelTestOptionsLoaded(true);
    } catch (error) {
      message.error('Không lấy được danh sách Model Test');
    } finally {
      setModelTestOptionsLoading(false);
    }
  }, [API_BASE_URL, modelTestOptionsLoaded, modelTestOptionsLoading]);

  useEffect(() => {
    // no auto fetch; load on demand
  }, []);

  // Query data from backend
  const handleQuery = async () => {
    setModelTestTouched(true);
    if (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) {
      message.warning('Bạn phải chọn Model Test!');
      return;
    }
    // Nếu cả ngày, lotNumber, qrCode đều rỗng thì cảnh báo
    if (
      (!fromDate || !toDate) &&
      (!lotNumber || lotNumber.trim() === '') &&
      (!qrCode || qrCode.trim() === '')
    ) {
      message.warning('Bạn phải nhập ngày hoặc Lot Number hoặc Qr Code!');
      return;
    }
    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      // Lấy danh sách cột cần lấy, luôn UPPERCASE
      const columns = (cols || []).map(col => col.id.toUpperCase());
      // Tách value để lấy TABLETEST
      const selectedValue = Array.isArray(modelTest) ? modelTest[0] : modelTest;
      const [selectedModel, selectedTable] = selectedValue.split('__');
      const params = {
        fromDate: fromDate ? fromDate.format('YYYY-MM-DD 00:00:00') : undefined,
        toDate: toDate ? toDate.format('YYYY-MM-DD 23:59:59') : undefined,
        modelTest: selectedTable,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        equipmentId: equipmentId || undefined,
        columns,
        offset: 0,
        limit: pageSize
      };
  
      const response = await axios.post(`${API_BASE_URL}/api/testfunctionpsg`, {
        params
      });
  
      setGridData(response.data.data);
      setNumRows(Math.min(response.data.data.length, maxRows));
      setHasMore(response.data.data.length === pageSize && response.data.data.length < maxRows);
      message.success(`Fetched ${response.data.data.length} records successfully`);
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
      // Lấy danh sách cột cần lấy, luôn UPPERCASE
      const columns = (cols || []).map(col => col.id.toUpperCase());
      // Tách value để lấy TABLETEST
      const selectedValue = Array.isArray(modelTest) ? modelTest[0] : modelTest;
      const [selectedModel, selectedTable] = selectedValue.split('__');
      const params = {
        fromDate: fromDate ? fromDate.format('YYYY-MM-DD 00:00:00') : undefined,
        toDate: toDate ? toDate.format('YYYY-MM-DD 23:59:59') : undefined,
        modelTest: selectedTable,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        equipmentId: equipmentId || undefined,
        columns,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/testfunctionpsg`, { params });
      const newData = response.data.data;
      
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

      // Reset export states
      setExportModalVisible(true);
      setExportProgress(0);
      setExportCurrentStep(0);
      setExportStepDetails({});
      setExportError(null);
      setExportSuccess(false);

      // Step 1: Prepare data
      setExportCurrentStep(0);
      setExportProgress(10);
      setExportStepDetails({
        prepare: {
          status: 'processing',
          message: 'Đang chuẩn bị thông tin xuất file...'
        }
      });

      // Lấy danh sách cột cần lấy, luôn UPPERCASE
      const columns = (cols || []).map(col => col.id.toUpperCase());
      // Tách value để lấy TABLETEST
      const selectedValue = Array.isArray(modelTest) ? modelTest[0] : modelTest;
      const [selectedModel, selectedTable] = selectedValue.split('__');
      
      const params = {
        fromDate: fromDate ? fromDate.format('YYYY-MM-DD 00:00:00') : undefined,
        toDate: toDate ? toDate.format('YYYY-MM-DD 23:59:59') : undefined,
        modelTest: selectedTable,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        equipmentId: equipmentId || undefined,
        columns
      };

      // Gọi API metadata trước
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/testfunctionpsg/export-metadata`,
        { params }
      );

      if (!metadataResponse.data.success) {
        throw new Error(metadataResponse.data.message || 'Failed to get export metadata');
      }

      const metadata = metadataResponse.data.metadata;
      const totalRecords = metadata.totalRecords;
      const numFiles = metadata.numFiles;
      const recordsPerFile = metadata.recordsPerFile;

      // Cập nhật thông tin với metadata chính xác
      setExportStepDetails(prev => ({
        ...prev,
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin',
          records: totalRecords
        },
        download: {
          status: 'processing',
          message: 'Đang tải file về máy...',
          files: numFiles
        }
      }));

      // Step 2: Download file
      setExportCurrentStep(1);
      setExportProgress(70);
      setExportStepDetails({
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin'
        },
        download: {
          status: 'processing',
          message: 'Đang tải file về máy...'
        }
      });

      const response = await axios.post(
        `${API_BASE_URL}/api/testfunctionpsg/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      // Lấy tên file từ header Content-Disposition
      const contentDisposition = response.headers['content-disposition'] || 
                                response.headers['Content-Disposition'] ||
                                response.headers['content-disposition'] ||
                                '';
      let fileName = 'testfunctionpsg_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }

      // Lấy thông tin từ headers
      const headerTotalRecords = response.headers['x-total-records'] || response.headers['X-Total-Records'];
      const batchSize = response.headers['x-batch-size'] || response.headers['X-Batch-Size'];
      const headerNumFiles = response.headers['x-num-files'] || response.headers['X-Num-Files'];
      
      // Thử đọc từ custom header JSON
      const exportInfoHeader = response.headers['x-export-info'] || response.headers['X-Export-Info'];
      let exportInfo = null;
      if (exportInfoHeader) {
        try {
          exportInfo = JSON.parse(exportInfoHeader);
        } catch (e) {
        }
      }

      // Parse metadata từ filename nếu có
      let parsedTotalRecords = null;
      let parsedNumFiles = null;
      if (fileName.includes('_')) {
        const parts = fileName.split('_');
        if (parts.length >= 3) {
          const secondLast = parts[parts.length - 2];
          const last = parts[parts.length - 1].replace(/\.(xlsx|zip)$/, '');
          if (!isNaN(secondLast)) {
            parsedTotalRecords = parseInt(secondLast);
          }
          if (!isNaN(last)) {
            parsedNumFiles = parseInt(last);
          }
        }
      }
      
      // Fallback: dựa vào Content-Type để xác định loại file
      const contentType = response.headers['content-type'] || response.headers['Content-Type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `testfunctionpsg_export_${Date.now()}.zip`;
      }
      
      // Cập nhật thông tin với priority: metadata API > headers > filename > fallback
      const finalTotalRecords = totalRecords || exportInfo?.totalRecords || headerTotalRecords || parsedTotalRecords || gridData.length;
      const finalNumFiles = numFiles || exportInfo?.numFiles || headerNumFiles || parsedNumFiles || 1;

      if (finalTotalRecords) {
        setExportStepDetails(prev => ({
          ...prev,
          prepare: {
            ...prev.prepare,
            status: 'success',
            message: 'Đã chuẩn bị xong thông tin',
            records: parseInt(finalTotalRecords)
          },
          download: {
            ...prev.download,
            status: 'processing',
            message: 'Đang tải file về máy...',
            files: parseInt(finalNumFiles) || 1
          }
        }));
      } else {
        // Fallback: sử dụng số dòng từ gridData
        setExportStepDetails(prev => ({
          ...prev,
          prepare: {
            ...prev.prepare,
            status: 'success',
            message: 'Đã chuẩn bị xong thông tin',
            records: gridData.length
          },
          download: {
            ...prev.download,
            status: 'processing',
            message: 'Đang tải file về máy...',
            files: parseInt(finalNumFiles) || 1
          }
        }));
      }
      
      const fileType = fileName.endsWith('.zip')
        ? 'application/zip'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const blob = new Blob([response.data], { type: fileType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Download complete
      setExportCurrentStep(1);
      setExportProgress(100);
      setExportSuccess(true);
      setExportStepDetails(prev => ({
        prepare: {
          status: 'success',
          message: 'Đã chuẩn bị xong thông tin',
          records: totalRecords
        },
        download: {
          status: 'success',
          message: 'Đã tải file về máy thành công',
          files: numFiles
        }
      }));

      // Hiển thị thông tin chi tiết về từng file
      if (recordsPerFile && recordsPerFile.length > 0) {
        recordsPerFile.forEach((fileInfo, index) => {
          // File info available for future use
        });
      }

    } catch (error) {
      console.error('Error exporting to Excel:', error);
      
      setExportError(error.response?.data?.message || error.message || 'Lỗi xuất file không xác định');
      setExportProgress(0);
    }
  };

  // Close export modal
  const handleCloseExportModal = () => {
    setExportModalVisible(false);
    setExportProgress(0);
    setExportCurrentStep(0);
    setExportStepDetails({});
    setExportError(null);
    setExportSuccess(false);
  };

  // Reset all input fields
  const handleReset = () => {
    // console.log('Resetting form fields');
    setFromDate(null);
    setToDate(null);
    setModelTest([]);
    setModelTestTouched(false);
    setLotNumber('');
    setQrCode('');
    setEquipmentId('');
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
              TEST PARAMETER PSG HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze test parameter psg history data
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

      {/* Search Filters Section (match AgingHistory shell) */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
          <Col span={3}>
            <FloatingLabel label="From Date">
              <DatePicker value={fromDate} onChange={setFromDate} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="To Date">
              <DatePicker value={toDate} onChange={setToDate} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={4}>
            <FloatingLabel label="Model Test">
              <Select
                value={modelTest}
                onChange={value => { setModelTest(value); setModelTestTouched(true); }}
                options={modelTestOptions}
                loading={modelTestOptionsLoading}
                suffixIcon={modelTestOptionsLoading ? <LoadingOutlined spin /> : undefined}
                notFoundContent={modelTestOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                onDropdownVisibleChange={(open) => { if (open) fetchModelTestOptions(); }}
                showSearch
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                placeholder="Select Model Test"
                style={{ width: '100%', height: 32, marginTop: 0, borderColor: modelTestTouched && (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) ? 'red' : undefined, boxShadow: modelTestTouched && (!modelTest || modelTest === '' || (Array.isArray(modelTest) && modelTest.length === 0)) ? '0 0 0 2px rgba(252, 1, 1, 0.2)' : undefined }}
              />
            </FloatingLabel>
          </Col>
          <Col span={4}>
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
          <Col span={5}>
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
          <TestFunTionTable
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

      {/* Export Progress Modal */}
      <ExportProgressModal
        visible={exportModalVisible}
        onCancel={handleCloseExportModal}
        exportKey="export-progress"
        currentStep={exportCurrentStep}
        totalSteps={2}
        progress={exportProgress}
        stepDetails={exportStepDetails}
        error={exportError}
        success={exportSuccess}
      />
    </div>
  );
};

export default TestFunTionHis;