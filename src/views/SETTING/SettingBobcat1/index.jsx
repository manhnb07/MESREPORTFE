import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { CompactSelection, GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import { message, Spin } from 'antd';
import useDynamicFilter from 'utils/hooks/useDynamicFilter';
import { filterAndSelectColumns } from 'utils/sheets/filterUorA';
import { validateCheckColumns } from 'utils/sheets/validateColumns';
import { useNotify } from 'utils/hooks/onNotify';
import { useFullscreenLoading } from 'utils/hooks/useFullscreenLoading';
import { updateEditedRows } from 'utils/sheets/updateEditedRows';
import useConfirmDialog from 'utils/hooks/useConfirmDialog';
import RoleMenuMaster from './table/RoleMenuMaster';
import { SearchMenuBy } from 'services/ManageMenu/SearchMenuBy';
import { SearchBy } from 'services/ManageUsers/SearchBy';
import { SearchAuthoritiesBy } from 'services/ManageMenu/SearchAuthoritiesBy';
import { CreateMenuByService } from 'services/ManageMenu/CreateMenuByService';
import MenuAuthorAction from './action/MenuAuthorAction';
import { DeleteMenuByService } from 'services/ManageMenu/DeleteMenuByService';
import axios from 'axios';
import { HOST_API_SERVER } from 'services/config';

// ==============================|| MENU PAGE ||============================== //

const ManageMenu = ({ canCreate }) => {
  const { t } = useTranslation();
  const { notify, contextHolder } = useNotify();
  const { spinning, percent, showLoader, hideLoader } = useFullscreenLoading();
  const [isAPISuccess, setIsAPISuccess] = useState(true);
  const { showConfirm } = useConfirmDialog();

  const [keyword, setKeyword] = useState('');
  const [selection, setSelection] = useState({ rows: CompactSelection.empty(), columns: CompactSelection.empty(), current: undefined });
  const actionBarRef = useRef(null);
  const [tableHeight, setTableHeight] = useState('calc(100vh - 120px)');

  useEffect(() => {
    const recalc = () => {
      const actionHeight = actionBarRef.current?.offsetHeight || 0;
      const topPadding = 16; // pt-4 ~ 16px
      const extraGap = 35; // small safety spacing
      const h = Math.max(200, window.innerHeight - actionHeight - topPadding - extraGap);
      setTableHeight(`${h}px`);
    };
    recalc();
    window.addEventListener('resize', recalc);
    return () => window.removeEventListener('resize', recalc);
  }, []);

  const defaultCols = useMemo(() => [
    {
      title: '',
      id: 'Status',
      kind: 'Text',
      readonly: true,
      width: 50,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderLookup,
      trailingRowOptions: {
        disabled: false
      }
    },
    {
      title: t('PLANT'),
      id: 'PLANT',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MAIN_CD'),
      id: 'MAIN_CD',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MAIN_NM'),
      id: 'MAIN_NM',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SUB_CD'),
      id: 'SUB_CD',
      kind: 'Text',
      readonly: false,
      width: 210,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SUB_NM'),
      id: 'SUB_NM',
      kind: 'Text',
      readonly: false,
      width: 210,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPT_YN'),
      id: 'OPT_YN',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIELDYN'),
      id: 'FIELDYN',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIELD01'),
      id: 'FIELD01',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIELD02'),
      id: 'FIELD02',
      kind: 'Text',
      readonly: false,
      width: 300,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('FIELD03'),
      id: 'FIELD03',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('USE_YN'),
      id: 'USE_YN',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CRT_DATE'),
      id: 'CRT_DATE',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CRT_USER'),
      id: 'CRT_USER',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UPT_DATE'),
      id: 'UPT_DATE',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UPT_USER'),
      id: 'UPT_USER',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_ROLES_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [numRowsToAddRoles, setNumRowsToAddRoles] = useState(null);

  const [editedRowsRoles, setEditedRowsRoles] = useState([]);
  const [addedRowsRoles, setAddedRowsRoles] = useState([]);

  const handleRowAppendRoles = useCallback(
    (numRowsToAdd) => {
      if (canCreate === false) {
        message.warning('Bạn không có quyền thêm dữ liệu');
        return;
      }
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;

      onRowAppended(
        cols,
        setGridData,
        setNumRows,
        setAddedRowsRoles,
        numRowsToAdd,
        setNumRowsToAddRoles,
        (row) => {
          row.PLANT = 'ITMVPSG';
          row.MAIN_CD = 'TIME_LOCK';
          row.MAIN_NM = 'TIME_LOCK';
          row.OPT_YN = 'Y';
          row.FIELDYN = 'Y';
          row.FIELD03 = 'Y';
          row.USE_YN = 'Y';
          row.CRT_DATE = ymdhms;
          row.CRT_USER = 'ADMIN';
          row.UPT_DATE = ymdhms;
          row.UPT_USER = 'ADMIN';
        }
      );
    },
    [cols, setGridData, setNumRows, setAddedRowsRoles, numRowsToAddRoles, canCreate]
  );

  const fetchDataRole = useCallback(async () => {
    if (!isAPISuccess) return;
    setIsAPISuccess(false);
    try {
      const payload = {
        params: {
          subCd: keyword ? [keyword] : [],
          offset: 0,
          limit: 1000
        }
      };
      const response = await axios.post(`${HOST_API_SERVER}/api/settingbobcat`, payload);
      const fetchedData = (response.data && response.data.data) || [];
      setGridData(fetchedData);
      setNumRows(fetchedData.length);
    } catch (error) {
      setGridData([]);
      setNumRows(0);
    } finally {
      setIsAPISuccess(true);
    }
  }, [keyword, isAPISuccess]);

  useEffect(() => {
    fetchDataRole();
  }, []);

  const onCellClicked = useCallback(
    (cell, event) => {
      let rowIndex;
      if (cell[0] === -1) {
        rowIndex = cell[1];
      } else {
        rowIndex = cell[1];
      }
    },
    [gridData]
  );

  const onClickSearch = useCallback(() => {
    fetchDataRole();
  }, [fetchDataRole]);

  const onPressEnter = useCallback(() => {
    fetchDataRole();
  }, [fetchDataRole]);

  const onClickSave = useCallback(async () => {
    try {
      const rowsToInsert = gridData.filter((r) => r.Status === 'A');
      const rowsToUpdate = gridData.filter((r) => r.Status === 'U');
      
      if (rowsToInsert.length === 0 && rowsToUpdate.length === 0) {
        notify({ type: 'warning', message: 'Thông báo', description: 'Không có dòng nào để lưu.' });
        return;
      }

      const payload = { rows: rowsToInsert.map((r) => ({
        PLANT: r.PLANT || 'ITMVPSG',
        MAIN_CD: r.MAIN_CD,
        MAIN_NM: r.MAIN_NM,
        SUB_CD: r.SUB_CD,
        SUB_NM: r.SUB_NM,
        OPT_YN: r.OPT_YN,
        FIELDYN: r.FIELDYN,
        FIELD01: r.FIELD01,
        FIELD02: r.FIELD02,
        FIELD03: r.FIELD03,
        USE_YN: r.USE_YN,
        CRT_USER: 'MES'
      })) };

      let totalSaved = 0;
      
      // Insert new rows
      if (rowsToInsert.length > 0) {
        const insertPayload = { rows: rowsToInsert.map((r) => {
          const now = new Date();
          const pad2 = (n) => String(n).padStart(2, '0');
          const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
          return {
            PLANT: r.PLANT || 'ITMVPSG',
            MAIN_CD: r.MAIN_CD,
            MAIN_NM: r.MAIN_NM,
            SUB_CD: r.SUB_CD,
            SUB_NM: r.SUB_NM,
            OPT_YN: r.OPT_YN,
            FIELDYN: r.FIELDYN,
            FIELD01: r.FIELD01,
            FIELD02: r.FIELD02,
            FIELD03: r.FIELD03,
            USE_YN: r.USE_YN,
            CRT_DATE: r.CRT_DATE || ymdhms,
            CRT_USER: r.CRT_USER || 'ADMIN',
            UPT_DATE: r.UPT_DATE || ymdhms,
            UPT_USER: r.UPT_USER || 'ADMIN'
          };
        }) };
        
        const insertRes = await axios.post(`${HOST_API_SERVER}/api/settingbobcat/insert`, insertPayload);
        if (insertRes.data && insertRes.data.success) {
          totalSaved += insertRes.data.inserted || 0;
        }
      }
      
      // Update existing rows
      if (rowsToUpdate.length > 0) {
        const updatePayload = { rows: rowsToUpdate.map((r) => {
          const now = new Date();
          const pad2 = (n) => String(n).padStart(2, '0');
          const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
          return {
            PLANT: r.PLANT || 'ITMVPSG',
            MAIN_CD: r.MAIN_CD,
            MAIN_NM: r.MAIN_NM,
            SUB_CD: r.SUB_CD,
            SUB_NM: r.SUB_NM,
            OPT_YN: r.OPT_YN,
            FIELDYN: r.FIELDYN,
            FIELD01: r.FIELD01,
            FIELD02: r.FIELD02,
            FIELD03: r.FIELD03,
            USE_YN: r.USE_YN,
            UPT_DATE: ymdhms,
            UPT_USER: r.UPT_USER || 'ADMIN',
            OLD_MAIN_CD: r.OLD_MAIN_CD,
            OLD_SUB_CD: r.OLD_SUB_CD
          };
        }) };
        
        const updateRes = await axios.post(`${HOST_API_SERVER}/api/settingbobcat/update`, updatePayload);
        if (updateRes.data && updateRes.data.success) {
          totalSaved += updateRes.data.updated || 0;
          if ((updateRes.data.updated || 0) === 0 && Array.isArray(updateRes.data.notFound) && updateRes.data.notFound.length > 0) {
            notify({ type: 'warning', message: 'Không tìm thấy bản ghi để cập nhật', description: JSON.stringify(updateRes.data.notFound) });
          }
        }
      }
      
      if (totalSaved > 0) {
        notify({ type: 'success', message: 'Thành công', description: `Đã lưu ${totalSaved} dòng.` });
        
        // Cập nhật Status từ 'A' thành 'S' (Saved) và 'U' thành 'S' (Saved) + cập nhật UPT_DATE/UPT_USER theo thời gian thực
        const now = new Date();
        const pad2 = (n) => String(n).padStart(2, '0');
        const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
        setGridData(prevData => 
          prevData.map(row => 
            row.Status === 'A' || row.Status === 'U' ? { ...row, Status: 'S', UPT_DATE: ymdhms, UPT_USER: row.UPT_USER || 'ADMIN' } : row
          )
        );
        
        // Refresh data từ server
        fetchDataRole();
      } else {
        notify({ type: 'error', message: 'Lỗi', description: 'Không thể lưu dữ liệu.' });
      }
    } catch (e) {
      const details = e?.response?.data?.message || e?.message || 'Lỗi khi lưu dữ liệu.';
      notify({ type: 'error', message: 'Lỗi', description: details });
    }
  }, [gridData, fetchDataRole]);

  const onClickDelete = useCallback(async () => {
    try {
      // Lấy các index dòng được chọn
      const selectedIndexes = [];
      for (let i = 0; i < numRows; i++) {
        if (selection?.rows && typeof selection.rows.hasIndex === 'function' && selection.rows.hasIndex(i)) {
          selectedIndexes.push(i);
        }
      }

      if (selectedIndexes.length === 0) {
        notify({ type: 'info', message: 'Thông báo', description: 'Vui lòng chọn dòng để xóa.' });
        return;
      }

      const selectedRows = selectedIndexes
        .map((idx) => gridData[idx])
        .filter(Boolean);

      const newRows = selectedRows.filter((r) => r.Status === 'A');
      const persistedRows = selectedRows.filter((r) => r.Status !== 'A');

      let deletedCount = 0;

      if (persistedRows.length > 0) {
        const rowsToDelete = persistedRows.map((r) => ({
          PLANT: r.PLANT || 'ITMVPSG',
          MAIN_CD: r.MAIN_CD,
          SUB_CD: r.SUB_CD
        }));

        const res = await axios.post(`${HOST_API_SERVER}/api/settingbobcat/delete`, { rows: rowsToDelete });
        if (res.data && res.data.success) {
          deletedCount = res.data.deleted || 0;
        }
      }

      // Cập nhật local grid: bỏ các index đã chọn
      if (deletedCount > 0 || newRows.length > 0) {
        notify({ type: 'success', message: 'Xóa thành công', description: `Đã xóa ${deletedCount + newRows.length} dòng.` });
        const idxSet = new Set(selectedIndexes);
        setGridData((prev) => prev.filter((_, i) => !idxSet.has(i)));
        setNumRows((prev) => Math.max(0, prev - selectedIndexes.length));
      } else {
        notify({ type: 'info', message: 'Thông báo', description: 'Không có dòng nào để xóa.' });
      }

      // Refresh để đồng bộ dữ liệu server
      fetchDataRole();
    } catch (e) {
      notify({ type: 'error', message: 'Lỗi', description: e?.response?.data?.message || 'Không thể xóa dữ liệu.' });
    }
  }, [gridData, numRows, selection, fetchDataRole]);

  const onClickImport = async (file) => {
    if (!file) return false;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const rowData = XLSX.utils.sheet_to_json(worksheet);

      if (rowData.length === 0) return false;

      const dataWithStatus = rowData.map((row) => ({ ...row, Status: 'A' }));
      setGridData(dataWithStatus);
      setNumRows(dataWithStatus.length);
    } catch (e) {
      notify({ type: 'error', message: 'Lỗi', description: 'Không thể import file.' });
    }

    return false;
  };

  return (
    <>
      <div className="h-full pt-4">
        <div ref={actionBarRef}>
          <MenuAuthorAction
            title={t('Đăng ký Bobcat')}
            keyword={keyword}
            onChangeKeyword={setKeyword}
            onClickSearch={onClickSearch}
            onClickSave={onClickSave}
            onClickDelete={onClickDelete}
            onClickImport={onClickImport}
          />
        </div>
        <div style={{ height: tableHeight }}>
          <RoleMenuMaster
            defaultCols={defaultCols}
            cols={cols}
            setCols={setCols}
            gridData={gridData}
            setGridData={setGridData}
            numRows={numRows}
            setNumRows={setNumRows}
            handleRowAppendRoles={handleRowAppendRoles}
            setEditedRowsRoles={setEditedRowsRoles}
            onCellClicked={onCellClicked}
            onPressEnter={onPressEnter}
            selection={selection}
            setSelection={setSelection}
          />
        </div>
      </div>
      {contextHolder}
      <Spin spinning={spinning} percent={percent} fullscreen />
    </>
  );
};

export default ManageMenu;