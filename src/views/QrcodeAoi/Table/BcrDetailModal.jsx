import React, { useEffect, useState, useCallback } from 'react';
import { Modal, Descriptions, Spin } from 'antd';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';
import { LoadingOutlined } from '@ant-design/icons';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

const BcrDetailModal = ({ visible, onClose, data, loading }) => {
  const [markingData, setMarkingData] = useState([]);
  const [loadingMarking, setLoadingMarking] = useState(false);
  const cellProps = useExtraCells();

  useEffect(() => {
    const fetchMarkingData = async () => {
      if (visible && data?.BCR_ID) {
        try {
          setLoadingMarking(true);
          const response = await axios.post(`${HOST_API_SERVER}/api/inforbcrid`, {
            bcr_id: data.BCR_ID
          });
          setMarkingData(response.data.data || []);
        } catch (error) {
          console.error('Error fetching marking data:', error);
        } finally {
          setLoadingMarking(false);
        }
      }
    };

    fetchMarkingData();
  }, [visible, data?.BCR_ID]);

  const columns = [
    {
      title: 'EQUIPMENT ID',
      id: 'EQUIPMENT_ID',
      width: 100,
    },
    {
      title: 'LOT NUMBER',
      id: 'LOT_NUMBER',
      width: 100,
    },
    {
      title: 'BCR ID',
      id: 'BCR_ID',
      width: 190,
    },
    {
      title: 'MARKING ID',
      id: 'MARKING_ID',
      width: 170,
    },
    {
      title: 'LOCATION',
      id: 'LOCATION',
      width: 75,
    },
    {
      title: 'TRANS TIME',
      id: 'TRANS_TIME',
      width: 140,
    },
    {
      title: 'STRIP NO',
      id: 'STRIP_NO',
      width: 90,
    }
  ];

  const getData = useCallback(
    ([col, row]) => {
      const record = markingData[row] || {};
      const column = columns[col];
      const value = record[column.id] || '';

      if (column.id === 'TRANS_TIME') {
        return {
          kind: GridCellKind.Text,
          data: value,
          displayData: value ? new Date(value).toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).replace(/(\d+)\/(\d+)\/(\d+),\s(\d+):(\d+):(\d+)/, '$3-$1-$2 $4:$5:$6') : '-',
          readonly: true,
          allowOverlay: true,
          contentAlign: 'center',
          themeOverride: {
            textDark: '#1e293b',
            bgCell: '#f8fafc',
            bgCellMedium: '#f1f5f9',
            fontWeight: '500',
            fontSize: '12px'
          }
        };
      }

      return {
        kind: GridCellKind.Text,
        data: value,
        displayData: String(value),
        readonly: true,
        allowOverlay: true,
        contentAlign: 'center',
        themeOverride: {
          textDark: '#1e293b',
          bgCell: '#f8fafc',
          bgCellMedium: '#f1f5f9',
          fontWeight: '500',
          fontSize: '12px'
        }
      };
    },
    [markingData]
  );

  return (
    <Modal
      title={
        <div className="text-lg font-semibold text-gray-800 border-b pb-1.5">
          BCR ID Details
        </div>
      }
      open={visible}
      onCancel={onClose}
      footer={null}
      width={1000}
      centered
      className="custom-modal"
    >
      {loading ? (
        <div className="flex justify-center items-center py-6">
          <div className="text-center">
            <style>{`
              @keyframes spin {
                100% { transform: rotate(360deg); }
              }
            `}</style>
            <Spin
              indicator={
                <LoadingOutlined
                  style={{
                    fontSize: 48,
                    background: 'linear-gradient(90deg, #2563eb 0%, #06b6d4 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 12px #38bdf8)',
                    animation: 'spin 1s linear infinite',
                  }}
                  spin
                />
              }
              tip={
                <span style={{
                  color: '#2563eb',
                  fontWeight: 700,
                  fontSize: 16,
                  textShadow: '0 2px 8px #bae6fd',
                }}>
                  Đang tải dữ liệu...
                </span>
              }
              size="large"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Descriptions 
            bordered 
            column={2}
            size="small"
            className="bg-white rounded-lg shadow-sm"
          >
            <Descriptions.Item label="BCR ID" span={2} className="bg-gray-50">
              <span className="font-medium text-gray-900 text-sm">{data?.BCR_ID || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Model" className="bg-gray-50">
              <span className="font-medium text-gray-900 text-sm">{data?.DEVICE_STYPE || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Lot Number" className="bg-gray-50">
              <span className="font-medium text-gray-900 text-sm">{data?.LOT_NUMBER || '-'}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Good Qty" className="bg-gray-50">
              <span className="font-medium text-gray-900 text-sm">{data?.GOOD_QTY || 0}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Marking Qty" className="bg-gray-50">
              <span className="font-medium text-gray-900 text-sm">{data?.MARKING_QTY || 0}</span>
            </Descriptions.Item>
            <Descriptions.Item label="Result" span={2} className="bg-gray-50">
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  data?.RESULT === 'OK'
                    ? 'bg-green-100 text-green-800'
                    : data?.RESULT === 'NG'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {data?.RESULT || '-'}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="Bin Code" span={2} className="bg-gray-50">
              <div className="max-h-24 overflow-y-auto bg-white rounded p-1.5 border">
                <span className="font-mono text-xs">{data?.BIN_CODE || '-'}</span>
              </div>
            </Descriptions.Item>
          </Descriptions>

          <div className="mt-4">
            <h3 className="text-base font-semibold text-gray-800 mb-2 flex items-center">
              <span className="w-1 h-5 bg-blue-500 rounded mr-2"></span>
              Marking Information
            </h3>
            {loadingMarking ? (
              <div className="flex justify-center items-center py-6 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <style>{`
                    @keyframes spin {
                      100% { transform: rotate(360deg); }
                    }
                  `}</style>
                  <Spin
                    indicator={
                      <LoadingOutlined
                        style={{
                          fontSize: 32,
                          background: 'linear-gradient(90deg, #2563eb 0%, #06b6d4 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          filter: 'drop-shadow(0 0 8px #38bdf8)',
                          animation: 'spin 1s linear infinite',
                        }}
                        spin
                      />
                    }
                    tip={
                      <span style={{
                        color: '#2563eb',
                        fontWeight: 600,
                        fontSize: 14,
                        textShadow: '0 2px 6px #bae6fd',
                      }}>
                        Đang tải thông tin marking...
                      </span>
                    }
                    size="large"
                  />
                </div>
              </div>
            ) : (
              <div className="h-[350px] w-full bg-white rounded-lg shadow-sm overflow-hidden">
                <DataEditor
                  {...cellProps}
                  columns={columns}
                  getCellContent={getData}
                  rows={markingData.length}
                  rowMarkers="number"
                  width="100%"
                  height="100%"
                  headerHeight={35}
                  rowHeight={32}
                  freezeColumns={0}
                  getRowThemeOverride={(i) =>
                    i % 2 === 0
                      ? {
                          bgCell: '#ffffff',
                          bgCellMedium: '#f8fafc'
                        }
                      : {
                          bgCell: '#f8fafc',
                          bgCellMedium: '#f1f5f9'
                        }
                  }
                  overscrollY={0}
                  overscrollX={0}
                  smoothScrollY={true}
                  smoothScrollX={true}
                  experimental={{
                    strict: true,
                    scrollbarWidthOverride: 6,
                    scrollbarHoverOverride: true,
                    enableVirtualization: true,
                    enableColumnVirtualization: true,
                    enableRowVirtualization: true,
                    maxRowCount: 1_000_000
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default BcrDetailModal;

// Update custom styles
const styles = `
  .custom-modal .ant-modal-content {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  }

  .custom-modal .ant-modal-header {
    padding: 12px 20px;
    margin-bottom: 0;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  .custom-modal .ant-modal-body {
    padding: 20px;
  }

  .custom-modal .ant-descriptions-item-label {
    background: #f1f5f9;
    font-weight: 500;
    color: #475569;
    font-size: 12px;
  }

  .custom-modal .ant-descriptions-item-content {
    background: white;
    font-size: 12px;
  }

  .custom-modal .ant-descriptions-bordered .ant-descriptions-item-label,
  .custom-modal .ant-descriptions-bordered .ant-descriptions-item-content {
    border-color: #e2e8f0;
    padding: 8px 12px;
  }
`;

// Add styles to document
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet); 