import React, { useState, useRef, useEffect } from 'react';

const FilterIcon = ({ onFilter }) => {
  const [showFilter, setShowFilter] = useState(false);
  const [filterValue, setFilterValue] = useState('');
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilter(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFilter = () => {
    onFilter(filterValue);
    setShowFilter(false);
  };

  return (
    <div className="relative" ref={filterRef}>
      <button
        onClick={() => setShowFilter(!showFilter)}
        className="p-1 text-gray-400 hover:text-blue-500 transition-colors duration-200"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
      </button>

      {showFilter && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 border border-gray-100">
          <div className="p-2">
            <input
              type="text"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              placeholder="Nhập giá trị lọc..."
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => {
                  setFilterValue('');
                  onFilter('');
                  setShowFilter(false);
                }}
                className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors duration-200"
              >
                Xóa
              </button>
              <button
                onClick={handleFilter}
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
              >
                Lọc
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterIcon; 