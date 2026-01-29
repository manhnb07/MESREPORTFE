import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Modal, Spin, Alert, Typography, Tag, message, Button, Tooltip, Row, Col, Card } from 'antd';
import { 
  DatabaseOutlined, 
  EyeOutlined,
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  FullscreenOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  WifiOutlined
} from '@ant-design/icons';
import { DataEditor, GridCellKind, CompactSelection } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import axios from 'axios';

const { Text } = Typography;

const ViewDataModal = ({ visible, onCancel, equipmentData, API_BASE_URL }) => {
  const gridRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [detailedData, setDetailedData] = useState(null);
  const [error, setError] = useState(null);
  const [selection, setSelection] = useState({ rows: CompactSelection.empty(), columns: CompactSelection.empty() });
  const [showSearch, setShowSearch] = useState(false);
  const [hoverRow, setHoverRow] = useState(undefined);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const cellProps = useExtraCells();

  useEffect(() => {
    if (visible && equipmentData) {
      fetchDetailedData();
    }
  }, [visible, equipmentData]);

  const fetchDetailedData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`${API_BASE_URL}/api/eqptemp/detailed`, {
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.data?.success && response.data?.data) {
        setDetailedData(response.data.data);
      } else if (response.data?.data) {
        setDetailedData(response.data.data);
      } else {
        setDetailedData(equipmentData);
      }
    } catch (error) {
      console.error('Error fetching detailed data:', error);
      setError('Failed to fetch detailed equipment data');
      setDetailedData(equipmentData);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      if (timeString.length === 14 && /^\d{14}$/.test(timeString)) {
        const year = timeString.substring(0, 4);
        const month = timeString.substring(4, 6);
        const day = timeString.substring(6, 8);
        const hour = timeString.substring(8, 10);
        const minute = timeString.substring(10, 12);
        const second = timeString.substring(12, 14);
        
        const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
        return date.toLocaleString('vi-VN');
      }
      const date = new Date(timeString);
      return date.toLocaleString('vi-VN');
    } catch {
      return timeString;
    }
  };

  const getJudgementColor = (judgement) => {
    switch (judgement?.toUpperCase()) {
      case 'OK': return 'success';
      case 'NG': return 'error';
      case 'WARNING': return 'warning';
      default: return 'default';
    }
  };

  // Calculate equipment statistics
  const equipmentStats = useMemo(() => {
    if (!detailedData) return null;
    
    const total = detailedData.length;
    const online = detailedData.filter(item => item.JUDGEMENT === 'OK').length;
    const offline = detailedData.filter(item => item.JUDGEMENT === 'NG').length;
    const warning = detailedData.filter(item => item.JUDGEMENT === 'WARNING').length;
    
    // Calculate average response time (mock data for now)
    const avgResponseTime = '45ms';
    
    // Get last update time
    const lastUpdate = detailedData.length > 0 ? 
      formatTime(detailedData[0].TRANS_TIME) : 'Never';
    
    return { total, online, offline, warning, avgResponseTime, lastUpdate };
  }, [detailedData]);

  // Prepare data for DataGrid
  const gridData = useMemo(() => {
    if (!detailedData || detailedData.length === 0) return [];
    
    return detailedData.map((equipment, index) => ({
      EQUIPMENT_ID: equipment.EQUIPMENT_ID || 'N/A',
      IP: equipment.IP || 'N/A',
      GWID: equipment.GWID || 'N/A',
      SD1: equipment.SD1 || 'N/A',
      SD2: equipment.SD2 || 'N/A',
      SPEC_UPPER: equipment.SPEC_UPPER || 'N/A',
      SPEC_LOW: equipment.SPEC_LOW || 'N/A',
      JUDGEMENT: equipment.JUDGEMENT || 'N/A',
      TRANS_TIME: formatTime(equipment.TRANS_TIME)
    }));
  }, [detailedData]);

  // DataGrid columns configuration
  const cols = useMemo(() => [
    {
      title: 'Equipment ID',
      id: 'EQUIPMENT_ID',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true
    },
    {
      title: 'IP Address',
      id: 'IP',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true
    },
    {
      title: 'Gateway ID',
      id: 'GWID',
      kind: 'Text',
      readonly: true,
      width: 140,
      hasMenu: true,
      visible: true
    },
    {
      title: 'SD1',
      id: 'SD1',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true
    },
    {
      title: 'SD2',
      id: 'SD2',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true
    },
    {
      title: 'Upper Limit',
      id: 'SPEC_UPPER',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true
    },
    {
      title: 'Lower Limit',
      id: 'SPEC_LOW',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true
    },
    {
      title: 'Judgement',
      id: 'JUDGEMENT',
      kind: 'Text',
      readonly: true,
      width: 110,
      hasMenu: true,
      visible: true
    },
    {
      title: 'Last Update',
      id: 'TRANS_TIME',
      kind: 'Text',
      readonly: true,
      width: 160,
      hasMenu: true,
      visible: true
    }
  ], []);

  // DataGrid getCellContent function
  const getData = useCallback(
    ([col, row]) => {
      const equipment = gridData[row] || {};
      const column = cols[col];
      const columnKey = column?.id || '';
      const value = equipment[columnKey] || '';
      const boundingBox = document.body.getBoundingClientRect();

      if (columnKey === 'JUDGEMENT') {
        let themeOverride = undefined;
        switch (value?.toUpperCase()) {
          case "OK":
            themeOverride = {
              textDark: "#166534",
              bgCell: "#dcfce7",
              bgCellMedium: "#bbf7d0",
              fontWeight: "700",
              fontSize: "12px"
            };
            break;
          case "NG":
            themeOverride = {
              textDark: "#991b1b",
              bgCell: "#fee2e2",
              bgCellMedium: "#fecaca",
              fontWeight: "700",
              fontSize: "12px"
            };
            break;
          default:
            themeOverride = {
              textDark: "#92400e",
              bgCell: "#fef3c7",
              bgCellMedium: "#fde68a",
              fontWeight: "600",
              fontSize: "12px"
            };
        }

        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: value,
          readonly: true,
          allowOverlay: true,
          contentAlign: 'center',
          themeOverride: themeOverride
        };
      }

      if (columnKey === 'IP') {
        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: value,
          readonly: true,
          allowOverlay: true,
          themeOverride: {
            textDark: "#1e40af",
            fontWeight: "600",
            fontSize: "11px"
          }
        };
      }

      return {
        kind: GridCellKind.Text,
        data: value,
        copyData: String(value),
        displayData: String(value),
        readonly: column?.readonly || false,
        allowOverlay: true,
        boundingBox: boundingBox,
        hasMenu: column?.hasMenu || false
      };
    },
    [gridData, cols]
  );

  const onSearchClose = useCallback(() => setShowSearch(false), []);

  const onItemHovered = useCallback((args) => {
    const [_, row] = args.location;
    setHoverRow(args.kind !== 'cell' ? undefined : row);
  }, []);

  const onHeaderMenuClick = useCallback((col, bounds) => {
    // Handle header menu click
  }, []);

  const onColumnResize = useCallback(
    (column, newSize) => {
      const index = cols.indexOf(column);
      if (index !== -1) {
        const newCol = {
          ...column,
          width: newSize
        };
        const newCols = [...cols];
        newCols.splice(index, 1, newCol);
      }
    },
    [cols]
  );

  const handleCellClick = useCallback((cell, event) => {
    const [col, row] = cell;
    const rowData = gridData[row];
    if (rowData) {
      setSelectedEquipment(rowData);
      message.success(`Selected: ${rowData.EQUIPMENT_ID}`);
    }
  }, [gridData]);

  const renderDataGrid = () => (
    <div className="w-full h-full flex items-center justify-center">
      <div 
        className="w-full h-full flex flex-col bg-white rounded-lg overflow-hidden shadow-lg"
        style={{
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          border: '1px solid rgba(0, 0, 0, 0.05)'
        }}
      >
        <div className="w-full h-full overflow-auto">
          <DataEditor
            {...cellProps}
            ref={gridRef}
            columns={cols}
            getCellContent={getData}
            rows={gridData.length}
            showSearch={showSearch}
            onSearchClose={onSearchClose}
            rowMarkers="number"
            width="100%"
            height="100%"
            headerHeight={35}
            rowHeight={35}
            rowSelect="multi"
            gridSelection={selection}
            onGridSelectionChange={setSelection}
            getCellsForSelection={true}
            freezeColumns={0}
            onCellClicked={handleCellClick}
            onItemHovered={onItemHovered}
            onHeaderMenuClick={onHeaderMenuClick}
            onColumnResize={onColumnResize}
            getRowThemeOverride={(i) =>
              i === hoverRow
                ? {
                    bgCell: '#f8fafc',
                    bgCellMedium: '#f1f5f9'
                  }
                : i % 2 === 0
                  ? undefined
                  : {
                      bgCell: '#fafbfc'
                    }
            }
            overscrollY={0}
            overscrollX={0}
            smoothScrollY={true}
            smoothScrollX={true}
            onPaste={true}
            fillHandle={true}
            experimental={{
              strict: true,
              scrollbarWidthOverride: 8,
              scrollbarHoverOverride: true,
              enableVirtualization: true,
              enableColumnVirtualization: true,
              enableRowVirtualization: true,
              maxRowCount: 1_000_000
            }}
          />
        </div>
      </div>
    </div>
  );

  const renderEquipmentCards = () => (
    <Row gutter={[16, 16]} className="mb-4">
      <Col xs={12} sm={6}>
        <Card 
          className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300"
          styles={{ body: { padding: '16px' } }}
        >
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${equipmentStats?.online > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              <CheckCircleOutlined className={`text-lg ${equipmentStats?.online > 0 ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div className="flex-1">
              <Text className="text-gray-500 text-xs font-medium">Equipment Status</Text>
              <div className="text-sm font-bold text-gray-800">
                {equipmentStats?.online > 0 ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>
        </Card>
      </Col>

      <Col xs={12} sm={6}>
        <Card 
          className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300"
          styles={{ body: { padding: '16px' } }}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <DatabaseOutlined className="text-lg text-blue-600" />
            </div>
            <div className="flex-1">
              <Text className="text-gray-500 text-xs font-medium">Total Equipment</Text>
              <div className="text-sm font-bold text-gray-800">
                {equipmentStats?.total || 0}
              </div>
            </div>
          </div>
        </Card>
      </Col>

      <Col xs={12} sm={6}>
        <Card 
          className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300"
          styles={{ body: { padding: '16px' } }}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <ClockCircleOutlined className="text-lg text-purple-600" />
            </div>
            <div className="flex-1">
              <Text className="text-gray-500 text-xs font-medium">Response Time</Text>
              <div className="text-sm font-bold text-gray-800">
                {equipmentStats?.avgResponseTime || 'N/A'}
              </div>
            </div>
          </div>
        </Card>
      </Col>

      <Col xs={12} sm={6}>
        <Card 
          className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300"
          styles={{ body: { padding: '16px' } }}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-orange-100">
              <GlobalOutlined className="text-lg text-orange-600" />
            </div>
            <div className="flex-1">
              <Text className="text-gray-500 text-xs font-medium">Last Updated</Text>
              <div className="text-sm font-bold text-gray-800">
                {equipmentStats?.lastUpdate || 'Never'}
              </div>
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  );

  const renderModalTitle = () => (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center space-x-3">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}
        >
          <EyeOutlined />
        </div>
        <div className="flex-1">
          <div 
            className="text-white font-semibold text-lg"
            style={{ textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
          >
            Equipment Data
          </div>
          <div className="text-blue-100 text-xs">
            Total: {detailedData?.length || 0} equipment
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Tooltip title="Search">
          <Button
            type="text"
            icon={<SearchOutlined />}
            className="text-white hover:bg-white/20"
            size="small"
          />
        </Tooltip>
        <Tooltip title="Filter">
          <Button
            type="text"
            icon={<FilterOutlined />}
            className="text-white hover:bg-white/20"
            size="small"
          />
        </Tooltip>
        <Tooltip title="Export">
          <Button
            type="text"
            icon={<DownloadOutlined />}
            className="text-white hover:bg-white/20"
            size="small"
          />
        </Tooltip>
        <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
          <Button
            type="text"
            icon={<FullscreenOutlined />}
            className="text-white hover:bg-white/20"
            size="small"
            onClick={() => setIsFullscreen(!isFullscreen)}
          />
        </Tooltip>
      </div>
    </div>
  );

  const renderSelectedEquipment = () => {
    if (!selectedEquipment) return null;
    
    return (
      <div className="mb-3 p-3 rounded-lg border border-blue-200" style={{
        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)'
      }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded bg-blue-500 flex items-center justify-center">
              <InfoCircleOutlined className="text-white text-xs" />
            </div>
            <div>
              <Text className="font-medium text-blue-900 text-sm">Selected: {selectedEquipment.EQUIPMENT_ID}</Text>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Tag color="blue" size="small">IP: {selectedEquipment.IP}</Tag>
            <Tag color={getJudgementColor(selectedEquipment.JUDGEMENT)} size="small">
              {selectedEquipment.JUDGEMENT}
            </Tag>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Modal
      title={renderModalTitle()}
      open={visible}
      onCancel={onCancel}
      width={isFullscreen ? "80vw" : "65vw"}
      footer={null}
      destroyOnHidden
      style={{ top: isFullscreen ? 20 : 65 }}
      styles={{
        content: {
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        },
        header: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderBottom: 'none',
          padding: '16px 24px',
          borderRadius: '12px 12px 0 0',
          position: 'relative',
          overflow: 'hidden'
        },
        body: {
          padding: '20px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)'
        }
      }}
    >
      <div className="h-[calc(88vh-150px)] relative">
        {loading && (
          <div 
            className="absolute inset-0 flex items-center justify-center flex-col z-20 rounded-lg"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.9) 100%)',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.3s ease'
            }}
          >
            <Spin size="large" />
            <div className="mt-4 text-center">
              <Text className="text-gray-600 font-medium">Loading data...</Text>
            </div>
          </div>
        )}
        
        {error ? (
          <Alert
            message="Error Loading Data"
            description={error}
            type="error"
            showIcon
            className="mb-4"
            style={{
              borderRadius: '8px',
              border: '1px solid #fecaca',
              background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)'
            }}
            action={
              <Button size="small" danger onClick={fetchDetailedData}>
                Retry
              </Button>
            }
          />
        ) : detailedData && detailedData.length > 0 ? (
          <div className="h-full">
            {renderEquipmentCards()}
            {renderSelectedEquipment()}
            
            <div 
              className="h-[calc(100%-140px)]"
              style={{
                animation: 'fadeInUp 0.4s ease-out',
                borderRadius: '8px',
                overflow: 'hidden'
              }}
            >
              {renderDataGrid()}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="mb-4">
                <DatabaseOutlined className="text-4xl text-gray-300" />
              </div>
              <Text className="text-gray-600 font-medium">No data available</Text>
              <div className="mt-2">
                <Button type="primary" size="small" onClick={fetchDetailedData} icon={<ReloadOutlined />}>
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ViewDataModal;
