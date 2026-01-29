/**
 * Cập nhật danh sách các dòng đã chỉnh sửa
 * @param {Array} prevEditedRows - Danh sách các dòng đã chỉnh sửa trước đó
 * @param {Object} product - Dòng dữ liệu hiện tại
 * @param {Array} newData - Dữ liệu mới
 * @param {string} status - Trạng thái (tùy chọn)
 * @returns {Array} Danh sách các dòng đã chỉnh sửa sau khi cập nhật
 */
export const updateEditedRows = (prevEditedRows, product, newData, status = '') => {
  if (!prevEditedRows || !Array.isArray(prevEditedRows)) {
    prevEditedRows = [];
  }

  if (!product) {
    return prevEditedRows;
  }

  // Tìm index của dòng đã tồn tại trong editedRows
  const existingIndex = prevEditedRows.findIndex(
    (editedRow) => editedRow.rowIndex === product.rowIndex || editedRow.id === product.id
  );

  // Tạo object chứa thông tin dòng đã chỉnh sửa
  const updatedRowData = {
    rowIndex: product.rowIndex || 0,
    id: product.id,
    updatedRow: { ...product },
    status: status || product.Status || 'U',
    timestamp: new Date().toISOString()
  };

  if (existingIndex === -1) {
    // Thêm dòng mới vào danh sách
    return [...prevEditedRows, updatedRowData];
  } else {
    // Cập nhật dòng đã tồn tại
    const updatedEditedRows = [...prevEditedRows];
    updatedEditedRows[existingIndex] = {
      ...updatedEditedRows[existingIndex],
      ...updatedRowData
    };
    return updatedEditedRows;
  }
};

/**
 * Xóa một dòng khỏi danh sách các dòng đã chỉnh sửa
 * @param {Array} prevEditedRows - Danh sách các dòng đã chỉnh sửa
 * @param {number|string} rowId - ID hoặc index của dòng cần xóa
 * @returns {Array} Danh sách các dòng đã chỉnh sửa sau khi xóa
 */
export const removeEditedRow = (prevEditedRows, rowId) => {
  if (!prevEditedRows || !Array.isArray(prevEditedRows)) {
    return [];
  }

  return prevEditedRows.filter(
    (editedRow) => editedRow.rowIndex !== rowId && editedRow.id !== rowId
  );
};

/**
 * Lấy danh sách các dòng đã chỉnh sửa theo trạng thái
 * @param {Array} editedRows - Danh sách các dòng đã chỉnh sửa
 * @param {string} status - Trạng thái cần lọc ('A', 'U', 'D')
 * @returns {Array} Danh sách các dòng đã chỉnh sửa theo trạng thái
 */
export const getEditedRowsByStatus = (editedRows, status) => {
  if (!editedRows || !Array.isArray(editedRows)) {
    return [];
  }

  return editedRows.filter((editedRow) => editedRow.status === status);
};

/**
 * Kiểm tra xem một dòng có trong danh sách đã chỉnh sửa hay không
 * @param {Array} editedRows - Danh sách các dòng đã chỉnh sửa
 * @param {number|string} rowId - ID hoặc index của dòng cần kiểm tra
 * @returns {boolean} true nếu dòng đã được chỉnh sửa
 */
export const isRowEdited = (editedRows, rowId) => {
  if (!editedRows || !Array.isArray(editedRows)) {
    return false;
  }

  return editedRows.some(
    (editedRow) => editedRow.rowIndex === rowId || editedRow.id === rowId
  );
};

/**
 * Lấy thông tin chỉnh sửa của một dòng cụ thể
 * @param {Array} editedRows - Danh sách các dòng đã chỉnh sửa
 * @param {number|string} rowId - ID hoặc index của dòng cần lấy thông tin
 * @returns {Object|null} Thông tin chỉnh sửa của dòng hoặc null nếu không tìm thấy
 */
export const getEditedRowInfo = (editedRows, rowId) => {
  if (!editedRows || !Array.isArray(editedRows)) {
    return null;
  }

  return editedRows.find(
    (editedRow) => editedRow.rowIndex === rowId || editedRow.id === rowId
  ) || null;
};
