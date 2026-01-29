import React, { useState, useCallback, useMemo } from 'react';
import { Card, Typography, Button, Input, Select, Checkbox, message, Spin, Row, Col, Empty } from 'antd';
import { SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, DeleteOutlined, PlayCircleOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import axios from 'axios';
import TableManager from './components/TableManager';
import { HOST_API_SERVER } from 'services/config';

// Floating label component
const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        fontWeight: 'bold',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 4px',
        fontSize: 12,
        color: '#1058f3e0',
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

const ManagerQtime = () => {
  // State for input fields
  const [checkEndOperation, setCheckEndOperation] = useState('');
  const [checkEndOperationDisplay, setCheckEndOperationDisplay] = useState('');
  const [use, setUse] = useState(false);
  const [disuse, setDisuse] = useState(false);
  const [plant, setPlant] = useState('ITMVPSG');
  const [checkStartOperation, setCheckStartOperation] = useState('');
  const [checkStartOptions, setCheckStartOptions] = useState([]);
  const [loadingStartOps, setLoadingStartOps] = useState(false);
  const [checkStartTransaction, setCheckStartTransaction] = useState('');
  const [deviceLType, setDeviceLType] = useState('');
  const [deviceMType, setDeviceMType] = useState('');
  const [deviceSType, setDeviceSType] = useState('');
  const [deviceSTypeOptions, setDeviceSTypeOptions] = useState([]);
  const [configOptions, setConfigOptions] = useState([]);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [loadingSType, setLoadingSType] = useState(false);
  const [config, setConfig] = useState('');
  const [device, setDevice] = useState('');
  const [deviceOptions, setDeviceOptions] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [inMinTime, setInMinTime] = useState('');
  const [minWorkTime, setMinWorkTime] = useState('');
  const [inMaxTime, setInMaxTime] = useState('');
  const [maxWorkTime, setMaxWorkTime] = useState('');
  const [outTime, setOutTime] = useState('');
  const [pcbTimeFrom, setPcbTimeFrom] = useState(false);
  const [pcbTimeTo, setPcbTimeTo] = useState(false);
  const [fromOperEquipment, setFromOperEquipment] = useState('');
  const [toOperEquipment, setToOperEquipment] = useState('');
  const [checkMagazine, setCheckMagazine] = useState(false);
  const [mesAction, setMesAction] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Data table states
  const [gridData, setGridData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [numRows, setNumRows] = useState(0);
  const [selectedRowData, setSelectedRowData] = useState(null);

  // Operations list states
  const [operationsList, setOperationsList] = useState([]);
  const [selectedOperation, setSelectedOperation] = useState(null);
  const [loadingOperations, setLoadingOperations] = useState(false);
  
  // Operations table states
  const [operationsGridData, setOperationsGridData] = useState([]);
  const [operationsNumRows, setOperationsNumRows] = useState(0);
  const [operationsSelection, setOperationsSelection] = useState(undefined);
  const [operationsShowSearch, setOperationsShowSearch] = useState(false);
  const [operationsEditedRows, setOperationsEditedRows] = useState([]);
  const [operationsOnSelectRow, setOperationsOnSelectRow] = useState([]);
  const [operationsOpenHelp, setOperationsOpenHelp] = useState(false);
  const [operationsSearchText, setOperationsSearchText] = useState('');

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;
  // Enforce bold for selected value and dropdown items of Antd Select
  const boldSelectClass = 'qtime-bold-select';
  // Helpers to format/display operations as "OPERATION : LONG_DESC"
  const findOperationByCode = useCallback((code) => {
    if (!code) return null;
    return operationsList.find(op => (op.operation || '') === code) || null;
  }, [operationsList]);

  const formatOperationDisplay = useCallback((code) => {
    if (!code) return '';
    const op = findOperationByCode(code);
    const desc = op?.longDesc || '';
    return `${code}${desc ? ' : ' + desc : ''}`;
  }, [findOperationByCode]);
  // Helper to render bold labels for Select options
  const toBoldOption = useCallback((value, labelText) => ({ value, label: (<span style={{ fontWeight: 'bold' }}>{labelText ?? value}</span>) }), []);

  // Validation function for required fields
  const validateRequiredFields = useCallback(() => {
    const errors = {};
    const requiredFields = [
      { key: 'checkStartOperation', value: checkStartOperation, label: 'Check Start Operation' },
      { key: 'checkStartTransaction', value: checkStartTransaction, label: 'Check Start Transaction' },
      { key: 'deviceLType', value: deviceLType, label: 'Device L Type' },
      { key: 'deviceMType', value: deviceMType, label: 'Device M Type' },
      { key: 'deviceSType', value: deviceSType, label: 'Device S Type' },
      { key: 'config', value: config, label: 'Config' },
      { key: 'device', value: device, label: 'Device' },
      { key: 'mesAction', value: mesAction, label: 'MES Action' }
    ];

    // PCB Time validation: if From is checked, To must also be checked
    if (pcbTimeFrom && !pcbTimeTo) {
      errors.pcbTimeTo = 'PCB Time (To) must be checked when PCB Time (From) is checked';
    }

    // Conditional requirements
    if (pcbTimeFrom) {
      requiredFields.push({ key: 'fromOperEquipment', value: fromOperEquipment, label: 'From Oper Equipment' });
    }
    if (pcbTimeTo) {
      requiredFields.push({ key: 'toOperEquipment', value: toOperEquipment, label: 'To Oper Equipment' });
    }

    requiredFields.forEach(field => {
      if (!field.value || field.value.trim() === '') {
        errors[field.key] = `${field.label} is required`;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [checkStartOperation, 
      checkStartTransaction, 
      deviceLType, 
      deviceMType, 
      deviceSType, 
      config, 
      device, 
      mesAction, 
      pcbTimeFrom, 
      pcbTimeTo, 
      fromOperEquipment, 
      toOperEquipment]);

  // Function to clear validation errors
  const clearValidationErrors = useCallback(() => {
    setValidationErrors({});
  }, []);
  // Load Device S Types on demand when opening dropdown
  const loadDeviceSTypes = useCallback(async () => {
    try {
      setLoadingSType(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/device-stypes`, { params: { plant } });
      const list = (res.data?.data || []).map(v => toBoldOption(v));
      const withAll = [toBoldOption('ALL'), ...list];
      setDeviceSTypeOptions(withAll);
    } catch (e) {
      console.error('Failed to load device s types', e);
      message.error('Failed to load Device S Types');
    } finally {
      setLoadingSType(false);
    }
  }, [API_BASE_URL, plant]);
  // Load devices on demand when opening dropdown
  const loadDevices = useCallback(async () => {
    try {
      setLoadingDevices(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/devices`, { params: { plant } });
      const list = (res.data?.data || []).map(d => toBoldOption(d));
      // Prepend ALL option at the top
      const withAll = [toBoldOption('ALL'), ...list];
      setDeviceOptions(withAll);
    } catch (e) {
      console.error('Failed to load devices', e);
      message.error('Failed to load devices');
    } finally {
      setLoadingDevices(false);
    }
  }, [API_BASE_URL, plant]);
  // Load start operations for dropdown
  const loadStartOperations = useCallback(async () => {
    try {
      setLoadingStartOps(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/start-operations`, { params: { plant } });
      const ops = (res.data?.data || []).map(op => toBoldOption(op.operation, `${op.operation} : ${op.longDesc || ''}`));
      const defaultStart = toBoldOption('00000', '00000 : PCB Unpacking');
      const filtered = ops.filter(o => o?.value !== '00000 : PCB Unpacking');
      setCheckStartOptions([defaultStart, ...filtered]);
    } catch (e) {
      console.error('Failed to load start operations', e);
      message.error('Failed to load start operations');
    } finally {
      setLoadingStartOps(false);
    }
  }, [API_BASE_URL, plant]);
  // Load config on demand when opening dropdown
  const loadConfig = useCallback(async () => {
    try {
      setLoadingConfig(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/config`, { params: { plant } });
      const list = (res.data?.data || []).map(v => toBoldOption(v));
      const withAll = [toBoldOption('ALL'), ...list];
      setConfigOptions(withAll);
    } catch (e) {
      console.error('Failed to load config', e);
      message.error('Failed to load config');
    } finally {
      setLoadingConfig(false);
    }
  }, [API_BASE_URL, plant]);
  // Do not auto-load; will load when user opens dropdown

  // Load operations list
  const loadOperations = useCallback(async () => {
    try {
      setLoadingOperations(true);
      const response = await axios.get(`${API_BASE_URL}/api/qtime/operations`, {
        params: { plant }
      });
      setOperationsList(response.data?.data || []);
    } catch (error) {
      console.error('Error loading operations:', error);
      message.error('Failed to load operations list');
    } finally {
      setLoadingOperations(false);
    }
  }, [API_BASE_URL, plant]);

  // Default columns for operations table
  const operationsDefaultCols = useMemo(() => [
    {
      title: 'OPERATION',
      id: 'operation',
      kind: 'Text',
      readonly: true,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'LONG_DESC',
      id: 'LONG_DESC',
      kind: 'Text',
      readonly: true,
      width: 300,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], []);

  const [operationsCols, setOperationsCols] = useState(operationsDefaultCols.filter(col => col.visible));

  // Default columns for the data table
  const defaultCols = useMemo(() => [
    {
      title: 'OPERATION',
      id: 'OPERATION',
      kind: 'Text',
      readonly: true,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'DEVICE_LTYPE',
      id: 'DEVICE_LTYPE',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'DEVICE_MTYPE',
      id: 'DEVICE_MTYPE',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'DEVICE_STYPE',
      id: 'DEVICE_STYPE',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'CONFIG',
      id: 'GROUP_VALUE',
      kind: 'Text',
      readonly: true,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'DEVICE',
      id: 'DEVICE',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'FROM_OPERATION',
      id: 'FROM_OPERATION',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'FROM_TRANSACTION',
      id: 'FROM_TRANSACTION',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    
    {
      title: 'OPER_OUT_TIME',
      id: 'OPER_OUT_TIME',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'MIN_TIME',
      id: 'MIN_TIME',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'MAX_TIME',
      id: 'MAX_TIME',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'OPER_IN_MIN_TIME',
      id: 'OPER_IN_MIN_TIME',
      kind: 'Text',
      readonly: true,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'OPER_IN_MAX_TIME',
      id: 'OPER_IN_MAX_TIME',
      kind: 'Text',
      readonly: true,
      width: 170,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'FROM_OPER_PCB',
      id: 'FROM_OPER_PCB',
      kind: 'Text',
      readonly: true,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'TO_OPER_PCB',
      id: 'TO_OPER_PCB',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'ACTION_TYPE',
      id: 'ACTION_TYPE',
      kind: 'Text',
      readonly: true,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'FROM_OPER_EQUIPMENT',
      id: 'FROM_OPER_EQUIPMENT',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'TO_OPER_EQUIPMENT',
      id: 'TO_OPER_EQUIPMENT',
      kind: 'Text',
      readonly: true,
      width: 200,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'MAGAZINE_CHECK',
      id: 'MAGAZINE_CHECK',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: 'ACTIVE_FLAG',
      id: 'ACTIVE_FLAG',
      kind: 'Text',
      readonly: true,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], []);

  // Table states
  const [selection, setSelection] = useState(undefined);
  const [showSearch, setShowSearch] = useState(false);
  const [editedRows, setEditedRows] = useState([]);
  const [onSelectRow, setOnSelectRow] = useState([]);
  const [openHelp, setOpenHelp] = useState(false);
  const [cols, setCols] = useState(defaultCols.filter(col => col.visible));

  // Query by operation helper
  const runQueryForOperation = useCallback(async (operationCode) => {
    try {
      setLoading(true);

      const baseParams = {
        checkEndOperation: operationCode,
        plant,
        use,
        disuse,
        checkStartOperation,
        checkStartTransaction,
        deviceLType,
        deviceMType,
        deviceSType,
        config,
        device,
        inMinTime,
        minWorkTime,
        inMaxTime,
        maxWorkTime,
        outTime,
        pcbTimeFrom,
        pcbTimeTo,
        fromOperEquipment,
        toOperEquipment,
        checkMagazine,
        mesAction
      };

      const cleanParams = Object.fromEntries(
        Object.entries(baseParams).filter(([_, v]) => v !== '' && v !== false && v !== null && v !== undefined)
      );

      const response = await axios.post(`${API_BASE_URL}/api/qtime/query`, {
        params: cleanParams
      });

      const formattedData = (response.data?.data || []).map(item => ({
        OPERATION: item.OPERATION ?? '',
        PLANT: item.PLANT ?? '',
        DEVICE_LTYPE: item.DEVICE_L_TYPE ?? '',
        DEVICE_MTYPE: item.DEVICE_M_TYPE ?? '',
        DEVICE_STYPE: item.DEVICE_S_TYPE ?? '',
        GROUP_VALUE: item.CONFIG ?? '',
        DEVICE: item.DEVICE ?? '',
        FROM_OPERATION: item.FROM_OPERATION ?? '',
        FROM_TRANSACTION: item.FROM_TRANSACTION ?? '',
        OPER_OUT_TIME: (item.OPER_OUT_TIME ?? item.OUT_TIME) ?? '',
        MIN_TIME: item.MIN_TIME ?? '',
        MAX_TIME: item.MAX_TIME ?? '',
        OPER_IN_MIN_TIME: item.OPER_IN_MIN_TIME ?? '',
        OPER_IN_MAX_TIME: item.OPER_IN_MAX_TIME ?? '',
        FROM_OPER_PCB: item.FROM_OPER_PCB ?? item.PCB_TIME_FROM ?? '',
        TO_OPER_PCB: item.TO_OPER_PCB ?? item.PCB_TIME_TO ?? '',
        ACTION_TYPE: item.ACTION_TYPE ?? '',
        MAGAZINE_CHECK: item.MAGAZINE_CHECK ?? item.CHECK_MAGAZINE ?? '',
        ACTIVE_FLAG: item.ACTIVE_FLAG ?? '',
        FROM_OPER_EQUIPMENT: item.FROM_OPER_EQUIPMENT ?? '',
        TO_OPER_EQUIPMENT: item.TO_OPER_EQUIPMENT ?? ''
      }));

      setGridData(formattedData);
      setNumRows(formattedData.length);
      message.success(`Fetched ${formattedData.length} records successfully`);
      return formattedData;
    } catch (error) {
      console.error('Error querying by operation:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, 
      plant, 
      use, 
      disuse, 
      checkStartOperation, 
      checkStartTransaction, 
      deviceLType, 
      deviceMType, 
      deviceSType, 
      config, device, 
      inMinTime, 
      minWorkTime, 
      inMaxTime, 
      maxWorkTime, 
      outTime, 
      pcbTimeFrom, 
      pcbTimeTo, 
      checkMagazine, 
      mesAction, 
      fromOperEquipment, 
      toOperEquipment]);

  // Query button handler
  const handleQuery = useCallback(async () => {
    await runQueryForOperation(checkEndOperation || '');
  }, [runQueryForOperation, checkEndOperation]);

  // Handle operation selection
  const handleOperationSelect = useCallback(async (operation) => {
    try {
      setLoading(true);
      setSelectedOperation(operation);

      // Update Check End Operation field and default Use/Disuse
      const opCode = operation.operation || '';
      setCheckEndOperation(opCode);
      setCheckEndOperationDisplay(`${opCode}${operation.longDesc ? ' : ' + operation.longDesc : ''}`);
      setUse(true);
      setDisuse(false);

      // Query data table for the selected operation
      await runQueryForOperation(opCode);
    } catch (error) {
      console.error('Error querying data for operation:', error);
      message.error('Failed to fetch data for the selected operation');
    } finally {
      setLoading(false);
    }
  }, [runQueryForOperation]);

  // Update operations grid data when operationsList changes
  React.useEffect(() => {
    if (operationsList && operationsList.length > 0) {
      const filtered = operationsList.filter(op => {
        const text = operationsSearchText.trim().toLowerCase();
        if (!text) return true;
        const opVal = (op.operation || '').toLowerCase();
        const descVal = (op.longDesc || '').toLowerCase();
        return opVal.includes(text) || descVal.includes(text);
      });
      const formattedData = filtered.map(operation => ({
        operation: operation.operation || '',
        LONG_DESC: operation.longDesc || ''
      }));
      setOperationsGridData(formattedData);
      setOperationsNumRows(formattedData.length);
    } else {
      setOperationsGridData([]);
      setOperationsNumRows(0);
    }
  }, [operationsList, operationsSearchText]);

  // Handle operations table cell click
  const handleOperationsCellClick = useCallback((cell) => {
    const [col, row] = cell;
    if (row < operationsGridData.length) {
      const gridRow = operationsGridData[row];
      if (gridRow && handleOperationSelect) {
        handleOperationSelect({ operation: gridRow.operation, longDesc: gridRow.LONG_DESC });
      }
    }
  }, [operationsGridData, handleOperationSelect]);

  // Handle results table cell click to populate form inputs
  const handleResultCellClick = useCallback((cell) => {
    const [col, row] = cell;
    if (row >= gridData.length) return;
    const r = gridData[row] || {};

    const toBool = (v) => v === true || v === 1 || v === '1' || v === 'Y' || v === 'y';

    // Store original row data for update conditions
    setSelectedRowData(r);

    setCheckEndOperation(r.OPERATION ?? '');
    setCheckEndOperationDisplay(formatOperationDisplay(r.OPERATION ?? '') || (r.OPERATION ?? ''));
    if (r.ACTIVE_FLAG !== undefined) {
      const isUse = toBool(r.ACTIVE_FLAG);
      setUse(isUse);
      setDisuse(!isUse);
    }
    setPlant(r.PLANT ?? plant);
    const fromOpCode = r.FROM_OPERATION ?? '';
    setCheckStartOperation(fromOpCode);
    // Ensure Select shows formatted label even if options not loaded yet
    if (fromOpCode) {
      const display = formatOperationDisplay(fromOpCode);
      if (display) {
        const exists = checkStartOptions.some(opt => opt?.value === fromOpCode);
        if (!exists) {
          setCheckStartOptions(prev => [{ value: fromOpCode, label: (<span style={{ fontWeight: 'bold' }}>{display}</span>) }, ...prev]);
        }
      }
    }
    setCheckStartTransaction(r.FROM_TRANSACTION ?? '');
    setDeviceLType(r.DEVICE_LTYPE ?? '');
    setDeviceMType(r.DEVICE_MTYPE ?? '');
    setDeviceSType(r.DEVICE_STYPE ?? '');
    setConfig(r.GROUP_VALUE ?? '');
    setDevice(r.DEVICE ?? '');
    setInMinTime(r.OPER_IN_MIN_TIME ?? '');
    setMinWorkTime(r.MIN_TIME ?? '');
    setInMaxTime(r.OPER_IN_MAX_TIME ?? '');
    setMaxWorkTime(r.MAX_TIME ?? '');
    setOutTime(r.OPER_OUT_TIME ?? '');
    setPcbTimeFrom(toBool(r.FROM_OPER_PCB ?? r.PCB_TIME_FROM));
    setPcbTimeTo(toBool(r.TO_OPER_PCB ?? r.PCB_TIME_TO));
    setCheckMagazine(toBool(r.MAGAZINE_CHECK));
    setMesAction(r.ACTION_TYPE ?? '');
    setFromOperEquipment(r.FROM_OPER_EQUIPMENT ?? '');
    setToOperEquipment(r.TO_OPER_EQUIPMENT ?? '');
    message.info(`Selected row for update: ${r.OPERATION || 'Unknown'}`);
  }, [gridData, plant, formatOperationDisplay, checkStartOptions]);

  // Reload operations when plant changes
  React.useEffect(() => {
    if (plant) {
      loadOperations();
    }
  }, [plant, loadOperations]);

  // When plant changes, reset Device S Type selection and options so it reloads per plant
  React.useEffect(() => {
    setDeviceSType('');
    setDeviceSTypeOptions([]);
    // Also reset Check Start Operation and Device to reflect plant change
    setCheckStartOperation('');
    setCheckStartOptions([]);
    setDevice('');
    setDeviceOptions([]);
  }, [plant]);

  // Reset all fields
  const handleReset = useCallback(() => {
    setCheckEndOperation('');
    setUse(false);
    setDisuse(false);
    setPlant('ITMVPSG');
    setCheckStartOperation('');
    setCheckStartTransaction('');
    setDeviceLType('');
    setDeviceMType('');
    setDeviceSType('');
    setConfig('');
    setDevice('');
    setInMinTime('');
    setMinWorkTime('');
    setInMaxTime('');
    setMaxWorkTime('');
    setOutTime('');
    setPcbTimeFrom(false);
    setPcbTimeTo(false);
    setCheckMagazine(false);
    setMesAction('');
    setFromOperEquipment('');
    setToOperEquipment('');
    setGridData([]);
    setNumRows(0);
    // Clear operations side filters/selections
    setOperationsSearchText('');
    setSelectedOperation(null);
    setOperationsSelection(undefined);
    setOperationsShowSearch(false);
    message.info('Form reset');
  }, []);

  // Reset only right-side form input fields (keep plant and selected operation)
  const resetInputFields = useCallback(() => {
    // Keep checkEndOperation and plant as-is
    setUse(false);
    setDisuse(false);
    setCheckStartOperation('');
    setCheckStartTransaction('');
    setDeviceLType('');
    setDeviceMType('');
    setDeviceSType('');
    setConfig('');
    setDevice('');
    setInMinTime('');
    setMinWorkTime('');
    setInMaxTime('');
    setMaxWorkTime('');
    setOutTime('');
    setPcbTimeFrom(false);
    setPcbTimeTo(false);
    setCheckMagazine(false);
    setMesAction('');
    setFromOperEquipment('');
    setToOperEquipment('');
    setSelectedRowData(null);
    setValidationErrors({});
  }, []);


  // Insert data function
  const handleInsert = useCallback(async () => {
    try {
      // Validate required fields
      if (!validateRequiredFields()) {
        message.error('Please fill in all required fields');
        return;
      }

      setLoading(true);
      
      const params = {
        operation: checkEndOperation,
        plant,
        use,
        disuse,
        checkStartOperation,
        checkStartTransaction,
        deviceLType,
        deviceMType,
        deviceSType,
        config,
        device,
        inMinTime,
        minWorkTime,
        inMaxTime,
        maxWorkTime,
        outTime,
        pcbTimeFrom,
        pcbTimeTo,
        checkMagazine,
        mesAction,
        fromOperEquipment,
        toOperEquipment
      };

      const response = await axios.post(`${API_BASE_URL}/api/qtime/insert`, {
        params
      });

      if (response.data.success) {
        message.success('Data inserted successfully');
        // Refresh the data after insert
        await runQueryForOperation(checkEndOperation);
      } else {
        message.error(response.data.message || 'Failed to insert data');
      }
    } catch (error) {
      console.error('Error inserting data:', error);
      message.error(error.response?.data?.detail || 'Failed to insert data');
    } finally {
      setLoading(false);
    }
  }, [checkEndOperation, 
      plant, 
      use, 
      disuse, 
      checkStartOperation, 
      checkStartTransaction, 
      deviceLType, 
      deviceMType, 
      deviceSType, 
      config, 
      device, 
      inMinTime, 
      minWorkTime, 
      inMaxTime, 
      maxWorkTime, 
      outTime, 
      pcbTimeFrom, 
      pcbTimeTo, 
      checkMagazine, 
      mesAction, 
      fromOperEquipment, 
      toOperEquipment, 
      runQueryForOperation,
      validateRequiredFields]);

  // Update data function
  const handleUpdate = useCallback(async () => {
    try {
      if (!selectedRowData) {
        message.warning('Please select a row from the data table first');
        return;
      }

      // Validate required fields
      if (!validateRequiredFields()) {
        message.error('Please fill in all required fields');
        return;
      }

      setLoading(true);
      
      // Debug: Log selected row data
      console.log('Selected Row Data:', selectedRowData);
      
      const params = {
        // Use original row data for WHERE conditions
        originalOperation: selectedRowData.OPERATION ?? '',
        originalPlant: selectedRowData.PLANT ?? plant ?? 'ITMVPSG',
        originalDeviceSType: selectedRowData.DEVICE_STYPE ?? '',
        originalCheckStartOperation: selectedRowData.FROM_OPERATION ?? '',
        originalCheckStartTransaction: selectedRowData.FROM_TRANSACTION ?? '',
        originalDevice: selectedRowData.DEVICE ?? '',
        originalDeviceLType: (selectedRowData.DEVICE_LTYPE ?? '').toString().trim(),
        originalDeviceMType: (selectedRowData.DEVICE_MTYPE ?? '').toString().trim(),
        originalConfig: selectedRowData.GROUP_VALUE ?? '',
        originalInMinTime: (selectedRowData.OPER_IN_MIN_TIME ?? selectedRowData.OPER_IN_TIME) ?? '',
        originalOutTime: (selectedRowData.OPER_OUT_TIME ?? selectedRowData.OUT_TIME) ?? '',
        originalMinWorkTime: selectedRowData.MIN_TIME ?? '',
        originalMaxWorkTime: selectedRowData.MAX_TIME ?? '',
        originalInMaxTime: (selectedRowData.OPER_IN_MAX_TIME ?? selectedRowData.OPER_IN_TIME) ?? '',
        originalMesAction: selectedRowData.ACTION_TYPE ?? '',
        originalCheckMagazine: selectedRowData.MAGAZINE_CHECK ?? '',
        originalFromOperEquipment: selectedRowData.FROM_OPER_EQUIPMENT ?? '',
        originalToOperEquipment: selectedRowData.TO_OPER_EQUIPMENT ?? '',
        // New values from form
        operation: checkEndOperation,
        plant,
        use,
        disuse,
        checkStartOperation,
        checkStartTransaction,
        deviceLType,
        deviceMType,
        deviceSType,
        config,
        device,
        inMinTime,
        minWorkTime,
        inMaxTime,
        maxWorkTime,
        outTime,
        pcbTimeFrom,
        pcbTimeTo,
        checkMagazine,
        mesAction,
        fromOperEquipment,
        toOperEquipment
      };
      
      // Debug: Log form values
      console.log('Form Values:', {
        deviceLType,
        deviceMType,
        deviceSType,
        config,
        device
      });

      const response = await axios.post(`${API_BASE_URL}/api/qtime/update`, {
        params
      });

      if (response.data.success) {
        message.success('Data updated successfully');
        // Refresh the data after update and auto-select the updated row
        const refreshed = await runQueryForOperation(checkEndOperation);
        if (Array.isArray(refreshed)) {
          const match = refreshed.find(r => {
            const opOk = (r.OPERATION || '') === (checkEndOperation || '');
            const plantOk = (r.PLANT || '') === (plant || '');
            const stypeOk = (r.DEVICE_STYPE || '') === (deviceSType || '');
            const fromOpOk = (r.FROM_OPERATION || '') === (checkStartOperation || '');
            const fromTxnOk = (r.FROM_TRANSACTION || '') === (checkStartTransaction || '');
            const deviceOk = (r.DEVICE || '') === (device || '');
            const configOk = (r.GROUP_VALUE || '') === (config || '');
            const lOk = (r.DEVICE_LTYPE || '') === (deviceLType || '');
            const mOk = (r.DEVICE_MTYPE || '') === (deviceMType || '');
            return opOk && plantOk && stypeOk && fromOpOk && fromTxnOk && deviceOk && configOk && lOk && mOk;
          });
          if (match) {
            setSelectedRowData(match);
          }
        }
      } else {
        message.error(response.data.message || 'Failed to update data');
      }
    } catch (error) {
      console.error('Error updating data:', error);
      message.error(error.response?.data?.detail || 'Failed to update data');
    } finally {
      setLoading(false);
    }
  }, [selectedRowData, 
      checkEndOperation, 
      plant, 
      use, 
      disuse, 
      checkStartOperation, 
      checkStartTransaction, 
      deviceLType, 
      deviceMType, 
      deviceSType, 
      config, 
      device, 
      inMinTime, 
      minWorkTime, 
      inMaxTime, 
      maxWorkTime, 
      outTime, 
      pcbTimeFrom, 
      pcbTimeTo, 
      checkMagazine, 
      mesAction, 
      fromOperEquipment, 
      toOperEquipment,
      runQueryForOperation,
      validateRequiredFields
      ]);

  // Delete data function
  const handleDelete = useCallback(async () => {
    try {
      if (!selectedRowData) {
        message.warning('Please select a row from the data table first');
        return;
      }

      setLoading(true);

      const params = {
        // Original values used to precisely match the row
        originalOperation: selectedRowData.OPERATION ?? '',
        originalPlant: selectedRowData.PLANT ?? plant ?? 'ITMVPSG',
        originalDeviceSType: selectedRowData.DEVICE_STYPE ?? '',
        originalCheckStartOperation: selectedRowData.FROM_OPERATION ?? '',
        originalCheckStartTransaction: selectedRowData.FROM_TRANSACTION ?? '',
        originalDevice: selectedRowData.DEVICE ?? '',
        originalDeviceLType: (selectedRowData.DEVICE_LTYPE ?? '').toString().trim(),
        originalDeviceMType: (selectedRowData.DEVICE_MTYPE ?? '').toString().trim(),
        originalConfig: selectedRowData.GROUP_VALUE ?? '',
        originalOutTime: (selectedRowData.OPER_OUT_TIME ?? selectedRowData.OUT_TIME) ?? '',
        originalMinWorkTime: selectedRowData.MIN_TIME ?? '',
        originalMaxWorkTime: selectedRowData.MAX_TIME ?? '',
        originalInMaxTime: (selectedRowData.OPER_IN_MAX_TIME ?? selectedRowData.OPER_IN_TIME) ?? '',
        originalMesAction: selectedRowData.ACTION_TYPE ?? '',
        originalCheckMagazine: selectedRowData.MAGAZINE_CHECK ?? '',
        originalFromOperEquipment: selectedRowData.FROM_OPER_EQUIPMENT ?? '',
        originalToOperEquipment: selectedRowData.TO_OPER_EQUIPMENT ?? ''
      };

      const response = await axios.post(`${API_BASE_URL}/api/qtime/delete`, {
        params
      });

      if (response.data.success) {
        message.success('Data deleted successfully');
        // Refresh data table for current operation, then clear only form inputs
        if (checkEndOperation) {
          await runQueryForOperation(checkEndOperation);
        }
        resetInputFields();
      } else {
        message.error(response.data.message || 'Failed to delete data');
      }
    } catch (error) {
      console.error('Error deleting data:', error);
      message.error(error.response?.data?.detail || 'Failed to delete data');
    } finally {
      setLoading(false);
    }
  }, [selectedRowData, checkEndOperation, runQueryForOperation, resetInputFields]);

  return (
    <div style={{ padding: '20px 0px' }}>
      <style>{`
        .${boldSelectClass} .ant-select-selection-item { font-weight: 700; }
        .${boldSelectClass} .ant-select-item-option-content { font-weight: 700; }
      `}</style>
      {/* Header */}
      <Card  styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              QTime Management
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Manage QTime configuration and operations
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <Button 
              type="primary" 
              icon={<SearchOutlined />} 
              onClick={handleQuery}
              loading={loading}
            >
              Query
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button 
              type="default" 
              icon={<PlusOutlined />} 
              onClick={handleInsert}
              disabled={loading || !checkEndOperation || !plant}
              style={{ background: '#52c41a', borderColor: '#52c41a', color: 'white' }}
            >
              Insert
            </Button>
            <Button 
              type="default" 
              icon={<EditOutlined />} 
              onClick={handleUpdate}
              disabled={loading || !selectedRowData}
              style={{ background: '#1890ff', borderColor: '#1890ff', color: 'white' }}
            >
              Update
            </Button>
            <Button 
              danger 
              icon={<DeleteOutlined />} 
              onClick={handleDelete}
              disabled={loading || !checkEndOperation || !plant}
            >
              Delete
            </Button>
          </div>
        </div>
      </Card>

      {/* Split Screen Layout */}
      <div style={{ display: 'flex', gap: '0px', height: 'calc(107vh - 200px)' }}>
        {/* Left Side - Operations Table */}
        <div style={{ width: '350px', flexShrink: 0 }}>
          <Card 
            size="small" 
            style={{ height: '100%' }} 
            styles={{ 
              body: { 
                padding: 0, 
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              } 
            }}
          >
            {/* Header */}
            <div style={{ 
              padding: '16px 20px', 
              borderBottom: '1px solid #f0f0f0',
              background: 'linear-gradient(135deg, #667eea 0%, #a27ec5ff 100%)',
              color: 'white'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Typography.Title level={4} style={{ margin: 0, color: 'white' }}>
                    <PlayCircleOutlined style={{ marginRight: '8px' }} />
                    Operations
                  </Typography.Title>
                  <Typography.Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>
                    Click on a row to select operation
                  </Typography.Text>
                </div>               
                  <Button 
                    size="small" 
                    icon={<ReloadOutlined />} 
                    onClick={loadOperations}
                    loading={loadingOperations}
                    style={{
                      background: 'rgba(255,255,255,0.2)',
                      border: '1px solid rgba(255,255,255,0.3)',
                      color: 'white'
                    }}
                  >
                    Refresh
                  </Button>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Input
                    value={operationsSearchText}
                    onChange={(e) => setOperationsSearchText(e.target.value)}
                    placeholder="Quick search"
                    allowClear
                    style={{ width: 350, background: 'rgba(255,255,255,0.9)' }}
                  />
            </div>
            
            {/* Operations Table */}
            <div style={{ 
              flex: 1, 
              overflow: 'hidden',
              background: 'linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)'
            }}>
              {loadingOperations ? (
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
                <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Loading operations...</span>
                </div>
              ) : operationsList.length > 0 ? (
                <div style={{ height: '100%' }}>
                  <TableManager
                    setSelection={setOperationsSelection}
                    selection={operationsSelection}
                    setShowSearch={setOperationsShowSearch}
                    onCellClicked={handleOperationsCellClick}
                    showSearch={operationsShowSearch}
                    setEditedRows={setOperationsEditedRows}
                    setOnSelectRow={setOperationsOnSelectRow}
                    setOpenHelp={setOperationsOpenHelp}
                    openHelp={operationsOpenHelp}
                    setGridData={setOperationsGridData}
                    gridData={operationsGridData}
                    handleRestSheet={() => {}}
                    numRows={operationsNumRows}
                    handleRowAppend={() => {}}
                    setCols={setOperationsCols}
                    cols={operationsCols}
                    defaultCols={operationsDefaultCols}
                    canEdit={false}
                    onLoadMore={() => Promise.resolve([])}
                  />
                </div>
              ) : (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  height: '200px',
                  flexDirection: 'column'
                }}>
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <div>
                        <Typography.Text type="secondary" style={{ fontSize: '14px' }}>
                          No operations available
                        </Typography.Text>
                        <br />
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                          Click refresh to reload
                        </Typography.Text>
                      </div>
                    }
                  />
                </div>
              )}
            </div>

            {/* Footer Stats */}
            {operationsList.length > 0 && (
              <div style={{ 
                padding: '12px 20px', 
                borderTop: '1px solid #f0f0f0',
                background: '#fafafa',
                fontSize: '11px',
                color: '#8c8c8c',
                textAlign: 'center'
              }}>
                {operationsList.length} operation{operationsList.length !== 1 ? 's' : ''} available
                {selectedOperation && (
                  <span style={{ marginLeft: '8px', color: '#1677ff' }}>
                    • {selectedOperation.operation} selected
                  </span>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Right Side - Input Fields and Data Table */}
        <div style={{ flex: 1, minWidth: 0 }}>

      {/* Search Filters Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card  styles={{ body: { padding: 16, paddingBottom: 20, fontWeight: 'bold' } }}>
          <Row gutter={[16, 16]} align="middle">
            {/* Plant */}
            <Col span={3}>
              <FloatingLabel label="Plant">
                <Select
                  value={plant || undefined}
                  onChange={setPlant}
                  placeholder="Select Plant"
                  style={{ width: '100%', marginTop: 0, height: '36px' }}
                  className={boldSelectClass}
                  allowClear
                  options={[
                    toBoldOption('ITMVPSG'),
                    toBoldOption('ITMVIET'),
                    toBoldOption('ITMVSNR')
                  ]}
                />
              </FloatingLabel>
            </Col>
            {/* Use */}
            <Col span={3}>
              <FloatingLabel label="Use">
                <Checkbox
                  checked={use}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setUse(true);
                      setDisuse(false);
                    } else {
                      setUse(false);
                    }
                  }}
                  style={{ marginTop: 8 }}
                >
                  Use
                </Checkbox>
              </FloatingLabel>
            </Col>

            {/* Disuse */}
            <Col span={3}>
              <FloatingLabel label="Disuse">
                <Checkbox
                  checked={disuse}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setDisuse(true);
                      setUse(false);
                    } else {
                      setDisuse(false);
                    }
                  }}
                  style={{ marginTop: 8 }}
                >
                  Disuse
                </Checkbox>
              </FloatingLabel>
            </Col>

          </Row>
          </Card>
          <Card  styles={{ body: { padding: 16, paddingBottom: 20, fontWeight: 'bold' } }}>
          <Row gutter={[16, 16]} align="middle">  
            {/* Check End Operation */}
            <Col span={4}>
              <FloatingLabel label="Check End Operation">
                <Input
                  value={checkEndOperationDisplay || checkEndOperation}
                  placeholder="Enter operation"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                  disabled
                />
              </FloatingLabel>
            </Col>

            {/* Check Start Operation */}
            <Col span={4}>
              <FloatingLabel label="Check Start Operation">
                <Select
                  value={checkStartOperation || undefined}
                  onChange={(value) => {
                    setCheckStartOperation(value);
                    if (validationErrors.checkStartOperation) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.checkStartOperation;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select Operation"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.checkStartOperation ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  options={checkStartOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingStartOps}
                  status={validationErrors.checkStartOperation ? 'error' : undefined}
                  onDropdownVisibleChange={(open) => {
                    if (open) {
                      loadStartOperations();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>

            {/* Check Start Transaction */}
            <Col span={4}>
              <FloatingLabel label="Check Start Transaction">
                <Select
                  value={checkStartTransaction || undefined}
                  onChange={(value) => {
                    setCheckStartTransaction(value);
                    if (validationErrors.checkStartTransaction) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.checkStartTransaction;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select Transaction"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.checkStartTransaction ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.checkStartTransaction ? 'error' : undefined}
                  options={[
                    toBoldOption('SPIN'),
                    toBoldOption('SPOU')
                  ]}
                />
              </FloatingLabel>
            </Col>

            {/* Device L Type */}
            <Col span={3}>
              <FloatingLabel label="Device L Type">
                <Select
                  value={deviceLType || undefined}
                  onChange={(value) => {
                    setDeviceLType(value);
                    if (validationErrors.deviceLType) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.deviceLType;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select L Type"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.deviceLType ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.deviceLType ? 'error' : undefined}
                  options={[
                    toBoldOption('ALL'),
                    toBoldOption('PCM'),
                    toBoldOption('PMP'),
                    toBoldOption('Wafer')
                  ]}
                />
              </FloatingLabel>
            </Col>

            {/* Device M Type */}
            <Col span={3}>
              <FloatingLabel label="Device M Type">
                <Select
                  value={deviceMType || undefined}
                  onChange={(value) => {
                    setDeviceMType(value);
                    if (validationErrors.deviceMType) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.deviceMType;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select M Type"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.deviceMType ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.deviceMType ? 'error' : undefined}
                  options={[
                    toBoldOption('ALL'),
                    toBoldOption('PCM'),
                    toBoldOption('PMP')
                  ]}
                />
              </FloatingLabel>
            </Col>

            {/* Device S Type */}
            <Col span={3}>
              <FloatingLabel label="Device S Type">
                <Select
                  value={deviceSType || undefined}
                  onChange={(value) => {
                    setDeviceSType(value);
                    if (validationErrors.deviceSType) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.deviceSType;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select S Type"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.deviceSType ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.deviceSType ? 'error' : undefined}
                  options={deviceSTypeOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingSType}
                  onDropdownVisibleChange={(open) => {
                    if (open && deviceSTypeOptions.length === 0) {
                      loadDeviceSTypes();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>

            {/* Config */}
            <Col span={3}>
              <FloatingLabel label="Config">
                <Select
                  value={config || undefined}
                  onChange={(value) => {
                    setConfig(value);
                    if (validationErrors.config) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.config;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Config"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.config ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.config ? 'error' : undefined}
                  options={configOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingConfig}
                  onDropdownVisibleChange={(open) => {
                    if (open && configOptions.length === 0) {
                      loadConfig();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>

            {/* Device */}
            <Col span={5}>
              <FloatingLabel label="Device">
                <Select
                  value={device || undefined}
                  onChange={(value) => {
                    setDevice(value);
                    if (validationErrors.device) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.device;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Device"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.device ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.device ? 'error' : undefined}
                  options={deviceOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={loadingDevices}
                  onDropdownVisibleChange={(open) => {
                    if (open && deviceOptions.length === 0) {
                      loadDevices();
                    }
                  }}
                />
              </FloatingLabel>
            </Col>

            {/* In Min Time */}
            <Col span={4}>
              <FloatingLabel label="In Min Time (Hr.)">
                <Input
                  value={inMinTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setInMinTime(value);
                    }
                  }}
                  placeholder="Min Time"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>

            {/* Min Work Time */}
            <Col span={4}>
              <FloatingLabel label="Min Work Time (Min.)">
                <Input
                  value={minWorkTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setMinWorkTime(value);
                    }
                  }}
                  placeholder="Min Work"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>

            {/* In Max Time */}
            <Col span={4}>
              <FloatingLabel label="In Max Time (Hr.)">
                <Input
                  value={inMaxTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setInMaxTime(value);
                    }
                  }}
                  placeholder="Max Time"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>

            {/* Max Work Time */}
            <Col span={4}>
              <FloatingLabel label="Max Work Time (Min.)">
                <Input
                  value={maxWorkTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setMaxWorkTime(value);
                    }
                  }}
                  placeholder="Max Work"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>

            {/* Out Time */}
            <Col span={3}>
              <FloatingLabel label="Out Time (Hr.)">
                <Input
                  value={outTime}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow numbers and decimal point
                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                      setOutTime(value);
                    }
                  }}
                  placeholder="Out Time"
                  style={{ width: '100%', marginTop: 0, height: '36px', fontWeight: 'bold' }}
                />
              </FloatingLabel>
            </Col>

            {/* PCB Time From */}
            <Col span={3}>
              <FloatingLabel label="PCB Time (From)">
                <Checkbox
                  checked={pcbTimeFrom}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPcbTimeFrom(checked);
                    if (!checked) {
                      setFromOperEquipment('');
                      setValidationErrors(prev => {
                        const ne = { ...prev };
                        delete ne.fromOperEquipment;
                        return ne;
                      });
                    }
                  }}
                  style={{ marginTop: 8 }}
                >
                  From
                </Checkbox>
              </FloatingLabel>
            </Col>

            {/* From Oper Equipment */}
            {pcbTimeFrom && (
              <Col span={4}>
                <FloatingLabel label="From Oper Equipment">
                  <Select
                    value={fromOperEquipment || undefined}
                    onChange={(value) => {
                      setFromOperEquipment(value);
                      if (validationErrors.fromOperEquipment) {
                        setValidationErrors(prev => {
                          const ne = { ...prev };
                          delete ne.fromOperEquipment;
                          return ne;
                        });
                      }
                    }}
                    placeholder="Select Equipment"
                    style={{ 
                      width: '100%', 
                      marginTop: 0, 
                      height: '36px',
                      borderColor: validationErrors.fromOperEquipment ? '#ff4d4f' : undefined
                    }}
                    className={boldSelectClass}
                    allowClear
                    status={validationErrors.fromOperEquipment ? 'error' : undefined}
                    options={[
                      toBoldOption('SPI'),
                      toBoldOption('AOI'),
                      toBoldOption('PCB UNPACKING'),
                      toBoldOption('SMT1 SP START'),
                      toBoldOption('SMT1 SP END'),
                      toBoldOption('SMT1 POST-AOI START'),
                      toBoldOption('SMT1 POST-AOI END'),
                      toBoldOption('SMT2 SP START'),
                      toBoldOption('SMT2 SP END'),
                      toBoldOption('SMT2 POST-AOI START'),
                      toBoldOption('SMT2 POST-AOI END'),
                      toBoldOption('SMT3 SP START'),
                      toBoldOption('SMT3 SP END'),
                      toBoldOption('SMT3 POST-AOI START'),
                      toBoldOption('SMT3 POST-AOI END'),
                      toBoldOption('DEFLUX START'),
                      toBoldOption('DEFLUX END'),
                      toBoldOption('DEFLUX BAKE START'),
                      toBoldOption('DEFLUX BAKE END'),
                      toBoldOption('PLASMA START'),
                      toBoldOption('PLASMA END'),
                      toBoldOption('UNDERFILL START'),
                      toBoldOption('UNDERFILL END'),
                      toBoldOption('CURE START'),
                      toBoldOption('CURE END'),
                      toBoldOption('MOLD PLASMA START'),
                      toBoldOption('MOLD PLASMA END'),
                      toBoldOption('MOLD START'),
                      toBoldOption('MOLD END'),
                      toBoldOption('SAW START'),
                      toBoldOption('SAW END'),
                      toBoldOption('SAW BAKE START'),
                      toBoldOption('SAW BAKE END')                   
                    ]}
                  />
                </FloatingLabel>
              </Col>
            )}

            {/* PCB Time To */}
            <Col span={3}>
              <FloatingLabel label="PCB Time (To)">
                <Checkbox
                  checked={pcbTimeTo}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setPcbTimeTo(checked);
                    if (!checked) {
                      setToOperEquipment('');
                      setValidationErrors(prev => {
                        const ne = { ...prev };
                        delete ne.toOperEquipment;
                        delete ne.pcbTimeTo;
                        return ne;
                      });
                    } else {
                      setValidationErrors(prev => {
                        const ne = { ...prev };
                        delete ne.pcbTimeTo;
                        return ne;
                      });
                    }
                  }}
                  style={{ 
                    marginTop: 8,
                    color: validationErrors.pcbTimeTo ? '#ff4d4f' : undefined
                  }}
                >
                  To
                </Checkbox>
                {validationErrors.pcbTimeTo && (
                  <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                    {validationErrors.pcbTimeTo}
                  </div>
                )}
              </FloatingLabel>
            </Col>

            {/* To Oper Equipment */}
            {pcbTimeTo && (
              <Col span={4}>
                <FloatingLabel label="To Oper Equipment">
                  <Select
                    value={toOperEquipment || undefined}
                    onChange={(value) => {
                      setToOperEquipment(value);
                      if (validationErrors.toOperEquipment) {
                        setValidationErrors(prev => {
                          const ne = { ...prev };
                          delete ne.toOperEquipment;
                          return ne;
                        });
                      }
                    }}
                    placeholder="Select Equipment"
                    style={{ 
                      width: '100%', 
                      marginTop: 0, 
                      height: '36px',
                      borderColor: validationErrors.toOperEquipment ? '#ff4d4f' : undefined
                    }}
                    className={boldSelectClass}
                    allowClear
                    status={validationErrors.toOperEquipment ? 'error' : undefined}
                    options={[
                      toBoldOption('SPI'),
                      toBoldOption('AOI'),
                      toBoldOption('PCB UNPACKING'),
                      toBoldOption('SMT1 SP START'),
                      toBoldOption('SMT1 SP END'),
                      toBoldOption('SMT1 POST-AOI START'),
                      toBoldOption('SMT1 POST-AOI END'),
                      toBoldOption('SMT2 SP START'),
                      toBoldOption('SMT2 SP END'),
                      toBoldOption('SMT2 POST-AOI START'),
                      toBoldOption('SMT2 POST-AOI END'),
                      toBoldOption('SMT3 SP START'),
                      toBoldOption('SMT3 SP END'),
                      toBoldOption('SMT3 POST-AOI START'),
                      toBoldOption('SMT3 POST-AOI END'),
                      toBoldOption('DEFLUX START'),
                      toBoldOption('DEFLUX END'),
                      toBoldOption('DEFLUX BAKE START'),
                      toBoldOption('DEFLUX BAKE END'),
                      toBoldOption('PLASMA START'),
                      toBoldOption('PLASMA END'),
                      toBoldOption('UNDERFILL START'),
                      toBoldOption('UNDERFILL END'),
                      toBoldOption('CURE START'),
                      toBoldOption('CURE END'),
                      toBoldOption('MOLD PLASMA START'),
                      toBoldOption('MOLD PLASMA END'),
                      toBoldOption('MOLD START'),
                      toBoldOption('MOLD END'),
                      toBoldOption('SAW START'),
                      toBoldOption('SAW END'),
                      toBoldOption('SAW BAKE START'),
                      toBoldOption('SAW BAKE END')                   
                    ]}
                  />
                </FloatingLabel>
              </Col>
            )}

            {/* Check Magazine */}
            <Col span={3}>
              <FloatingLabel label="Check Magazine">
                <Checkbox
                  checked={checkMagazine}
                  onChange={(e) => setCheckMagazine(e.target.checked)}
                  style={{ marginTop: 8 }}
                >
                  Magazine
                </Checkbox>
              </FloatingLabel>
            </Col>

            {/* MES Action */}
            <Col span={4}>
              <FloatingLabel label="MES Action">
                <Select
                  value={mesAction || undefined}
                  onChange={(value) => {
                    setMesAction(value);
                    if (validationErrors.mesAction) {
                      setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.mesAction;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Select Action"
                  style={{ 
                    width: '100%', 
                    marginTop: 0, 
                    height: '36px',
                    borderColor: validationErrors.mesAction ? '#ff4d4f' : undefined
                  }}
                  className={boldSelectClass}
                  allowClear
                  status={validationErrors.mesAction ? 'error' : undefined}
                  options={[
                    toBoldOption('MES LOT HOLD'),
                    toBoldOption('MES MOVE-IN INTERLOCK')
                  ]}
                />
              </FloatingLabel>
            </Col>

          </Row>
        </Card>
      </div>

      {/* Data Table Section */}
      <Card  style={{ height: 'calc(83vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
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
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Loading data...</span>
            </div>
          )}
          
          {/* Data Grid Component */}
          <TableManager
            setSelection={setSelection}
            selection={selection}
            setShowSearch={setShowSearch}
            onCellClicked={handleResultCellClick}
            showSearch={showSearch}
            setEditedRows={setEditedRows}
            setOnSelectRow={setOnSelectRow}
            setOpenHelp={setOpenHelp}
            openHelp={openHelp}
            setGridData={setGridData}
            gridData={gridData}
            handleRestSheet={() => {}}
            numRows={numRows}
            handleRowAppend={() => {}}
            setCols={setCols}
            cols={cols}
            defaultCols={defaultCols}
            canEdit={true}
            onLoadMore={() => Promise.resolve([])}
          />
        </div>
      </Card>
        </div>
      </div>
    </div>
  );
};

export default ManagerQtime;
