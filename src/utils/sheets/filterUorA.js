/**
 * Lọc và chọn các cột dữ liệu theo trạng thái
 * @param {Array} gridData - Dữ liệu bảng
 * @param {Array} columns - Danh sách cột
 * @param {string} status - Trạng thái cần lọc ('U' hoặc 'A')
 * @returns {Array} Dữ liệu đã được lọc theo trạng thái
 */
export const filterAndSelectColumns = (gridData, columns, status) => {
  if (!gridData || !Array.isArray(gridData)) {
    return [];
  }

  // Lọc dữ liệu theo trạng thái
  const filteredData = gridData.filter(item => {
    // Kiểm tra nếu item có trường Status
    if (item.Status) {
      return item.Status === status;
    }
    
    // Kiểm tra các trường khác có thể chứa trạng thái
    const statusFields = ['status', 'Status', 'STATE', 'state'];
    for (const field of statusFields) {
      if (item[field] === status) {
        return true;
      }
    }
    
    return false;
  });

  // Chọn các cột được chỉ định
  if (columns && Array.isArray(columns)) {
    return filteredData.map(item => {
      const selectedItem = {};
      columns.forEach(col => {
        if (typeof col === 'string') {
          selectedItem[col] = item[col];
        } else if (col.id) {
          selectedItem[col.id] = item[col.id];
        }
      });
      return selectedItem;
    });
  }

  return filteredData;
};

/**
 * Lọc dữ liệu theo trạng thái U (Updated)
 * @param {Array} gridData - Dữ liệu bảng
 * @param {Array} columns - Danh sách cột
 * @returns {Array} Dữ liệu có trạng thái U
 */
export const filterUpdatedData = (gridData, columns) => {
  return filterAndSelectColumns(gridData, columns, 'U');
};

/**
 * Lọc dữ liệu theo trạng thái A (Added)
 * @param {Array} gridData - Dữ liệu bảng
 * @param {Array} columns - Danh sách cột
 * @returns {Array} Dữ liệu có trạng thái A
 */
export const filterAddedData = (gridData, columns) => {
  return filterAndSelectColumns(gridData, columns, 'A');
};
