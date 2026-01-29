import React, { useCallback, useMemo, useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Typography, Button, Input, Upload, Spin, message, Tree, Select, Checkbox, InputNumber, Form, Modal } from 'antd';
import { DeleteOutlined, SaveOutlined, SearchOutlined, UploadOutlined, LoadingOutlined, ReloadOutlined, PlusSquareOutlined, MinusSquareOutlined, FolderOutlined, FileTextOutlined, FilterOutlined, PlusOutlined, EditOutlined, LockOutlined } from '@ant-design/icons';
import { GridColumnIcon } from '@glideapps/glide-data-grid';
import CodeTable from './components/CodeTable';
import UserTableRegistrationModal from './components/UserTableRegistrationModal';
import { HOST_API_SERVER } from 'services/config';

const MenuBar = ({ title, titleColor, keyword, onChangeKeyword, onClickSearch, onClickSave, onClickDelete, onClickImport, addCount, onChangeAddCount, onClickAddRows }) => {
  return (
    <div className="flex justify-between items-center py-1">
      <Typography.Title level={5} className="!mb-0 uppercase" style={{ color: titleColor || '#6b7280', fontWeight: 'bold', paddingLeft: '10px' }}>
        {title}
      </Typography.Title>
      <div className="flex items-center gap-2 pr-2">
        <div className="flex items-center gap-1">
          <Typography.Text style={{ fontSize: 13, color: '#6b7280' }}>Số dòng</Typography.Text>
          <InputNumber
            size="small"
            min={1}
            max={1000}
            value={addCount}
            onChange={onChangeAddCount}
            style={{ width: 90 }}
          />
          <Button size="small" onClick={onClickAddRows}>Thêm dòng</Button>
        </div>
        <Button type="text" icon={<SearchOutlined />} onClick={onClickSearch}>Search</Button>
        <Button type="text" icon={<SaveOutlined style={{ color: '#10b981' }} />} onClick={onClickSave}>Lưu</Button>
        <Button type="text" icon={<DeleteOutlined style={{ color: '#ef4444' }} />} onClick={onClickDelete}>Xóa</Button>
        <Upload accept=".xlsx,.xls" showUploadList={false} beforeUpload={onClickImport}>
          <Button type="text" icon={<UploadOutlined style={{ color: '#3b82f6' }} />}>Import</Button>
        </Upload>
      </div>
    </div>
  );
};

