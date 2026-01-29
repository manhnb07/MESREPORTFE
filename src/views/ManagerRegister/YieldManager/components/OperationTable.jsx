import { useState, useCallback, useRef } from 'react';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useLayer } from 'react-laag';
import { message, Spin } from 'antd';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import useOnFill from 'utils/hooks/onFillHook';
import { loadFromLocalStorageSheet, saveToLocalStorageSheet } from 'utils/local-storage/column';
import ContextMenuWrapper from 'component/ContextMenu';

function  OperationTable({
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
  onLoadMore
}) {
  const gridRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const cellProps = useExtraCells();
  const onFill = useOnFill(setGridData, cols);
  const onSearchClose = useCallback(() => setShowSearch(false), []);
  const [showMenu, setShowMenu] = useState(null);
  const [hoverRow, setHoverRow] = useState(undefined);

  const getData = useCallback(
    ([col, row]) => {
      const person = gridData[row] || {};
      const column = cols[col];
      const columnKey = column?.id || '';
      const value = person[columnKey] ?? '';

      return {
        kind: GridCellKind.Text,
        data: value,
        copyData: String(value),
        displayData: String(value),
        readonly: column?.readonly || false,
        allowOverlay: true,
        hasMenu: column?.hasMenu || false
      };
    },
    [gridData, cols]
  );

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

  const updateHiddenColumns = (newHiddenColumns) => {
    setHiddenColumns((prevHidden) => {
      const newHidden = [...new Set([...prevHidden, ...newHiddenColumns])];
      saveToLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', newHidden);
      return newHidden;
    });
  };

  const [hiddenColumns, setHiddenColumns] = useState(() => {
    return loadFromLocalStorageSheet('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', []);
  });

  const updateVisibleColumns = (newVisibleColumns) => {
    setCols((prevCols) => {
      const newCols = [...new Set([...prevCols, ...newVisibleColumns])];
      const uniqueCols = newCols.filter((col, index, self) => index === self.findIndex((c) => c.id === col.id));
      saveToLocalStorageSheet('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST', uniqueCols);
      return uniqueCols;
    });
  };

  const handleReset = () => {
    setCols(defaultCols.filter((col) => col.visible));
    setHiddenColumns([]);
    localStorage.removeItem('S_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST');
    localStorage.removeItem('H_ERP_COLS_PAGE_IQC_OUTSOURCE_STATUS_LIST');
    setShowMenu(null);
  };

  const handleMenuClick = ({ key }) => {
    if (key === 'edit') message.info('Chỉnh sửa');
    if (key === 'delete') message.warning('Xoá');
  };

  const handleScroll = useCallback((e) => {
    if (!hasMore || isLoadingMore) return;
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop - clientHeight < 6000) {
      loadMoreData();
    }
  }, [hasMore, isLoadingMore]);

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
              width="100%"
              height="100%"
              headerHeight={30}
              rowHeight={28}
              rowSelect="multi"
              gridSelection={selection}
              onGridSelectionChange={setSelection}
              getCellsForSelection={true}
              freezeColumns={0}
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
              onCellClicked={onCellClicked}
              theme={{
                textDark: '#000000',
                // Header styling
                bgHeader: '#F5F3FF',
                bgHeaderHasFocus: '#E9D8FD',
                bgHeaderHovered: '#FAF5FF',
                textHeader: '#6B46C1',
                fgIconHeader: '#F5F3FF',
                borderColor: '#E9D5FF',
                baseFontStyle: '500 14px'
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
    </div>
  );
}

export default OperationTable;


