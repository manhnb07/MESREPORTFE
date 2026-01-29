import axios from 'axios';
import { HOST_API_SERVER } from '../config';

/**
 * Tìm kiếm users theo dữ liệu
 * @param {Object} data - Dữ liệu tìm kiếm
 * @param {number} data.pageIndex - Trang hiện tại
 * @param {number} data.pageSize - Kích thước trang
 * @param {string} data.keywork - Từ khóa tìm kiếm
 * @returns {Promise<Object>} Kết quả tìm kiếm users
 */
export const SearchBy = async (data) => {
  try {
    const response = await axios.post(
      `${HOST_API_SERVER}/users/search`,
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
        message: response.data?.message || 'Có lỗi xảy ra khi tìm kiếm users',
      };
    }
  } catch (error) {
    console.error('Error in SearchBy:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi tìm kiếm users',
    };
  }
};
