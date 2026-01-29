import axios from 'axios';
import { HOST_API_SERVER } from '../config';

/**
 * Tìm kiếm menu theo roleCode
 * @param {Object} data - Dữ liệu tìm kiếm
 * @param {string} data.roleCode - Mã vai trò
 * @param {number} data.page - Trang hiện tại
 * @param {number} data.size - Kích thước trang
 * @returns {Promise<Object>} Kết quả tìm kiếm
 */
export const SearchMenuBy = async (data) => {
  try {
    const response = await axios.post(
      `${HOST_API_SERVER}/menu/search`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.status === 200 || response.status === 201) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        message: response.data?.message || 'Có lỗi xảy ra khi tìm kiếm menu',
      };
    }
  } catch (error) {
    console.error('Error in SearchMenuBy:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi tìm kiếm menu',
    };
  }
};

/**
 * Tạo menu mới
 * @param {string} roleCode - Mã vai trò
 * @param {Array} menuData - Dữ liệu menu
 * @returns {Promise<Object>} Kết quả tạo menu
 */
export const CreateMenuByService = async (roleCode, menuData) => {
  try {
    const response = await axios.post(
      `${HOST_API_SERVER}/menu/create`,
      {
        roleCode,
        menuData
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.status === 200 || response.status === 201) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        message: response.data?.message || 'Có lỗi xảy ra khi tạo menu',
      };
    }
  } catch (error) {
    console.error('Error in CreateMenuByService:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi tạo menu',
    };
  }
};

/**
 * Xóa menu
 * @param {string} roleCode - Mã vai trò
 * @param {Array} menuIds - Danh sách ID menu cần xóa
 * @returns {Promise<Object>} Kết quả xóa menu
 */
export const DeleteMenuByService = async (roleCode, menuIds) => {
  try {
    const response = await axios.delete(
      `${HOST_API_SERVER}/menu/delete`,
      {
        data: {
          roleCode,
          menuIds
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.status === 200 || response.status === 201) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        message: response.data?.message || 'Có lỗi xảy ra khi xóa menu',
      };
    }
  } catch (error) {
    console.error('Error in DeleteMenuByService:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi xóa menu',
    };
  }
};
