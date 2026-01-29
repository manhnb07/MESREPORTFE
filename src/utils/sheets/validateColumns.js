/**
 * Kiểm tra tính hợp lệ của dữ liệu theo các cột bắt buộc
 * @param {Array} data - Dữ liệu cần kiểm tra
 * @param {Array} columns - Danh sách tất cả các cột
 * @param {Array} requiredColumns - Danh sách các cột bắt buộc
 * @returns {boolean|string} true nếu hợp lệ, message lỗi nếu không hợp lệ
 */
export const validateCheckColumns = (data, columns, requiredColumns) => {
  if (!data || !Array.isArray(data)) {
    return 'Dữ liệu không hợp lệ';
  }

  if (!requiredColumns || !Array.isArray(requiredColumns)) {
    return true; // Không có cột bắt buộc nào
  }

  // Kiểm tra từng dòng dữ liệu
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    
    // Kiểm tra từng cột bắt buộc
    for (const requiredCol of requiredColumns) {
      const value = row[requiredCol];
      
      // Kiểm tra nếu giá trị rỗng hoặc undefined
      if (value === undefined || value === null || value === '') {
        return `Dòng ${i + 1}: Cột "${requiredCol}" không được để trống`;
      }
      
      // Kiểm tra nếu giá trị là chuỗi rỗng sau khi trim
      if (typeof value === 'string' && value.trim() === '') {
        return `Dòng ${i + 1}: Cột "${requiredCol}" không được để trống`;
      }
    }
  }

  return true;
};

/**
 * Kiểm tra tính hợp lệ của một dòng dữ liệu
 * @param {Object} row - Dòng dữ liệu cần kiểm tra
 * @param {Array} requiredColumns - Danh sách các cột bắt buộc
 * @param {number} rowIndex - Chỉ số dòng (để hiển thị trong thông báo lỗi)
 * @returns {boolean|string} true nếu hợp lệ, message lỗi nếu không hợp lệ
 */
export const validateRow = (row, requiredColumns, rowIndex = 0) => {
  if (!row || typeof row !== 'object') {
    return `Dòng ${rowIndex + 1}: Dữ liệu không hợp lệ`;
  }

  if (!requiredColumns || !Array.isArray(requiredColumns)) {
    return true;
  }

  for (const requiredCol of requiredColumns) {
    const value = row[requiredCol];
    
    if (value === undefined || value === null || value === '') {
      return `Dòng ${rowIndex + 1}: Cột "${requiredCol}" không được để trống`;
    }
    
    if (typeof value === 'string' && value.trim() === '') {
      return `Dòng ${rowIndex + 1}: Cột "${requiredCol}" không được để trống`;
    }
  }

  return true;
};

/**
 * Kiểm tra tính hợp lệ của một cột cụ thể
 * @param {any} value - Giá trị cần kiểm tra
 * @param {string} columnName - Tên cột
 * @param {number} rowIndex - Chỉ số dòng
 * @returns {boolean|string} true nếu hợp lệ, message lỗi nếu không hợp lệ
 */
export const validateColumnValue = (value, columnName, rowIndex = 0) => {
  if (value === undefined || value === null || value === '') {
    return `Dòng ${rowIndex + 1}: Cột "${columnName}" không được để trống`;
  }
  
  if (typeof value === 'string' && value.trim() === '') {
    return `Dòng ${rowIndex + 1}: Cột "${columnName}" không được để trống`;
  }

  return true;
};
