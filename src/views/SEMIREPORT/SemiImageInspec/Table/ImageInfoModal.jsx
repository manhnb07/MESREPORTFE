import React, { useMemo, useState } from 'react';
import { Modal, Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid';
import { useExtraCells } from '@glideapps/glide-data-grid-cells';

const HIDDEN_FIELDS = ['_id', 'type', 'TRANS_TIME', 'TO_TRANS_TIME', 'FILE'];

function ImageInfoModal({ open, onClose, src, record }) {
  // Chuẩn bị dữ liệu cho DataEditor
  const infoEntries = useMemo(
    () =>
      record
        ? Object.entries(record).filter(
            ([key]) => !HIDDEN_FIELDS.includes(key)
          )
        : [],
    [record]
  );

  const columns = useMemo(
    () => [
      { title: 'Trường', id: 'field', width: 120 },
      { title: 'Giá trị', id: 'value', width: 260 }
    ],
    []
  );

  const getCellContent = ([col, row]) => {
    if (!infoEntries[row]) return { kind: GridCellKind.Text, data: '', displayData: '' };
    if (col === 0)
      return {
        kind: GridCellKind.Text,
        data: infoEntries[row][0],
        displayData: infoEntries[row][0]
      };
    if (col === 1)
      return {
        kind: GridCellKind.Text,
        data: String(infoEntries[row][1]),
        displayData: String(infoEntries[row][1])
      };
    return { kind: GridCellKind.Text, data: '', displayData: '' };
  };

  const cellProps = useExtraCells();
  const [zoom, setZoom] = useState(false);

  // Hàm tải ảnh về
  const downloadImage = () => {
    if (!src) return;
    
    const link = document.createElement('a');
    link.href = src;
    link.download = `image-${Date.now()}.jpg`; // Tên file mặc định
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Custom style cho DataEditor
  const customStyle = {
    borderRadius: 14,
    boxShadow: '0 2px 12px #e0e7ef',
    background: '#fff',
    fontSize: 20,
    fontWeight: 500,
    color: '#1e293b',
    border: '1.5px solid #2563eb',
    '--gdg-header-font-size': '22px',
    '--gdg-header-font-weight': 800,
    '--gdg-header-background': '#2563eb',
    '--gdg-header-foreground': '#fff',
    '--gdg-accent-color': '#2563eb',
    '--gdg-cell-padding': '16px',
    '--gdg-row-hover-background': '#e0e7ef',
    '--gdg-cell-horizontal-padding': '18px',
    '--gdg-cell-vertical-padding': '12px',
  };

  return (
    <Modal
      open={open}
      onCancel={() => { setZoom(false); onClose(); }}
      footer={null}
      width={950}
      centered
      styles={{ body: { padding: 0, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(90deg, #f3f6fa 60%, #fff 100%)' } }}
    >
      <div style={{ display: 'flex', flexDirection: 'row', minHeight: 480, gap: 0 }}>
        {/* Thông tin chi tiết bằng DataEditor */}
        <div style={{ flex: 1, padding: 20, background: 'transparent', borderRight: '1.5px solid #e5e7eb', minWidth: 340, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: 440 }}>
            <div style={{ padding: '0 0 18px 0', textAlign: 'center' }}>
              <span style={{ color: '#2563eb', fontWeight: 900, fontSize: 32, letterSpacing: 0.5, textShadow: '0 2px 8px #dbeafe' }}>Thông tin chi tiết</span>
            </div>
            <DataEditor
              {...cellProps}
              columns={columns}
              getCellContent={getCellContent}
              rows={infoEntries.length}
              rowMarkers="none"
              width={440}
              height={Math.max(220, infoEntries.length * 44 + 44)}
              smoothScrollX
              smoothScrollY
              headerHeight={44}
              rowHeight={44}
              style={customStyle}
              getCellsForSelection={true}
              freezeColumns={0}
              keybindings={{ selectColumn: false }}
              experimental={{
                strict: true,
                scrollbarWidthOverride: 8,
                scrollbarHoverOverride: true,
                enableVirtualization: true,
                enableColumnVirtualization: true,
                enableRowVirtualization: true
              }}
            />
          </div>
        </div>
        {/* Ảnh bên phải */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 480, background: '#fff', padding: 32, gap: 16 }}>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={downloadImage}
            size="large"
            style={{
              alignSelf: 'flex-end',
              borderRadius: 8,
              fontWeight: 600,
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
            }}
          >
            Tải ảnh về
          </Button>
          <img
            src={src}
            alt="large"
            style={{
              maxWidth: 600,
              maxHeight: 700,
              width: '100%',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: 18,
              boxShadow: '0 4px 32px #c7d2fe55',
              border: '2px solid #e0e7ef',
              background: '#f8fafc',
              transition: 'transform 0.3s cubic-bezier(.4,2,.6,1)',
              cursor: zoom ? 'zoom-out' : 'zoom-in',
              transform: zoom ? 'scale(1.7)' : 'scale(1)',
              zIndex: zoom ? 10 : 1,
            }}
            onClick={() => setZoom(z => !z)}
          />
        </div>
      </div>
    </Modal>
  );
}

export default ImageInfoModal; 