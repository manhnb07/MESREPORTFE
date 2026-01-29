import React, { useState } from 'react';
import RolesTable from './RolesTable';

const RoleMenuMaster = ({
  defaultCols,
  gridData,
  setGridData,
  cols,
  setCols,
  numRows,
  setNumRows,
  handleRowAppendRoles,
  setEditedRowsRoles,
  onCellClicked,
  onPressEnter,
  selection,
  setSelection
}) => {
  const [checkPageA, setCheckPageA] = useState(false);
  const [current, setCurrent] = useState('1');

  return (
    <div className="bg-slate-50 h-full rounded-md overflow-hidden">
      <div className="bg-slate-50 rounded-md h-full">
        <div className="w-full h-full">
          <RolesTable
            defaultCols={defaultCols}
            gridData={gridData}
            setGridData={setGridData}
            cols={cols}
            setCols={setCols}
            numRows={numRows}
            setNumRows={setNumRows}
            handleRowAppend={handleRowAppendRoles}
            setEditedRows={setEditedRowsRoles}
            onCellClicked={onCellClicked}
            onPressEnter={onPressEnter}
            selection={selection}
            setSelection={setSelection}
          />
        </div>
      </div>
    </div>
  );
};

export default RoleMenuMaster;