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
import TestbobcadTable from './table/TestbobcadTable';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ExportProgressModal from '../TestFunTionHis/components/ExportProgressModal';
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

const TestBobcad = ({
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
  const [bmuSn, setBmuSn] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 100000;

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Fetch model options from backend lazily on dropdown open
  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/models`);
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

  // Remove auto-fetch
  useEffect(() => {
    // do nothing; lazy load on dropdown open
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
      title: t('DEVICE_ID'),
      id: 'DEVICE_ID',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PRODUCT'),
      id: 'PRODUCT',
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
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    // Cai id mới là cái a trả ra, cái title là tên cột a OK

    {
      title: t('QRSN'),
      id: 'QRSN',
      kind: 'Custom',
      readonly: false,
      width: 190,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SN'),
      id: 'SN',
      kind: 'Custom',
      readonly: false,
      width: 190,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('START_TIME'),
      id: 'START_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('STOP_TIME'),
      id: 'STOP_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PCMSN'),
      id: 'PCMSN',
      kind: 'Text',
      readonly: false,
      width: 190,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PCMCONFIGINFO'),
      id: 'PCMCONFIGINFO',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('JIG_ID'),
      id: 'JIG_ID',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CH_NO'),
      id: 'CH_NO',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('STATION_ID'),
      id: 'STATION_ID',
      kind: 'Text',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('RESULT'),
      id: 'RESULT',
      kind: 'Custom',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SW_VERSION'),
      id: 'SW_VERSION',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MAC_ADDRESS'),
      id: 'MAC_ADDRESS',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIXTURE_ID'),
      id: 'FIXTURE_ID',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('TEST_HEAD_ID'),
      id: 'TEST_HEAD_ID',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IP_ADDRESS'),
      id: 'IP_ADDRESS',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LIST_OF_FAILING_TESTS'),
      id: 'LIST_OF_FAILING_TESTS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FAILURE_MESSAGE'),
      id: 'FAILURE_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_TEST'),
      id: 'FT_1_TEST',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_MESSAGE'),
      id: 'FT_1_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_VALUE'),
      id: 'FT_1_VALUE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_UPPER_LIMIT'),
      id: 'FT_1_UPPER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_LOWER_LIMIT'),
      id: 'FT_1_LOWER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_1_UNITS'),
      id: 'FT_1_UNITS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_TEST'),
      id: 'FT_2_TEST',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_MESSAGE'),
      id: 'FT_2_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_VALUE'),
      id: 'FT_2_VALUE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_UPPER_LIMIT'),
      id: 'FT_2_UPPER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_LOWER_LIMIT'),
      id: 'FT_2_LOWER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_2_UNITS'),
      id: 'FT_2_UNITS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_TEST'),
      id: 'FT_3_TEST',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_MESSAGE'),
      id: 'FT_3_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_VALUE'),
      id: 'FT_3_VALUE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_UPPER_LIMIT'),
      id: 'FT_3_UPPER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_LOWER_LIMIT'),
      id: 'FT_3_LOWER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_3_UNITS'),
      id: 'FT_3_UNITS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_TEST'),
      id: 'FT_4_TEST',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_MESSAGE'),
      id: 'FT_4_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_VALUE'),
      id: 'FT_4_VALUE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_UPPER_LIMIT'),
      id: 'FT_4_UPPER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_LOWER_LIMIT'),
      id: 'FT_4_LOWER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_4_UNITS'),
      id: 'FT_4_UNITS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_TEST'),
      id: 'FT_5_TEST',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_MESSAGE'),
      id: 'FT_5_MESSAGE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_VALUE'),
      id: 'FT_5_VALUE',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_UPPER_LIMIT'),
      id: 'FT_5_UPPER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_LOWER_LIMIT'),
      id: 'FT_5_LOWER_LIMIT',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FT_5_UNITS'),
      id: 'FT_5_UNITS',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('HWCONFIG'),
      id: 'HWCONFIG',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BOBCAT_SIGNATURE'),
      id: 'BOBCAT_SIGNATURE',
      kind: 'Custom',
      readonly: false,
      width: 200,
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
        fromDate: fromDate.format('YYYY-MM-DD 00:00:00'),
        toDate: toDate.format('YYYY-MM-DD 23:59:59'),
        model: model?.length ? model : undefined, // truyền cả mảng
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        bmuSn: bmuSn || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/TestBobCad1`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        START_TIME: item.START_TIME ? dayjs(item.START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        STOP_TIME: item.STOP_TIME ? dayjs(item.STOP_TIME).format('YYYY-MM-DD HH:mm:ss') : ''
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
        fromDate: fromDate.format('YYYY-MM-DD 00:00:00'),
        toDate: toDate.format('YYYY-MM-DD 23:59:59'),
        model: model?.length ? model : undefined, // truyền cả mảng
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        bmuSn: bmuSn || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/TestBobCad1`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        START_TIME: item.START_TIME ? dayjs(item.START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        STOP_TIME: item.STOP_TIME ? dayjs(item.STOP_TIME).format('YYYY-MM-DD HH:mm:ss') : ''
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

  // Export to Excel with progress modal
  const handleExportExcel = async () => {
    try {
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

      const params = {
        fromDate: fromDate.format('YYYY-MM-DD 00:00:00'),
        toDate: toDate.format('YYYY-MM-DD 23:59:59'),
        model: model?.length ? model : undefined,
        lotNumber: lotNumber || undefined,
        qrCode: qrCode || undefined,
        bmuSn: bmuSn || undefined
      };

      // Gọi API metadata trước
      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/TestBobCad1/export-metadata`,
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
        `${API_BASE_URL}/api/TestBobCad1/export-excel`,
        { params },
        { responseType: 'blob' }
      );

      // Lấy tên file từ header Content-Disposition
      const contentDisposition = response.headers['content-disposition'] || 
                                response.headers['Content-Disposition'] ||
                                response.headers['content-disposition'] ||
                                '';
      let fileName = 'testbobcad_export.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match) fileName = match[1];
      }
      
      // Fallback: dựa vào Content-Type để xác định loại file
      const contentType = response.headers['content-type'] || response.headers['Content-Type'] || '';
      if (!contentDisposition && contentType.includes('application/zip')) {
        fileName = `test_bobcad_export_${Date.now()}.zip`;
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
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setModel([]);
    setLotNumber('');
    setQrCode('');
    setBmuSn('');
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
              TEST DATA BOBCAD HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze test data history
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
              <DatePicker size="small" value={fromDate} onChange={setFromDate} showTime format={dateFmt} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="To Date">
              <DatePicker size="small" value={toDate} onChange={setToDate} showTime format={dateFmt} style={{ width: '100%', height: 32, marginTop: 0 }} />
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
            <FloatingLabel label="Lot Number">
              <Input.TextArea value={lotNumber} onChange={(e) => setLotNumber(e.target.value)} autoSize={{ minRows: 1, maxRows: 1 }} style={{ width: '100%', marginTop: 0, resize: 'vertical' }} />
            </FloatingLabel>
          </Col>
          <Col span={4}>
            <FloatingLabel label="QR Code">
              <Input.TextArea value={qrCode} onChange={(e) => setQrCode(e.target.value)} autoSize={{ minRows: 1, maxRows: 1 }} style={{ width: '100%', marginTop: 0, resize: 'vertical' }} />
            </FloatingLabel>
          </Col>
          <Col span={4}>
            <FloatingLabel label="BMU SN">
              <Input.TextArea value={bmuSn} onChange={(e) => setBmuSn(e.target.value)} autoSize={{ minRows: 1, maxRows: 1 }} style={{ width: '100%', marginTop: 0, resize: 'vertical' }} />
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

export default TestBobcad;