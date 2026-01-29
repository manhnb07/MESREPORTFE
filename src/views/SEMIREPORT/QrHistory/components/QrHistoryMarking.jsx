import React, { useMemo, useState } from 'react';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import QrHistoryTable from '../Table/QrHistoryTable';

function QrHistoryMarking({ data, setData, numRows, setNumRows }) {
  const { t } = useTranslation();

  const markingDefaultCols = useMemo(() => [
    { title: t('DEVICE'), id: 'DEVICE', kind: 'Text', readonly: false, width: 140, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('MODEL'), id: 'DEVICE_STYPE', kind: 'Text', readonly: false, width: 100, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: t('LOT_NUMBER'), id: 'LOT_NUMBER', kind: 'Text', readonly: false, width: 125, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'MARKING_ID', id: 'MARKING_ID', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'TOP_BCR_ID', id: 'TOP_BCR_ID', kind: 'Text', readonly: false, width: 200, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'POSITION', id: 'POSITION', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'SPI_EQP_1', id: 'SPI_EQP_1', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'SPI_TRANS_TIME_1', id: 'SPI_TRANS_TIME_1', kind: 'Text', readonly: false, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'AOI_EQP_1', id: 'AOI_EQP_1', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'AOI_TRANS_TIME_1', id: 'AOI_TRANS_TIME_1', kind: 'Text', readonly: false, width: 170, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
  ], [t]);

  const [markingCols, setMarkingCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_QRHISTORY_MARKING_LIST',
      markingDefaultCols.filter((col) => col.visible)
    )
  );

  return (
    <QrHistoryTable
      defaultCols={markingDefaultCols}
      gridData={data}
      setGridData={setData}
      cols={markingCols}
      setCols={setMarkingCols}
      numRows={numRows}
      setNumRows={setNumRows}
    />
  );
}

export default QrHistoryMarking;


