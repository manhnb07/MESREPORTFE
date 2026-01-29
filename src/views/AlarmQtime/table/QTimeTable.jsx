import React, { useState, useCallback, useRef, useMemo } from "react";
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';

const QTimeTable = ({ data }) => {
  const gridRef = useRef(null);
  const cellProps = useExtraCells();
  const [hoverRow, setHoverRow] = useState(undefined);

  // Memoize columns to prevent unnecessary re-renders
  const columns = useMemo(() => [
    {
      title: "STATUS",
      id: "QTIME_STATUS",
      width: 150,
      hasMenu: true,
      icon: "status",
      headerAlign: "left"
    },
    {
      title: "LOT NUMBER",
      id: "LOT_NUMBER",
      width: 150,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "DEVICE",
      id: "DEVICE",
      width: 200,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "MODEL",
      id: "DEVICE_STYPE",
      width: 120,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "FROM OPERATION",
      id: "FROM_OPERATION",
      width: 150,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "OPERATION",
      id: "OPERATION",
      width: 120,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "TRANSACTION",
      id: "TRANSACTION",
      width: 150,
      hasMenu: true,
      icon: "text",
      headerAlign: "right"
    },
    {
      title: "SPEC LIMITS",
      id: "SPEC_LIMITS",
      width: 150,
      hasMenu: true,
      icon: "time",
      headerAlign: "right"
    },
    {
      title: "ELAPSED TIME",
      id: "ELAPSED_TIME",
      width: 170,
      hasMenu: true,
      icon: "number",
      headerAlign: "right"
    },
    {
      title: "CURRENT TIME",
      id: "CURRENT_TIME",
      width: 180,
      hasMenu: true,
      icon: "time",
      headerAlign: "right"
    },
    {
      title: "START TIME",
      id: "START_TIME",
      width: 180,
      hasMenu: true,
      icon: "time",
      headerAlign: "right"
    }
  ], []);

  // Memoized status style getter
  const getStatusStyle = useCallback((status) => {
    const statusStyles = {
      "HOLD": {
        color: "#dc2626",
          fontWeight: "700",
          fontSize: "12px"
      },
      "ALERT_HOLD": {
        color: "#d97706",
          fontWeight: "700",
          fontSize: "12px"
      },
      "CHƯA OUT ĐƯỢC LOT": {
        color: "#7c3aed",
          fontWeight: "700",
          fontSize: "12px"
      },
      "OK": {
        color: "#16a34a",
          fontWeight: "700",
          fontSize: "12px"
      }
        };
    
    return statusStyles[status] || {
      color: "#4b5563",
          fontWeight: "500",
          fontSize: "12px"
        };
  }, []);

  // Memoized theme override getter
  const getThemeOverride = useCallback((status) => {
    const themeOverrides = {
      "HOLD": { textDark: "#dc2626" },
      "ALERT_HOLD": { textDark: "#d97706" },
      "CHƯA OUT ĐƯỢC LOT": { textDark: "#7c3aed" },
      "OK": { textDark: "#16a34a" }
    };
    
    return themeOverrides[status] || { textDark: "#4b5563" };
  }, []);

  // Optimized data getter with memoization
  const getData = useCallback(
    ([col, row]) => {
      const item = data[row] || {};
      const column = columns[col];
      const value = item[column.id] || '';

      // Handle status column with special styling
      if (column.id === 'QTIME_STATUS') {
        const themeOverride = getThemeOverride(value);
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

      // Handle spec limits column
      if (column.id === 'SPEC_LIMITS') {
        const specLimits = [
          item['OPER_OUT_TIME_DISPLAY'] || '-',
          item['MIN_TIME_DISPLAY'] || '-',
          item['MAX_TIME_DISPLAY'] || '-',
          item['OPER_IN_MIN_TIME_DISPLAY'] || '-',
          item['OPER_IN_MAX_TIME_DISPLAY'] || '-'
        ].join(' / ');
        
        return {
          kind: GridCellKind.Text,
          data: specLimits,
          displayData: specLimits,
          readonly: true,
          allowOverlay: true,
          contentAlign: 'left'
        };
      }

      // Handle elapsed time column
      if (column.id === 'ELAPSED_TIME') {
        const elapsedTime = [
          item['SPEC_HOUR_DISPLAY'] || '0',
          item['SPEC_MINUTE_DISPLAY'] || '0'
        ].join(' / ');
        
        return {
          kind: GridCellKind.Text,
          data: elapsedTime,
          displayData: elapsedTime,
          readonly: true,
          allowOverlay: true,
          contentAlign: 'left'
        };
      }

      // Handle time columns
      if (column.id.includes('TIME')) {
        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: value || '-',
          readonly: true,
          allowOverlay: true,
          contentAlign: 'left'
        };
      }

      // Default text cell
      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: String(value),
        readonly: true,
        allowOverlay: true
      };
    },
    [data, columns, getThemeOverride]
  );

  // Optimized hover handler
  const onItemHovered = useCallback((args) => {
    const [_, row] = args.location;
    setHoverRow(args.kind !== 'cell' ? undefined : row);
  }, []);

  // Memoized row theme override
  const getRowThemeOverride = useCallback((rowIndex) => {
    if (rowIndex === hoverRow) {
      return {
        bgCell: '#f8fafc',
        bgCellMedium: '#f1f5f9'
      };
    }
    
    return rowIndex % 2 === 0 ? undefined : {
      bgCell: '#f8fafc'
    };
  }, [hoverRow]);

  // Error boundary for data validation
  const validatedData = useMemo(() => {
    if (!Array.isArray(data)) {
      console.error('QTimeTable: Invalid data provided');
      return [];
    }
    return data;
  }, [data]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full h-full flex flex-col bg-white rounded-lg overflow-hidden">
        <div className="w-full h-full overflow-auto custom-scrollbar">
          <DataEditor
            {...cellProps}
            ref={gridRef}
            columns={columns}
            getCellContent={getData}
            rows={validatedData.length}
            rowMarkers="both"
            width="100%"
            height="100%"
            headerHeight={32}
            rowHeight={28}
            rowSelect="multi"
            getCellsForSelection={true}
            trailingRowOptions={{
              hint: ' ',
              sticky: true,
              tint: true
            }}
            freezeColumns={0}
            getRowThemeOverride={getRowThemeOverride}
            overscrollY={0}
            overscrollX={0}
            smoothScrollY={true}
            smoothScrollX={true}
            onItemHovered={onItemHovered}
            className="modern-grid"
          />
        </div>
      </div>
    </div>
  );
};

export default QTimeTable;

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
if (typeof document !== 'undefined') {
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);
}
