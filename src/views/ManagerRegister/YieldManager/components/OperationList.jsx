import React, { useState, useCallback, useMemo } from 'react';
import { Card, Typography, Button, Spin, Empty, Input } from 'antd';
import { ReloadOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import OperationTable from './OperationTable';

const OperationList = ({ 
  operationsList, 
  loadingOperations, 
  selectedOperation, 
  onOperationSelect, 
  onRefresh 
}) => {
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [onSelectRow, setOnSelectRow] = useState([]);
  const [openHelp, setOpenHelp] = useState(false);
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [operationsSearchText, setOperationsSearchText] = useState('');

  // Define columns for operations table
  const defaultCols = useMemo(() => [
    {
      title: 'OPERATION',
      id: 'operation',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'LONG_DESC',
      id: 'LONG_DESC',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], []);

  const [cols, setCols] = useState(defaultCols.filter(col => col.visible));

  // Update gridData when operationsList or search changes
  React.useEffect(() => {
    if (operationsList && operationsList.length > 0) {
      const text = operationsSearchText.trim().toLowerCase();
      const filtered = text
        ? operationsList.filter(op => {
            const opVal = (op.operation || '').toLowerCase();
            const descVal = (op.longDesc || '').toLowerCase();
            return opVal.includes(text) || descVal.includes(text);
          })
        : operationsList;
      const formattedData = filtered.map(operation => ({
        operation: operation.operation || '',
        LONG_DESC: operation.longDesc || ''
      }));
      setGridData(formattedData);
      setNumRows(formattedData.length);
    } else {
      setGridData([]);
      setNumRows(0);
    }
  }, [operationsList, operationsSearchText]);

  // Handle cell click to select operation
  const handleCellClick = useCallback((cell) => {
    const [col, row] = cell;
    if (row >= 0 && row < gridData.length) {
      const gridRow = gridData[row];
      if (gridRow && onOperationSelect) {
        onOperationSelect({ operation: gridRow.operation, longDesc: gridRow.LONG_DESC });
      }
    }
  }, [gridData, onOperationSelect]);

  return (
    <Card 
      size="small" 
      style={{ height: '100%' }} 
      styles={{ 
        body: { 
          padding: 0, 
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        } 
      }}
    >
      {/* Header */}
      <div style={{ 
        padding: '16px 20px', 
        borderBottom: '1px solid #f0f0f0',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Typography.Title level={4} style={{ margin: 0, color: 'white' }}>
              <PlayCircleOutlined style={{ marginRight: '8px' }} />
              Operations
            </Typography.Title>
            <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
              Click on a row to select operation
            </Typography.Text>
          </div>
          <Button 
            size="small" 
            icon={<ReloadOutlined />} 
            onClick={onRefresh}
            loading={loadingOperations}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white'
            }}
          >
            Refresh
          </Button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Input
          value={operationsSearchText}
          onChange={(e) => setOperationsSearchText(e.target.value)}
          placeholder="Quick search"
          allowClear
          style={{ width: 350, background: 'rgba(255,255,255,0.9)' }}
        />
      </div>
      
      {/* Operations Table */}
      <div style={{ 
        flex: 1, 
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)'
      }}>
        {loadingOperations ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '200px',
            flexDirection: 'column'
          }}>
            <Spin size="large" />
            <Typography.Text style={{ marginTop: '16px', color: '#666' }}>
              Loading operations...
            </Typography.Text>
          </div>
        ) : operationsList.length > 0 ? (
          <div style={{ height: '100%' }}>
            <OperationTable
              setSelection={setSelection}
              selection={selection}
              setShowSearch={setShowSearch}
              onCellClicked={handleCellClick}
              showSearch={showSearch}
              setEditedRows={setEditedRows}
              setOnSelectRow={setOnSelectRow}
              setOpenHelp={setOpenHelp}
              openHelp={openHelp}
              setGridData={setGridData}
              gridData={gridData}
              handleRestSheet={() => {}}
              numRows={numRows}
              handleRowAppend={() => {}}
              setCols={setCols}
              cols={cols}
              defaultCols={defaultCols}
              canEdit={false}
              onLoadMore={() => Promise.resolve([])}
            />
          </div>
        ) : (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '200px',
            flexDirection: 'column'
          }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <Typography.Text type="secondary" style={{ fontSize: '14px' }}>
                    No operations available
                  </Typography.Text>
                  <br />
                  <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                    Click refresh to reload
                  </Typography.Text>
                </div>
              }
            />
          </div>
        )}
      </div>

      {/* Footer Stats */}
      {operationsList.length > 0 && (
        <div style={{ 
          padding: '12px 20px', 
          borderTop: '1px solid #f0f0f0',
          background: '#fafafa',
          fontSize: '11px',
          color: '#8c8c8c',
          textAlign: 'center'
        }}>
          {operationsList.length} operation{operationsList.length !== 1 ? 's' : ''} available
          {selectedOperation && (
            <span style={{ marginLeft: '8px', color: '#1677ff' }}>
              • {selectedOperation.operation} selected
            </span>
          )}
        </div>
      )}
    </Card>
  );
};

export default OperationList;
