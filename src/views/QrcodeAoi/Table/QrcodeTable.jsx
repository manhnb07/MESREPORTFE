import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { DeleteOutlined, EditOutlined, TableOutlined } from '@ant-design/icons';
import { useLayer } from 'react-laag';
// import LayoutMenuSheet from '../../sheet/jsx/layoutMenu'
// import LayoutStatusMenuSheet from '../../sheet/jsx/layoutStatusMenu'
import { Drawer, Checkbox, message, Pagination, Spin } from 'antd';

// import ModalHelpRootMenu from '../../modal/system/modalHelpRootMenu'
// import { updateEditedRows } from '../../sheet/js/updateEditedRows'
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
// import { AsyncDropdownCellRenderer } from '../../sheet/cells/AsyncDropdownCellRenderer'
// import LayoutStatusMenuSheetNew from '../../sheet/jsx/layoutStatusMenuNew'
import dayjs from 'dayjs';
import useOnFill from 'utils/hooks/onFillHook';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { resetColumn } from 'utils/local-storage/reset-column';
import ContextMenuWrapper from 'component/ContextMenu';
import { DeleteOutline, EditOffRounded } from '@mui/icons-material';
import BcrDetailModal from './BcrDetailModal';

function QrcodeTable({
  setSelection,
  selection,
  setShowSearch,
  onCellClicked,
  showSearch,
  setEditedRows,
  setOnSelectRow,
  setOpenHelp,
  openHelp,
  setGridData,
  gridData,
  handleRestSheet,
  numRows,
  handleRowAppend,
  setCols,
  cols,
  defaultCols,
  canEdit,
  onLoadMore,
  hasMore,
  isLoadingMore
}) {
  const gridRef = useRef(null);
  const [open, setOpen] = useState(false);
  const cellProps = useExtraCells();
  const onFill = useOnFill(setGridData, cols);
  const onSearchClose = useCallback(() => setShowSearch(false), []);
  const [showMenu, setShowMenu] = useState(null);
  const [isCell, setIsCell] = useState(null);
  const formatDate = (date) => (date ? dayjs(date).format('YYYY-MM-DD') : '');

  const [hiddenColumns, setHiddenColumns] = useState(() => {
    return loadFromLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', []);
  });

  const [typeSearch, setTypeSearch] = useState('');
  const [keySearchText, setKeySearchText] = useState('');
  const [hoverRow, setHoverRow] = useState(undefined);

  const onItemHovered = useCallback((args) => {
    const [_, row] = args.location;
    setHoverRow(args.kind !== 'cell' ? undefined : row);
  }, []);

  const onHeaderMenuClick = useCallback((col, bounds) => {
    if (cols[col]?.id === 'Status') {
      setShowMenu({
        col,
        bounds,
        menuType: 'statusMenu'
      });
    } else {
      setShowMenu({
        col,
        bounds,
        menuType: 'defaultMenu'
      });
    }
  }, []);

  const [dataSearch, setDataSearch] = useState([]);
  const columnNames = [
    'AssetName',
    'UnitName',
    'SMStatusName',
    'DeptName',
    'ItemClassSName',
    'VatKindName',
    'VatTypeName',
    'MrpKind',
    'OutKind',
    'ProdMethod',
    'ProdSpec',
    'PurKind',
    'PurProdType',
    'SMInOutKindName',
    'SMLimitTermKindName',
    'SMABCName',
    'EmpName',
    'PurCustName'
  ];

  const [keybindings, setKeybindings] = useState({
    downFill: true,
    rightFill: true,
    selectColumn: false
  });

  const getData = useCallback(
    ([col, row]) => {
      const person = gridData[row] || {};
      
      const column = cols[col];
      const columnKey = column?.id || '';
      const value = person[columnKey] || '';
      const boundingBox = document.body.getBoundingClientRect();

      const cellConfig = {};

      if (cellConfig[columnKey]) {
        return {
          kind: GridCellKind.Custom,
          allowOverlay: true,
          copyData: String(value),
          data: {
            kind: cellConfig[columnKey].kind,
            allowedValues: cellConfig[columnKey].allowedValues,
            value: value,
            boundingBox: boundingBox
          },
          displayData: String(value),
          readonly: column?.readonly || false,
          hasMenu: column?.hasMenu || false
        };
      }

      if (columnKey === 'RESULT') {
        let themeOverride = undefined;
        switch (value) {
          case "OK":
            themeOverride = {
              textDark: "#16a34a", // Green
              bgCell: "#dcfce7", // Light green background
              bgCellMedium: "#bbf7d0", // Medium green background
              fontWeight: "700", // Bold text
              fontSize: "12px" // Slightly larger font
            };
            break;
          case "NG":
            themeOverride = {
              textDark: "#dc2626", // Red
              bgCell: "#fee2e2", // Light red background
              bgCellMedium: "#fecaca", // Medium red background
              fontWeight: "700", // Bold text
              fontSize: "12px" // Slightly larger font
            };
            break;
          default:
            themeOverride = {
              textDark: "#4b5563", // Gray
              bgCell: "#f3f4f6", // Light gray background
              bgCellMedium: "#e5e7eb", // Medium gray background
              fontWeight: "500", // Medium text
              fontSize: "12px" // Slightly larger font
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

      if (columnKey === 'PassedQty' || columnKey === 'RejectQty' || columnKey === 'QCQty') {
        return {
          kind: GridCellKind.Number,
          data: value,
          displayData: new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 5,
            maximumFractionDigits: 5
          }).format(value),
          readonly: column?.readonly || false,
          contentAlign: 'right',
          allowOverlay: true,
          hasMenu: column?.hasMenu || false
        };
      }

      if (columnKey === 'BadRate') {
        return {
          kind: GridCellKind.Number,
          data: value,
          displayData: new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }).format(value),
          readonly: column?.readonly || false,
          contentAlign: 'right',
          allowOverlay: true,
          hasMenu: column?.hasMenu || false
        };
      }

      if (columnKey === 'TestEndDate' || columnKey === 'QCDate' || columnKey === 'DelvDate') {
        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: formatDate(value) || '',
          readonly: true,
          allowOverlay: true,
          hasMenu: false
        };
      }

      if (
        columnKey === 'IsBatchProcess' ||
        columnKey === 'IsMultiEqp' ||
        columnKey === 'IsRequestQa' ||
        columnKey === 'IsChangeRoute' ||
        columnKey === 'IsStock' ||
        columnKey === 'IsCheckMaterial' ||
        columnKey === 'IsUseStep'
      ) {
        const booleanValue = value === 1 || value === '1' ? true : value === 0 || value === '0' ? false : Boolean(value);
        return {
          kind: GridCellKind.Boolean,
          data: booleanValue,
          allowOverlay: true,
          hasMenu: column?.hasMenu || false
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

  const onKeyUp = useCallback(
    (event) => {
      if (event.key === 'Enter') {
      }
    },
    [cols, gridData]
  );

  // const onCellEdited = useCallback(
  //   async (cell, newValue) => {
  //     if (canEdit === false) {
  //       message.warning('Bạn không có quyền chỉnh sửa dữ liệu');
  //       return;
  //     }

  //     if (
  //       newValue.kind !== GridCellKind.Text &&
  //       newValue.kind !== GridCellKind.Custom &&
  //       newValue.kind !== GridCellKind.Boolean &&
  //       newValue.kind !== GridCellKind.Number
  //     ) {
  //       return;
  //     }

  //     const indexes = resetColumn(cols);
  //     const [col, row] = cell;
  //     const key = indexes[col];

  //     if (
  //       key === 'AssetSeq' ||
  //       key === 'UnitSeq' ||
  //       key === 'SMStatus' ||
  //       key === 'ItemClassLName' ||
  //       key === 'ItemClassMName' ||
  //       key === 'SMVatKind' ||
  //       key === 'SMVatType' ||
  //       key === 'SMMrpKind' ||
  //       key === 'SMOutKind' ||
  //       key === 'SMProdMethod' ||
  //       key === 'SMPurKind' ||
  //       key === 'SMPurProdType' ||
  //       key === 'SMInOutKind' ||
  //       key === 'SMLimitTermKind' ||
  //       key === 'SMABC' ||
  //       key === 'DeptSeq' ||
  //       key === 'EmpSeq' ||
  //       key === 'EmpID' ||
  //       key === 'PurCustSeq'
  //     ) {
  //       return;
  //     }

  //     // Xử lý các trường hợp khác
  //     setGridData((prevData) => {
  //       const updatedData = [...prevData];
  //       if (!updatedData[row]) updatedData[row] = {};

  //       const currentStatus = updatedData[row]['Status'] || '';
  //       updatedData[row][key] = newValue.data;
  //       updatedData[row]['Status'] = currentStatus === 'A' ? 'A' : 'U';

  //       setEditedRows((prevEditedRows) => {
  //         const existingIndex = prevEditedRows.findIndex((editedRow) => editedRow.rowIndex === row);

  //         const updatedRowData = {
  //           rowIndex: row,
  //           updatedRow: updatedData[row],
  //           status: currentStatus === 'A' ? 'A' : 'U'
  //         };

  //         if (existingIndex === -1) {
  //           return [...prevEditedRows, updatedRowData];
  //         } else {
  //           const updatedEditedRows = [...prevEditedRows];
  //           updatedEditedRows[existingIndex] = updatedRowData;
  //           return updatedEditedRows;
  //         }
  //       });

  //       return updatedData;
  //     });
  //   },
  //   [canEdit, cols, gridData]
  // );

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
        setCols(newCols);
      }
    },
    [cols]
  );

  const { renderLayer, layerProps } = useLayer({
    isOpen: showMenu !== null,
    triggerOffset: 4,
    onOutsideClick: () => setShowMenu(null),
    trigger: {
      getBounds: () => ({
        bottom: (showMenu?.bounds.y ?? 0) + (showMenu?.bounds.height ?? 0),
        height: showMenu?.bounds.height ?? 0,
        left: showMenu?.bounds.x ?? 0,
        right: (showMenu?.bounds.x ?? 0) + (showMenu?.bounds.width ?? 0),
        top: showMenu?.bounds.y ?? 0,
        width: showMenu?.bounds.width ?? 0
      })
    },
    placement: 'bottom-start',
    auto: true,
    possiblePlacements: ['bottom-start', 'bottom-end']
  });

  /* TOOLLS */
  const handleSort = (columnId, direction) => {
    setGridData((prevData) => {
      const rowsWithStatusA = prevData.filter((row) => row.Status === 'A');
      const rowsWithoutStatusA = prevData.filter((row) => row.Status !== 'A');

      const sortedData = rowsWithoutStatusA.sort((a, b) => {
        if (a[columnId] < b[columnId]) return direction === 'asc' ? -1 : 1;
        if (a[columnId] > b[columnId]) return direction === 'asc' ? 1 : -1;
        return 0;
      });

      return [...sortedData, ...rowsWithStatusA];
    });
    setShowMenu(null);
  };
  const updateHiddenColumns = (newHiddenColumns) => {
    setHiddenColumns((prevHidden) => {
      const newHidden = [...new Set([...prevHidden, ...newHiddenColumns])];
      saveToLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newHidden);
      return newHidden;
    });
  };

  const updateVisibleColumns = (newVisibleColumns) => {
    setCols((prevCols) => {
      const newCols = [...new Set([...prevCols, ...newVisibleColumns])];
      const uniqueCols = newCols.filter((col, index, self) => index === self.findIndex((c) => c.id === col.id));
      saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', uniqueCols);
      return uniqueCols;
    });
  };
  // Hàm ẩn cột
  const handleHideColumn = (colIndex) => {
    const columnId = cols[colIndex]?.id;
    if (cols.length > 1) {
      updateHiddenColumns([columnId]);
      setCols((prevCols) => {
        const newCols = prevCols.filter((_, idx) => idx !== colIndex);
        const uniqueCols = newCols.filter((col, index, self) => index === self.findIndex((c) => c.id === col.id));
        saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', uniqueCols);
        return uniqueCols;
      });
      setShowMenu(null);
    }
  };
  // Hàm rEST LẤY LẠI CỘT DỮ LIỆU

  const handleReset = () => {
    setCols(defaultCols.filter((col) => col.visible));
    setHiddenColumns([]);
    localStorage.removeItem('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST');
    localStorage.removeItem('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST');
    setShowMenu(null);
  };

  const onColumnMoved = useCallback((startIndex, endIndex) => {
    setCols((prevCols) => {
      const updatedCols = [...prevCols];
      const [movedColumn] = updatedCols.splice(startIndex, 1);
      updatedCols.splice(endIndex, 0, movedColumn);
      saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', updatedCols);
      return updatedCols;
    });
  }, []);

  const showDrawer = () => {
    const invisibleCols = defaultCols.filter((col) => col.visible === false).map((col) => col.id);
    const currentVisibleCols = loadFromLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', []).map((col) => col.id);
    const newInvisibleCols = invisibleCols.filter((col) => !currentVisibleCols.includes(col));
    updateHiddenColumns(newInvisibleCols);
    updateVisibleColumns(defaultCols.filter((col) => col.visible && !hiddenColumns.includes(col.id)));
    setOpen(true);
    setShowMenu(null);
  };
  const onClose = () => {
    setOpen(false);
  };

  const handleCheckboxChange = (columnId, isChecked) => {
    if (isChecked) {
      const restoredColumn = defaultCols.find((col) => col.id === columnId);
      setCols((prevCols) => {
        const newCols = [...prevCols, restoredColumn];
        saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newCols);
        return newCols;
      });
      setHiddenColumns((prevHidden) => {
        const newHidden = prevHidden.filter((id) => id !== columnId);
        saveToLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newHidden);
        return newHidden;
      });
    } else {
      setCols((prevCols) => {
        const newCols = prevCols.filter((col) => col.id !== columnId);
        saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newCols);
        return newCols;
      });
      setHiddenColumns((prevHidden) => {
        const newHidden = [...prevHidden, columnId];
        saveToLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newHidden);
        return newHidden;
      });
    }
  };
  const handleMenuClick = ({ key }) => {
    if (key === 'edit') message.info('Chỉnh sửa');
    if (key === 'delete') message.warning('Xoá');
  };

  // Add scroll event handler
  const handleScroll = useCallback((e) => {
    if (!hasMore || isLoadingMore) return;

    const { scrollTop, scrollHeight, clientHeight } = e.target;
    // Load more when user scrolls to bottom (with 2000px threshold for better performance)
    if (scrollHeight - scrollTop - clientHeight < 2000) {
      onLoadMore();
    }
  }, [hasMore, isLoadingMore, onLoadMore]);

  const [selectedRow, setSelectedRow] = useState(null);
  const [showBcrModal, setShowBcrModal] = useState(false);

  const handleCellClick = useCallback((cell, event) => {
    const [col, row] = cell;
    const rowData = gridData[row];
    if (rowData) {
      setSelectedRow(rowData);
      setShowBcrModal(true);
    }
  }, [gridData]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full h-full flex flex-col bg-white rounded-lg overflow-hidden">
        <ContextMenuWrapper
          menuItems={[]}
          onMenuClick={handleMenuClick}
        >
          <div 
            className="w-full h-full overflow-auto custom-scrollbar"
            onScroll={handleScroll}
          >
            <DataEditor
              {...cellProps}
              ref={gridRef}
              columns={cols}
              getCellContent={getData}
              onFill={onFill}
              rows={numRows}
              showSearch={showSearch}
              onSearchClose={onSearchClose}
              rowMarkers="number"
              width="100%"
              height="100%"
              headerHeight={30}
              rowHeight={31}
              rowSelect="multi"
              gridSelection={selection}
              onGridSelectionChange={setSelection}
              getCellsForSelection={true}
              freezeColumns={0}
              onCellClicked={handleCellClick}
              getRowThemeOverride={(i) =>
                i === hoverRow
                  ? {
                      bgCell: '#f7f7f7',
                      bgCellMedium: '#f0f0f0'
                    }
                  : i % 2 === 0
                    ? undefined
                    : {
                        bgCell: '#FBFBFB'
                      }
              }
              overscrollY={0}
              overscrollX={0}
              smoothScrollY={true}
              smoothScrollX={true}
              onPaste={true}
              fillHandle={true}
              onRowAppended={() => handleRowAppend(1)}
              onColumnResize={onColumnResize}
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
            {isLoadingMore && (
              <div className="flex justify-center items-center py-2 bg-white border-t border-gray-100">
                <Spin size="small" />
                <span className="ml-2 text-xs text-gray-600">Loading more data...</span>
              </div>
            )}
          </div>
        </ContextMenuWrapper>
      </div>

      <BcrDetailModal
        visible={showBcrModal}
        onClose={() => setShowBcrModal(false)}
        data={selectedRow}
        loading={false}
      />
    </div>
  );
}

export default QrcodeTable;

// Add custom styles
const styles = `
  .modern-grid .gdg-header {
    background: #f8fafc;
    color: #1e293b;
    font-weight: 500;
    font-size: 11px;
    border-bottom: 1px solid #e2e8f0;
  }

  .modern-grid .gdg-cell {
    padding: 6px 8px;
    font-size: 11px;
    border-bottom: 1px solid #e2e8f0;
  }

  .modern-grid .gdg-cell:hover {
    background: #f1f5f9;
  }

  .modern-grid .gdg-selected {
    background: #e0f2fe !important;
  }

  .modern-grid .gdg-selected:hover {
    background: #bae6fd !important;
  }

  .modern-grid .gdg-header-menu {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    box-shadow: 0 2px 4px -1px rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  }

  .modern-grid .gdg-header-menu-item {
    padding: 6px 8px;
    font-size: 11px;
    color: #1e293b;
  }

  .modern-grid .gdg-header-menu-item:hover {
    background: #f1f5f9;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

// Add styles to document
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);
