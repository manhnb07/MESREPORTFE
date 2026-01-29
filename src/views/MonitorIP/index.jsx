import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Card, Typography, Row, Col, Input, Select, Button, Tag, Space, message, Spin } from 'antd';
import { ReloadOutlined, SearchOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import axios from 'axios';
import IPTable from './components/IPTable';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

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

const API_BASE_URL = HOST_API_SERVER;

const MonitorIP = () => {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState([]);
  const [status, setStatus] = useState([]);
  const [ip, setIp] = useState('');
  const [pathQuery, setPathQuery] = useState('');
  const [limit, setLimit] = useState(200);
  // IPTable states
  const [gridData, setGridData] = useState([]);
  const defaultCols = useMemo(() => [
    { title: 'Time', id: 'Time', kind: 'Text', readonly: true, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'IP', id: 'IP', kind: 'Text', readonly: true, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'Method', id: 'Method', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'Status', id: 'Status', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'Path', id: 'Path', kind: 'Text', readonly: true, width: 300, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'Origin', id: 'Origin', kind: 'Text', readonly: true, width: 220, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'UA', id: 'UA', kind: 'Text', readonly: true, width: 400, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID },
    { title: 'RT(ms)', id: 'RT', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID }
  ], []);
  const [cols, setCols] = useState(() => loadFromLocalStorageSheet('S_MONITOR_IP_COLS', (defaultCols || []).filter(c => c.visible)));
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [openHelp, setOpenHelp] = useState(false);
  const [onSelectRow, setOnSelectRow] = useState(null);
  const handleReset = () => {
    setMethod([]);
    setStatus([]);
    setIp('');
    setPathQuery('');
    setLimit(200);
    setRawData([]);
    setGridData([]);
    message.info('Form reset');
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/monitor/ip/recent`, { params: { limit } });
      const list = res.data.data || [];
      setRawData(list);
    } catch (e) {
      message.error('Failed to load IP access data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, 5000);
    return () => clearInterval(timer);
  }, [limit]);

  const filtered = useMemo(() => {
    return (rawData || []).filter((row) => {
      if (method.length && !method.includes(row.method)) return false;
      if (status.length && !status.includes(String(row.status))) return false;
      if (ip && !(row.ip || '').toLowerCase().includes(ip.toLowerCase())) return false;
      if (pathQuery && !(row.url || '').toLowerCase().includes(pathQuery.toLowerCase())) return false;
      return true;
    });
  }, [rawData, method, status, ip, pathQuery]);

  // Map filtered to gridData for IPTable
  useEffect(() => {
    const mapped = filtered.map((r) => ({
      Time: r.time || '',
      IP: r.ip || '',
      Method: r.method || '',
      Status: String(r.status ?? ''),
      Path: r.url || '',
      Origin: r.origin || '',
      UA: r.userAgent || '',
      RT: String(r.responseTime ?? '')
    }));
    setGridData(mapped);
  }, [filtered]);

  const handleRowAppend = () => {};
  const handleRestSheet = () => setCols((defaultCols || []).filter(c => c.visible));

  return (
    <div style={{ padding: '20px 0px' }}>
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 8 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              MONITOR IP ACCESS
            </Typography.Title>
            <Typography.Text type="secondary">Theo dõi IP truy cập API (auto refresh mỗi 5s)</Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={fetchData}
              onReset={handleReset}
              onExport={null}
              searchLoading={loading}
              exportDisabled
              searchText="Truy vấn"
              resetText="Reset"
              exportText="Export"
            />
          </div>
        </div>
      </Card>

      <Card size="small" styles={{ body: { padding: 16, paddingBottom: 8 } }}>
        <Row gutter={[12, 12]} align="middle">
          <Col span={3}>
            <FloatingLabel label="Method">
              <Select mode="multiple" size="small" value={method} onChange={setMethod} options={[{value:'GET',label:'GET'},{value:'POST',label:'POST'},{value:'PUT',label:'PUT'},{value:'DELETE',label:'DELETE'},{value:'OPTIONS',label:'OPTIONS'},{value:'PATCH',label:'PATCH'}]} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <FloatingLabel label="Status">
              <Select mode="multiple" size="small" value={status} onChange={setStatus} options={[200,201,204,301,302,304,400,401,403,404,500,502,503].map(v=>({value:String(v),label:String(v)}))} style={{ width: '100%', height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={4}>
            <FloatingLabel label="IP">
              <Input size="small" value={ip} onChange={(e)=>setIp(e.target.value)} placeholder="Filter by IP" style={{ height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={6}>
            <FloatingLabel label="Path contains">
              <Input size="small" value={pathQuery} onChange={(e)=>setPathQuery(e.target.value)} placeholder="/api/..." style={{ height: 32, marginTop: 0 }} />
            </FloatingLabel>
          </Col>
          <Col span={3}>
            <Button type="primary" size="small" icon={<SearchOutlined />} onClick={fetchData} style={{ width: '100%' }}>Tìm</Button>
          </Col>
        </Row>
      </Card>

      <Card size="small" style={{ marginTop: 8, height: 'calc(105vh - 250px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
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
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
            </div>
          )}
          <IPTable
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
            numRows={gridData.length}
            handleRowAppend={handleRowAppend}
            setCols={setCols}
            cols={cols}
            defaultCols={defaultCols}
            canEdit={false}
            onLoadMore={null}
          />
        </div>
      </Card>
    </div>
  );
};

export default MonitorIP;

