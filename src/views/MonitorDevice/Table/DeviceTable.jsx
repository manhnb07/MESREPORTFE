import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Progress,
  Input,
  Button,
  Space,
  Tooltip,
  message,
  Dropdown,
  Menu
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  WifiOutlined,
  DisconnectOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  RedoOutlined
} from '@ant-design/icons';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import './DeviceTable.css';

const DEFAULT_COLS = [
  { title: 'Trạng thái Ping', id: 'pingStatus', width: 110, hasMenu: true },
  { title: 'Tên thiết bị', id: 'name', width: 100, hasMenu: true },
  { title: 'IP', id: 'ip', width: 130, hasMenu: true },
  { title: 'Port', id: 'port', width: 80, hasMenu: true },
  { title: 'Model', id: 'equp_model', width: 200, hasMenu: true },
  { title: 'Server No', id: 'server_no', width: 100, hasMenu: true },
  { title: 'IP Server', id: 'ip_server', width: 130, hasMenu: true },
  { title: 'Ping', id: 'ping', width: 90, hasMenu: true },
  { title: 'Kiểm tra cuối', id: 'lastCheck', width: 140, hasMenu: true }
];

const DeviceTable = ({ devices = [], onAddDevice, onEditDevice, onDeleteDevice, onReloadDevices }) => {
  const [stats, setStats] = useState({
    total: 0,
    online: 0,
    offline: 0,
    warning: 0,
    ping: { online: 0, warning: 0, offline: 0, unknown: 0 }
  });
  const [search, setSearch] = useState('');
  const [filteredDevices, setFilteredDevices] = useState(devices);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [selection, setSelection] = useState(undefined);
  const [hiddenColumns, setHiddenColumns] = useState([]);
  const gridRef = useRef(null);
  const cellProps = useExtraCells();

  // Multi-row select, move, resize, context menu, hide/show columns
  const safeLower = v => (v === undefined || v === null ? '' : v.toString().toLowerCase());

  useEffect(() => {
    calculateStats();
  }, [devices]);

  useEffect(() => {
    if (!search) {
      setFilteredDevices(devices);
    } else {
      const lower = search.toLowerCase();
      setFilteredDevices(
        devices.filter(d =>
          safeLower(d.name).includes(lower) ||
          safeLower(d.ip).includes(lower) ||
          safeLower(d.port).includes(lower) ||
          safeLower(d.server_no).includes(lower) ||
          safeLower(d.equp_model).includes(lower) ||
          safeLower(d.ip_server).includes(lower)
        )
      );
    }
  }, [search, devices]);

  const calculateStats = () => {
    const total = devices.length;
    const online = devices.filter(d => d.pingStatus === 'online').length;
    const offline = devices.filter(d => d.pingStatus === 'offline').length;
    const warning = devices.filter(d => d.pingStatus === 'warning').length;
    const ping = {
      online: devices.filter(d => d.pingStatus === 'online').length,
      warning: devices.filter(d => d.pingStatus === 'warning').length,
      offline: devices.filter(d => d.pingStatus === 'offline').length,
      unknown: devices.filter(d => !['online','warning','offline'].includes(d.pingStatus)).length
    };
    setStats({ total, online, offline, warning, ping });
  };

  // Hide/show columns
  const handleHideColumn = (colIndex) => {
    const colId = cols[colIndex]?.id;
    if (!colId || cols.length <= 1) return;
    setHiddenColumns(prev => [...prev, colId]);
    setCols(prev => prev.filter((c, idx) => idx !== colIndex));
  };
  const handleShowAllColumns = () => {
    setCols(DEFAULT_COLS);
    setHiddenColumns([]);
  };

  // Move/resize columns
  const onColumnResize = useCallback((col, newSize) => {
    setCols(prev => prev.map(c => c.id === col.id ? { ...c, width: newSize } : c));
  }, []);
  const onColumnMoved = useCallback((start, end) => {
    setCols(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(start, 1);
      arr.splice(end, 0, moved);
      return arr;
    });
  }, []);

  // Context menu for header
  const [contextMenu, setContextMenu] = useState(null);
  const handleHeaderMenu = (colIdx, e) => {
    e.preventDefault();
    setContextMenu({ colIdx, x: e.clientX, y: e.clientY });
  };
  const handleMenuClick = ({ key }) => {
    if (!contextMenu) return;
    if (key === 'hide') handleHideColumn(contextMenu.colIdx);
    if (key === 'reset') handleShowAllColumns();
    setContextMenu(null);
  };
  const menu = (
    <Menu onClick={handleMenuClick}>
      <Menu.Item key="hide" icon={<EyeInvisibleOutlined />}>Ẩn cột này</Menu.Item>
      <Menu.Item key="reset" icon={<RedoOutlined />}>Hiện tất cả cột</Menu.Item>
    </Menu>
  );

  // Multi-row select
  const onGridSelectionChange = (sel) => setSelection(sel);

  // Cell content
  const getCellContent = ([col, row]) => {
    const device = filteredDevices[row] || {};
    const column = cols[col];
    switch (column.id) {
      case 'stt':
        return {
          kind: GridCellKind.Number,
          data: row + 1,
          displayData: String(row + 1),
          readonly: true,
          allowOverlay: false,
          contentAlign: 'center'
        };
      case 'pingStatus':
        return getStatusCell(device.pingStatus);
      case 'ping': {
        let color = '#595959';
        if (device.pingStatus === 'online') color = '#52c41a';
        else if (device.pingStatus === 'warning') color = '#faad14';
        else if (device.pingStatus === 'offline') color = '#ff4d4f';
        return {
          kind: GridCellKind.Text,
          data: device.pingLatency ? `${device.pingLatency}ms` : (device.pingStatus === 'online' ? 'OK' : device.pingStatus),
          displayData: device.pingLatency ? `${device.pingLatency}ms` : (device.pingStatus === 'online' ? 'OK' : device.pingStatus),
          readonly: true,
          allowOverlay: false,
          contentAlign: 'center',
          themeOverride: { textDark: color }
        };
      }
      default:
        return {
          kind: GridCellKind.Text,
          data: device[column.id] !== undefined && device[column.id] !== null
            ? String(device[column.id])
            : "",
          displayData: device[column.id] !== undefined && device[column.id] !== null
            ? String(device[column.id])
            : "",
          readonly: true,
          allowOverlay: false
        };
    }
  };

  const getStatusCell = (status) => {
    let text = 'Unknown', color = '#595959';
    if (status === 'online') { text = 'Online'; color = '#52c41a'; }
    else if (status === 'offline') { text = 'Offline'; color = '#ff4d4f'; }
    else if (status === 'warning') { text = 'Warning'; color = '#faad14'; }
    return {
      kind: GridCellKind.Text,
      data: text,
      displayData: text,
      readonly: true,
      allowOverlay: false,
      contentAlign: 'center',
      themeOverride: { textDark: color }
    };
  };

  // Render header with context menu
  const renderHeader = (col, idx) => {
    return (
      <div onContextMenu={e => handleHeaderMenu(idx, e)} style={{ cursor: 'context-menu', userSelect: 'none' }}>
        {col.title}
      </div>
    );
  };

  const uptimePercentage = stats.total > 0 ? Math.round((stats.online / stats.total) * 100) : 0;

  // Lấy role từ localStorage
  let role = localStorage.getItem('role');
  if (role && role.startsWith('"')) role = JSON.parse(role);

  return (
    <div className="device-table-container">
      {/* Statistics Cards - All in one row */}
      <Row gutter={8} style={{ marginBottom: 12 }} align="middle">
        <Col span={2}>
          <Card variant="outlined" style={{ textAlign: 'center', borderRadius: 8, minHeight: 80, height: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 0 }}>
            <Statistic title={<span style={{ fontWeight: 600, fontSize: 13 }}>Tổng thiết bị</span>} value={stats.total} prefix={<WifiOutlined style={{ color: '#1890ff', fontSize: 18 }} />} valueStyle={{ fontSize: 18, fontWeight: 700 }} />
          </Card>
        </Col>
        <Col span={3}>
          <Card variant="outlined" style={{ textAlign: 'center', borderRadius: 8, minHeight: 80, height: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 0 }}>
            <div style={{ fontWeight: 600, marginBottom: 2, color: '#1890ff', fontSize: 13 }}>Trạng thái Ping</div>
            <Space size={6} style={{ justifyContent: 'center', width: '100%' }}>
              <span style={{ color: '#52c41a', fontWeight: 500, fontSize: 13 }}><WifiOutlined style={{ fontSize: 14 }} /> {stats.ping.online}</span>
              <span style={{ color: '#faad14', fontWeight: 500, fontSize: 13 }}><ClockCircleOutlined style={{ fontSize: 14 }} /> {stats.ping.warning}</span>
              <span style={{ color: '#ff4d4f', fontWeight: 500, fontSize: 13 }}><DisconnectOutlined style={{ fontSize: 14 }} /> {stats.ping.offline}</span>
              <span style={{ color: '#595959', fontWeight: 500, fontSize: 13 }}><ClockCircleOutlined style={{ fontSize: 14 }} /> {stats.ping.unknown}</span>
            </Space>
            <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>On / Warn / Off / Unk</div>
          </Card>
        </Col>
        <Col span={5}>
          <Card variant="outlined" style={{ textAlign: 'center', borderRadius: 8, minHeight: 80, height: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 0 }}>
            <div style={{ fontWeight: 600, marginBottom: 2, color: '#52c41a', fontSize: 13 }}>Tỷ lệ hoạt động</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#52c41a', marginBottom: 2 }}>{uptimePercentage}%</div>
            <Progress percent={uptimePercentage} status={stats.offline > 0 ? 'exception' : 'success'} strokeColor={{ '0%': '#52c41a', '100%': '#52c41a' }} size="small" showInfo={false} style={{ margin: '0 auto', width: '80%' }} />
          </Card>
        </Col>
      </Row>
      {/* Table Header + Search */}
      <Card style={{ marginTop: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <span style={{
              fontWeight: 700,
              fontSize: 18,
              color: '#1890ff',
              letterSpacing: 0.5,
              paddingLeft: 8,
              borderLeft: '4px solid #1890ff',
              background: 'linear-gradient(90deg, #e6f7ff 60%, #fff 100%)',
              marginRight: 16,
              flexShrink: 0
            }}>Danh sách thiết bị</span>
            <div style={{ flex: 1 }} />
            <Space size={6} align="center" style={{ height: 32 }}>
              <Input
                allowClear
                placeholder="Tìm kiếm thiết bị, IP, port, model..."
                prefix={<SearchOutlined />}
                style={{ width: 300, height: 32, fontSize: 13 }}
                value={search}
                onChange={e => setSearch(e.target.value)}
                size="small"
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={onAddDevice}
                size="small"
                style={{ height: 32, fontWeight: 600, fontSize: 13, padding: '0 12px' }}
              >
                Thêm thiết bị
              </Button>
              {role === 'admin' && (
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={async () => {
                    if (!selection || !selection.rows || selection.rows.size === 0) {
                      message.warning('Vui lòng chọn ít nhất một dòng để xóa!');
                      return;
                    }
                    // Xóa tất cả các dòng được chọn
                    const rowsToDelete = Array.from(selection.rows).sort((a, b) => b - a); // xóa từ dưới lên để không bị lệch index
                    for (const rowIdx of rowsToDelete) {
                      const device = filteredDevices[rowIdx];
                      if (device && onDeleteDevice) await onDeleteDevice(device.id);
                    }
                    // Sau khi xóa, reload lại bảng
                    if (typeof onReloadDevices === 'function') {
                      onReloadDevices();
                    } else {
                      window.location.reload();
                    }
                  }}
                  size="small"
                  style={{ height: 32, fontWeight: 600, fontSize: 13, padding: '0 12px' }}
                >
                  Xóa
                </Button>
              )}
              <Button
                icon={<RedoOutlined />}
                onClick={handleShowAllColumns}
                size="small"
                style={{ height: 32, fontWeight: 600, fontSize: 13, padding: '0 12px' }}
              >
                Reset cột
              </Button>
            </Space>
          </div>
        </div>
        <div style={{ width: '100%', height: 620 }}>
          <DataEditor
            {...cellProps}
            ref={gridRef}
            columns={cols}
            getCellContent={getCellContent}
            rows={filteredDevices.length}
            rowMarkers="both"
            width="100%"
            height={620}
            headerHeight={32}
            rowHeight={28}
            className="modern-grid"
            enableClipboard={true}
            rowSelect="multi"
            gridSelection={selection}
            onGridSelectionChange={onGridSelectionChange}
            onColumnResize={onColumnResize}
            onColumnMoved={onColumnMoved}
            freezeColumns={0}
            enableVirtualization={true}
            getCellsForSelection={true}
            renderHeader={renderHeader}
          />
          {/* Context menu for header */}
          {contextMenu && (
            <Dropdown overlay={menu} open placement="bottomLeft" trigger={[]} getPopupContainer={() => document.body}>
              <div style={{ position: 'fixed', left: contextMenu.x, top: contextMenu.y, zIndex: 9999 }} />
            </Dropdown>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DeviceTable;
