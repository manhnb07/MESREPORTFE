import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { Button, Card, Col, Form, Input, InputNumber, Modal, Row, message, Select, Checkbox, Table, Popconfirm } from 'antd';
import { InfoCircleOutlined, AppstoreAddOutlined, BarcodeOutlined, ProfileOutlined, WarningOutlined, TableOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import ViewEmapTable from './Table/ViewE-mapTable';
import LossinfomationTbale from './Table/LossinfomationTbale';
import {
  getLotInfo,
  saveLotInfo,
  getPcbList,
  setPcbList,
  getEmapInfo,
  setEmapInfo,
  getLossInfo,
  setLossInfo,
  buildGridColumnsFromModel,
  buildGridDataFromModel
} from './components/information';
import { HOST_API_SERVER } from '../../services/config';

const FloatingLabel = ({ label, children }) => (
  <div style={{ position: 'relative', width: '100%' }}>
    <span
      style={{
        position: 'absolute',
        top: -9,
        left: 10,
        background: '#fff',
        padding: '0 6px',
        fontSize: 12,
        color: '#1677ff',
        lineHeight: 1,
        zIndex: 2,
        pointerEvents: 'none',
        borderRadius: 4,
        border: '1px solid #e6f4ff',
        boxShadow: '0 1px 2px rgba(22, 119, 255, 0.08)'
      }}
    >
      {label}
    </span>
    {children}
  </div>
);

const FloatingFormItem = ({ label, name, rules, style, children }) => (
  <div style={{ position: 'relative', width: '100%', marginBottom: 14, ...style }}>
    <span
      style={{
        position: 'absolute',
        top: -10,
        left: 10,
        background: 'rgba(255,255,255,0.96)',
        padding: '2px 8px',
        fontSize: 12,
        color: '#2a5bd7',
        lineHeight: 1.1,
        zIndex: 2,
        pointerEvents: 'none',
        borderRadius: 6,
        border: '1px solid #e6f0ff',
        boxShadow: '0 1px 2px rgba(22, 119, 255, 0.08), 0 0 0 1px rgba(22,119,255,0.02)'
      }}
    >
      {label}
    </span>
    <Form.Item name={name} rules={rules} style={{ marginBottom: 0 }}>
      {children}
  </Form.Item>
  </div>
);

const emapContainerStyle = {
  width: '100%',
  height: '100%',
  padding: 12,
  background: 'linear-gradient(180deg, #f7f9fc 0%, #f3f6fb 100%)',
  border: '1px solid #e6ecf7',
  borderRadius: 10,
  boxShadow: '0 1px 2px rgba(15, 32, 67, 0.04), 0 6px 16px -8px rgba(15, 32, 67, 0.08)',
  overflow: 'auto',
  boxSizing: 'border-box'
};

const emapTableStyle = {
  borderCollapse: 'separate',
  borderSpacing: 0,
  width: '100%',
  minWidth: 820,
  fontSize: 11,
  color: '#0f1c2e',
  tableLayout: 'fixed',
  borderRadius: 8,
  overflow: 'hidden'
};

const emapHeaderCellStyle = {
  background: 'linear-gradient(180deg, #3f6db2 0%, #355f9d 100%)',
  color: '#fff',
  border: '1px solid #355f9d',
  padding: '5px 8px',
  textAlign: 'center',
  fontWeight: 1000,
  letterSpacing: 0.5,
  whiteSpace: 'nowrap'
};

const emapCornerCellStyle = {
  ...emapHeaderCellStyle,
  textAlign: 'left',
  paddingLeft: 10,
  minWidth: 84
};

const emapRowHeaderStyle = {
  background: '#eef3fb',
  color: '#294874',
  border: '1px solid #d1dcf0',
  padding: '5px 8px',
  textAlign: 'center',
  fontWeight: 1000,
  width: 56
};

const emapCellStyle = {
  border: '1px solid #e5edf9',
  padding: '5px 8px',
  textAlign: 'center',
  background: '#fff',
  fontVariantNumeric: 'tabular-nums'
};

const emptyEMapStyle = {
  height: '100%',
  minHeight: 240,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  color: '#7487a6'
};

const EMapGrid = ({ columns, data, title }) => {
  const hasData = Array.isArray(columns) && columns.length > 0 && Array.isArray(data) && data.length > 0;

  if (!hasData) {
    return (
      <div style={emptyEMapStyle}>
        <TableOutlined style={{ fontSize: 28, color: '#abb9d4' }} />
        <div style={{ fontWeight: 600 }}>{title || 'E-map viewer'}</div>
        <div style={{ fontSize: 13 }}>Chọn một PCB trong danh sách bên trên để hiển thị E-map.</div>
      </div>
    );
  }

  return (
    <div style={emapContainerStyle}>
      <table style={{ ...emapTableStyle, minWidth: Math.max(columns.length * 32 + 84, emapTableStyle.minWidth) }}>
        <thead>
          <tr>
            <th style={emapCornerCellStyle}>{title || 'E-MAP'}</th>
            {columns.map((column, idx) => (
              <th key={column?.id || idx} style={emapHeaderCellStyle}>
                {column?.title?.replace(/^C/, '') || idx + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr key={`emap-row-${rowIdx}`}>
              <th style={emapRowHeaderStyle}>{rowIdx + 1}</th>
              {columns.map((column, colIdx) => {
                const cellValue = row?.[column.id];
                const numeric = Number(cellValue);
                const isZero = Number.isFinite(numeric) ? numeric === 0 : String(cellValue) === '0';
                const displayValue =
                  cellValue !== undefined && cellValue !== null && cellValue !== '' ? cellValue : '0';
                const colorStyle = isZero
                  ? { background: '#16a34a', color: '#ffffff', fontWeight: 1000, borderColor: '#bfe8c8' }
                  : { background: '#dc2626', color: '#ffffff', fontWeight: 1000, borderColor: '#ffccc7' };
                return (
                  <td key={`${column.id}-${rowIdx}-${colIdx}`} style={{ ...emapCellStyle, ...colorStyle }}>
                    {displayValue}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const SCALE_FACTOR = 1.06;
const defaultModel = {
  id: '',
  modelName: '',
  rows: 0,
  cols: 0,
  emapQuantity: 1,
  updatedAt: ''
};

function ViewerEmap() {
  const [lotForm] = Form.useForm();
  const [modelForm] = Form.useForm();
  // Các form sau chỉ dùng để lấy giá trị, không cần connect với Form component
  const [pcbForm] = Form.useForm();
  const [emapInfoForm] = Form.useForm();
  const [lossForm] = Form.useForm();

  const [lotInfo, setLotInfoState] = useState(getLotInfo());
  const [model, setModel] = useState(defaultModel);
  const [modelsList, setModelsList] = useState([]);
  const [pcbList, setPcbListState] = useState(getPcbList());
  const [fullPcbData, setFullPcbData] = useState([]); // Lưu full PCB data với emapValues
  const [emapInfo, setEmapInfoState] = useState(getEmapInfo());
  const [lossInfo, setLossInfoState] = useState(getLossInfo());

  const [cols, setCols] = useState(buildGridColumnsFromModel(defaultModel));
  const [gridData, setGridData] = useState(buildGridDataFromModel(defaultModel));
  const [isModelModalVisible, setIsModelModalVisible] = useState(false);
  const [editingModelId, setEditingModelId] = useState(null); // ID của model đang sửa
  const [selectedPcbIndex, setSelectedPcbIndex] = useState(null);
  const [pcbSelection, setPcbSelection] = useState();
  const [plant, setPlant] = useState('ITMVPSG'); // Mặc định là ITMVPSG
  const [isFetchingLot, setIsFetchingLot] = useState(false);
  const fetchingRef = useRef(false); // Ref để tránh gọi API 2 lần
  const [formUpdateKey, setFormUpdateKey] = useState(0); // Key để force update form fields
  const [maxRevisionNoState, setMaxRevisionNoState] = useState(''); // Lưu max REVISION_NO từ backend
  const [topPcbState, setTopPcbState] = useState(''); // Lưu TOP_PCB đầu tiên từ backend
  const [operationEmapList, setOperationEmapList] = useState([]); // Danh sách OPERATION EMAP
  const [isLoadingOperationEmap, setIsLoadingOperationEmap] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isLoadingLossInfo, setIsLoadingLossInfo] = useState(false);
  const [pendingModelName, setPendingModelName] = useState(null); // Model name cần auto-match
  const updateLotInfo = useCallback((partial) => {
    setLotInfoState((prev) => {
      const next = saveLotInfo({ ...prev, ...partial });
      return next;
    });
  }, []);

  const applyModelToView = useCallback((nextModel) => {
    const safeModel = nextModel || defaultModel;
    setModel(safeModel);
    setCols(buildGridColumnsFromModel(safeModel));
    setGridData(buildGridDataFromModel(safeModel));
  }, []);

  const loadModelsFromServer = useCallback(async () => {
    try {
      setIsLoadingModels(true);
      const response = await fetch(`${HOST_API_SERVER}/api/viewer-emap/models`);
      if (!response.ok) {
        throw new Error(`Failed to load models: ${response.status}`);
      }
      const result = await response.json();
      if (result.success === false) {
        throw new Error(result.message || 'Không thể tải danh sách model E-map');
      }
      const models = Array.isArray(result.data?.models) ? result.data.models : [];
      const selectedId = result.data?.selectedModelId;
      const selectedModel =
        models.find((item) => item.id === selectedId) || models[0] || defaultModel;
      setModelsList(models);
      applyModelToView(selectedModel);
    } catch (error) {
      console.error('Error loading E-map models:', error);
      message.error('Không thể tải danh sách model E-map');
      setModelsList([]);
      applyModelToView(defaultModel);
    } finally {
      setIsLoadingModels(false);
    }
  }, [applyModelToView]);
  
  // Fetch danh sách OPERATION EMAP
  const fetchOperationEmapList = useCallback(async (plantValue) => {
    try {
      setIsLoadingOperationEmap(true);
      const apiUrl = `${HOST_API_SERVER}/api/viewer-emap/operation-emap-list?plant=${plantValue || 'ITMVPSG'}`;
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setOperationEmapList(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching operation emap list:', error);
    } finally {
      setIsLoadingOperationEmap(false);
    }
  }, []);

  const fetchOperationEmapLossInfo = useCallback(
    async (plantValue, tableNameValue) => {
      const effectivePlant = (plantValue || plant || 'ITMVPSG').trim().toUpperCase();
      const effectiveTableName = (tableNameValue || '').trim().toUpperCase();
      if (!effectivePlant || !effectiveTableName) {
        return;
      }
      try {
        setIsLoadingLossInfo(true);
        const apiUrl = `${HOST_API_SERVER}/api/viewer-emap/operation-emap-loss?plant=${effectivePlant}&tableName=${encodeURIComponent(effectiveTableName)}`;
        const response = await fetch(apiUrl, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
        const result = await response.json();
        if (!response.ok || result.success === false) {
          throw new Error(result.message || 'Không thể tải LOSS INFORMATION');
        }
        const mappedLoss = (result.data || []).map((item) => ({
          code: item.codeName || '',
          des: item.description || '',
          qty: '',
          save: '',
          location: ''
        }));
        const storedLoss = setLossInfo(mappedLoss);
        setLossInfoState(storedLoss);
      } catch (error) {
        console.error('Error fetching operation emap loss info:', error);
        message.error(error.message || 'Không thể tải LOSS INFORMATION');
        const clearedLoss = setLossInfo([]);
        setLossInfoState(clearedLoss);
      } finally {
        setIsLoadingLossInfo(false);
      }
    },
    [plant]
  );

  useEffect(() => {
    // Mặc định plant là ITMVPSG
    const defaultPlant = 'ITMVPSG';
    setPlant(defaultPlant);
    // Set giá trị mặc định cho form ngay khi mount
    lotForm.setFieldsValue({ plant: defaultPlant });
    // Load danh sách models từ server
    loadModelsFromServer();
    // Load danh sách OPERATION EMAP
    fetchOperationEmapList(defaultPlant);
  }, [lotForm, loadModelsFromServer, fetchOperationEmapList]);

  const scaledWrapperStyle = useMemo(() => {
    const adjustedDimension = `${(100 / SCALE_FACTOR).toFixed(3)}%`;
    return {
      transform: `scale(${SCALE_FACTOR})`,
      transformOrigin: 'top center',
      width: adjustedDimension,
      height: adjustedDimension
    };
  }, []);

  const selectedPcb = useMemo(() => {
    if (selectedPcbIndex === null || selectedPcbIndex === undefined) {
      return null;
    }
    // Lấy PCB từ distinct list để hiển thị
    const displayPcb = pcbList?.[selectedPcbIndex];
    if (!displayPcb) return null;
    
    // Tìm matching PCB trong fullPcbData để lấy emapValues
    const matchingPcb = fullPcbData.find(pcb => 
      pcb.top === displayPcb.top && pcb.bottom === displayPcb.bottom
    );
    
    // Ưu tiên dùng full data nếu có, nếu không thì dùng display data
    return matchingPcb || displayPcb;
  }, [pcbList, fullPcbData, selectedPcbIndex]);

  const registeredColumnCount = Number(model?.cols) || 0;

  const displayColumns = useMemo(() => {
    if (registeredColumnCount > 0) {
      if (Array.isArray(cols) && cols.length === registeredColumnCount) {
        return cols;
      }
      return Array.from({ length: registeredColumnCount }, (_, idx) => ({
        id: `C${idx + 1}`,
        title: `${idx + 1}`,
        width: 32,
        visible: true
      }));
    }
    if (Array.isArray(cols) && cols.length) {
      return cols;
    }
    if (Array.isArray(selectedPcb?.emapValues) && selectedPcb.emapValues.length) {
      return selectedPcb.emapValues.map((_, idx) => ({
        id: `C${idx + 1}`,
        title: `${idx + 1}`,
        width: 32,
        visible: true
      }));
    }
    return cols;
  }, [registeredColumnCount, cols, selectedPcb]);

  // Removed useEffect for lotInfo - values are set directly in handleFetchLotData
  // This prevents conflicts and ensures values are set correctly after API call

  useEffect(() => {
    lotForm.setFieldsValue({
      plant
    });
  }, [plant, lotForm]);

  useEffect(() => {
    if (!selectedPcb) {
      lotForm.setFieldsValue({
        pcb: '',
        revisionNo: ''
      });
      const clearedInfo = setEmapInfo([]);
      setEmapInfoState(clearedInfo);
      updateLotInfo({ pcb: '', revisionNo: '' });
      return;
    }
    const pcbValue = selectedPcb.top || selectedPcb.bottom || topPcbState || '';
    // Yêu cầu: Hiển thị Revision No lớn nhất
    const revisionValue = maxRevisionNoState || selectedPcb.revisionNo || '';
    lotForm.setFieldsValue({
      pcb: pcbValue,
      revisionNo: revisionValue
    });
    updateLotInfo({ pcb: pcbValue, revisionNo: revisionValue });
    // Đảm bảo goodQty và badQty hiển thị 0 thay vì null
    const goodQty = selectedPcb.goodQty != null ? Number(selectedPcb.goodQty) : 0;
    const badQty = selectedPcb.badQty != null ? Number(selectedPcb.badQty) : 0;
    const infoRows = [
      { item: 'Good Qty (0)', data: Number.isFinite(goodQty) ? goodQty : 0 },
      { item: 'Bad Qty (1)', data: Number.isFinite(badQty) ? badQty : 0 }
    ];
    const storedInfo = setEmapInfo(infoRows);
    setEmapInfoState(storedInfo);
  }, [selectedPcb, lotForm, updateLotInfo]);

  // Derived grid configs for section tables
  const pcbCols = useMemo(() => ([
    { id: 'TOP_BCR', title: 'TOP_BCR', width: 215, visible: true },
    { id: 'BOTTOM_BCR', title: 'BOTTOM_BCR', width: 215, visible: true }
  ]), []);
  const pcbGridData = useMemo(() => {
    return (pcbList || []).map(r => ({
      Status: '',
      TOP_BCR: r.top ?? '',
      BOTTOM_BCR: r.bottom ?? ''
    }));
  }, [pcbList]);

  const emapInfoColsView = useMemo(() => ([
    { id: 'ITEM', title: 'ITEM', width: 200, visible: true },
    { id: 'DATA', title: 'DATA', width: 240, visible: true }
  ]), []);
  const emapInfoGridData = useMemo(() => {
    return (emapInfo || []).map(r => {
      // Đảm bảo Data hiển thị 0 thay vì null hoặc undefined
      const dataValue = r.data != null ? (typeof r.data === 'number' ? r.data : Number(r.data)) : 0;
      const displayData = Number.isFinite(dataValue) ? dataValue : 0;
      return {
      Status: '',
      ITEM: r.item ?? '',
      DATA: displayData
      };
    });
  }, [emapInfo]);

  const lossColsView = useMemo(() => ([
    { id: 'LOSS_CODE', title: 'LOSS_CODE', width: 100, visible: true },
    { id: 'DESCRIPTION', title: 'DESCRIPTION', width: 220, visible: true },
    { id: 'QTY', title: 'QTY', width: 70, visible: true },
    { id: 'SAVE', title: 'SAVE', width: 70, visible: true },
    { id: 'LOCATION_NO', title: 'LOCATION_NO', width: 140, visible: true }
  ]), []);
  const lossGridData = useMemo(() => {
    return (lossInfo || []).map(r => ({
      Status: '',
      LOSS_CODE: r.code ?? '',
      DESCRIPTION: r.des ?? '',
      QTY: r.qty ?? '',
      SAVE: r.save ?? '',
      LOCATION_NO: r.location ?? ''
    }));
  }, [lossInfo]);

  const handleSaveLot = useCallback(() => {
    const values = lotForm.getFieldsValue();
    const saved = saveLotInfo(values);
    setLotInfoState(saved);
    message.success('Đã lưu thông tin LOT');
  }, [lotForm]);

  const handleRegisterModel = useCallback(async () => {
    try {
      const values = await modelForm.validateFields();
      const colsValue = Number(values.cols);
      if (!values.modelName) {
        message.warning('Vui lòng nhập Model name');
        return;
      }
      if (!Number.isFinite(colsValue) || colsValue <= 0) {
        message.warning('Vui lòng nhập Cols hợp lệ');
        return;
      }
      const payload = {
        id: editingModelId || undefined,
        modelName: String(values.modelName).trim(),
        cols: colsValue,
        rows: 0,
        emapQuantity: Number(values.emapQuantity) || 1
      };
      const response = await fetch(`${HOST_API_SERVER}/api/viewer-emap/models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Không thể lưu model');
      }
      message.success(editingModelId ? 'Đã cập nhật model E-map' : 'Đã đăng kí model E-map');
      setIsModelModalVisible(false);
      setEditingModelId(null);
      modelForm.resetFields();
      loadModelsFromServer();
    } catch (error) {
      if (error?.errorFields) {
        return;
      }
      console.error('Error registering model', error);
      message.error(error.message || 'Không thể đăng kí model');
    }
  }, [modelForm, editingModelId, loadModelsFromServer]);

  const handleOpenModelModal = useCallback(
    (modelToEdit = null) => {
      if (modelToEdit) {
        // Sửa model
        setEditingModelId(modelToEdit.id);
        modelForm.setFieldsValue({
          modelName: modelToEdit.modelName,
          cols: modelToEdit.cols,
          emapQuantity: modelToEdit.emapQuantity || 1
        });
      } else {
        // Tạo mới
        setEditingModelId(null);
        modelForm.setFieldsValue({
          modelName: '',
          cols: 0,
          emapQuantity: 1
        });
      }
      setIsModelModalVisible(true);
    },
    [modelForm]
  );

  const handleCloseModelModal = useCallback(() => {
    setIsModelModalVisible(false);
    setEditingModelId(null);
    modelForm.resetFields();
  }, [modelForm]);
  
  const handleDeleteModel = useCallback(async (modelId) => {
    try {
      const response = await fetch(`${HOST_API_SERVER}/api/viewer-emap/models/${modelId}`, {
        method: 'DELETE'
      });
      const result = await response.json();
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Không thể xóa model');
      }
      message.success('Đã xóa model');
      loadModelsFromServer();
    } catch (error) {
      console.error('Error deleting model', error);
      message.error(error.message || 'Không thể xóa model');
    }
  }, [loadModelsFromServer]);
  
  const handleSelectModel = useCallback(
    async (selectedModel, options = {}) => {
      if (!selectedModel?.id) return;
      const { showMessage = true, reloadAfter = true, persist = true } = options;
      try {
        applyModelToView(selectedModel);
        if (persist) {
          const response = await fetch(`${HOST_API_SERVER}/api/viewer-emap/models/select`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: selectedModel.id })
          });
          const result = await response.json();
          if (!response.ok || result.success === false) {
            throw new Error(result.message || 'Không thể chọn model');
          }
          if (reloadAfter) {
            loadModelsFromServer();
          }
        }
        if (showMessage) {
          message.success(`Đã chọn model: ${selectedModel.modelName}`);
        }
      } catch (error) {
        console.error('Error selecting model', error);
        if (showMessage) {
          message.error(error.message || 'Không thể chọn model');
        }
      }
    },
    [applyModelToView, loadModelsFromServer]
  );

  const handleLotFormValuesChange = useCallback((changedValues) => {
    if (Object.prototype.hasOwnProperty.call(changedValues, 'plant')) {
      // Nếu plant bị clear hoặc rỗng, giữ mặc định là ITMVPSG
      const newPlant = changedValues.plant || 'ITMVPSG';
      setPlant(newPlant);
      // Reload danh sách OPERATION EMAP khi plant thay đổi
      fetchOperationEmapList(newPlant);
    }
  }, [fetchOperationEmapList]);

  const handleFetchLotData = useCallback(async (lotNumberOverride = null) => {
    // Tránh gọi API 2 lần
    if (fetchingRef.current) {
      console.log('API call already in progress, skipping...');
      return;
    }

    const formValues = lotForm.getFieldsValue();
    // Ưu tiên giá trị từ override (khi nhấn Enter), sau đó mới lấy từ form
    const rawLotNumber = lotNumberOverride !== null ? lotNumberOverride : (formValues?.lotNumber || '');
    const formPlant = formValues?.plant;
    
    console.log('=== handleFetchLotData START ===');
    console.log('Form values:', formValues);
    console.log('rawLotNumber (override):', lotNumberOverride);
    console.log('rawLotNumber (final):', rawLotNumber, 'type:', typeof rawLotNumber);
    console.log('formPlant:', formPlant);
    console.log('plant state:', plant);
    
    const normalizedLotNumber = rawLotNumber != null && rawLotNumber !== '' 
      ? String(rawLotNumber).trim().toUpperCase() 
      : '';
    // Ưu tiên: formPlant -> plant state -> ITMVPSG (mặc định)
    const normalizedPlant = (formPlant != null && formPlant !== '')
      ? String(formPlant).trim().toUpperCase() 
      : ((plant && plant !== '') ? String(plant).trim().toUpperCase() : 'ITMVPSG');

    console.log('normalizedLotNumber:', normalizedLotNumber);
    console.log('normalizedPlant:', normalizedPlant);

    if (!normalizedPlant || normalizedPlant === '') {
      message.warning('Vui lòng chọn Plant');
      return;
    }
    if (!normalizedLotNumber || normalizedLotNumber === '') {
      message.warning('Vui lòng nhập Lot number');
      return;
    }

    try {
      fetchingRef.current = true; // Đánh dấu đang fetch
      setIsFetchingLot(true);
      const apiUrl = `${HOST_API_SERVER}/api/viewer-emap/query`;
      const requestBody = {
        plant: normalizedPlant,
        lotNumber: normalizedLotNumber
      };
      console.log('Calling API:', apiUrl);
      console.log('Request body:', requestBody);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });
      
      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      
      if (result.success === false) {
        throw new Error(result.message || 'Không tìm thấy dữ liệu LOT');
      }

      const lotData = result.data?.lotInfo || null;
      const pcbData = Array.isArray(result.data?.pcbList) ? result.data.pcbList : [];
      const distinctPcbList = Array.isArray(result.data?.distinctPcbList) ? result.data.distinctPcbList : [];
      const maxRevisionNo = result.data?.maxRevisionNo || '';
      const topPcb = result.data?.topPcb || '';

      setPlant(normalizedPlant);
      setMaxRevisionNoState(maxRevisionNo);
      setTopPcbState(topPcb);

      // Debug: Log dữ liệu nhận được
      console.log('=== DATA FROM API ===');
      console.log('Full result.data:', result.data);
      console.log('lotData from API:', lotData);
      console.log('lotData type:', typeof lotData);
      console.log('lotData is null?', lotData === null);
      console.log('lotData keys:', lotData ? Object.keys(lotData) : 'null');
      if (lotData) {
        console.log('lotData.model:', lotData.model, 'type:', typeof lotData.model);
        console.log('lotData.qty:', lotData.qty, 'type:', typeof lotData.qty);
        console.log('lotData.operation:', lotData.operation, 'type:', typeof lotData.operation);
        console.log('lotData.device:', lotData.device, 'type:', typeof lotData.device);
      }

      // Kiểm tra từng trường riêng, nếu không có data thì hiển thị "Nodata lot"
      const noDataText = 'Nodata lot';
      
      // Helper function để lấy giá trị hoặc noDataText
      const getValueOrNoData = (value) => {
        if (value == null || value === '') return noDataText;
        const strValue = String(value).trim();
        return strValue !== '' ? strValue : noDataText;
      };

      // Lấy giá trị từ lotData, nếu lotData là null thì tất cả đều là noDataText
      const modelValue = lotData?.model != null ? getValueOrNoData(lotData.model) : noDataText;
      const qtyValue = lotData?.qty != null ? getValueOrNoData(lotData.qty) : noDataText;
      const operationValue = lotData?.operation != null ? getValueOrNoData(lotData.operation) : noDataText;
      const deviceValue = lotData?.device != null ? getValueOrNoData(lotData.device) : noDataText;

      console.log('=== PARSED VALUES ===');
      console.log('modelValue:', modelValue);
      console.log('qtyValue:', qtyValue);
      console.log('operationValue:', operationValue);
      console.log('deviceValue:', deviceValue);

      // Set PCB = TOP_PCB, Revision No = max REVISION_NO
      const storedLot = saveLotInfo({
        lotNumber: lotData?.lotNumber ? String(lotData.lotNumber).trim() : normalizedLotNumber,
        model: modelValue,
        qty: qtyValue,
        operation: operationValue,
        device: deviceValue,
        pcb: topPcb, // TOP_PCB
        revisionNo: maxRevisionNo // max REVISION_NO
      });
      
      console.log('=== BEFORE SETTING FORM ===');
      console.log('storedLot:', storedLot);
      console.log('modelValue to set:', modelValue);
      
      setLotInfoState(storedLot);
      const backendModelName = lotData?.model ? String(lotData.model).trim() : '';
      setPendingModelName(backendModelName || null);
      
      // Set giá trị trực tiếp vào form để đảm bảo hiển thị ngay
      const formValuesToSet = {
        lotNumber: storedLot.lotNumber || '',
        model: modelValue,
        qty: qtyValue,
        operation: operationValue,
        device: deviceValue,
        pcb: storedLot.pcb || '',
        revisionNo: storedLot.revisionNo || ''
      };
      
      console.log('=== SETTING FORM VALUES ===');
      console.log('Form values to set:', formValuesToSet);
      
      // Set giá trị vào form - đơn giản và trực tiếp
      // Update key trước để force re-render
      setFormUpdateKey(prev => prev + 1);
      
      // Set giá trị vào form ngay sau đó
      lotForm.setFieldsValue({
        lotNumber: storedLot.lotNumber || '',
        model: modelValue,
        qty: qtyValue,
        operation: operationValue,
        device: deviceValue,
        pcb: storedLot.pcb || '',
        revisionNo: storedLot.revisionNo || '',
        plant: normalizedPlant
      });
      
      // Set lại một lần nữa sau khi key đã update để đảm bảo
      setTimeout(() => {
        lotForm.setFieldsValue({
          model: modelValue,
          qty: qtyValue,
          operation: operationValue,
          device: deviceValue,
        });
      }, 10);
      
      // Verify values were set
      setTimeout(() => {
        const currentFormValues = lotForm.getFieldsValue();
        console.log('=== FORM VALUES AFTER SET ===');
        console.log('Current form values:', currentFormValues);
        console.log('Model in form:', currentFormValues.model);
        console.log('Qty in form:', currentFormValues.qty);
        console.log('Operation in form:', currentFormValues.operation);
        console.log('Device in form:', currentFormValues.device);
        
        // Nếu giá trị vẫn không đúng, thử set lại với từng field riêng
        if (currentFormValues.model !== modelValue) {
          console.warn('Model value mismatch! Setting again...');
          lotForm.setFieldValue('model', modelValue);
        }
        if (currentFormValues.qty !== qtyValue) {
          console.warn('Qty value mismatch! Setting again...');
          lotForm.setFieldValue('qty', qtyValue);
        }
        if (currentFormValues.operation !== operationValue) {
          console.warn('Operation value mismatch! Setting again...');
          lotForm.setFieldValue('operation', operationValue);
        }
        if (currentFormValues.device !== deviceValue) {
          console.warn('Device value mismatch! Setting again...');
          lotForm.setFieldValue('device', deviceValue);
        }
      }, 200);

      // Giữ lại full pcbData để hiển thị E-map khi click vào PCB
      const mappedPcbList = pcbData.map((item) => {
        const badQty = Number(item.badQty);
        const goodQty = Number(item.goodQty);
        const totalQty = Number(item.totalQty);
        return {
          top: item.topBcr || '',
          bottom: item.bottomBcr || '',
          revisionNo: item.revisionNo || '',
          binCode: item.binCode || '',
          badQty: Number.isFinite(badQty) ? badQty : 0,
          goodQty: Number.isFinite(goodQty) ? goodQty : 0,
          totalQty: Number.isFinite(totalQty) ? totalQty : 0,
          emapValues: Array.isArray(item.emapValues) ? item.emapValues : []
        };
      });

      // Lưu full pcbData vào state riêng để dùng cho E-map
      setFullPcbData(mappedPcbList);
      const persistedPcbList = setPcbList(mappedPcbList);

      // Sử dụng distinctPcbList để hiển thị trong PCB list
      // Nếu không có distinctPcbList, fallback về pcbData
      const displayPcbList = distinctPcbList.length > 0 
        ? distinctPcbList.map(item => ({
            top: item.topBcr || '',
            bottom: item.bottomBcr || '',
            revisionNo: maxRevisionNo,
            binCode: '',
            badQty: 0,
            goodQty: 0,
            totalQty: 0,
            emapValues: []
          }))
        : mappedPcbList; // Fallback về full data nếu không có distinct list
      
      // Hiển thị distinctPcbList trong PCB list
      setPcbListState(displayPcbList);
      
      setSelectedPcbIndex(displayPcbList.length > 0 ? 0 : null);
      setPcbSelection(undefined);

      message.success('Đã tải dữ liệu LOT');
      console.log('=== handleFetchLotData SUCCESS ===');
    } catch (error) {
      console.error('=== handleFetchLotData ERROR ===', error);
      message.error(error.message || 'Không thể tải dữ liệu LOT');
    } finally {
      setIsFetchingLot(false);
      fetchingRef.current = false; // Reset flag
      console.log('=== handleFetchLotData END ===');
    }
  }, [lotForm, plant, model]);

  const addPcb = useCallback(() => {
    const { pcbBarcode, side } = pcbForm.getFieldsValue();
    if (!pcbBarcode) {
      message.warning('Nhập PCB barcode');
      return;
    }
    const next = [...pcbList];
    if (!side || side === 'bottom') {
      next.push({ bottom: pcbBarcode, top: '' });
    } else {
      next.push({ bottom: '', top: pcbBarcode });
    }
    setPcbListState(setPcbList(next));
    pcbForm.resetFields();
  }, [pcbForm, pcbList]);

  const addEmapInfo = useCallback(() => {
    const { item, data } = emapInfoForm.getFieldsValue();
    if (!item) {
      message.warning('Nhập Item');
      return;
    }
    const next = [...emapInfo, { item, data }];
    setEmapInfoState(setEmapInfo(next));
    emapInfoForm.resetFields();
  }, [emapInfoForm, emapInfo]);

  const addLoss = useCallback(() => {
    const { code, des, qty, save, location } = lossForm.getFieldsValue();
    if (!code) {
      message.warning('Nhập Loss Code');
      return;
    }
    const next = [...lossInfo, { code, des, qty, save, location }];
    setLossInfoState(setLossInfo(next));
    lossForm.resetFields();
  }, [lossForm, lossInfo]);

  const handlePcbSelectionChange = useCallback((nextSelection) => {
    setPcbSelection(nextSelection);
    const derivedRow =
      nextSelection?.current?.range?.y ??
      nextSelection?.current?.cell?.[1] ??
      nextSelection?.rows?.[0]?.y;
    if (typeof derivedRow === 'number' && !Number.isNaN(derivedRow)) {
      setSelectedPcbIndex(derivedRow);
    }
  }, []);

  const handlePcbCellClick = useCallback((args) => {
    if (!args?.location) return;
    const [, row] = args.location;
    if (typeof row === 'number') {
      setSelectedPcbIndex(row);
    }
  }, []);

  const selectedPcbLabel = useMemo(() => {
    if (!selectedPcb) {
      return 'Chưa chọn PCB';
    }
    const parts = [];
    if (selectedPcb.top) {
      parts.push(`Top: ${selectedPcb.top}`);
    }
    if (selectedPcb.bottom) {
      parts.push(`Bottom: ${selectedPcb.bottom}`);
    }
    // if (selectedPcb.revisionNo) {
    //   parts.push(`Rev: ${selectedPcb.revisionNo}`);
    // }
    return parts.length ? parts.join(' | ') : `PCB #${(selectedPcbIndex ?? 0) + 1}`;
  }, [selectedPcb, selectedPcbIndex]);

  const selectedGridData = useMemo(() => {
    const columnCount = registeredColumnCount > 0 ? registeredColumnCount : (displayColumns?.length || 0);
    if (!columnCount) {
      return [];
    }

    if (!selectedPcb || !Array.isArray(selectedPcb.emapValues)) {
      return gridData;
    }

    const values = [...selectedPcb.emapValues];
    const desiredRows = Math.ceil(values.length / columnCount);

    if (desiredRows <= 0) {
      return [];
    }

    const totalCells = desiredRows * columnCount;
    if (values.length < totalCells) {
      values.push(...Array(totalCells - values.length).fill(0));
    }

    const rows = [];
    for (let r = 0; r < desiredRows; r++) {
      const rowObj = { Status: '' };
      for (let c = 0; c < columnCount; c++) {
        const columnId = displayColumns?.[c]?.id || `C${c + 1}`;
        const cellValue = values[r * columnCount + c];
        const numericValue = Number(cellValue);
        rowObj[columnId] = Number.isFinite(numericValue) ? numericValue : 0;
      }
      rows.push(rowObj);
    }

    return rows;
  }, [registeredColumnCount, displayColumns, selectedPcb, gridData]);

  useEffect(() => {
    if (!pendingModelName || !Array.isArray(modelsList) || modelsList.length === 0) {
      return;
    }
    const normalizedTarget = pendingModelName.trim().toUpperCase();
    if (!normalizedTarget) {
      return;
    }
    const matchedModel = modelsList.find(
      (item) => (item.modelName || '').trim().toUpperCase() === normalizedTarget
    );
    if (matchedModel) {
      handleSelectModel(matchedModel, { showMessage: false, reloadAfter: false });
      setPendingModelName(null);
    }
  }, [pendingModelName, modelsList, handleSelectModel]);

  return (
    <div className="w-full h-screen overflow-hidden" style={{ background: '#f5f7fa' }}>
      <div
        style={{
          ...scaledWrapperStyle,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          height: '100%',
          paddingTop: 20,
          overflow: 'hidden'
        }}
      >
      <Row gutter={6} style={{ flex: '0 0 auto' }}>
        <Col xs={24} md={5}>
          <Card
            size="small"
            style={{ height: '100%', border: '1px solid #e6ecf7', borderRadius: 12, boxShadow: '0 6px 16px rgba(15, 32, 67, 0.08), 0 2px 8px rgba(15, 32, 67, 0.06)' }}
            title={
              <span style={{ fontWeight: 700, letterSpacing: 0.3 }}>
                <InfoCircleOutlined style={{ marginRight: 8, color: '#1677ff' }} />
                LOT INFORMATION
              </span>
            }
            extra={
              <Button
                type="primary"
                icon={<AppstoreAddOutlined />}
                size="small"
                onClick={handleOpenModelModal}
              >
                Đăng kí E-map
              </Button>
            }
            styles={{
              header: { background: '#f9fbff', borderBottom: '1px solid #e6ecf7', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
              body: {
              height: 530,
              overflow: 'hidden',
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
              }
            }}
            variant="outlined"
          >
            <Form
              form={lotForm}
              layout="vertical"
              initialValues={{ plant: 'ITMVPSG' }}
              onValuesChange={handleLotFormValuesChange}
              preserve={false}
            >
              <FloatingFormItem label="Plant" name="plant" rules={[{ required: true, message: 'Vui lòng chọn Plant' }]}>
                <Select
                  size="small"
                  allowClear
                  options={[
                    { value: 'ITMVIET', label: 'ITMVIET' },
                    { value: 'ITMVPSG', label: 'ITMVPSG' },
                    { value: 'ITMVSN', label: 'ITMVSN' }
                  ]}
                  placeholder="Chọn Plant"
                  style={{ width: '100%', height: 32 }}
                />
              </FloatingFormItem>
              <FloatingFormItem label="Lot_number" name="lotNumber">
                <Input 
                  size="small" 
                  placeholder="Lot number" 
                  allowClear 
                  style={{ height: 32 }} 
                  onPressEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const inputValue = e.target.value || '';
                    console.log('Enter pressed, input value:', inputValue);
                    // Truyền giá trị trực tiếp vào handleFetchLotData
                    handleFetchLotData(inputValue);
                  }} 
                />
              </FloatingFormItem>
              <FloatingFormItem label="Model" name="model">
                <Input key={`model-${formUpdateKey}`} size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="Qty" name="qty">
                <Input key={`qty-${formUpdateKey}`} size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="Operation" name="operation">
                <Input key={`operation-${formUpdateKey}`} size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="Device" name="device">
                <Input key={`device-${formUpdateKey}`} size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="PCB" name="pcb">
                <Input size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="Revision No." name="revisionNo">
                <Input size="small" allowClear={false} style={{ height: 32 }} readOnly disabled />
              </FloatingFormItem>
              <FloatingFormItem label="OPERATION EMAP" name="operationEmap">
                <Select
                  size="small"
                  allowClear
                  loading={isLoadingOperationEmap}
                  options={operationEmapList.map(item => ({
                    value: item.codeGroup1,
                    label: `${item.codeName} - ${item.description || ''}`
                  }))}
                  placeholder="Chọn OPERATION EMAP"
                  style={{ width: '100%', height: 32 }}
                  onChange={(value) => {
                    if (value) {
                      fetchOperationEmapLossInfo(plant, value);
                    } else {
                      const clearedLoss = setLossInfo([]);
                      setLossInfoState(clearedLoss);
                    }
                  }}
                />
              </FloatingFormItem>
              <Form.Item name="pcbLeaningRequest" valuePropName="checked" style={{ marginBottom: 0 }}>
                <Checkbox>PCB LEANING REQUEST</Checkbox>
              </Form.Item>
            </Form>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card
            size="small"
            title={<span style={{ fontWeight: 700, letterSpacing: 0.3 }}><BarcodeOutlined style={{ marginRight: 8, color: '#faad14' }} />PCB LIST</span>}
            styles={{
              header: { background: '#f9fbff', borderBottom: '1px solid #e6ecf7', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
              body: { height: 530, overflow: 'auto', background: '#fff' }
            }}
            style={{ border: '1px solid #e6ecf7', borderRadius: 12, boxShadow: '0 6px 16px rgba(15, 32, 67, 0.08), 0 2px 8px rgba(15, 32, 67, 0.06)' }}
            variant="outlined"
          >
            <div style={{ height: '100%' }}>
              <ViewEmapTable
                setSelection={handlePcbSelectionChange}
                selection={pcbSelection}
                setShowSearch={() => {}}
                onCellClicked={handlePcbCellClick}
                showSearch={false}
                setEditedRows={() => {}}
                setOnSelectRow={() => {}}
                setOpenHelp={() => {}}
                openHelp={false}
                setGridData={() => {}}
                gridData={pcbGridData}
                handleRestSheet={() => {}}
                numRows={pcbGridData.length}
                handleRowAppend={() => {}}
                setCols={() => {}}
                cols={pcbCols}
                defaultCols={pcbCols}
                canEdit={false}
                onLoadMore={null}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} md={11} style={{ height: '100%' }}>
          <Card
            size="small"
            title={<span style={{ fontWeight: 700, letterSpacing: 0.3 }}><ProfileOutlined style={{ marginRight: 8, color: '#722ed1' }} />E-MAP INFORMATION</span>}
            styles={{
              header: { background: '#f9fbff', borderBottom: '1px solid #e6ecf7', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
              body: { height: 150, overflow: 'auto', background: '#fff' }
            }}
            style={{ border: '1px solid #e6ecf7', borderRadius: 12, boxShadow: '0 6px 16px rgba(15, 32, 67, 0.08), 0 2px 8px rgba(15, 32, 67, 0.06)' }}
            variant="outlined"
          >
            <div style={{ height: '100%' }}>
              <ViewEmapTable
                setSelection={() => {}}
                selection={undefined}
                setShowSearch={() => {}}
                onCellClicked={null}
                showSearch={false}
                setEditedRows={() => {}}
                setOnSelectRow={() => {}}
                setOpenHelp={() => {}}
                openHelp={false}
                setGridData={() => {}}
                gridData={emapInfoGridData}
                handleRestSheet={() => {}}
                numRows={emapInfoGridData.length}
                handleRowAppend={() => {}}
                setCols={() => {}}
                cols={emapInfoColsView}
                defaultCols={emapInfoColsView}
                canEdit={false}
                onLoadMore={null}
              />
            </div>
          </Card>
          <Card
            size="small"
            title={
              <span style={{ fontWeight: 700, letterSpacing: 0.3 }}>
                <WarningOutlined style={{ marginRight: 8, color: '#ff4d4f' }} />
                LOSS INFORMATION
                {isLoadingLossInfo && (
                  <span style={{ marginLeft: 8, fontSize: 11, color: '#1677ff', fontWeight: 500 }}>
                    Loading...
                  </span>
                )}
              </span>
            }
            styles={{
              header: { background: '#f9fbff', borderBottom: '1px solid #e6ecf7', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
              body: { height: 340, overflow: 'auto', background: '#fff' }
            }}
            style={{ border: '1px solid #e6ecf7', borderRadius: 12, boxShadow: '0 6px 16px rgba(15, 32, 67, 0.08), 0 2px 8px rgba(15, 32, 67, 0.06)' }}
            variant="outlined"
          >
            <div style={{ height: '100%' }}>
              <LossinfomationTbale
                setSelection={() => {}}
                selection={undefined}
                setShowSearch={() => {}}
                onCellClicked={null}
                showSearch={false}
                setEditedRows={() => {}}
                setOnSelectRow={() => {}}
                setOpenHelp={() => {}}
                openHelp={false}
                setGridData={() => {}}
                gridData={lossGridData}
                handleRestSheet={() => {}}
                numRows={lossGridData.length}
                handleRowAppend={() => {}}
                setCols={() => {}}
                cols={lossColsView}
                defaultCols={lossColsView}
                canEdit={false}
                onLoadMore={null}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Card
        size="small"
        title={<span style={{ fontWeight: 700, letterSpacing: 0.3 }}><TableOutlined style={{ marginRight: 8, color: '#1677ff' }} />View E-map</span>}
        extra={<span style={{ fontSize: 12, color: '#59759d', fontWeight: 500 }}>{selectedPcbLabel}</span>}
        style={{ flex: '0 0 auto', border: '1px solid #e6ecf7', borderRadius: 12, boxShadow: '0 6px 16px rgba(15, 32, 67, 0.08), 0 2px 8px rgba(15, 32, 67, 0.06)' }}
        styles={{
          header: { background: '#f9fbff', borderBottom: '1px solid #e6ecf7', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
          body: { height: '25vh', padding: 12, background: '#fff' }
        }}
        variant="outlined"
      >
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <EMapGrid columns={displayColumns} data={selectedGridData} title=" " />
        </div>
      </Card>

      <Modal
        title={editingModelId ? "Sửa Model E-map" : "Đăng kí Model E-map"}
        open={isModelModalVisible}
        onCancel={handleCloseModelModal}
        onOk={handleRegisterModel}
        okText={editingModelId ? "Cập nhật" : "Lưu model"}
        cancelText="Hủy"
        destroyOnHidden={false}
        width={800}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 12, fontWeight: 600, fontSize: 14 }}>Danh sách Models:</div>
          <Table
            size="small"
            dataSource={modelsList}
            rowKey="id"
            pagination={false}
            loading={isLoadingModels}
            scroll={{ y: 200 }}
            columns={[
              {
                title: 'Model Name',
                dataIndex: 'modelName',
                key: 'modelName',
                width: 200
              },
              {
                title: 'Cols',
                dataIndex: 'cols',
                key: 'cols',
                width: 80
              },
              {
                title: 'E-map Qty',
                dataIndex: 'emapQuantity',
                key: 'emapQuantity',
                width: 100
              },
              {
                title: 'Updated At',
                dataIndex: 'updatedAt',
                key: 'updatedAt',
                width: 180,
                render: (text) => text ? new Date(text).toLocaleString() : '-'
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 120,
                render: (_, record) => (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type="link"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenModelModal(record);
                      }}
                    >
                      Sửa
                    </Button>
                    <Popconfirm
                      title="Xác nhận xóa model này?"
                      onConfirm={(e) => {
                        e?.stopPropagation?.();
                        handleDeleteModel(record.id);
                      }}
                      okText="Xóa"
                      cancelText="Hủy"
                    >
                      <Button
                        type="link"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => e.stopPropagation()}
                      >
                        Xóa
                      </Button>
                    </Popconfirm>
                  </div>
                )
              }
            ]}
            onRow={(record) => ({
              onClick: () => handleSelectModel(record),
              style: {
                cursor: 'pointer',
                background: record.id === model.id ? '#f0f5ff' : undefined
              }
            })}
          />
        </div>
        <div style={{ borderTop: '1px solid #e6ecf7', paddingTop: 16 }}>
          <div style={{ marginBottom: 12, fontWeight: 600, fontSize: 14 }}>
            {editingModelId ? "Sửa Model:" : "Thêm Model mới:"}
          </div>
          <Form form={modelForm} layout="vertical" initialValues={{ modelName: '', cols: 0, emapQuantity: 1 }}>
            <FloatingFormItem label="Model" name="modelName" rules={[{ required: true, message: 'Nhập Model name' }]} style={{ marginBottom: 16 }}>
              <Input placeholder="Model name" allowClear />
            </FloatingFormItem>
            <FloatingFormItem label="Cols" name="cols" rules={[{ required: true, message: 'Nhập Cols' }]} style={{ marginBottom: 16 }}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </FloatingFormItem>
            <FloatingFormItem label="E-map Qty" name="emapQuantity" style={{ marginBottom: 0 }}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </FloatingFormItem>
          </Form>
        </div>
      </Modal>
      {/* Hidden forms để connect các form không được sử dụng trong JSX */}
      <Form form={pcbForm} style={{ display: 'none' }} preserve={false}>
        <Form.Item name="pcbBarcode"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="side"><Input style={{ display: 'none' }} /></Form.Item>
      </Form>
      <Form form={emapInfoForm} style={{ display: 'none' }} preserve={false}>
        <Form.Item name="item"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="data"><Input style={{ display: 'none' }} /></Form.Item>
      </Form>
      <Form form={lossForm} style={{ display: 'none' }} preserve={false}>
        <Form.Item name="code"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="des"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="qty"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="save"><Input style={{ display: 'none' }} /></Form.Item>
        <Form.Item name="location"><Input style={{ display: 'none' }} /></Form.Item>
      </Form>
      </div>
    </div>
  );
}

export default ViewerEmap;

