import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Spin, Button, Space, Typography, message, Input, Select, Tag, Tooltip, Divider } from 'antd';
import { LoadingOutlined, DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import TableResult from './TableResult';

const { Text } = Typography;

const DataDetailModal = ({
  open,
  onClose,
  title,
  loading,
  rows,
  columns,
  modelTest // Thêm prop để biết model nào đang được sử dụng
}) => {
  // Validation: Kiểm tra modelTest trước khi hiển thị modal
  const isValidModel = modelTest && modelTest !== '' && modelTest !== null && modelTest !== undefined;
  
  // Nếu không có modelTest hợp lệ, hiển thị thông báo và đóng modal
  useEffect(() => {
    if (open && !isValidModel) {
      message.warning('Vui lòng chọn Model Test trước khi xem dữ liệu chi tiết');
      onClose();
    }
  }, [open, isValidModel, onClose]);

  const [gridData, setGridData] = useState(rows || []);
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [onSelectRow, setOnSelectRow] = useState(null);
  const [openHelp, setOpenHelp] = useState(false);
  const [query, setQuery] = useState('');
  const [rstFilter, setRstFilter] = useState([]);

  // Dynamic columns based on model
  const defaultCols = useMemo(() => {
    // Add specific columns for TEST A16 200%
    if (modelTest === 'ITM_TEST_PARA_HST_MISUM_A16') {
      return [
        { title: 'QR CODE', id: 'QR_CODE', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true },
        { title: 'TOTAL_JUDGMENT', id: 'TOTAL_JUDGMENT', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true },
        { title: 'X31_RST', id: 'X31_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X32_RST', id: 'X32_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X33_RST', id: 'X33_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X34_RST', id: 'X34_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X35_RST', id: 'X35_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X39_RST', id: 'X39_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3A_RST', id: 'X3A_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3C_RST', id: 'X3C_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3E_RST', id: 'X3E_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X61_RST', id: 'X61_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X62_RST', id: 'X62_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X63_RST', id: 'X63_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X64_RST', id: 'X64_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X65_RST', id: 'X65_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X68_RST', id: 'X68_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X69_RST', id: 'X69_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'XE2_RST', id: 'XE2_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'XE5_RST', id: 'XE5_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3C_OCV', id: 'X3C_OCV_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRP', id: 'XE2_IRP_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRN', id: 'XE2_IRN_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRTL', id: 'XE2_IRTL_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE5_PNS', id: 'XE5_PNS_VALUE', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true },
        { title: 'XE5_PPS', id: 'XE5_PPS_VALUE', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true },
        { title: 'TEST_START_TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: true, width: 170, hasMenu: true, visible: true }
      ];
    }

    // Columns for TEST B7 200%
    if (modelTest === 'ITM_TEST_PARA_HST_MISUM_B7') {
      return [
        { title: 'QR CODE', id: 'QR_CODE', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true },
        { title: 'TOTAL_JUDGMENT', id: 'TOTAL_JUDGMENT', kind: 'Text', readonly: true, width: 120, hasMenu: true, visible: true },
        { title: 'X31_RST', id: 'X31_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X32_RST', id: 'X32_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X33_RST', id: 'X33_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X34_RST', id: 'X34_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X39_RST', id: 'X39_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3C_RST', id: 'X3C_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3E_RST', id: 'X3E_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X61_RST', id: 'X61_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X62_RST', id: 'X62_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X63_RST', id: 'X63_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X64_RST', id: 'X64_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X68_RST', id: 'X68_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X69_RST', id: 'X69_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'XE2_RST', id: 'XE2_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'XE4_RST', id: 'XE4_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
        { title: 'X3C_OCV', id: 'X3C_OCV_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRP', id: 'XE2_IRP_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRN', id: 'XE2_IRN_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE2_IRTL', id: 'XE2_IRTL_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'XE4_IDR', id: 'XE4_IDR_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
        { title: 'TEST_START_TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: true, width: 170, hasMenu: true, visible: true }
      ];
    }

    // Columns for other models (S26 2ND, B7, etc.)
    return [
      { title: 'QR CODE', id: 'QR_CODE', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true },
      { title: 'X31_RST', id: 'X31_RST', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true },
      { title: 'X3C_OCV', id: 'X3C_OCV_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
      { title: 'XE2_IRP', id: 'XE2_IRP_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
      { title: 'XE2_IRN', id: 'XE2_IRN_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
      { title: 'XE2_IRTL', id: 'XE2_IRTL_VALUE', kind: 'Text', readonly: true, width: 110, hasMenu: true, visible: true },
      { title: 'XE5_POS_SEN', id: 'XE5_POS_SEN_VALUE', kind: 'Text', readonly: true, width: 140, hasMenu: true, visible: true },
      { title: 'XE5_NAG_SEN', id: 'XE5_NAG_SEN_VALUE', kind: 'Text', readonly: true, width: 140, hasMenu: true, visible: true },
      { title: 'TEST_START_TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: true, width: 170, hasMenu: true, visible: true }
    ];
  }, [modelTest]);

  const [cols, setCols] = useState(defaultCols);

  // Update cols when defaultCols changes (when modelTest changes)
  useEffect(() => {
    setCols(defaultCols);
  }, [defaultCols]);

  const numRows = gridData.length;
  const handleRowAppend = () => {};
  const handleRestSheet = () => setCols(defaultCols);

  // Keep grid data in sync with latest rows from parent
  useEffect(() => {
    setGridData(Array.isArray(rows) ? rows : []);
  }, [rows]);

  // Derived base rows for filtering
  const baseRows = useMemo(() => Array.isArray(rows) ? rows : [], [rows]);

  // Apply client-side filters
  useEffect(() => {
    let list = baseRows;
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(r => (
        String(r.QR_CODE || '').toLowerCase().includes(q) ||
        String(r.TEST_START_TIME || '').toLowerCase().includes(q)
      ));
    }
    if (rstFilter && rstFilter.length) {
      // For TEST A16 200%, filter by TOTAL_JUDGMENT, otherwise by X31_RST
      if (modelTest === 'ITM_TEST_PARA_HST_MISUM_A16' || modelTest === 'ITM_TEST_PARA_HST_MISUM_B7') {
        list = list.filter(r => rstFilter.includes(String(r.TOTAL_JUDGMENT || '')));
      } else {
        list = list.filter(r => rstFilter.includes(String(r.X31_RST || '')));
      }
    }
    setGridData(list);
  }, [baseRows, query, rstFilter, modelTest]);

  const handleExportExcel = () => {
    try {
      if (!Array.isArray(rows) || rows.length === 0) {
        message.warning('No data to export');
        return;
      }

      const exportRows = rows.map((r) => ({ ...r }));
      const worksheet = XLSX.utils.json_to_sheet(exportRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Details');
      const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
      const filename = `${title?.replace(/\s+/g, '_') || 'Details'}_${timestamp}.xlsx`;
      XLSX.writeFile(workbook, filename);
    } catch (e) {
      message.error('Export failed');
    }
  };

  return (
    <Modal
      open={open && isValidModel}
      onCancel={onClose}
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
              <span className="text-white text-sm font-bold">📊</span>
            </div>
            <div>
              <Text strong className="text-lg" style={{ color: '#1f2937' }}>{title}</Text>
              <div className="text-xs text-gray-700 font-medium bg-gray-50 px-2 py-1 ml-2 rounded-md inline-block">
                {numRows.toLocaleString()} records
              </div>
            </div>
          </div>
          <Space>
            <Tooltip title="Export dữ liệu ra Excel">
              <Button 
                size="small" 
                type="primary" 
                icon={<DownloadOutlined />} 
                onClick={handleExportExcel}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 border-0 shadow-md hover:shadow-lg transition-all duration-200"
              >
                Export Excel
              </Button>
            </Tooltip>
          </Space>
        </div>
      }
      width={1300}
      footer={null}
      className="data-detail-modal"
      styles={{
        body: { padding: 0 },
        header: { 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 24px'
        }
      }}
    >
      <div style={{ position: 'relative' }}>
        {loading && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(255,255,255,0.8)',
              backdropFilter: 'blur(2px)',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column'
            }}
          >
            <Spin indicator={<LoadingOutlined style={{ fontSize: 40, color: '#667eea' }} spin />} />
            <div className="text-gray-600 font-medium mt-3">Đang tải dữ liệu...</div>
          </div>
        )}
        <div className="rounded-2xl border border-gray-200 shadow-xl overflow-hidden" style={{ 
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        }}>
          <div className="px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50 backdrop-blur-sm flex items-center justify-between">
            <Space size={12}>
              <Input
                allowClear
                size="small"
                placeholder="🔍 Tìm QR hoặc thời gian..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ 
                  width: 240,
                  height: 32,
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                className="hover:border-blue-400 focus:border-blue-500"
              />
              <Select
                mode="multiple"
                size="small"
                placeholder="🎯 Chọn trạng thái"
                value={rstFilter}
                onChange={setRstFilter}
                style={{ 
                  width: 240,
                  height: 32,
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                options={[
                  {value:'PASS',label:'✅ PASS'},
                  {value:'FAIL',label:'❌ FAIL'}
                ]}
                className="hover:border-blue-400 focus:border-blue-500"
              />
              <Button 
                size="small" 
                onClick={() => { setQuery(''); setRstFilter([]); }}
                className="bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700"
                style={{ borderRadius: '8px' }}
              >
                🔄 Reset
              </Button>
            </Space>
            <div className="hidden md:flex items-center gap-3 text-xs">
              <span className="text-gray-500 font-medium">Legend:</span>
              <Tag color="success" style={{ 
                margin: 0, 
                borderRadius: '6px',
                fontWeight: '500',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}>
                ✅ PASS
              </Tag>
              <Tag color="error" style={{ 
                margin: 0, 
                borderRadius: '6px',
                fontWeight: '500',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}>
                ❌ FAIL
              </Tag>
            </div>
          </div>
          <div style={{ height: 650 }}>
            <TableResult
              setSelection={setSelection}
              selection={selection}
              setShowSearch={setShowSearch}
              onCellClicked={() => {}}
              showSearch={showSearch}
              setEditedRows={setEditedRows}
              setOnSelectRow={setOnSelectRow}
              setOpenHelp={setOpenHelp}
              openHelp={openHelp}
              setGridData={setGridData}
              gridData={gridData}
              handleRestSheet={handleRestSheet}
              numRows={numRows}
              handleRowAppend={handleRowAppend}
              setCols={setCols}
              cols={cols}
              defaultCols={defaultCols}
              canEdit={false}
              onLoadMore={null}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default DataDetailModal;


