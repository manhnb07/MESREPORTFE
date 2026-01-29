import React from 'react';
import { SearchOutlined, ReloadOutlined, FileExcelOutlined } from '@ant-design/icons';

const CustomActionButtons = ({
  onSearch,
  onReset,
  onExport,
  searchLoading = false,
  exportDisabled = false,
  searchText = "Tìm",
  resetText = "Reset",
  exportText = "Xuất Excel",
  showSearch = true,
  showReset = true,
  showExport = true,
  searchDisabled = false,
  resetDisabled = false
}) => {
  return (
    <div className="flex items-center gap-1.5">
      {showSearch && (
        <button
          onClick={onSearch}
          disabled={searchLoading || searchDisabled}
          className="flex items-center gap-1 px-3 py-1 rounded text-white font-medium text-xs shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
            border: 'none',
            height: '28px',
            cursor: (searchLoading || searchDisabled) ? 'not-allowed' : 'pointer',
            opacity: (searchLoading || searchDisabled) ? 0.6 : 1
          }}
        >
          <span>{searchText}</span>
        </button>
      )}
      
      {showReset && (
        <button
          onClick={onReset}
          disabled={resetDisabled}
          className="flex items-center gap-1 px-3 py-1 rounded font-medium text-xs shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
            border: 'none',
            color: 'white',
            height: '28px',
            cursor: resetDisabled ? 'not-allowed' : 'pointer',
            opacity: resetDisabled ? 0.6 : 1
          }}
        >
          <span>{resetText}</span>
        </button>
      )}
      
      {showExport && (
        <button
          onClick={onExport}
          disabled={exportDisabled}
          className="flex items-center gap-1 px-3 py-1 rounded text-white font-medium text-xs shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)',
            border: 'none',
            height: '28px',
            cursor: exportDisabled ? 'not-allowed' : 'pointer',
            opacity: exportDisabled ? 0.6 : 1,
            boxShadow: exportDisabled ? 'none' : '0 4px 6px rgba(5, 150, 105, 0.3)'
          }}
        >
          <FileExcelOutlined style={{ fontSize: 14 }} />
          <span>{exportText}</span>
        </button>
      )}
    </div>
  );
};

export default CustomActionButtons; 