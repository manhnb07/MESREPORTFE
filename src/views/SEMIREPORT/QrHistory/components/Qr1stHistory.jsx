import React, { useMemo, useState } from 'react';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import QrHistoryTable from '../Table/QrHistoryTable';

function Qr1stHistory({ data, setData, numRows, setNumRows }) {
  const { t } = useTranslation();

  const defaultCols = useMemo(() => [
    { title: t('DEVICE'), id: 'DEVICE', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('MODEL'), id: 'MODEL', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('LOT_NUMBER'), id: 'LOT_NUMBER', kind: 'Text', readonly: false, width: 125, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('QR_CODE'), id: 'QR_CODE', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'JIG_ID', id: 'JIG_ID', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'POSITION', id: 'CHANNEL', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'EQP_ID', id: 'EQUIPMENT_ID', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'START_TIME', id: 'TEST_START_TIME', kind: 'Text', readonly: false, width: 160, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'STOP_TIME', id: 'TEST_STOP_TIME', kind: 'Text', readonly: false, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'RESULT', id: 'TOTAL_JUDGMENT', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'MODEL_CODE', id: 'MODEL_CODE', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'STATION_ID', id: 'STATION_ID', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } }
  ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_QRHISTORY_TEST1ST_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  return (
    <QrHistoryTable
      defaultCols={defaultCols}
      gridData={data}
      setGridData={setData}
      cols={cols}
      setCols={setCols}
      numRows={numRows}
      setNumRows={setNumRows}
    />
  );
}

export default Qr1stHistory;


