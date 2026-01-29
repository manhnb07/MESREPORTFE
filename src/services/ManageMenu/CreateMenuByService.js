import axios from 'axios';
import { HOST_API_SERVER } from '../config';

/**
 * Tạo menu mới theo roleCode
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
