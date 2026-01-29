import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker, Input, Space, Row, Col, Button, Divider, Select, message, Spin, Card, Typography } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import * as XLSX from 'xlsx';

// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import BmuTable from './table/TableBmu';
import SearchPageAction from 'component/Actions/SearchPageAction';
import LoadingBlur from 'component/Loader/LoadingBlur';
import { onRowAppended } from 'utils/sheets/onRowAppended';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

// ==============================|| OPERATION PAGE ||============================== //
// Floating label component (module scope for stable identity)
const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 4px',
        fontSize: 12,
        color: '#1677ff',
        lineHeight: 1,
        zIndex: 2,
        pointerEvents: 'none',
        borderRadius: 4,
        border: '1px solid #e6f4ff'
      }}
    >
      {label}
    </span>
    {children}
  </div>
);

const BmuHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs().add(1, 'day'));
  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const [lotNumber, setLotNumber] = useState('');
  const [pcbId, setpcbId] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  const dateFmt = 'YYYY-MM-DD HH:mm:ss';

  // Fetch model options from backend lazily when dropdown opens
  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/bmumodel`);
      const options = response.data.map(item => ({
        value: item.value,
        label: item.label
      }));
      setModelOptions(options);
      setModelOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching model options:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch model options');
    } finally {
      setModelOptionsLoading(false);
    }
  }, [API_BASE_URL, modelOptionsLoaded, modelOptionsLoading]);

  // Remove auto-fetch; load on first dropdown open
  useEffect(() => {
    // Intentionally left blank to avoid auto-loading options
  }, []);

  // Default columns
  const defaultCols = useMemo(() => [
    {
      title: t('DEVICE'),
      id: 'DEVICE',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SIP_MODEL'),
      id: 'DEVICE_STYPE',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOT_NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Text',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PCB_ID'),
      id: 'PCB_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MATERIAL_LOT'),
      id: 'MATERIAL_LOT',
      kind: 'Custom',
      readonly: false,
      width: 280,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNPACKING_TIME'),
      id: 'UNPACKING_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SMT_EQP_ID'),
      id: 'SMT_EQUIPID',
      kind: 'Text',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SMT_START_TIME'),
      id: 'SMT_START_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SMT_END_TIME'),
      id: 'SMT_END_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SMT_PROCESS_TIME'),
      id: 'SMT_PROCESS_TIME',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_1ST_EQUIPID'),
      id: 'SP_1ST_EQUIPID',
      kind: 'Text',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_1ST_IN_TIME'),
      id: 'SP_1ST_IN_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_1ST_OUT_TIME'),
      id: 'SP_1ST_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_1ST_PROCESS_TIME'),
      id: 'SP_1ST_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_1ST_EQUIPID'),
      id: 'SPI_1ST_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_1ST_IN_TIME'),
      id: 'SPI_1ST_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_1ST_OUT_TIME'),
      id: 'SPI_1ST_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_1ST_PROCESS_TIME'),
      id: 'SPI_1ST_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PREAOI_1ST_EQUIPID'),
      id: 'PREAOI_1ST_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PREAOI_1ST_IN_TIME'),
      id: 'PREAOI_1ST_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PREAOI_1ST_OUT_TIME'),
      id: 'PREAOI_1ST_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PREAOI_1ST_PROCESS_TIME'),
      id: 'PREAOI_1ST_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REFLOW_1ST_EQUIPID'),
      id: 'REFLOW_1ST_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REFLOW_1ST_IN_TIME'),
      id: 'REFLOW_1ST_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REFLOW_1ST_OUT_TIME'),
      id: 'REFLOW_1ST_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('REFLOW_1ST_PROCESS_TIME'),
      id: 'REFLOW_1ST_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('POSTAOI_1ST_EQUIPID'),
      id: 'POSTAOI_1ST_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('POSTAOI_1ST_IN_TIME'),
      id: 'POSTAOI_1ST_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('POSTAOI_1ST_OUT_TIME'),
      id: 'POSTAOI_1ST_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('POSTAOI_1ST_PROCESS_TIME'),
      id: 'POSTAOI_1ST_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_2ND_EQUIPID'),
      id: 'SP_2ND_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_2ND_IN_TIME'),
      id: 'SP_2ND_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_2ND_OUT_TIME'),
      id: 'SP_2ND_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SP_2ND_PROCESS_TIME'),
      id: 'SP_2ND_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_2ND_EQUIPID'),
      id: 'SPI_2ND_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_2ND_IN_TIME'),
      id: 'SPI_2ND_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_2ND_OUT_TIME'),
      id: 'SPI_2ND_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('SPI_2ND_PROCESS_TIME'),
      id: 'SPI_2ND_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PREAOI_2ND_EQUIPID'),
      id: 'PREAOI_2ND_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IVI_EQUIPID'),
      id: 'IVI_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IVI_START_TIME'),
      id: 'IVI_START_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IVI_END_TIME'),
      id: 'IVI_END_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IVI_PROCESS_TIME'),
      id: 'IVI_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_MATCH_EQUIPID'),
      id: 'DEFLUX_MATCH_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_MATCH_TIME'),
      id: 'DEFLUX_MATCH_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_EQUIPID'),
      id: 'DEFLUX_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_IN_TIME'),
      id: 'DEFLUX_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_OUT_TIME'),
      id: 'DEFLUX_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_PROCESS_TIME'),
      id: 'DEFLUX_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_MAGAZINE_ID'),
      id: 'DEFLUX_MAGAZINE_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BASKET_ID'),
      id: 'DEFLUX_BASKET_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_MATCH_EQUIPID'),
      id: 'DEFLUX_BAKE_MATCH_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_MATCH_TIME'),
      id: 'DEFLUX_BAKE_MATCH_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_EQUIPID'),
      id: 'DEFLUX_BAKE_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_IN_TIME'),
      id: 'DEFLUX_BAKE_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_OUT_TIME'),
      id: 'DEFLUX_BAKE_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_PROCESS_TIME'),
      id: 'DEFLUX_BAKE_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLUX_BAKE_MAGAZINE_ID'),
      id: 'DEFLUX_BAKE_MAGAZINE_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_EQUIPID'),
      id: 'UNDERFILL_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_IN_TIME'),
      id: 'UNDERFILL_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_OUT_TIME'),
      id: 'UNDERFILL_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PROCESS_TIME'),
      id: 'UNDERFILL_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_MATCH_EQUIPID'),
      id: 'UNDERFILL_PLASMA_MATCH_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_MATCH_TIME'),
      id: 'UNDERFILL_PLASMA_MATCH_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_EQUIPID'),
      id: 'UNDERFILL_PLASMA_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_IN_TIME'),
      id: 'UNDERFILL_PLASMA_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_OUT_TIME'),
      id: 'UNDERFILL_PLASMA_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_PROCESS_TIME'),
      id: 'UNDERFILL_PLASMA_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_PLASMA_MAGAZINE_ID'),
      id: 'UNDERFILL_PLASMA_MAGAZINE_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_MATCH_EQUIPID'),
      id: 'UNDERFILL_BAKE_MATCH_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_MATCH_TIME'),
      id: 'UNDERFILL_BAKE_MATCH_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_EQUIPID'),
      id: 'UNDERFILL_BAKE_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_IN_TIME'),
      id: 'UNDERFILL_BAKE_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_OUT_TIME'),
      id: 'UNDERFILL_BAKE_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_PROCESS_TIME'),
      id: 'UNDERFILL_BAKE_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNDERFILL_BAKE_MAGAZINE_ID'),
      id: 'UNDERFILL_BAKE_MAGAZINE_ID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },{
      title: t('LASER_CUT_EQUIPID'),
      id: 'LASER_CUT_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LASER_CUT_IN_TIME'),
      id: 'LASER_CUT_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },{
      title: t('LASER_CUT_OUT_TIME'),
      id: 'LASER_CUT_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LASER_CUT_PROCESS_TIME'),
      id: 'LASER_CUT_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_EQPOPER_EQUIPID'),
      id: 'BENDING_EQPOPER_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },{
      title: t('BENDING_START_TIME'),
      id: 'BENDING_START_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_EQUIPID'),
      id: 'BENDING_EQUIPID',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_IN_TIME'),
      id: 'BENDING_IN_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_OUT_TIME'),
      id: 'BENDING_OUT_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_PROCESS_TIME'),
      id: 'BENDING_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_END_TIME'),
      id: 'BENDING_END_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('BENDING_OPER_PROCESS_TIME'),
      id: 'BENDING_OPER_PROCESS_TIME',
      kind: 'Custom',
      readonly: false,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  // Query data from backend
  const handleQuery = async () => {
    try {
      setLoading(true);
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model || undefined,
        lotNumber: lotNumber || undefined,
        pcbId: pcbId || undefined,
        offset: 0,
        limit: 5000
      };
  

      const response = await axios.post(`${API_BASE_URL}/api/bmuhistory`, {
        params
      });
  
      const formattedData = response.data.data.map(item => ({
        ...item,
        starttime: item.starttime ? dayjs(item.starttime).format('YYYYMMDDHHmmss') : '',
        stoptime: item.stoptime ? dayjs(item.stoptime).format('YYYYMMDDHHmmss') : ''
      }));
  
      setGridData(formattedData);
      setNumRows(formattedData.length);
      message.success(`Fetched ${formattedData.length} records successfully`);
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Export to Excel
  const handleExportExcel = async () => {
    try {
      if (!gridData.length) {
        message.warning('No data available to export!');
        return;
      }

      setLoading(true);
      message.loading('Preparing Excel file...', 0);

      // Prepare data for export
      const exportData = gridData.map(item => ({
        'Device': item.DEVICE || '',
        'SIP Model': item.DEVICE_STYPE || '',
        'Lot Number': item.LOT_NUMBER || '',
        'PCB ID': item.PCB_ID || '',
        'Material Lot': item.MATERIAL_LOT || '',
        'Unpacking Time': item.UNPACKING_TIME ? dayjs(item.UNPACKING_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SMT Equipment ID': item.SMT_EQUIPID || '',
        'SMT Start Time': item.SMT_START_TIME ? dayjs(item.SMT_START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SMT End Time': item.SMT_END_TIME ? dayjs(item.SMT_END_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SMT Process Time': item.SMT_PROCESS_TIME || '',
        'SP 1st Equipment ID': item.SP_1ST_EQUIPID || '',
        'SP 1st In Time': item.SP_1ST_IN_TIME ? dayjs(item.SP_1ST_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SP 1st Out Time': item.SP_1ST_OUT_TIME ? dayjs(item.SP_1ST_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SP 1st Process Time': item.SP_1ST_PROCESS_TIME || '',
        'SPI 1st Equipment ID': item.SPI_1ST_EQUIPID || '',
        'SPI 1st In Time': item.SPI_1ST_IN_TIME ? dayjs(item.SPI_1ST_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SPI 1st Out Time': item.SPI_OUT_TIME ? dayjs(item.SPI_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SPI 1st Process Time': item.SPI_1ST_PROCESS_TIME || '',
        'Pre-AOI 1st Equipment ID': item.PREAOI_1ST_EQUIPID || '',
        'Pre-AOI 1st In Time': item.PREAOI_1ST_IN_TIME ? dayjs(item.PREAOI_1ST_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Pre-AOI 1st Out Time': item.PREAOI_1ST_OUT_TIME ? dayjs(item.PREAOI_1ST_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Pre-AOI 1st Process Time': item.PREAOI_1ST_PROCESS_TIME || '',
        'Reflow 1st Equipment ID': item.REFLOW_1ST_EQUIPID || '',
        'Reflow 1st In Time': item.REFLOW_1ST_IN_TIME ? dayjs(item.REFLOW_1ST_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Reflow 1st Out Time': item.REFLOW_1ST_OUT_TIME ? dayjs(item.REFLOW_1ST_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Reflow 1st Process Time': item.REFLOW_1ST_PROCESS_TIME || '',
        'Post-AOI 1st Equipment ID': item.POSTAOI_1ST_EQUIPID || '',
        'Post-AOI 1st In Time': item.POSTAOI_1ST_IN_TIME ? dayjs(item.POSTAOI_1ST_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Post-AOI 1st Out Time': item.POSTAOI_1ST_OUT_TIME ? dayjs(item.POSTAOI_1ST_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Post-AOI 1st Process Time': item.POSTAOI_1ST_PROCESS_TIME || '',
        'SP 2nd Equipment ID': item.SP_2ND_EQUIPID || '',
        'SP 2nd In Time': item.SP_2ND_IN_TIME ? dayjs(item.SP_2ND_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SP 2nd Out Time': item.SP_2ND_OUT_TIME ? dayjs(item.SP_2ND_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SP 2nd Process Time': item.SP_2ND_PROCESS_TIME || '',
        'SPI 2nd Equipment ID': item.SPI_2ND_EQUIPID || '',
        'SPI 2nd In Time': item.SPI_2ND_IN_TIME ? dayjs(item.SPI_2ND_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SPI 2nd Out Time': item.SPI_2ND_OUT_TIME ? dayjs(item.SPI_2ND_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'SPI 2nd Process Time': item.SPI_2ND_PROCESS_TIME || '',
        'Pre-AOI 2nd Equipment ID': item.PREAOI_2ND_EQUIPID || '',
        'IVI Equipment ID': item.IVI_EQUIPID || '',
        'IVI Start Time': item.IVI_START_TIME ? dayjs(item.IVI_START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'IVI End Time': item.IVI_END_TIME ? dayjs(item.IVI_END_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'IVI Process Time': item.IVI_PROCESS_TIME || '',
        'Deflux Match Equipment ID': item.DEFLUX_MATCH_EQUIPID || '',
        'Deflux Match Time': item.DEFLUX_MATCH_TIME ? dayjs(item.DEFLUX_MATCH_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Equipment ID': item.DEFLUX_EQUIPID || '',
        'Deflux In Time': item.DEFLUX_IN_TIME ? dayjs(item.DEFLUX_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Out Time': item.DEFLUX_OUT_TIME ? dayjs(item.DEFLUX_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Process Time': item.DEFLUX_PROCESS_TIME || '',
        'Deflux Magazine ID': item.DEFLUX_MAGAZINE_ID || '',
        'Deflux Basket ID': item.DEFLUX_BASKET_ID || '',
        'Deflux Bake Match Equipment ID': item.DEFLUX_BAKE_MATCH_EQUIPID || '',
        'Deflux Bake Match Time': item.DEFLUX_BAKE_MATCH_TIME ? dayjs(item.DEFLUX_BAKE_MATCH_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Bake Equipment ID': item.DEFLUX_BAKE_EQUIPID || '',
        'Deflux Bake In Time': item.DEFLUX_BAKE_IN_TIME ? dayjs(item.DEFLUX_BAKE_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Bake Out Time': item.DEFLUX_BAKE_OUT_TIME ? dayjs(item.DEFLUX_BAKE_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Deflux Bake Process Time': item.DEFLUX_BAKE_PROCESS_TIME || '',
        'Deflux Bake Magazine ID': item.DEFLUX_BAKE_MAGAZINE_ID || '',
        'Underfill Equipment ID': item.UNDERFILL_EQUIPID || '',
        'Underfill In Time': item.UNDERFILL_IN_TIME ? dayjs(item.UNDERFILL_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Out Time': item.UNDERFILL_OUT_TIME ? dayjs(item.UNDERFILL_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Process Time': item.UNDERFILL_PROCESS_TIME || '',
        'Underfill Plasma Match Equipment ID': item.UNDERFILL_PLASMA_MATCH_EQUIPID || '',
        'Underfill Plasma Match Time': item.UNDERFILL_PLASMA_MATCH_TIME ? dayjs(item.UNDERFILL_PLASMA_MATCH_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Plasma Equipment ID': item.UNDERFILL_PLASMA_EQUIPID || '',
        'Underfill Plasma In Time': item.UNDERFILL_PLASMA_IN_TIME ? dayjs(item.UNDERFILL_PLASMA_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Plasma Out Time': item.UNDERFILL_PLASMA_OUT_TIME ? dayjs(item.UNDERFILL_PLASMA_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Plasma Process Time': item.UNDERFILL_PLASMA_PROCESS_TIME || '',
        'Underfill Plasma Magazine ID': item.UNDERFILL_PLASMA_MAGAZINE_ID || '',
        'Underfill Bake Match Equipment ID': item.UNDERFILL_BAKE_MATCH_EQUIPID || '',
        'Underfill Bake Match Time': item.UNDERFILL_BAKE_MATCH_TIME ? dayjs(item.UNDERFILL_BAKE_MATCH_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Bake Equipment ID': item.UNDERFILL_BAKE_EQUIPID || '',
        'Underfill Bake In Time': item.UNDERFILL_BAKE_IN_TIME ? dayjs(item.UNDERFILL_BAKE_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Bake Out Time': item.UNDERFILL_BAKE_OUT_TIME ? dayjs(item.UNDERFILL_BAKE_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Underfill Bake Process Time': item.UNDERFILL_BAKE_PROCESS_TIME || '',
        'Underfill Bake Magazine ID': item.UNDERFILL_BAKE_MAGAZINE_ID || '',
        'Laser Cut Equipment ID': item.LASER_CUT_EQUIPID || '',
        'Laser Cut In Time': item.LASER_CUT_IN_TIME ? dayjs(item.LASER_CUT_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Laser Cut Out Time': item.LASER_CUT_OUT_TIME ? dayjs(item.LASER_CUT_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Laser Cut Process Time': item.LASER_CUT_PROCESS_TIME || '',
        'Bending Equipment Operator ID': item.BENDING_EQPOPER_EQUIPID || '',
        'Bending Start Time': item.BENDING_START_TIME ? dayjs(item.BENDING_START_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Bending Equipment ID': item.BENDING_EQUIPID || '',
        'Bending In Time': item.BENDING_IN_TIME ? dayjs(item.BENDING_IN_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Bending Out Time': item.BENDING_OUT_TIME ? dayjs(item.BENDING_OUT_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Bending Process Time': item.BENDING_PROCESS_TIME || '',
        'Bending End Time': item.BENDING_END_TIME ? dayjs(item.BENDING_END_TIME).format('YYYY-MM-DD HH:mm:ss') : '',
        'Bending Operator Process Time': item.BENDING_OPER_PROCESS_TIME || ''
      }));

      // Create worksheet
      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = Object.keys(exportData[0]).map(key => ({
        wch: Math.max(key.length + 2, 20) // Minimum width of 20 characters
      }));
      worksheet['!cols'] = columnWidths;

      // Add header style
      const range = XLSX.utils.decode_range(worksheet['!ref']);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const address = XLSX.utils.encode_cell({ r: 0, c: C });
        if (!worksheet[address]) continue;
        worksheet[address].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "4472C4" } },
          alignment: { horizontal: "center", vertical: "center" }
        };
      }

      // Add alternating row colors
      for (let R = range.s.r + 1; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: R, c: C });
          if (!worksheet[address]) continue;
          worksheet[address].s = {
            fill: { fgColor: { rgb: R % 2 === 0 ? "F2F2F2" : "FFFFFF" } },
            alignment: { horizontal: "left", vertical: "center" }
          };
        }
      }

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'BMU History');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `BMU_History_${timestamp}.xlsx`;

      // Save file
      XLSX.writeFile(workbook, filename);
      
      message.destroy();
      message.success('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      message.destroy();
      message.error('Failed to export Excel file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset all input fields
  const handleReset = () => {
    setFromDate(dayjs());
    setToDate(dayjs().add(1, 'day'));
    setModel([]);
    setLotNumber('');
    setpcbId('');
    // setBmuSn('');
    setGridData([]);
    setNumRows(0);
    message.info('Form reset');
  };

  // if (loading) {
  //   return <LoadingBlur />;
  // }

  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT BMU LOT HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze BMU lot history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Truy vấn"
              resetText="Reset"
              exportText="Export Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
            <Col span={3}>
              <FloatingLabel label="Từ ngày">
                <DatePicker
                  size="small"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Từ ngày"
                  showTime
                  format={dateFmt}
                  value={fromDate}
                  onChange={setFromDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Đến ngày">
                <DatePicker
                  size="small"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Đến ngày"
                  showTime
                  format={dateFmt}
                  value={toDate}
                  onChange={setToDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Model">
                <Select
                  mode="multiple"
                  size="small"
                  value={model}
                  onChange={setModel}
                  options={modelOptions}
                  loading={modelOptionsLoading}
                  suffixIcon={modelOptionsLoading ? <LoadingOutlined spin /> : undefined}
                  notFoundContent={modelOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                  onDropdownVisibleChange={(open) => { if (open) fetchModelOptions(); }}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  placeholder="Chọn Model"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Lot Number">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập LOT NUMBER"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="PCB ID">
                <Input.TextArea
                  autoSize={{ minRows: 1, maxRows: 1 }}
                  style={{ width: '100%', marginTop: 0, resize: 'vertical' }}
                  placeholder="Nhập PCB ID"
                  value={pcbId}
                  onChange={(e) => setpcbId(e.target.value)}
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section */}
      <Card size="small" style={{ height: 'calc(102vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        <div style={{ position: 'relative', height: '100%' }}>
          {loading && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(255,255,255,0.5)',
                backdropFilter: 'blur(1px)',
                zIndex: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}
            >
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <BmuTable
            defaultCols={defaultCols}
            gridData={gridData}
            setGridData={setGridData}
            cols={cols}
            setCols={setCols}
            numRows={numRows}
            setNumRows={setNumRows}
          />
        </div>
      </Card>
    </div>
  );
};

export default BmuHistory;