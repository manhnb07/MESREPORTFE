import React, { useState, useMemo, useEffect } from 'react';
import { Typography, Spin } from 'antd';
import { 
  LoadingOutlined, 
  ToolOutlined
} from '@ant-design/icons';
import TableSumJig from '../Table/TableSumJig';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';

const SumJig = ({ modelTest, fromDate, toDate, lotNumber, qrCode, equipmentId, gridData, loading }) => {
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [onSelectRow, setOnSelectRow] = useState(null);
  const [openHelp, setOpenHelp] = useState(false);

  // Default columns for Jig Information table
  const defaultCols = useMemo(() => [
    { title: 'JIG_ID', id: 'JIG_ID', kind: 'Text', readonly: true, width: 200, hasMenu: true, visible: true },
    { title: 'CH_1', id: 'CH_1', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_2', id: 'CH_2', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_3', id: 'CH_3', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_4', id: 'CH_4', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_5', id: 'CH_5', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_6', id: 'CH_6', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_7', id: 'CH_7', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_8', id: 'CH_8', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_9', id: 'CH_9', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_10', id: 'CH_10', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_11', id: 'CH_11', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_12', id: 'CH_12', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_13', id: 'CH_13', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_14', id: 'CH_14', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_15', id: 'CH_15', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_16', id: 'CH_16', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_17', id: 'CH_17', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_18', id: 'CH_18', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_19', id: 'CH_19', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'CH_20', id: 'CH_20', kind: 'Text', readonly: true, width: 60, hasMenu: true, visible: true },
    { title: 'TOTAL', id: 'TOTAL', kind: 'Text', readonly: true, width: 90, hasMenu: true, visible: true }
  ], []);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_SUM_JIG_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  const [tableData, setTableData] = useState([]);

  // Update tableData when gridData changes, normalize null -> 0, add TOTAL row
  useEffect(() => {
    const normalized = (gridData || []).map((row = {}) => {
      const normalizedRow = { ...row };
      let rowTotal = 0;
      for (let i = 1; i <= 20; i++) {
        const key = `CH_${i}`;
        const val = normalizedRow[key] == null ? 0 : normalizedRow[key];
        normalizedRow[key] = val;
        rowTotal += Number(val || 0);
      }
      normalizedRow.TOTAL = rowTotal;
      return normalizedRow;
    });

    // Compute grand total row
    const footer = { JIG_ID: 'TOTAL' };
    let grandTotal = 0;
    for (let i = 1; i <= 20; i++) {
      const key = `CH_${i}`;
      const colSum = normalized.reduce((sum, r) => sum + Number(r[key] || 0), 0);
      footer[key] = colSum;
      grandTotal += colSum;
    }
    footer.TOTAL = grandTotal;

    setTableData([...normalized, footer]);
  }, [gridData]);

  return (
    <div
      style={{
        height: 'calc(101vh - 280px)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >   
      {/* Table */}
      <div style={{ flex: 1, position: 'relative', padding: 0 }}>
        {loading && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(8px)',
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column'
          }}>
            <Spin indicator={<LoadingOutlined style={{ fontSize: 48, color: '#6366F1' }} spin />} />
            <span style={{ color: '#6366F1', fontWeight: 600, marginTop: 16 }}>
              Loading data...
            </span>
          </div>
        )}
        <TableSumJig
          setSelection={setSelection}
          selection={selection}
          setShowSearch={setShowSearch}
          onCellClicked={() => {}}
          showSearch={showSearch}
          setEditedRows={setEditedRows}
          setOnSelectRow={setOnSelectRow}
          setOpenHelp={setOpenHelp}
          openHelp={openHelp}
          setGridData={setTableData}
          gridData={tableData}
          handleRestSheet={() => setCols(defaultCols)}
          numRows={tableData.length}
          handleRowAppend={() => {}}
          setCols={setCols}
          cols={cols}
          defaultCols={defaultCols}
          canEdit={false}
          onLoadMore={null}
          hasMore={false}
          isLoadingMore={false}
        />
      </div>
    </div>
  );
};

export default SumJig;

