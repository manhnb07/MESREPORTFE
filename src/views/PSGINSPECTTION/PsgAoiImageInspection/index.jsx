import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Card, Spin, Modal, Tag, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, SettingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import PsgAoiImageTable from './Table/PsgAoiImageTable';
import EquipmentTable from './Table/EquipmentTable';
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

const PsgAoiImageInspection = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  // Thêm state cho Equipment Id
  const [equipmentId, setEquipmentId] = useState(null); // Equipment Id (was type)
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [isEquipmentModalVisible, setIsEquipmentModalVisible] = useState(false);
  const [lotNumber, setLotNumber] = useState(''); // Lot Number (was barcodeTool)
  const [masterBarcodePcb, setMasterBarcodePcb] = useState(''); // Master Barcode PCB (new)
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const pageSize = 4000; // Hỗ trợ tối đa 1 triệu dòng
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Thêm state cho hiệu ứng rung và viền đỏ
  const [equipmentIdShake, setEquipmentIdShake] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Role-based access control
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const roleRaw = localStorage.getItem('role') || 'user';
    
    // Try to parse as JSON first, fallback to string
    let role;
    try {
      role = JSON.parse(roleRaw);
    } catch (e) {
      role = roleRaw;
    }

    const adminStatus = role === 'admin' || role.includes('admin');
    setIsAdmin(adminStatus);
  }, []);

  // Fetch equipment options from API
  const fetchEquipmentOptions = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/psgaoiimageinspec/equipment-list`);
      if (response.data.success) {
        setEquipmentOptions(response.data.data);
      } else {
        console.error('Failed to fetch equipment options:', response.data.message);
      }
    } catch (error) {
      console.error('Error fetching equipment options:', error);
    }
  }, [API_BASE_URL]);

  // Load equipment options on component mount
  useEffect(() => {
    fetchEquipmentOptions();
  }, [fetchEquipmentOptions]);

  // Default columns
  const defaultCols = useMemo(() => [
    { title: t('EQP_NM'), id: 'EQP_NM', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('BCR_ID'), id: 'BCR_ID', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('DATETIME'), id: 'DATETIME', kind: 'Text', readonly: false, width: 180, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('PAD_NO'), id: 'PAD_NO', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'IMAGE', id: 'FILE', kind: 'Custom', readonly: false, width: 180, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  // Query data from backend
  const handleQuery = async () => {
    if (!equipmentId) {
      message.error('Vui lòng chọn loại Equipment Id trước khi truy vấn!');
      setEquipmentIdShake(true);
      setTimeout(() => setEquipmentIdShake(false), 600);
      return;
    }
    try {
      setLoading(true);
      setCurrentPage(1);
      setHasMore(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        equipmentId: equipmentId || undefined,
        lotNumber: lotNumber || undefined,
        MasterBarcode: masterBarcodePcb || undefined,
        offset: 0,
        limit: pageSize
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/psgaoiimageinspec`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || '',
        TO_TRANS_TIME: item.TO_TRANS_TIME || ''
        // FILE giữ nguyên base64, không sửa thành 'View Image'
      }));
  
      setGridData(formattedData);
      setNumRows(formattedData.length);
      setHasMore(response.data.pagination?.hasMore || false);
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
        equipmentId: equipmentId || undefined,
        lotNumber: lotNumber || undefined,
        MasterBarcode: masterBarcodePcb || undefined,
        offset: (nextPage - 1) * pageSize,
        limit: pageSize
      };
      
      const response = await axios.post(`${API_BASE_URL}/api/psgaoiimageinspec`, { params });
      const newData = response.data.data.map(item => ({
        ...item,
        TRANS_TIME: item.TRANS_TIME || '',
        TO_TRANS_TIME: item.TO_TRANS_TIME || ''
        // FILE giữ nguyên base64
      }));
      
      if (newData.length === 0) {
        setHasMore(false);
      } else {
        setGridData(prev => [...prev, ...newData]);
        setNumRows(prev => prev + newData.length);
        setCurrentPage(nextPage);
        setHasMore(response.data.pagination?.hasMore || false);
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
      XLSX.utils.book_append_sheet(workbook, worksheet, 'psgaoiimageinspec');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `psgaoiimageinspec_${timestamp}.xlsx`;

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
    setEquipmentId(null);
    setLotNumber('');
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
              DATA PSG AOI IMAGE HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze psg Aoi image history data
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
            {isAdmin && (
              <Button
                type="primary"
                icon={<SettingOutlined />}
                onClick={() => setIsEquipmentModalVisible(true)}
                className="flex items-center gap-1 border-purple-200 hover:border-purple-300 shadow-sm hover:shadow transition-all duration-200"
                style={{ borderRadius: '4px', padding: '4px 10px', height: '28px' }}
              >
                <span className="font-medium text-xs">Quản lý Equipment</span>
              </Button>
            )}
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
              <FloatingLabel label="Equipment Id">
                <Select
                  value={equipmentId}
                  onChange={setEquipmentId}
                  options={equipmentOptions}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Select Equipment Id"
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0, border: equipmentIdShake ? '1px solid red' : undefined }}
                />
              </FloatingLabel>
            </Col>
            <Col span={6}>
              <FloatingLabel label="Master Barcode PCB">
                <Input.TextArea
                  value={masterBarcodePcb}
                  onChange={(e) => setMasterBarcodePcb(e.target.value)}
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập MASTER BARCODE PCB"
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
              <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />} size="large" />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          {!loading && (
            <PsgAoiImageTable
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
          )}
        </div>
      </Card>

      {/* Equipment Management Modal */}
      {isAdmin && (
        <Modal
          title={
            <div className="flex items-center gap-2">
              <SettingOutlined className="text-purple-500" />
              <span className="text-lg font-semibold">Quản lý Equipment</span>
              <Tag color="purple">AOI Image</Tag>
            </div>
          }
          open={isEquipmentModalVisible}
          onCancel={() => setIsEquipmentModalVisible(false)}
          footer={null}
          width="60vw"
          style={{ top: 150 }}
          styles={{ 
            body: { 
              maxHeight: 'calc(100vh - 120px)', 
              overflow: 'auto', 
              padding: '16px' 
            } 
          }}
        >
          <EquipmentTable
            equipmentOptions={equipmentOptions}
            onEquipmentChange={fetchEquipmentOptions}
            API_BASE_URL={API_BASE_URL}
          />
        </Modal>
      )}
    </div>
  );
};

export default PsgAoiImageInspection;