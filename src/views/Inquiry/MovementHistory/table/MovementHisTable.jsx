import { useState, useCallback, useRef } from 'react';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useLayer } from 'react-laag';
import { message, Spin } from 'antd';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import dayjs from 'dayjs';
import useOnFill from 'utils/hooks/onFillHook';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import ContextMenuWrapper from 'component/ContextMenu';

function MovementHisTable({
  setSelection,
  selection,
  onRowSelected,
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
  onCellEdited
}) {
  const gridRef = useRef(null);
  const [internalSelection, setInternalSelection] = useState(undefined);
  const [open, setOpen] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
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

  // console.log('gridData', gridData);
  const getData = useCallback(
    ([col, row]) => {
      const person = gridData[row] || {};
      const isDeviceSummary = person.IS_DEVICE_SUMMARY === true;
      const isOperationPrevSummary = person.IS_OPERATION_PREV_SUMMARY === true;
      const isGrandTotal = person.IS_GRAND_TOTAL === true;
      
      const column = cols[col];
      const columnKey = column?.id || '';
      let value = person[columnKey] ?? '';
      // REMARK column only shows data from ASFC_LOT_STATUS_REMARK_REMARK table via GET_REMARK()
      // No fallback to USER_COMMENT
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

      const numericColumnsAll = new Set([
        'QTY1','LOT_QTY1','LOT_QTY2','LOT_QTY3','LOT_QTY4','LOT_COUNT','CREATION_QTY','QTY1_OLD','QTY1_NEW','LOSS_QTY1','OPER_SAMPLE_LOSS','SAMPLE_LOSS','BONUS_QTY','QTY2_OLD','QTY2_NEW','LBR_QTY1','LBR_QTY2','YIELD','CUM_YIELD','TOTAL_YIELD'
      ]);
      const isNumeric = numericColumnsAll.has(columnKey);
      const normalizedValue = (value === '' || value === null || value === undefined) && isNumeric ? 0 : value;

      const baseCell = {
        kind: GridCellKind.Text,
        data: normalizedValue,
        copyData: String(normalizedValue),
        displayData: String(normalizedValue),
        readonly: column?.readonly || false,
        allowOverlay: true,
        boundingBox: boundingBox,
        hasMenu: column?.hasMenu || false
      };

      // Special styling for REMARK column - make it stand out
      if (columnKey === 'REMARK' && !isSummary && !isOperationSummary) {
        // Add visual distinction with background color
        baseCell.themeOverride = {
          bgCell: value ? '#fff9e6' : '#fffbf0', // Light yellow background
          bgCellMedium: value ? '#fff3cd' : '#fffbf0', // Darker on hover
          textDark: value ? '#856404' : '#cccccc', // Darker text if has value
          textMedium: '#856404',
          borderColor: '#ffc107', // Yellow border accent
          accentColor: '#ffc107'
        };
        // Make text bold if REMARK has value
        if (value) {
          baseCell.displayData = String(value);
        }
      }

      // Special formatting for summary rows
      if (isDeviceSummary || isOperationPrevSummary || isGrandTotal) {
        // Format numbers with thousands separator for numeric columns
        const numericColumns = ['QTY1', 'LOT_QTY1', 'LOT_QTY2', 'LOT_QTY3', 'LOT_QTY4', 
                                'LOT_COUNT', 'CREATION_QTY', 'QTY1_OLD', 'QTY1_NEW', 'LOSS_QTY1', 
                                'OPER_SAMPLE_LOSS', 'SAMPLE_LOSS', 'BONUS_QTY', 'QTY2_OLD', 'QTY2_NEW', 
                                'LBR_QTY1', 'LBR_QTY2'];
        if (numericColumns.includes(columnKey) && normalizedValue !== '' && normalizedValue !== null && !isNaN(normalizedValue)) {
          baseCell.displayData = new Intl.NumberFormat('en-US').format(Number(normalizedValue));
          baseCell.contentAlign = 'right';
        }
        // Format percentage columns (YIELD, CUM_YIELD, TOTAL_YIELD)
        const percentageColumns = ['YIELD', 'CUM_YIELD', 'TOTAL_YIELD'];
        if (percentageColumns.includes(columnKey) && normalizedValue !== '' && normalizedValue !== null && !isNaN(normalizedValue)) {
          baseCell.displayData = Number(normalizedValue).toFixed(2) + '%';
          baseCell.contentAlign = 'right';
        }
      }

      return baseCell;
    },
    [gridData, cols]
  );

  const onKeyUp = useCallback(
    (event) => {
      if (event.key === 'Enter') {
        // console.log('Enter pressed');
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
    // Load more when user scrolls to bottom (with 100px threshold)
    if (scrollHeight - scrollTop - clientHeight < 6000) {
      loadMoreData();
    }
  }, [hasMore, isLoadingMore]);

  // Function to load more data
  const loadMoreData = useCallback(async () => {
    if (!hasMore || isLoadingMore) return;

    try {
      setIsLoadingMore(true);
      if (onLoadMore) {
        const newData = await onLoadMore();
        if (!newData || newData.length === 0) {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error('Error loading more data:', error);
      message.error('Failed to load more data');
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, onLoadMore]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <style>
        {`
          /* Highlight REMARK column */
          .dvn-cell[data-column-id="REMARK"] {
            background-color:rgb(132, 112, 223) !important;
            border-left: 2px solidrgb(161, 39, 145) !important;
            font-weight: 500;
          }
          .dvn-cell[data-column-id="REMARK"]:hover {
            background-color:rgb(189, 120, 235) !important;
          }
          .dvn-cell[data-column-id="REMARK"][data-empty="true"] {
            background-color:rgb(165, 82, 229) !important;
            color:rgb(182, 95, 248);
          }
        `}
      </style>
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
              rowMarkers="both"
              groupHeaderHeight={24}
              width="100%"
              height="100%"
              headerHeight={30}
              rowHeight={(index) => {
                const row = gridData[index] || {};
                if (row.IS_GRAND_TOTAL) return 40;
                if (row.IS_DEVICE_SUMMARY) return 32;
                if (row.IS_OPERATION_PREV_SUMMARY) return 32;
                return 28;
              }}
              rowSelect="multi"
              gridSelection={selection ?? internalSelection}
              onGridSelectionChange={(sel) => {
                try {
                  setInternalSelection(sel);
                  if (typeof setSelection === 'function') setSelection(sel);
                  const cell = sel?.current?.cell;
                  const rowIndex = Array.isArray(cell) ? cell[1] : undefined;
                  if (typeof onRowSelected === 'function' && rowIndex !== undefined) {
                    onRowSelected(rowIndex);
                  }
                } catch {}
              }}
              getCellsForSelection={true}
              // trailingRowOptions={{
              //   hint: ' ',
              //   sticky: true,
              //   tint: true
              // }}
              freezeColumns={0}
              getRowThemeOverride={(i) => {
                const row = gridData[i] || {};
                if (row.IS_GRAND_TOTAL) {
                  // Dark blue theme for Grand Total - most prominent
                  return {
                    bgCell: '#004BA0',
                    bgCellMedium: '#1565c0',
                    bgHeader: '#B0BEC5',
                    bgHeaderHasFocus: '#1565c0',
                    borderColor: '#0d47a1',
                    textDark: '#FFA726',
                    textMedium: '#B0BEC5',
                    textLight: '#1976d2',
                    textHeader: '#1976d2',
                    textHeaderSelected: '#1976d2',
                    accentColor: '#1976d2',
                    accentFg: '#1976d2',
                    accentLight: '#e3f2fd'
                  };
                }
                if (row.IS_OPERATION_PREV_SUMMARY) {
                  // Purple theme for OPERATION_PREV totals
                  return {
                    bgCell: '#f3e5f5',
                    bgCellMedium: '#e1bee7',
                    bgHeader: '#f3e5f5',
                    bgHeaderHasFocus: '#e1bee7',
                    borderColor: '#9c27b0',
                    textDark: '#4a148c',
                    textMedium: '#6a1b9a',
                    textLight: '#7b1fa2',
                    textHeader: '#4a148c',
                    textHeaderSelected: '#4a148c',
                    accentColor: '#9c27b0',
                    accentFg: '#ffffff',
                    accentLight: '#fce4ec'
                  };
                }
                if (row.IS_DEVICE_SUMMARY) {
                  // Green theme for DEVICE_OLD totals
                  return {
                    bgCell: '#e8f5e9',
                    bgCellMedium: '#c8e6c9',
                    bgHeader: '#e8f5e9',
                    bgHeaderHasFocus: '#c8e6c9',
                    borderColor: '#4caf50',
                    textDark: '#1b5e20',
                    textMedium: '#2e7d32',
                    textLight: '#388e3c',
                    textHeader: '#1b5e20',
                    textHeaderSelected: '#1b5e20',
                    accentColor: '#4caf50',
                    accentFg: '#ffffff',
                    accentLight: '#f1f8e9'
                  };
                }
                if (i === hoverRow) {
                  return { bgCell: '#f7f7f7', bgCellMedium: '#f0f0f0' };
                }
                return i % 2 === 0 ? undefined : { bgCell: '#FBFBFB' };
              }}
              overscrollY={0}
              overscrollX={0}
              smoothScrollY={true}
              smoothScrollX={true}
              onPaste={true}
              fillHandle={true}
              onRowAppended={() => handleRowAppend(1)}
              onCellEdited={onCellEdited}
              onColumnResize={onColumnResize}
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
    </div>
  );
}

export default MovementHisTable;


