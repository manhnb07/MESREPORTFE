import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DataEditor, GridCellKind, CompactSelection } from '@glideapps/glide-data-grid';
import {
  Card,
  Button,
  Space,
  Input,
  Select,
  Form,
  InputNumber,
  Tag,
  Tooltip,
  Popconfirm,
  message,
  Row,
  Col,
  Statistic,
  DatePicker,
  Spin
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  LoadingOutlined
} from '@ant-design/icons';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import MaterialTable from '../table/MaterialTable';
import axios from 'axios';
import dayjs from 'dayjs';
import { HOST_API_SERVER } from 'services/config';

const { Option } = Select;

// Simple floating label wrapper for inputs/datepickers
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

const MaterialList = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  // Remove add/edit modal state (feature disabled)
  const gridRef = useRef(null);
  const cellProps = useExtraCells();
  const headerRef = useRef(null);
  const [tableHeight, setTableHeight] = useState('calc(100vh - 260px)');
  const [selection, setSelection] = useState({ rows: CompactSelection.empty(), columns: CompactSelection.empty(), current: undefined });
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [gridDataState, setGridDataState] = useState([]);
  const [filterItemCode, setFilterItemCode] = useState('');
  const [filterLot, setFilterLot] = useState('');
  const [filterReel, setFilterReel] = useState('');
  const [filterMatLot, setFilterMatLot] = useState('');
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';
  const [filterFromDate, setFilterFromDate] = useState(dayjs().subtract(1, 'day').startOf('day'));
  const [filterToDate, setFilterToDate] = useState(dayjs().endOf('day'));

  // Define columns for Glide Data Grid
  const columns = useMemo(() => [
    { title: 'STOCK_ID', id: 'STOCK_ID', width: 110 },
    { title: 'MAT_NAME', id: 'MAT_NAME', width: 110 },
    { title: 'APPL_PART_NO', id: 'APPL_PART_NO', width: 120 },
    { title: 'MAT_LOT', id: 'MAT_LOT', width: 300 },
    { title: 'ITEM_CODE', id: 'ITEM_CODE', width: 100 },
    { title: 'ITEM_LOT', id: 'ITEM_LOT', width: 110 },
    { title: 'QTY', id: 'QTY', width: 60 },
    { title: 'P_DATE', id: 'P_DATE', width: 70 },
    { title: 'REEL_NO', id: 'REEL_NO', width: 80 },
    { title: 'MAT_SPEC', id: 'MAT_SPEC', width: 170 },
    { title: 'IQC_RESULT', id: 'IQC_RESULT', width: 100 },
    { title: 'VENDOR_NAME', id: 'VENDOR_NAME', width: 120 },
    { title: 'TRANSACTION', id: 'TRANSACTION', width: 120 },
    { title: 'IN_DATE', id: 'IN_DATE', width: 100 },
    { title: 'TRANS_TIME', id: 'TRANS_TIME', width: 130 },
    { title: 'OUT_TEMPERATURE', id: 'OUT_TEMPERATURE', width: 150 },
    { title: 'OUT_HUMIDITY', id: 'OUT_HUMIDITY', width: 120 },
    { title: 'PRO_DATE', id: 'PRO_DATE', width: 100 },
    { title: 'EXP_DATE', id: 'EXP_DATE', width: 100 },
    { title: 'USER_ID', id: 'USER_ID', width: 130 },
    { title: 'REASON', id: 'REASON', width: 100 }
  ], []);

  // Columns mapping for MaterialTable component
  const defaultCols = useMemo(() => columns.map(c => ({
    title: c.title,
    id: c.id,
    kind: 'Text',
    readonly: c.id === 'status',
    width: c.width,
    hasMenu: false,
    visible: true
  })), [columns]);
  const [cols, setCols] = useState(defaultCols);

  useEffect(() => {
    fetchMaterials();
  }, []);

  // Calculate available height similar to ManageMenu/Role tables
  useEffect(() => {
    const recalc = () => {
      const headerHeight = headerRef.current?.offsetHeight || 0;
      const topPadding = 24; // padding/margins around containers
      const safety = 60; // spacing for tab/card paddings
      const h = Math.max(200, window.innerHeight - headerHeight - topPadding - safety);
      setTableHeight(`${h}px`);
    };
    recalc();
    window.addEventListener('resize', recalc);
    return () => window.removeEventListener('resize', recalc);
  }, []);

  const mapMaterialsToGrid = useCallback((list) => list, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      // Gọi API kho (wasehouse)
      const params = { offset: 0, limit: 100000 };
      if (filterItemCode) params.itemCode = filterItemCode.split(',').map(s => s.trim()).filter(Boolean);
      if (filterLot) params.lot = filterLot.split(',').map(s => s.trim()).filter(Boolean);
      if (filterReel) params.reel = filterReel.split(',').map(s => s.trim()).filter(Boolean);
      if (filterMatLot) params.matLot = filterMatLot.split(',').map(s => s.trim()).filter(Boolean);
      if (filterFromDate) params.fromDate = filterFromDate.format('YYYYMMDDHHmmss');
      if (filterToDate) params.toDate = filterToDate.format('YYYYMMDDHHmmss');
      const payload = { params };
      const res = await axios.post(`${HOST_API_SERVER}/api/wasehouse`, payload);
      const apiRows = Array.isArray(res?.data?.data) ? res.data.data : [];
      // Ánh xạ dữ liệu API sang cấu trúc lưới hiện tại
      const normalized = apiRows.map((r) => ({
        STOCK_ID: r.STOCK_ID || '',
        MAT_ID: r.MAT_ID || '',
        MAT_NAME: r.MAT_NAME || '',
        MAT_LOT: r.MAT_LOT || '',
        ITEM_CODE: r.ITEM_CODE || '',
        ITEM_LOT: r.ITEM_LOT || '',
        QTY: Number(r.QTY ?? 0),
        P_DATE: r.P_DATE || '',
        REEL_NO: r.REEL_NO || '',
        MAT_SPEC: r.MAT_SPEC || '',
        IQC_RESULT: r.IQC_RESULT || '',
        VENDOR_NAME: r.VENDOR_NAME || '',
        TRANSACTION: r.TRANSACTION || '',
        IN_DATE: r.IN_DATE || '',
        TRANS_TIME: r.TRANS_TIME || '',
        OUT_TEMPERATURE: r.OUT_TEMPERATURE || '',
        OUT_HUMIDITY: r.OUT_HUMIDITY || '',
        PRO_DATE: r.PRO_DATE || '',
        EXP_DATE: r.EXP_DATE || '',
        USER_ID: r.USER_ID || '',
        REASON: r.REASON || ''
      }));
      // Lưu nguồn và lưới
      setMaterials(normalized);
      const rows = mapMaterialsToGrid(normalized);
      setGridDataState(rows);
      
      // Hiển thị thông báo thành công và số dòng
      if (res?.data?.message) {
        message.success(res.data.message);
      }
      if (res?.data?.totalRows !== undefined) {
        console.log(`Tổng số dòng: ${res.data.totalRows}`);
      }
    } catch (error) {
      message.error('Lỗi khi tải danh sách NVL');
    } finally {
      setLoading(false);
    }
  };


  const handleAdd = () => {
    setEditingMaterial(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingMaterial(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setMaterials(materials.filter(item => item.id !== id));
      message.success('Xóa NVL thành công');
    } catch (error) {
      message.error('Lỗi khi xóa NVL');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingMaterial) {
        const updatedMaterials = materials.map(item =>
          item.id === editingMaterial.id ? { ...item, ...values } : item
        );
        setMaterials(updatedMaterials);
        message.success('Cập nhật NVL thành công');
      } else {
        const newMaterial = {
          id: Date.now(),
          ...values,
          status: 'active'
        };
        setMaterials([...materials, newMaterial]);
        message.success('Thêm NVL thành công');
      }
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('Lỗi khi lưu NVL');
    }
  };

  const getStockStatus = (current, min) => {
    if (current <= min) return { color: 'red', text: 'Hết hàng' };
    if (current <= min * 1.2) return { color: 'orange', text: 'Sắp hết' };
    return { color: 'green', text: 'Đủ hàng' };
  };

  // Không dùng ô tìm nhanh nữa → hiển thị toàn bộ dữ liệu đã tải
  const filteredGridData = gridDataState;

  const handleRowAppendInline = useCallback(() => {
    const newRow = {
      ITEM_CODE: '',
      MAT_NAME: '',
      APPL_PART_NO: '',
      MAT_LOT: '',
      QTY: 0,
      P_DATE: '',
      REEL_NO: '',
      MAT_SPEC: '',
      IQC_RESULT: '',
      VENDOR_NAME: '',
      TRANSACTION: '',
      IN_DATE: '',
      TRANS_TIME: '',
      OUT_TEMPERATURE: '',
      OUT_HUMIDITY: '',
      PRO_DATE: '',
      EXP_DATE: '',
      USER_ID: '',
      REASON: ''
    };
    setGridDataState(prev => [...prev, newRow]);
  }, []);

  // Glide Data Grid cell content getter
  const getCellContent = useCallback(([col, row]) => {
    const material = filteredGridData[row] || {};
    const column = columns[col];
    const columnKey = column?.id || '';
    const value = material[columnKey] || '';

    if (columnKey === 'actions') {
      return {
        kind: GridCellKind.Text,
        data: 'Sửa / Xóa',
        displayData: 'Sửa / Xóa',
        readonly: true
      };
    }

    if (columnKey === 'QTY') {
      return {
        kind: GridCellKind.Number,
        data: value,
        displayData: new Intl.NumberFormat('vi-VN', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        }).format(value),
        readonly: true,
        contentAlign: 'right'
      };
    }

    if (columnKey === 'P_DATE') {
      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: value,
        readonly: true,
        contentAlign: 'right'
      };
    }

    if (columnKey === 'APPL_PART_NO') {
      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: value,
        readonly: true,
        allowOverlay: false
      };
    }



    return {
      kind: GridCellKind.Text,
      data: value,
      displayData: String(value),
      readonly: true,
      allowOverlay: false
    };
  }, [filteredGridData, columns]);

  const onCellClicked = useCallback((cell, event) => {
    const [col, row] = cell;
    const column = columns[col];
    const material = filteredGridData[row];

    if (column?.id === 'actions' && material) {
      // Show context menu or handle actions
      handleEdit(material);
    }
  }, [filteredGridData, columns]);

  return (
    <div>
      <div ref={headerRef}>

      <Card size="small" styles={{ body: { padding: 12, paddingBottom: 8 } }} style={{ marginBottom: 8 }}>
        <Row gutter={[8, 8]} align="middle">
         <Col span={3}>
            <FloatingLabel label="Từ ngày">
              <DatePicker
                size="small"
                style={{ width: '100%', height: '32px', marginTop: 0 }}
                placeholder="Từ ngày"
                showTime
                format={dateFmt}
                value={filterFromDate}
                onChange={(d) => setFilterFromDate(d)}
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
                value={filterToDate}
                onChange={(d) => setFilterToDate(d)}
              />
            </FloatingLabel>
        </Col>
          <Col span={3}>
            <FloatingLabel label="ITEM_CODE">
              <Input
                size="small"
                style={{ height: '32px', marginTop: 0 }}
                placeholder="NHẬP MÃ ITEM_CODE"
                value={filterItemCode}
                onChange={(e) => setFilterItemCode(e.target.value)}
              />
            </FloatingLabel>
        </Col>
          <Col span={3}>
            <FloatingLabel label="ITEM_LOT">
              <Input
                size="small"
                style={{ height: '32px', marginTop: 0 }}
                placeholder="NHẬP MÃ ITEM_LOT"
                value={filterLot}
                onChange={(e) => setFilterLot(e.target.value)}
              />
            </FloatingLabel>
        </Col>
          <Col span={3}>
            <FloatingLabel label="REEL_NO">
              <Input
                size="small"
                style={{ height: '32px', marginTop: 0 }}
                placeholder="NHẬP MÃ REEL_NO"
                value={filterReel}
                onChange={(e) => setFilterReel(e.target.value)}
              />
            </FloatingLabel>
        </Col>
          <Col span={9}>
            <FloatingLabel label="MAT_LOT">
              <Input
                size="small"
                style={{ height: '32px', marginTop: 0 }}
                placeholder="NHẬP MÃ MAT_LOT"
                value={filterMatLot}
                onChange={(e) => setFilterMatLot(e.target.value)}
              />
            </FloatingLabel>
          </Col>
      </Row>
        <Row gutter={[8, 8]} align="middle" style={{ marginTop: 8 }}>         
          <Col span={24} style={{ textAlign: 'right' }}>
            <Space>
              <Button size="small" style={{ height: '32px' }} icon={<SearchOutlined />} onClick={fetchMaterials}>
                Tìm kiếm
              </Button>
              <Button size="small" style={{ height: '32px' }} onClick={() => {
                setFilterItemCode('');
                setFilterLot('');
                setFilterReel('');
                setFilterMatLot('');
                setFilterFromDate(dayjs().subtract(1, 'day').startOf('day'));
                setFilterToDate(dayjs().endOf('day'));
              }}>
                Xóa lọc
              </Button>
              
            </Space>
          </Col>
        </Row>
      </Card>
      </div>

      <div style={{ position: 'relative' }}>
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
            <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
          </div>
        )}
        <Card size="small" style={{ height: tableHeight }} styles={{ body: { height: '84%', padding: 0 } }}>
          <MaterialTable
          defaultCols={defaultCols}
          gridData={gridDataState}
          setGridData={setGridDataState}
          cols={cols}
          setCols={setCols}
          numRows={filteredGridData.length}
          setNumRows={() => {}}
          handleRowAppend={handleRowAppendInline}
          setEditedRows={setEditedRows}
          onCellClicked={(cell) => {
            const idx = cell?.[1] ?? 0;
            const row = filteredGridData[idx];
            if (row) {
              // Inline editing; giữ click cho mục đích sau nếu cần
            }
          }}
          onPressEnter={() => {}}
          selection={selection}
          setSelection={setSelection}
          setShowSearch={setShowSearch}
          showSearch={showSearch}
          canEdit={true}
          />
        </Card>
      </div>

      
    </div>
  );
};

export default MaterialList;