const UserDefinedCode = () => {
  const [keyword, setKeyword] = useState('');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [selection, setSelection] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [selectedKey, setSelectedKey] = useState('');
  const [treeSearch, setTreeSearch] = useState('');
  const [userTable, setUserTable] = useState('');
  const [description, setDescription] = useState('');
  const [plant, setPlant] = useState('ITMVPSG');
  const [treeData, setTreeData] = useState([]);
  const [treeLoading, setTreeLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [autoExpandParent, setAutoExpandParent] = useState(true);
  const [showLeafOnly, setShowLeafOnly] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [lastFetchTime, setLastFetchTime] = useState(0);
  const [cacheTimeout, setCacheTimeout] = useState(5 * 60 * 1000); // 5 minutes
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [virtualScrollEnabled, setVirtualScrollEnabled] = useState(true);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 50 });
  const [requestQueue, setRequestQueue] = useState([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [memoryOptimized, setMemoryOptimized] = useState(false);
  const [addCount, setAddCount] = useState(1);
  const [userTableModalVisible, setUserTableModalVisible] = useState(false);
  const [userTableForm] = Form.useForm();
  const [isUserTableLocked, setIsUserTableLocked] = useState(false);

  // Fetch tree data from API with caching
  const fetchTreeData = useCallback(async (forceRefresh = false) => {
    const now = Date.now();
    
    // Check if we need to fetch (cache expired or force refresh)
    if (!forceRefresh && treeData.length > 0 && (now - lastFetchTime) < cacheTimeout) {
      return; // Use cached data
    }
    
    setTreeLoading(true);
    try {
      const response = await axios.get(`${HOST_API_SERVER}/api/user-defined-code/categories?plant=${plant}`);
      const data = response.data?.data || [];
      // Add "All" option at the beginning
      const allOption = { title: 'All', key: 'ALL' };
      setTreeData([allOption, ...data]);
      setLastFetchTime(now);
      // Expand top-level groups by default
      const parentKeys = data.map((d) => d.key).filter(Boolean);
      setExpandedKeys(['ALL', ...parentKeys]);
      setAutoExpandParent(true);
    } catch (e) {
      console.error('Error fetching tree data:', e);
      setTreeData([{ title: 'All', key: 'ALL' }]);
    } finally {
      setTreeLoading(false);
    }
  }, [plant, cacheTimeout]);

  // Fetch tree data when component mounts or plant changes
  useEffect(() => {
    // Always refresh categories when plant changes
    fetchTreeData(true);
    // Clear current selection when plant changes
    setSelectedKey('');
    setKeyword('');
    setGridData([]);
    setNumRows(0);
    setUserTable('');
    setDescription('');
    // Unlock USER TABLE input when plant changes
    setIsUserTableLocked(false);
  }, [fetchTreeData]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // Background data preloading - DISABLED
  // useEffect(() => {
  //   const preloadData = async () => {
  //     if (treeData.length > 0 && !loading) {
  //       // Preload first few categories in background
  //       const firstCategory = treeData.find(cat => cat.children && cat.children.length > 0);
  //       if (firstCategory && firstCategory.children.length > 0) {
  //         const firstTable = firstCategory.children[0].key;
  //         // Preload without updating UI
  //         try {
  //           await axios.post('http://192.168.60.118:8001/api/user-defined-code', {
  //             params: {
  //               plant: plant,
  //               PLANT: plant,
  //               tableName: firstTable,
  //               offset: 0,
  //               limit: 100
  //             }
  //           });
  //         } catch (e) {
  //           // Silent fail for preload
  //         }
  //       }
  //     }
  //   };

  //   // Preload after 2 seconds of idle time
  //   const preloadTimer = setTimeout(preloadData, 2000);
  //   return () => clearTimeout(preloadTimer);
  // }, [treeData, plant, loading]);

  const typesOptions = useMemo(() => {
    const types = (treeData || []).filter(n => n.key !== 'ALL' && Array.isArray(n.children));
    return types.map(t => ({ value: t.key, label: t.title }));
  }, [treeData]);

  const highlight = (text, query) => {
    if (!query) return text;
    const idx = String(text).toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    return (
      <span>
        {before}
        <mark style={{ padding: 0, background: '#fff3cd' }}>{match}</mark>
        {after}
      </span>
    );
  };

  const filteredTreeData = useMemo(() => {
    const q = (treeSearch || '').toLowerCase().trim();
    const applyFilters = (nodes) =>
      nodes
        .map((n) => {
          const isParent = Array.isArray(n.children) && n.children.length > 0;
          const titleText = typeof n.title === 'string' ? n.title : '';

          // Filter by type group
          if (typeFilter && isParent && n.key !== typeFilter) {
            return null;
          }

          // Recurse for children
          let children = n.children ? applyFilters(n.children) : [];

          // Leaf-only toggle
          if (showLeafOnly && isParent) {
            if (!children || children.length === 0) return null;
          }

          const match = q ? titleText.toLowerCase().includes(q) : true;
          if (isParent) {
            if (match || (children && children.length > 0)) {
              return {
                ...n,
                title: typeof n.title === 'string' ? highlight(n.title, q) : n.title,
                icon: <FolderOutlined />,
                children
              };
            }
            return null;
          }

          // leaf node
          if (!q || match) {
            return {
              ...n,
              title: typeof n.title === 'string' ? highlight(n.title, q) : n.title,
              icon: <FileTextOutlined />
            };
          }
          return null;
        })
        .filter(Boolean);

    const base = applyFilters(treeData.filter(n => n.key !== 'ALL'));
    const allNode = treeData.find(n => n.key === 'ALL');
    return allNode ? [allNode, ...base] : base;
  }, [treeSearch, treeData, showLeafOnly, typeFilter]);

  const countLeaves = useCallback((nodes) => {
    let c = 0;
    (nodes || []).forEach(n => {
      if (n.children && n.children.length > 0) c += countLeaves(n.children);
      else if (n.key && n.key !== 'ALL') c += 1;
    });
    return c;
  }, []);

  const defaultCols = useMemo(() => [
    { title: '', id: 'Status', kind: 'Text', readonly: true, width: 50, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderLookup, trailingRowOptions: { disabled: false } },
    { title: 'CODE', id: 'CODE_NAME', kind: 'Text', readonly: false, width: 150, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'DESCRIPTION', id: 'DESCRIPTION', kind: 'Text', readonly: false, width: 250, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'Name(Eng)', id: 'DESCRIPTION_EXP1', kind: 'Text', readonly: false, width: 250, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'Name(Kor)', id: 'DESCRIPTION_EXP2', kind: 'Text', readonly: false, width: 250, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'GROUP1', id: 'CODE_GROUP1', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'GROUP2', id: 'CODE_GROUP2', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
    { title: 'GROUP3', id: 'CODE_GROUP3', kind: 'Text', readonly: false, width: 120, hasMenu: true, visible: true, icon: GridColumnIcon.HeaderRowID, trailingRowOptions: { disabled: true } },
  ], []);

  const [cols, setCols] = useState(defaultCols.filter((c) => c.visible !== false));

  const fetchDataWithKey = useCallback(async (keyToUse) => {
    setLoading(true);
    try {
      // Check if keyToUse is a table name (child node) or category (parent node)
      let isTableName = false;
      if (keyToUse && keyToUse !== 'ALL' && treeData.length > 0) {
        // Check if it's a child node (table name) - look for the key in children arrays
        for (const category of treeData) {
          if (category.children && category.children.some(child => child.key === keyToUse)) {
            isTableName = true;
            break;
          }
        }
      }
      
      // Debug logging
      // console.log('=== FETCH DATA WITH KEY ===');
      // console.log('Key To Use:', keyToUse);
      // console.log('Is Table Name:', isTableName);
      // console.log('Tree Data Length:', treeData.length);
      // console.log('Tree Data:', treeData);
      
      const payload = { 
        params: { 
          plant: plant, 
          PLANT: plant, 
          subCd: keyToUse ? [keyToUse] : [], 
          tableName: isTableName ? keyToUse : undefined,
          offset: 0, 
          limit: 1000 
        } 
      };
      
      // console.log('Payload:', payload);
      const response = await axios.post(`${HOST_API_SERVER}/api/user-defined-code`, payload);
      const data = (response.data && response.data.data) || [];
      const pagination = response.data?.pagination || {};
      // console.log('Response data length:', data.length);
      // console.log('First row:', data[0]);
      // console.log('Pagination:', pagination);
      
      setGridData(data);
      setNumRows(data.length);
      setHasMore(pagination.hasMore || false);
      setCurrentPage(pagination.offset || 0);
      
      // Show success message with query info
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi cho bảng: ${firstRow.TABLE_NAME || 'N/A'}`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [plant, treeData]);

  const fetchDataWithKeyDirect = useCallback(async (keyToUse) => {
    setLoading(true);
    try {
      // console.log('=== FETCH DATA WITH KEY DIRECT (FALLBACK) ===');
      // console.log('Key To Use:', keyToUse);
      
      // Assume it's a table name since we can't check tree structure
      const payload = { 
        params: { 
          plant: plant, 
          PLANT: plant, 
          subCd: keyToUse ? [keyToUse] : [], 
          tableName: keyToUse, // Always treat as table name in fallback
          offset: 0, 
          limit: 1000 
        } 
      };
      
      // console.log('Payload (Direct):', payload);
      const response = await axios.post(`${HOST_API_SERVER}/api/user-defined-code`, payload);
      const data = (response.data && response.data.data) || [];
      // console.log('Response data length (Direct):', data.length);
      // console.log('First row (Direct):', data[0]);
      setGridData(data);
      setNumRows(data.length);
      
      // Show success message with query info
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi cho bảng: ${firstRow.TABLE_NAME || 'N/A'}`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [plant]);

  const fetchData = useCallback(async () => {
    console.log('=== FETCH DATA CALLED ===');
    console.log('SelectedKey:', selectedKey);
    console.log('Keyword:', keyword);
    console.log('TreeData length:', treeData.length);
    
    setLoading(true);
    try {
      // Use selectedKey from tree selection, or keyword from search input
      const searchKey = selectedKey && selectedKey !== 'ALL' ? selectedKey : keyword;
      
      // Check if selectedKey is a table name (child node) or category (parent node)
      let isTableName = false;
      if (selectedKey && selectedKey !== 'ALL' && treeData.length > 0) {
        // Check if it's a child node (table name) - look for the key in children arrays
        for (const category of treeData) {
          if (category.children && category.children.some(child => child.key === selectedKey)) {
            isTableName = true;
            break;
          }
        }
      }
      
      // Debug logging
      // console.log('Selected Key:', selectedKey);
      // console.log('Is Table Name:', isTableName);
      // console.log('Tree Data Length:', treeData.length);
      // console.log('Tree Data:', treeData);
      
      const payload = { 
        params: { 
          plant: plant, 
          PLANT: plant, 
          subCd: searchKey ? [searchKey] : [], 
          tableName: isTableName ? selectedKey : undefined,
          offset: 0, 
          limit: 1000 
        } 
      };
      
      // console.log('Payload:', payload);
      const response = await axios.post(`${HOST_API_SERVER}/api/user-defined-code`, payload);
      const data = (response.data && response.data.data) || [];
      setGridData(data);
      setNumRows(data.length);
      
      // Show success message with query info
      if (data.length > 0) {
        const firstRow = data[0];
        message.success(`Tìm thấy ${data.length} bản ghi cho bảng: ${firstRow.TABLE_NAME || 'N/A'}`);
      } else {
        message.info('Không tìm thấy dữ liệu phù hợp');
      }
    } catch (e) {
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
    } finally {
      setLoading(false);
    }
  }, [keyword, plant, selectedKey, treeData]);

  // Fetch only on explicit actions (search button/enter or tree select)

  const handleTreeSelect = useCallback((keys, info) => {
    const key = Array.isArray(keys) ? keys[0] : keys;
    const newKeyword = key === 'ALL' ? '' : key || '';
    setSelectedKey(key || '');
    setKeyword(newKeyword);
    
    // Auto-fetch data when selecting a category
    if (key && key !== 'ALL') {
      // Find the selected node to get its description
      let selectedDescription = '';
      for (const category of treeData) {
        if (category.children) {
          const foundChild = category.children.find(child => child.key === key);
          if (foundChild) {
            selectedDescription = foundChild.description || '';
            break;
          }
        }
      }
      
      // Update USER TABLE and DESCRIPTION fields
      setUserTable(key);
      setDescription(selectedDescription);
      // Lock USER TABLE input when data is loaded from tree
      setIsUserTableLocked(true);
      
      // Wait for treeData to be loaded, then call fetchData
      if (treeData.length > 0) {
        fetchDataWithKey(key);
      } else {
        // If treeData not loaded yet, wait a bit and try again
        setTimeout(() => {
          if (treeData.length > 0) {
            fetchDataWithKey(key);
          } else {
            // Fallback: just use the key as tableName
            fetchDataWithKeyDirect(key);
          }
        }, 100);
      }
    } else if (key === 'ALL') {
      // Clear data when selecting "All"
      setGridData([]);
      setNumRows(0);
      setUserTable('');
      setDescription('');
      // Unlock USER TABLE input when clearing selection
      setIsUserTableLocked(false);
    }
  }, [treeData, fetchDataWithKey, fetchDataWithKeyDirect]);

  const handleRowAppend = useCallback((numRowsToAdd) => {
    const now = new Date();
    const pad2 = (n) => String(n).padStart(2, '0');
    const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
    
    setGridData((prev) => {
      const clone = [...prev];
      
      // Get current max CODE_SEQ for this TABLE_NAME
      const currentMaxSeq = Math.max(0, ...prev
        .filter(row => row.TABLE_NAME === userTable && row.CODE_SEQ && !isNaN(parseInt(row.CODE_SEQ)))
        .map(row => parseInt(row.CODE_SEQ)));
      
      for (let i = 0; i < (numRowsToAdd || 1); i++) {
        const newSeq = (currentMaxSeq + i + 1).toString();
        // console.log('Auto-generating CODE_SEQ:', newSeq, 'for TABLE_NAME:', userTable);
        
        clone.push({
          Status: 'A',
          PLANT: plant,
          TABLE_NAME: userTable,
          CODE_NAME: '',
          CODE_SEQ: newSeq,
          DESCRIPTION: '',
          CODE_GROUP1: '',
          CODE_GROUP2: '',
          CODE_GROUP3: '',
          REG_TIME: ymdhms,
          REG_USER: 'ADMIN',
          DESCRIPTION_EXP1: '',
          DESCRIPTION_EXP2: ''
        });
      }
      return clone;
    });
    setNumRows((n) => n + (numRowsToAdd || 1));
  }, [plant, userTable, description]);

  const setEditedRows = useCallback(() => {}, []);
  const onCellClicked = useCallback(() => {}, []);
  // Debounced search function
  const debouncedSearch = useCallback((searchTerm) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      if (searchTerm && searchTerm.trim()) {
        fetchData();
      }
    }, 500); // 500ms delay
    
    setSearchTimeout(timeout);
  }, [searchTimeout, fetchData]);

  const onPressEnter = useCallback(() => { fetchData(); }, [fetchData]);
  const onClickSearch = useCallback(() => { fetchData(); }, [fetchData]);
  const onClickAddRows = useCallback(() => {
    const n = Math.max(1, Math.min(1000, Number(addCount) || 1));
    handleRowAppend(n);
  }, [addCount, handleRowAppend]);

  const onClickRegisterUserTable = useCallback(() => {
    setUserTableModalVisible(true);
  }, []);

  const handleUserTableModalOk = useCallback(async (values) => {
    setUserTableModalVisible(false);
    userTableForm.resetFields();
    
    // Refresh tree data to show the new table
    fetchTreeData(true);
  }, [userTableForm, fetchTreeData]);

  const handleUserTableModalCancel = useCallback(() => {
    setUserTableModalVisible(false);
    userTableForm.resetFields();
  }, [userTableForm]);

  // Delete USER TABLE function
  const handleDeleteUserTable = useCallback(async () => {
    if (!userTable || !plant) {
      message.warning('Vui lòng chọn PLANT và USER TABLE để xóa!');
      return;
    }

    Modal.confirm({
      title: 'Xác nhận xóa USER TABLE',
      content: `Bạn có chắc chắn muốn xóa USER TABLE "${userTable}" của PLANT "${plant}"?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okType: 'danger',
      onOk: async () => {
        try {
          const response = await axios.post(`${HOST_API_SERVER}/api/user-defined-code/delete-table`, {
            PLANT: plant,
            TABLE_NAME: userTable
          });

          if (response.data.success) {
            message.success(response.data.message || 'Xóa USER TABLE thành công!');
            // Clear current selection
            setUserTable('');
            setDescription('');
            setSelectedKey('');
            setKeyword('');
            setGridData([]);
            setNumRows(0);
            // Unlock USER TABLE input after delete
            setIsUserTableLocked(false);
            // Refresh tree data
            fetchTreeData(true);
          } else {
            message.error(response.data.message || 'Xóa USER TABLE thất bại!');
          }
        } catch (error) {
          console.error('Delete user table failed:', error);
          const errorMessage = error?.response?.data?.message || 'Xóa USER TABLE thất bại!';
          message.error(errorMessage);
        }
      }
    });
  }, [userTable, plant, fetchTreeData]);
  const onClickSave = useCallback(async () => {
    try {
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const ymdhms = `${now.getFullYear()}${pad2(now.getMonth()+1)}${pad2(now.getDate())}${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
      const rowsToInsert = gridData.filter((r) => r.Status === 'A');
      const rowsToUpdate = gridData.filter((r) => r.Status === 'U');
      
      // console.log('Rows to insert:', rowsToInsert);
      // console.log('Rows to update:', rowsToUpdate);
      // console.log('User Table:', userTable);
      // console.log('Description:', description);
      
      // Validate required fields
      if (!userTable || !description) {
        message.error('Vui lòng nhập User Table và Description trước khi lưu.');
        return;
      }
      
      let totalSaved = 0;
      let currentMaxSeq = 0;

      if (rowsToInsert.length > 0) {
        // Get current max CODE_SEQ for this TABLE_NAME
        currentMaxSeq = Math.max(0, ...gridData
          .filter(row => row.TABLE_NAME === userTable && row.CODE_SEQ && !isNaN(parseInt(row.CODE_SEQ)))
          .map(row => parseInt(row.CODE_SEQ)));
        
        // console.log('Current max CODE_SEQ for', userTable, ':', currentMaxSeq);
      }
      
      // Optimistic update - update UI immediately
      if (rowsToInsert.length > 0 || rowsToUpdate.length > 0) {
        message.loading('Đang lưu dữ liệu...', 0);
        
        // Update UI optimistically with auto-generated CODE_SEQ
        setGridData(prev => {
          let seqCounter = currentMaxSeq;
          return prev.map(row => {
            if (row.Status === 'A') {
              seqCounter++;
              return { 
                ...row, 
                Status: 'S', 
                REG_TIME: ymdhms, 
                REG_USER: 'ADMIN',
                CODE_SEQ: row.CODE_SEQ || seqCounter.toString()
              };
            } else if (row.Status === 'U') {
              return { 
                ...row, 
                Status: 'S', 
                REG_TIME: ymdhms, 
                REG_USER: 'ADMIN'
              };
            }
            return row;
          });
        });
      }

      if (rowsToInsert.length > 0) {
        const insertPayload = { rows: rowsToInsert.map((r, index) => ({
          PLANT: r.PLANT || plant, 
          TABLE_NAME: r.TABLE_NAME || userTable, 
          CODE_NAME: r.CODE_NAME, 
          CODE_SEQ: r.CODE_SEQ || (currentMaxSeq + index + 1).toString(), 
          DESCRIPTION: r.DESCRIPTION || description, 
          CODE_GROUP1: r.CODE_GROUP1, 
          CODE_GROUP2: r.CODE_GROUP2, 
          CODE_GROUP3: r.CODE_GROUP3,
          REG_TIME: r.REG_TIME || ymdhms, 
          REG_USER: r.REG_USER || 'ADMIN', 
          DESCRIPTION_EXP1: r.DESCRIPTION_EXP1, 
          DESCRIPTION_EXP2: r.DESCRIPTION_EXP2
        })) };
        
        // console.log('Insert payload:', insertPayload);
        const insertRes = await axios.post(`${HOST_API_SERVER}/api/user-defined-code/insert`, insertPayload);
        // console.log('Insert response:', insertRes.data);
        if (insertRes.data && insertRes.data.success) {
          totalSaved += insertRes.data.inserted || 0;
          // Auto refresh if backend signals refreshData
          if (insertRes.data.refreshData) {
            // console.log('Backend signaled refreshData for insert');
            if (selectedKey && selectedKey !== 'ALL') {
              await fetchDataWithKey(selectedKey);
            } else {
              await fetchData();
            }
          }
        }
      }

      if (rowsToUpdate.length > 0) {
        const updatePayload = { rows: rowsToUpdate.map((r) => ({
          // New values
          PLANT: r.PLANT || plant, 
          TABLE_NAME: r.TABLE_NAME || userTable, 
          CODE_NAME: r.CODE_NAME, 
          CODE_SEQ: r.CODE_SEQ, 
          DESCRIPTION: r.DESCRIPTION || description, 
          CODE_GROUP1: r.CODE_GROUP1, 
          CODE_GROUP2: r.CODE_GROUP2, 
          CODE_GROUP3: r.CODE_GROUP3,
          REG_TIME: r.REG_TIME || ymdhms, 
          REG_USER: r.REG_USER || 'ADMIN', 
          DESCRIPTION_EXP1: r.DESCRIPTION_EXP1, 
          DESCRIPTION_EXP2: r.DESCRIPTION_EXP2,
          // Old values for WHERE clause
          OLD_PLANT: r.OLD_PLANT || r.PLANT || plant,
          OLD_TABLE_NAME: r.OLD_TABLE_NAME || r.TABLE_NAME || userTable,
          OLD_CODE_NAME: r.OLD_CODE_NAME || r.CODE_NAME,
          OLD_CODE_SEQ: r.OLD_CODE_SEQ || r.CODE_SEQ
        })) };
        const updateRes = await axios.post(`${HOST_API_SERVER}/api/user-defined-code/update`, updatePayload);
        if (updateRes.data && updateRes.data.success) {
          totalSaved += updateRes.data.updated || 0;
          // Auto refresh if backend signals refreshData
          if (updateRes.data.refreshData) {
            // console.log('Backend signaled refreshData for update');
            if (selectedKey && selectedKey !== 'ALL') {
              await fetchDataWithKey(selectedKey);
            } else {
              await fetchData();
            }
          }
        }
      }

      message.destroy(); // Clear loading message
      
      if (totalSaved > 0) {
        message.success(`Đã lưu ${totalSaved} dòng.`);
        // Data will be auto-refreshed by backend refreshData signal
        // console.log('Save completed. Data auto-refreshed by backend.');
      } else {
        message.warning('Không có dòng nào để lưu.');
      }
    } catch (e) {
      message.destroy(); // Clear loading message
      
      // Handle detailed error messages
      console.error('Save error:', e);
      console.error('Response data:', e?.response?.data);
      
      if (e?.response?.data?.errors && Array.isArray(e.response.data.errors) && e.response.data.errors.length > 0) {
        const errorDetails = e.response.data.errors.map(err => 
          `Dòng ${err.row || 'N/A'}: ${err.error || 'Unknown error'}`
        ).join('\n');
        message.error(`Lỗi khi lưu:\n${errorDetails}`);
      } else {
        const errorMsg = e?.response?.data?.message || e?.message || 'Không thể lưu dữ liệu.';
        message.error(errorMsg);
      }
      
      // Revert optimistic update on error - also clear cache
      setTimeout(async () => {
        try {
          await axios.post(`${HOST_API_SERVER}/api/user-defined-code/cache/clear`);
          console.log('Cache cleared after save error');
        } catch (e) {
          console.warn('Failed to clear cache:', e);
        }
        
        if (selectedKey && selectedKey !== 'ALL') {
          fetchDataWithKey(selectedKey);
        } else {
          fetchData();
        }
      }, 100);
    }
  }, [gridData, fetchData, plant, selectedKey, fetchDataWithKey]);

  const onClickDelete = useCallback(async () => {
    try {
      const selectedIndexes = [];
      for (let i = 0; i < numRows; i++) {
        if (selection?.rows && typeof selection.rows.hasIndex === 'function' && selection.rows.hasIndex(i)) {
          selectedIndexes.push(i);
        }
      }
      if (selectedIndexes.length === 0) {
        message.info('Vui lòng chọn dòng để xóa.');
        return;
      }

      // Validate required fields
      if (!userTable || !description) {
        message.error('Vui lòng nhập User Table và Description trước khi xóa.');
        return;
      }

      // Confirm before delete
      const confirm = await new Promise((resolve) => {
        Modal.confirm({
          title: 'Xác nhận xóa',
          content: `Bạn có chắc chắn muốn xóa ${selectedIndexes.length} dòng đã chọn?`,
          okText: 'Xóa',
          cancelText: 'Hủy',
          okButtonProps: { danger: true },
          onOk: () => resolve(true),
          onCancel: () => resolve(false)
        });
      });
      if (!confirm) return;

      const selectedRows = selectedIndexes.map((idx) => gridData[idx]).filter(Boolean);
      const newRows = selectedRows.filter((r) => r.Status === 'A');
      const persistedRows = selectedRows.filter((r) => r.Status !== 'A');

      let deletedCount = 0;
      if (persistedRows.length > 0) {
        const rowsToDelete = persistedRows.map((r) => ({ 
          PLANT: r.PLANT || plant, 
          TABLE_NAME: r.TABLE_NAME || userTable, 
          CODE_NAME: r.CODE_NAME, 
          CODE_SEQ: r.CODE_SEQ, 
          DESCRIPTION: r.DESCRIPTION || description, 
          CODE_GROUP1: r.CODE_GROUP1, 
          CODE_GROUP2: r.CODE_GROUP2, 
          CODE_GROUP3: r.CODE_GROUP3 
        }));

        const res = await axios.post(`${HOST_API_SERVER}/api/user-defined-code/delete`, { rows: rowsToDelete });
        if (res.data && res.data.success) {
          deletedCount = res.data.deleted || 0;
          if (res.data.refreshData) {
            if (selectedKey && selectedKey !== 'ALL') {
              await fetchDataWithKey(selectedKey);
            } else {
              await fetchData();
            }
          }
        }
      }

      if (deletedCount > 0 || newRows.length > 0) {
        message.success(`Đã xóa ${deletedCount + newRows.length} dòng.`);
        if (newRows.length > 0) {
          const idxSet = new Set(selectedIndexes);
          setGridData((prev) => prev.filter((_, i) => !idxSet.has(i)));
          setNumRows((prev) => Math.max(0, prev - selectedIndexes.length));
        }
      } else {
        message.info('Không có dòng nào để xóa.');
      }
    } catch (e) {
      if (e?.response?.data?.errors && e.response.data.errors.length > 0) {
        const errorDetails = e.response.data.errors.map(err => 
          `Dòng ${err.row}: ${err.error}`
        ).join('\n');
        message.error(`Lỗi khi xóa:\n${errorDetails}`);
      } else {
        message.error(e?.response?.data?.message || 'Không thể xóa dữ liệu.');
      }

      setTimeout(async () => {
        try {
          await axios.post(`${HOST_API_SERVER}/api/user-defined-code/cache/clear`);
          console.log('Cache cleared after delete error');
        } catch (e) {
          console.warn('Failed to clear cache:', e);
        }

        if (selectedKey && selectedKey !== 'ALL') {
          fetchDataWithKey(selectedKey);
        } else {
          fetchData();
        }
      }, 100);
    }
  }, [gridData, numRows, selection, fetchData, selectedKey, fetchDataWithKey, userTable, description, plant]);

  const onClickImport = async (file) => {
    if (!file) return false;
    try {
      const data = await file.arrayBuffer();
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const rowData = XLSX.utils.sheet_to_json(worksheet);
      if (rowData.length === 0) return false;
      const dataWithStatus = rowData.map((row) => ({ ...row, Status: 'A' }));
      setGridData(dataWithStatus);
      setNumRows(dataWithStatus.length);
    } catch (e) {
      message.error('Không thể import file.');
    }
    return false;
  };

  return (
    <div className="h-full pt-3">
      <div className="bg-white rounded-md shadow-sm border border-gray-100">
        <div className="p-2">
          <MenuBar
            title="Đăng ký User Defined Code"
            titleColor="#1677ff"
            keyword={keyword}
            onChangeKeyword={setKeyword}
            onClickSearch={onClickSearch}
            onClickSave={onClickSave}
            onClickDelete={onClickDelete}
            onClickImport={onClickImport}
            addCount={addCount}
            onChangeAddCount={setAddCount}
            onClickAddRows={onClickAddRows}
          />
        </div>
        <div className="flex gap-2" style={{ height: 'calc(113vh - 220px)' }}>
          <div className="w-74 h-full border-r border-gray-100">
            <Card size="small" styles={{ body: { padding: 8 } }} style={{ height: '100%', border: '1px solid rgba(22, 119, 255, 0.2)', fontSize: '14px' }}>
              <Typography.Text strong style={{ display: 'block', marginBottom: 8, color: '#1677ff' }}>Danh mục</Typography.Text>
              <div className="flex gap-2 mb-2">
                <Input
                  allowClear
                  placeholder="Tìm nhanh danh mục..."
                  value={treeSearch}
                  onChange={(e) => setTreeSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Button size="small" icon={<PlusSquareOutlined />} onClick={() => { const parents = (treeData || []).filter(n=>n.children && n.children.length>0).map(n=>n.key); setExpandedKeys(['ALL', ...parents]); setAutoExpandParent(false); }}>
                  Mở tất cả
                </Button>
                <Button size="small" icon={<MinusSquareOutlined />} onClick={() => { setExpandedKeys([]); setAutoExpandParent(false); }}>
                  Thu gọn
                </Button>
              </div>             
              <div style={{ 
                overflowY: 'auto', 
                height: 'calc(1000px - 240px)',
                maxHeight: '750px',
                border: '1px solid rgb(243, 243, 243)',
                borderRadius: '6px',
                padding: '6px',
                fontSize: '14px',
                background: 'linear-gradient(180deg, rgba(230,244,255,0.6) 0%, rgba(255,255,255,0.6) 100%)'
              }}>
                {treeLoading ? (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
                    <Spin size="small" />
                  </div>
                ) : (
                  <Tree
                    selectedKeys={selectedKey ? [selectedKey] : []}
                    treeData={filteredTreeData}
                    onSelect={handleTreeSelect}
                    showIcon
                    expandedKeys={expandedKeys}
                    onExpand={(keys) => { setExpandedKeys(keys); setAutoExpandParent(false); }}
                    autoExpandParent={autoExpandParent}
                    style={{ background: 'transparent' }}
                  />
                )}
              </div>
            </Card>
          </div>
          <div className="flex-1 h-full ">
          <div className="border-b border-gray-200 mb-2"></div>
          <div className="flex items-end gap-2 mb-2">
            <div style={{ width: 140 }}>
              <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>PLANT</Typography.Text>
              <Select
                size="middle"
                value={plant}
                onChange={setPlant}
                style={{ width: '100%', marginTop: 4 }}
                options={[
                  { value: 'ITMVPSG', label: 'ITMVPSG' },
                  { value: 'ITMVIET', label: 'ITMVIET' },
                  { value: 'ITMVSNR', label: 'ITMVSNR' }
                ]}
              />
            </div>
            <div className="flex-1">
              <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>USER TABLE</Typography.Text>
              <div className="flex gap-2" style={{ marginTop: 4 }}>
                <Input
                  placeholder="Nhập User Table"
                  value={userTable}
                  onChange={(e) => setUserTable(e.target.value)}
                  size="middle"
                  style={{ flex: 1 }}
                  disabled={isUserTableLocked}
                  suffix={isUserTableLocked ? <LockOutlined style={{ color: '#d1d5db' }} /> : null}
                />
                {/* {isUserTableLocked && (
                  <Button 
                    size="middle" 
                    icon={<EditOutlined />} 
                    onClick={() => setIsUserTableLocked(false)}
                    title="Chỉnh sửa USER TABLE"
                    type="text"
                  />
                )} */}
                <Button 
                  size="middle" 
                  icon={<PlusOutlined />} 
                  onClick={onClickRegisterUserTable}
                  title="Đăng ký USER TABLE"
                >
                  Đăng ký
                </Button>
                <Button 
                  size="middle" 
                  icon={<DeleteOutlined />} 
                  onClick={handleDeleteUserTable}
                  title="Xóa USER TABLE"
                  danger
                  disabled={!userTable || !plant}
                >
                  Xóa
                </Button>
              </div>
            </div>
            <div className="flex-1">
              <Typography.Text style={{ fontSize: 12, color: '#6b7280' }}>DESCRIPTION</Typography.Text>
              <Input
                placeholder="Nhập mô tả"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                size="middle"
                style={{ marginTop: 4 }}
              />
            </div>
          </div>
          
          <Card size="small" style={{ height: 'calc(105vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
            {/* Query Info Display */}
            {/* {gridData.length > 0 && (
              <div style={{ 
                padding: '8px 12px', 
                backgroundColor: '#f0f9ff', 
                borderBottom: '1px solid #e5e7eb',
                fontSize: '12px',
                color: '#374151'
              }}>
                <strong>Thông tin truy vấn:</strong> 
                {userTable && ` Bảng: ${userTable}`} 
                {description && ` | Mô tả: ${description}`} 
                | Tổng số bản ghi: {gridData.length}
              </div>
            )} */}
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
              <CodeTable
                defaultCols={defaultCols}
                gridData={gridData}
                setGridData={setGridData}
                cols={cols}
                setCols={setCols}
                numRows={numRows}
                setNumRows={setNumRows}
                handleRowAppend={handleRowAppend}
                setEditedRows={setEditedRows}
                onCellClicked={onCellClicked}
                onPressEnter={onPressEnter}
                selection={selection}
                setSelection={setSelection}
              />
            </div>
          </Card>
          </div>
        </div>
      </div>

      {/* User Table Registration Modal */}
      <UserTableRegistrationModal
        visible={userTableModalVisible}
        onOk={handleUserTableModalOk}
        onCancel={handleUserTableModalCancel}
        form={userTableForm}
        plant={plant}
        userTable={userTable}
        description={description}
      />
    </div>
  );
};

export default UserDefinedCode;
