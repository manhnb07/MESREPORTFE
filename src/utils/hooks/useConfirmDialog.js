import { useCallback } from 'react';
import { Modal } from 'antd';

/**
 * Hook để hiển thị dialog xác nhận
 * @returns {Object} Object chứa hàm showConfirm
 */
const useConfirmDialog = () => {
  /**
   * Hiển thị dialog xác nhận
   * @param {Object} options - Các tùy chọn cho dialog
   * @param {string} options.title - Tiêu đề dialog
   * @param {string} options.content - Nội dung dialog
   * @param {Function} options.onOk - Hàm callback khi người dùng xác nhận
   * @param {Function} options.onCancel - Hàm callback khi người dùng hủy
   * @param {string} options.okText - Text cho nút xác nhận
   * @param {string} options.cancelText - Text cho nút hủy
   * @param {string} options.type - Loại dialog ('confirm', 'warning', 'info')
   */
  const showConfirm = useCallback(({
    title = 'Xác nhận',
    content = '',
    onOk,
    onCancel,
    okText = 'Xác nhận',
    cancelText = 'Hủy',
    type = 'confirm'
  }) => {
    Modal[type]({
      title,
      content,
      okText,
      cancelText,
      onOk: () => {
        if (onOk) {
          return onOk();
        }
      },
      onCancel: () => {
        if (onCancel) {
          onCancel();
        }
      }
    });
  }, []);

  /**
   * Hiển thị dialog xác nhận với tùy chọn mặc định
   * @param {string} title - Tiêu đề dialog
   * @param {string} content - Nội dung dialog
   * @param {Function} onOk - Hàm callback khi người dùng xác nhận
   * @param {Function} onCancel - Hàm callback khi người dùng hủy
   */
  const showConfirmDefault = useCallback((title, content, onOk, onCancel) => {
    showConfirm({
      title,
      content,
      onOk,
      onCancel
    });
  }, [showConfirm]);

  /**
   * Hiển thị dialog cảnh báo
   * @param {string} title - Tiêu đề dialog
   * @param {string} content - Nội dung dialog
   * @param {Function} onOk - Hàm callback khi người dùng xác nhận
   * @param {Function} onCancel - Hàm callback khi người dùng hủy
   */
  const showWarning = useCallback((title, content, onOk, onCancel) => {
    showConfirm({
      title,
      content,
      onOk,
      onCancel,
      type: 'warning'
    });
  }, [showConfirm]);

  /**
   * Hiển thị dialog thông tin
   * @param {string} title - Tiêu đề dialog
   * @param {string} content - Nội dung dialog
   * @param {Function} onOk - Hàm callback khi người dùng xác nhận
   */
  const showInfo = useCallback((title, content, onOk) => {
    showConfirm({
      title,
      content,
      onOk,
      type: 'info'
    });
  }, [showConfirm]);

  /**
   * Hiển thị dialog xác nhận xóa
   * @param {Function} onOk - Hàm callback khi người dùng xác nhận xóa
   * @param {Function} onCancel - Hàm callback khi người dùng hủy
   */
  const showDeleteConfirm = useCallback((onOk, onCancel) => {
    showConfirm({
      title: 'Xác nhận xóa',
      content: 'Bạn có chắc chắn muốn xóa bản ghi này?',
      okText: 'Xóa',
      cancelText: 'Hủy',
      onOk,
      onCancel,
      type: 'warning'
    });
  }, [showConfirm]);

  return {
    showConfirm,
    showConfirmDefault,
    showWarning,
    showInfo,
    showDeleteConfirm
  };
};

export default useConfirmDialog;
