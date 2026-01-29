import axios from 'axios';
import { HOST_API_SERVER } from '../config';

/**
 * Tìm kiếm authorities theo dữ liệu
 * @param {Array} data - Dữ liệu tìm kiếm
 * @returns {Promise<Object>} Kết quả tìm kiếm authorities
 */
export const SearchAuthoritiesBy = async (data) => {
  try {
    const response = await axios.post(
      `${HOST_API_SERVER}/authorities/search`,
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
        message: response.data?.message || 'Có lỗi xảy ra khi tìm kiếm authorities',
      };
    }
  } catch (error) {
    console.error('Error in SearchAuthoritiesBy:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Có lỗi xảy ra khi tìm kiếm authorities',
    };
  }
};
