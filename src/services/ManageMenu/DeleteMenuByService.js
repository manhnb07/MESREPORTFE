import axios from 'axios';
import { HOST_API_SERVER } from '../config';

/**
 * Xóa menu theo roleCode và danh sách ID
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
