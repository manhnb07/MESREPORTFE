import React, { useState, useCallback, useMemo } from "react";
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import StatusTag from "./StatusTag";
import { 
  ClockCircleOutlined, 
  InfoCircleOutlined,
  FieldTimeOutlined,
  HistoryOutlined,
  FilterOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  SearchOutlined
} from "@ant-design/icons";

const QTimeTable = ({ data }) => {
  const cellProps = useExtraCells();
  const [hoverRow, setHoverRow] = useState(undefined);

  const onItemHovered = useCallback((args) => {
    const [_, row] = args.location;
    setHoverRow(args.kind !== 'cell' ? undefined : row);
  }, []);

  const columns = useMemo(() => [
    {
      title: "STT",
      id: "index",
      width: 60,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "STATUS",
      id: "QTIME_STATUS",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "LOT NUMBER",
      id: "LOT_NUMBER",
      width: 150,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "DEVICE",
      id: "DEVICE",
      width: 180,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "MODEL",
      id: "DEVICE_STYPE",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "FROM OPERATION",
      id: "FROM_OPERATION",
      width: 150,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "OPERATION",
      id: "OPERATION",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "TRANSACTION",
      id: "TRANSACTION",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "OPER OUT TIME",
      id: "OPER_OUT_TIME_DISPLAY",
      width: 150,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "MIN TIME",
      id: "MIN_TIME_DISPLAY",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "MAX TIME",
      id: "MAX_TIME_DISPLAY",
      width: 120,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "OPER IN MIN TIME",
      id: "OPER_IN_MIN_TIME_DISPLAY",
      width: 150,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "OPER IN MAX TIME",
      id: "OPER_IN_MAX_TIME_DISPLAY",
      width: 150,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "CURRENT TIME",
      id: "CURRENT_TIME",
      width: 180,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "START TIME",
      id: "START_TIME",
      width: 180,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "NOW HOUR",
      id: "SPEC_HOUR_DISPLAY",
      width: 100,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    },
    {
      title: "SPEC MINUTE",
      id: "SPEC_MINUTE_DISPLAY",
      width: 100,
      hasMenu: true,
      icon: "headerRowID",
      trailingRowOptions: { disabled: true }
    }
  ], []);

  const getData = useCallback(([col, row]) => {
    const item = data[row] || {};
    const column = columns[col];
    const columnKey = column?.id || '';
    const value = item[columnKey] || '';

    if (columnKey === 'index') {
      return {
        kind: GridCellKind.Text,
        data: String(row + 1),
        displayData: String(row + 1),
        readonly: true,
        allowOverlay: false,
        contentAlign: 'center'
      };
    }

    if (columnKey === 'QTIME_STATUS') {
      return {
        kind: GridCellKind.Custom,
        data: {
          kind: 'status',
          value: value
        },
        displayData: value,
        readonly: true,
        allowOverlay: true
      };
    }

    if (columnKey === 'LOT_NUMBER') {
      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: value,
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'blue'
      };
    }

    if (columnKey === 'CURRENT_TIME' || columnKey === 'START_TIME') {
      const formattedDate = value ? new Date(value).toLocaleString("vi-VN") : '-';
      return {
        kind: GridCellKind.Text,
        data: formattedDate,
        displayData: formattedDate,
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left'
      };
    }

    if (columnKey === 'OPER_OUT_TIME_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'red'
      };
    }

    if (columnKey === 'MIN_TIME_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'blue'
      };
    }

    if (columnKey === 'MAX_TIME_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'orange'
      };
    }

    if (columnKey === 'OPER_IN_MIN_TIME_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'green'
      };
    }

    if (columnKey === 'OPER_IN_MAX_TIME_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'purple'
      };
    }

    if (columnKey === 'SPEC_HOUR_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'indigo'
      };
    }

    if (columnKey === 'SPEC_MINUTE_DISPLAY') {
      return {
        kind: GridCellKind.Text,
        data: value || '-',
        displayData: value || '-',
        readonly: true,
        allowOverlay: true,
        contentAlign: 'left',
        style: 'teal'
      };
    }

    return {
      kind: GridCellKind.Text,
      data: value,
      displayData: value,
      readonly: true,
      allowOverlay: true,
      contentAlign: 'left'
    };
  }, [data, columns]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full h-full flex flex-col bg-white rounded-lg overflow-hidden">
        <div className="w-full h-full overflow-auto custom-scrollbar">
          <DataEditor
            {...cellProps}
            columns={columns}
            getCellContent={getData}
            rows={data.length}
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
            freezeColumns={3}
            getRowThemeOverride={(i) =>
              i === hoverRow
                ? {
                    bgCell: '#f8fafc',
                    bgCellMedium: '#f1f5f9'
                  }
                : i % 2 === 0
                  ? undefined
                  : {
                      bgCell: '#f8fafc'
                    }
            }
            overscrollY={0}
            overscrollX={0}
            smoothScrollY={true}
            smoothScrollX={true}
            onPaste={true}
            fillHandle={true}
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

  .modern-grid .gdg-cell[data-style="red"] {
    color: #ef4444;
  }

  .modern-grid .gdg-cell[data-style="blue"] {
    color: #3b82f6;
  }

  .modern-grid .gdg-cell[data-style="orange"] {
    color: #f97316;
  }

  .modern-grid .gdg-cell[data-style="green"] {
    color: #22c55e;
  }

  .modern-grid .gdg-cell[data-style="purple"] {
    color: #a855f7;
  }

  .modern-grid .gdg-cell[data-style="indigo"] {
    color: #6366f1;
  }

  .modern-grid .gdg-cell[data-style="teal"] {
    color: #14b8a6;
  }
`;

// Add styles to document
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);
