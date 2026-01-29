import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import axios from "axios";
import DeviceCard from "./DeviceCard/DeviceCard";
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import FilterIcon from '../../components/FilterIcon';
import { 
  ClockCircleOutlined, 
  SettingOutlined, 
  BarChartOutlined,
  ThunderboltOutlined,
  ToolOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  SyncOutlined,
  MobileOutlined,
  AppstoreOutlined,
  BarcodeOutlined,
  AlertOutlined,
  ApiOutlined,
  NumberOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  MenuOutlined,
  LoadingOutlined
} from "@ant-design/icons";
import { io as socketIOClient } from "socket.io-client";
import { Spin, Card, Typography } from 'antd';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

// Debounce utility function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

const DeviceCards = () => {
  const [deviceOptions, setDeviceOptions] = useState([]); // Đảm bảo luôn là array
  const [pages, setPages] = useState([]);
  const [currentPageId, setCurrentPageId] = useState('');
  const [deviceStatusMap, setDeviceStatusMap] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceDetails, setDeviceDetails] = useState({});
  const [showPageModal, setShowPageModal] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [newPageName, setNewPageName] = useState('');
  const [showPageMenu, setShowPageMenu] = useState(false);
  const menuRef = useRef(null);
  const [filters, setFilters] = useState({});

  // Loading states
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [loadingPages, setLoadingPages] = useState(false);
  const [loadingDeviceDetails, setLoadingDeviceDetails] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  // Error boundary state
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Error boundary handler
  const handleError = useCallback((error) => {
    console.error('DeviceCards Error:', error);
    setHasError(true);
    setErrorMessage(error.message || 'Đã xảy ra lỗi không mong muốn');
  }, []);

  // Reset error state
  const resetError = useCallback(() => {
    setHasError(false);
    setErrorMessage('');
  }, []);

  // Optimized API call with performance tracking
  const apiCall = useCallback(async (url, options = {}) => {
    performanceMetrics.current.apiCalls++;
    const maxRetries = options.maxRetries || 1; // Giảm retry để tăng tốc
    const retryDelay = options.retryDelay || 300; // Giảm delay
    const cacheKey = options.cacheKey || url;
    const cacheTime = options.cacheTime || 300000; // 5 phút cache
    
    // Check cache first
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < cacheTime) {
        performanceMetrics.current.cacheHits++;
        return { data };
      }
    }
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // Giảm timeout xuống 3s
        
        const response = await axios.get(url, {
          ...options.config,
          signal: controller.signal,
          timeout: 3000 // Giảm timeout
        });
        
        clearTimeout(timeoutId);
        
        // Cache successful response
        sessionStorage.setItem(cacheKey, JSON.stringify({
          data: response.data,
          timestamp: Date.now()
        }));
        
        return response;
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
      }
    }
  }, []);

  // Enhanced error handling for API calls
  const safeApiCall = useCallback(async (url, options = {}) => {
    try {
      return await apiCall(url, options);
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiCall, handleError]);

  // Performance monitoring
  const performanceMetrics = useRef({
    apiCalls: 0,
    cacheHits: 0,
    socketMessages: 0,
    renderTime: 0
  });

  // Performance monitoring hook
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      performanceMetrics.current.renderTime = endTime - startTime;
    };
  });

  // Get current page data
  const currentPage = pages.find(page => page.id === currentPageId) || null;
  const selectedDevices = currentPage?.devices || [];

  // Optimized filtered devices với lazy evaluation
  const filteredDevices = useMemo(() => {
    // Đảm bảo deviceOptions luôn là array
    const devices = Array.isArray(deviceOptions) ? deviceOptions : [];
    
    // Nếu không có search term thì chỉ hiển thị 100 thiết bị đầu tiên
    if (!searchTerm.trim()) {
      const result = devices.slice(0, 100);
      return result;
    }
    
    // Khi có search term thì filter theo từ khóa với optimization
    const searchLower = searchTerm.toLowerCase();
    const results = [];
    
    // Sử dụng for loop thay vì filter để tối ưu performance
    for (let i = 0; i < devices.length && results.length < 100; i++) {
      const dev = devices[i];
      if (dev && dev.device_id && dev.device_id.toLowerCase().includes(searchLower)) {
        results.push(dev);
      }
    }
    
    return results;
  }, [deviceOptions, searchTerm]);

  // Local state cho input để tránh lag
  const [inputValue, setInputValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);

  // Optimized debounce function
  const debouncedSearch = useCallback(
    debounce((value) => {
      setSearchTerm(value);
      setIsSearching(false);
    }, 800), // Tăng từ 500ms lên 800ms để giảm lag
    []
  );

  // Optimized search input handler với local state
  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setInputValue(value); // Update local state ngay lập tức
    setIsSearching(true);
    debouncedSearch(value); // Debounce API call
    setShowSuggestions(true);
  }, [debouncedSearch]);

  // Optimized focus handler - tách logic để tránh circular dependency
  const handleSearchFocus = useCallback(() => {
    setShowSuggestions(true);
    // Chỉ load devices nếu chưa có và không đang loading
    const devices = Array.isArray(deviceOptions) ? deviceOptions : [];
    if (devices.length === 0 && !loadingDevices) {
      // Sử dụng setTimeout để tránh circular dependency
      setTimeout(() => {
        if (typeof loadDevices === 'function') {
          loadDevices();
        }
      }, 0);
    }
  }, [deviceOptions, loadingDevices]); // Bỏ loadDevices khỏi dependency

  // Optimized device loading with better caching
  const loadDevices = useCallback(async () => {
    // Kiểm tra cache trước
    const cached = sessionStorage.getItem('devices_list');
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < 300000) { // 5 phút cache
          const devices = Array.isArray(data) ? data : [];
          setDeviceOptions(devices);
          return;
        }
      } catch (error) {
        sessionStorage.removeItem('devices_list');
      }
    }

    setLoadingDevices(true);
    try {
      const response = await apiCall(`${HOST_API_SERVER}/api/devices`, {
        cacheKey: 'devices_list',
        cacheTime: 300000
      });
      
      let devices = [];
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        devices = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        devices = response.data;
      } else if (Array.isArray(response.data)) {
        devices = response.data;
      } else {
        devices = [];
      }
      
      setDeviceOptions(devices);
      } catch (error) {
      console.error("❌ Error loading devices:", error.message);
      setDeviceOptions([]);
    } finally {
      setLoadingDevices(false);
    }
  }, [apiCall]);

  // Clear search when adding device
  const handleAddDeviceOptimized = useCallback((deviceId) => {
    if (!deviceId) return;

    if (selectedDevices.includes(deviceId)) {
      alert("⚠ Thiết bị đã được chọn!");
      return;
    }

    setPages(prevPages => prevPages.map(page => {
      if (page.id === currentPageId) {
        return {
          ...page,
          devices: [...page.devices, deviceId]
        };
      }
      return page;
    }));

    setInputValue(""); // Clear input value
    setSearchTerm(""); // Clear search term
    setShowSuggestions(false);
  }, [selectedDevices, currentPageId]);

  // Optimized search suggestions với lazy loading
  const searchSuggestions = useMemo(() => {
    if (!showSuggestions) return null;
    
    // Đảm bảo filteredDevices luôn là array
    const devices = Array.isArray(filteredDevices) ? filteredDevices : [];
    
    if (devices.length > 0) {
      return (
        <>
          {/* Hiển thị tối đa 100 thiết bị để tránh lag */}
          {devices.slice(0, 100).map((dev) => (
            <div
              key={dev.device_id}
              className="px-2.5 py-1.5 hover:bg-blue-50 cursor-pointer transition-colors duration-200 border-b border-gray-100 last:border-b-0"
              onClick={() => handleAddDeviceOptimized(dev.device_id)}
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-blue-100 flex items-center justify-center">
                  <MobileOutlined className="text-blue-600 text-xs" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 text-xs">{dev.device_id}</div>
                  <div className="text-xs text-gray-500">Thiết bị sản xuất</div>
                </div>
              </div>
            </div>
          ))}
          {/* Thông báo nếu có nhiều hơn 100 kết quả */}
          {devices.length > 100 && (
            <div className="px-2.5 py-2 text-center text-gray-500 border-t border-gray-100">
              <p className="text-xs">
                Hiển thị 100/{devices.length} kết quả. 
                {searchTerm.trim() ? ' Gõ thêm để tìm kiếm chính xác hơn.' : ''}
              </p>
            </div>
          )}
        </>
      );
    }
    
    return (
      <div className="px-2.5 py-3 text-center text-gray-500">
        <div className="text-sm mb-1">🔍</div>
        <p className="text-xs">
          {loadingDevices ? 'Đang tải thiết bị...' : 
           searchTerm.trim() ? 'Không tìm thấy thiết bị' : 'Đang tải danh sách thiết bị...'}
        </p>
      </div>
    );
  }, [showSuggestions, filteredDevices, loadingDevices, searchTerm, handleAddDeviceOptimized]);

  // Load device pages from backend
  const loadDevicePages = useCallback(async () => {
    setLoadingPages(true);
    try {
      // Xóa cache để đảm bảo lấy dữ liệu mới
      sessionStorage.removeItem('device_pages_cache');
      
      const response = await apiCall(`${HOST_API_SERVER}/api/load-device-pages`, {
        cacheKey: 'device_pages_cache',
        cacheTime: 0 // Không cache, luôn lấy mới
      });
      if (response.data.status === "success" && response.data.data) {
        setPages(response.data.data.pages || []);
        setCurrentPageId(response.data.data.currentPageId || '');
      }
    } catch (error) {
      console.error("❌ Error loading device pages:", error.message);
      // Create default page if loading fails
      const defaultPage = {
        id: Date.now().toString(),
        name: 'Trang thiết bị mặc định',
        devices: []
      };
      setPages([defaultPage]);
      setCurrentPageId(defaultPage.id);
    } finally {
      setLoadingPages(false);
    }
  }, [apiCall]);

  // Save device pages to backend
  const saveDevicePages = useCallback(async (pagesData, currentPageIdData) => {
    try {
      await axios.post(`${HOST_API_SERVER}/api/save-device-pages`, {
        pages: pagesData,
        currentPageId: currentPageIdData
      });
    } catch (error) {
      console.error("❌ Error saving device pages:", error.message);
      }
  }, []);

  // Load device details with batching
  const loadDeviceDetails = useCallback(async () => {
      const currentPage = pages.find(page => page.id === currentPageId);
    if (!currentPage || currentPage.devices.length === 0) return;

    setLoadingDeviceDetails(true);
    const details = {};
    
    try {
      // Batch requests for better performance
      const batchSize = 5; // Process 5 devices at a time
      const deviceBatches = [];
      
      for (let i = 0; i < currentPage.devices.length; i += batchSize) {
        deviceBatches.push(currentPage.devices.slice(i, i + batchSize));
      }
      
      for (const batch of deviceBatches) {
        await Promise.all(
          batch.map(async (deviceId) => {
            try {
              const response = await apiCall(`${HOST_API_SERVER}/api/eqpstatus/${deviceId}`, {
                cacheKey: `device_${deviceId}`,
                cacheTime: 3000 // 30 seconds cache
              });
              details[deviceId] = response.data;
          } catch (error) {
              console.error(`❌ Error loading device details for ${deviceId}:`, error.message);
              details[deviceId] = { error: 'Failed to load device details' };
            }
          })
        );
      }
      
      setDeviceDetails(prev => ({ ...prev, ...details }));
    } catch (error) {
      console.error('❌ Error loading device details:', error.message);
    } finally {
      setLoadingDeviceDetails(false);
    }
  }, [currentPageId, pages, apiCall]);

  // Setup WebSocket connection with performance monitoring
  useEffect(() => {
    const socket = socketIOClient(`${HOST_API_SERVER}/ws/devices`, {
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 500,
      timeout: 10000,
      forceNew: false,
      transports: ['websocket', 'polling'],
      upgrade: true,
      rememberUpgrade: true,
      pingTimeout: 60000,
      pingInterval: 25000
    });

    socket.on("connect", () => {
      setSocketConnected(true);
    });

    socket.on("device_status", (data) => {
      performanceMetrics.current.socketMessages++;
      
      const map = {};
      (data || []).forEach((item) => {
        map[item.device_id] = item;
      });
      setDeviceStatusMap(map);
      
      // Tự động load devices nếu chưa có - sử dụng functional update
      setDeviceOptions(prevDeviceOptions => {
        if (prevDeviceOptions.length === 0 && !loadingDevices) {
          const deviceList = Object.keys(map).map(deviceId => ({ device_id: deviceId }));
          return deviceList;
        }
        return prevDeviceOptions;
      });
    });

    socket.on("device_status_error", (error) => {
      console.error('❌ Device status error:', error);
    });

    socket.on("disconnect", (reason) => {
      console.log('❌ Socket.io disconnected:', reason);
      setSocketConnected(false);
    });

    socket.on("connect_error", (error) => {
      console.error('❌ Socket.io connection error:', error);
      setSocketConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Load initial data
  useEffect(() => {
    loadDevicePages();
    loadDevices();
  }, [loadDevicePages, loadDevices]);

  // Load device details when page changes
  useEffect(() => {
    loadDeviceDetails();
  }, [loadDeviceDetails]);

  // Save pages when they change
  useEffect(() => {
    if (pages.length > 0 && currentPageId) {
      saveDevicePages(pages, currentPageId);
    }
  }, [pages, currentPageId, saveDevicePages]);

  // Debug deviceOptions changes
  useEffect(() => {
    // Chỉ log khi có thay đổi quan trọng
  }, [deviceOptions]);

  // Debug deviceStatusMap changes
  useEffect(() => {
    // Chỉ log khi có thay đổi quan trọng
  }, [deviceStatusMap]);

  // Optimized device selection with caching
  const handleDeviceSelect = useCallback(async (deviceId) => {
    setSelectedDevice(deviceId);
    
    // Check cache first
    const cached = sessionStorage.getItem(`device_${deviceId}`);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < 30000) { // 30 seconds cache
        setDeviceDetails(prev => ({
          ...prev,
          [deviceId]: data
        }));
        return;
      }
    }
    
        try {
      const response = await apiCall(`${HOST_API_SERVER}/api/eqpstatus/${deviceId}`, {
        cacheKey: `device_${deviceId}`,
        cacheTime: 30000
      });
      setDeviceDetails(prev => ({
        ...prev,
        [deviceId]: response.data
      }));
        } catch (error) {
      console.error(`❌ Error loading device details for ${deviceId}:`, error.message);
        }
  }, [apiCall]);

  // Optimized add device with validation
  const handleAddDevice = useCallback((deviceId) => {
    if (!deviceId) return;

    if (selectedDevices.includes(deviceId)) {
      alert("⚠ Thiết bị đã được chọn!");
      return;
    }

    setPages(prevPages => prevPages.map(page => {
      if (page.id === currentPageId) {
        return {
          ...page,
          devices: [...page.devices, deviceId]
        };
      }
      return page;
    }));

    setSearchTerm("");
    setShowSuggestions(false);
  }, [selectedDevices, currentPageId]);

  // Optimized remove device
  const handleRemove = useCallback((index) => {
    const updated = [...selectedDevices];
    const removedDevice = updated[index];
    updated.splice(index, 1);

    setPages(prevPages => prevPages.map(page => {
      if (page.id === currentPageId) {
        return {
          ...page,
          devices: updated
        };
      }
      return page;
    }));

    // Clear cache for removed device
    sessionStorage.removeItem(`device_${removedDevice}`);

    setDeviceDetails(prev => {
      const newDetails = { ...prev };
      delete newDetails[removedDevice];
      return newDetails;
    });
  }, [selectedDevices, currentPageId]);

  // Memoized device card render function
  const renderDeviceCard = useCallback((deviceId, index) => {
    const status = deviceStatusMap[deviceId]?.status || "Không rõ";
    const color = deviceStatusMap[deviceId]?.color || "gray";

    return (
      <DeviceCard
        key={deviceId}
        index={index}
        deviceId={deviceId}
        status={status}
        color={color}
        onRemove={handleRemove}
        onClick={() => handleDeviceSelect(deviceId)}
      />
    );
  }, [deviceStatusMap, handleRemove, handleDeviceSelect]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.search-container')) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreatePage = useCallback(async () => {
    const newPage = {
      id: Date.now().toString(),
      name: newPageName.trim() || `Trang thiết bị ${pages.length + 1}`,
      devices: []
    };
    setPages(prev => [...prev, newPage]);
    setCurrentPageId(newPage.id);
    setShowPageModal(false);
    setNewPageName('');
  }, [newPageName, pages.length]);

  const handleEditPage = useCallback(async () => {
    if (!editingPage || !newPageName.trim()) return;

    setPages(prevPages => prevPages.map(page => {
      if (page.id === editingPage.id) {
        return {
          ...page,
          name: newPageName.trim()
        };
      }
      return page;
    }));

    setShowPageModal(false);
    setEditingPage(null);
    setNewPageName('');
  }, [editingPage, newPageName]);

  const handleDeletePage = useCallback(async (pageId) => {
    if (pages.length <= 1) {
      alert("⚠ Không thể xóa trang cuối cùng!");
      return;
    }

    if (window.confirm("Bạn có chắc chắn muốn xóa trang này?")) {
      const pageToDelete = pages.find(p => p.id === pageId);
      setPages(prevPages => prevPages.filter(page => page.id !== pageId));
      if (pageId === currentPageId) {
        setCurrentPageId(pages[0].id);
      }
    }
  }, [pages, currentPageId]);

  const handleDragEnd = useCallback((result) => {
    if (!result.destination) return;

    const items = Array.from(pages);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setPages(items);
  }, [pages]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowPageMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFilter = useCallback((column, value) => {
    setFilters(prev => ({
      ...prev,
      [column]: value
    }));
  }, []);

  const filteredData = useMemo(() => {
    if (!deviceDetails[selectedDevice]) return [];
    return Object.entries(deviceDetails[selectedDevice]).filter(([key, value]) => {
    if (!filters[key]) return true;
    return String(value).toLowerCase().includes(filters[key].toLowerCase());
    });
  }, [deviceDetails, selectedDevice, filters]);

  // Debug logging
  useEffect(() => {
    // Chỉ log khi có lỗi hoặc thay đổi quan trọng
  }, [searchTerm, deviceOptions, filteredDevices]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="p-3 lg:p-4">
        {/* Error Display */}
        {hasError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                  <span className="text-white text-xs">⚠</span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-red-800">Lỗi kết nối</h3>
                  <p className="text-xs text-red-600">{errorMessage}</p>
              </div>
              </div>
              <button
                onClick={resetError}
                className="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors duration-200"
              >
                Thử lại
              </button>
                        </div>
                      </div>
                  )}

        {/* Header Card - Combined Title and Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 mb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <MobileOutlined className="text-white text-xs" />
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <h1 className="text-base font-bold text-gray-900">Quản lý Thiết bị</h1>
                  <p className="text-xs text-gray-600">Theo dõi và quản lý trạng thái thiết bị sản xuất</p>
                </div>
                
                {/* Status Indicators - moved next to description */}
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md shadow-md border transition-all duration-300 ${
                  socketConnected 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 border-green-400 text-white' 
                    : 'bg-gradient-to-r from-red-500 to-pink-500 border-red-400 text-white'
                }`}>
                  <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                    socketConnected ? 'bg-white' : 'bg-white'
                  }`}></div>
                  <span className="text-xs font-semibold">
                    {socketConnected ? 'Connect Realtime' : 'Disconnect'}
                  </span>
                </div>
                
                {/* Force load devices button */}
                {socketConnected && deviceOptions.length === 0 && (
                  <button
                    onClick={() => {
                      const deviceList = Object.keys(deviceStatusMap).map(deviceId => ({ device_id: deviceId }));
                      setDeviceOptions(deviceList);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-md shadow-md border border-blue-400 text-xs font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-200"
                  >
                    🔄 Tải thiết bị
                  </button>
                )}
                
                {loadingDevices && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-md shadow-md border border-blue-400">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-semibold">Đang tải...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-2">
          {/* Left Panel - Device Management */}
          <div className="lg:col-span-5">
            {/* Search and Page Management */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1 mb-2">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <MobileOutlined className="text-white text-xs" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-gray-900">{currentPage?.name || 'Trang thiết bị'}</h2>
                    <p className="text-xs text-gray-500">{selectedDevices.length} thiết bị được chọn</p>
                  </div>
                </div>
            
                {/* Search Bar */}
                <div className="search-container relative flex-1 max-w-md ml-4">
              <div className="relative">
                    <SearchOutlined className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs" />
                    {isSearching && (
                      <div className="absolute right-2.5 top-1/2 transform -translate-y-1/2">
                        <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                <input
                      ref={inputRef}
                  type="text"
                      className="w-full pl-7 pr-8 py-1.5 rounded-md border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-xs bg-gray-50 hover:bg-white focus:bg-white"
                      placeholder={isSearching ? "Đang tìm kiếm..." : "Click để xem danh sách thiết bị..."}
                      value={inputValue}
                      onChange={handleSearchChange}
                      onFocus={handleSearchFocus}
                    />
              </div>
              
              {showSuggestions && (
                    <div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-48 overflow-y-auto">
                      {searchSuggestions}
                    </div>
                  )}
                </div>

                {/* Page Management */}
                <div className="flex items-center gap-2 ml-4">
                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setShowPageMenu(!showPageMenu)}
                      className="flex items-center gap-1.5 px-2 py-1 bg-gray-50 hover:bg-gray-100 rounded-md border border-gray-200 transition-all duration-200 text-xs"
                    >
                      <MenuOutlined className="text-gray-600" />
                      <span className="text-xs font-medium text-gray-700">Quản lý trang</span>
                      <span className="text-gray-400">▼</span>
                    </button>

                    {showPageMenu && (
                      <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="p-2 border-b border-gray-100">
                          <h3 className="text-xs font-semibold text-gray-900 mb-1">Danh sách trang</h3>
                        </div>
                        <DragDropContext onDragEnd={handleDragEnd}>
                          <Droppable droppableId="pages">
                            {(provided) => (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="max-h-40 overflow-y-auto"
                              >
                                {pages.map((page, index) => (
                                  <Draggable key={page.id} draggableId={page.id} index={index}>
                                    {(provided, snapshot) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className={`p-2 border-b border-gray-100 transition-all duration-200 ${
                                          snapshot.isDragging ? 'bg-blue-50 shadow-sm' : 'hover:bg-gray-50'
                                        } ${
                                          page.id === currentPageId ? 'bg-blue-50 border-blue-200' : ''
                                        }`}
                                      >
                                        <div className="flex items-center justify-between">
                                          <div
                                            className="flex-1 cursor-pointer"
                                            onClick={() => {
                                              setCurrentPageId(page.id);
                                              setShowPageMenu(false);
                                            }}
                                          >
                                            <div className="flex items-center gap-2">
                                              <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center">
                                                <span className="text-xs text-gray-500">📄</span>
                                              </div>
                                              <div>
                                                <h4 className="font-medium text-gray-900 text-xs">{page.name}</h4>
                                                <p className="text-xs text-gray-500">{page.devices.length} thiết bị</p>
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex gap-1">
                                            <button
                                              onClick={() => {
                                                setEditingPage(page);
                                                setNewPageName(page.name);
                                                setShowPageModal(true);
                                                setShowPageMenu(false);
                                              }}
                                              className="p-1 text-gray-400 hover:text-blue-500 transition-colors duration-200"
                                            >
                                              <EditOutlined className="text-xs" />
                                            </button>
                                            <button
                                              onClick={() => handleDeletePage(page.id)}
                                              className="p-1 text-gray-400 hover:text-red-500 transition-colors duration-200"
                                            >
                                              <DeleteOutlined className="text-xs" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>
                        </DragDropContext>
                        <div className="p-2 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setEditingPage(null);
                      setNewPageName('');
                      setShowPageModal(true);
                              setShowPageMenu(false);
                    }}
                            className="w-full flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors duration-200 text-xs font-medium"
                  >
                            <PlusOutlined />
                    Tạo trang mới
                  </button>
                </div>
            </div>
                    )}
          </div>
            </div>
                    </div>
              </div>

            {/* Device Cards Grid */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 relative">
              {loadingDeviceDetails && (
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
                    flexDirection: 'column',
                    transition: 'opacity 0.3s',
                  }}
                >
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
                        Đang tải thông tin thiết bị...
                      </span>
                    }
                    size="large"
                  />
                </div>
              )}
              {selectedDevices.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-1.5">
                  {selectedDevices.map((deviceId, index) => renderDeviceCard(deviceId, index))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                    <MobileOutlined className="text-gray-400 text-lg" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Chưa có thiết bị nào</h3>
                  <p className="text-xs text-gray-500">Sử dụng ô tìm kiếm để thêm thiết bị vào trang này</p>
                  </div>
                )}
              </div>
          </div>

          {/* Right Panel - Device Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sticky top-3">
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <BarChartOutlined className="text-white text-xs" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Chi tiết thiết bị</h3>
                  <p className="text-xs text-gray-500">Thông tin chi tiết</p>
            </div>
          </div>
            
            {selectedDevice && deviceDetails && deviceDetails[selectedDevice] ? (
                <div className="space-y-2">
                  <div className="p-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-md border border-blue-200">
                    <div className="flex items-center gap-1 mb-1">
                      <MobileOutlined className="text-blue-600 text-xs" />
                      <span className="text-xs font-medium text-blue-700">DEVICE</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].device || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-md border border-green-200">
                    <div className="flex items-center gap-1 mb-1">
                      <AppstoreOutlined className="text-green-600 text-xs" />
                      <span className="text-xs font-medium text-green-700">MODEL</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].model || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-md border border-purple-200">
                    <div className="flex items-center gap-1 mb-1">
                      <BarcodeOutlined className="text-purple-600 text-xs" />
                      <span className="text-xs font-medium text-purple-700">LOT NUMBER</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].lotnumber || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-md border border-amber-200">
                    <div className="flex items-center gap-1 mb-1">
                      <ToolOutlined className="text-amber-600 text-xs" />
                      <span className="text-xs font-medium text-amber-700">EQUIPMENT ID</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].equipment_id || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-red-50 to-orange-50 rounded-md border border-red-200">
                    <div className="flex items-center gap-1 mb-1">
                      <AlertOutlined className="text-red-600 text-xs" />
                      <span className="text-xs font-medium text-red-700">EVENT ID</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].event_id || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-md border border-teal-200">
                    <div className="flex items-center gap-1 mb-1">
                      <ApiOutlined className="text-teal-600 text-xs" />
                      <span className="text-xs font-medium text-teal-700">OPERATION</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].operation || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-md border border-indigo-200">
                    <div className="flex items-center gap-1 mb-1">
                      <NumberOutlined className="text-indigo-600 text-xs" />
                      <span className="text-xs font-medium text-indigo-700">LOT QTY</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].lot_qty1 || 'N/A'}</div>
                </div>

                  <div className="p-2 bg-gradient-to-r from-rose-50 to-pink-50 rounded-md border border-rose-200">
                    <div className="flex items-center gap-1 mb-1">
                      <ClockCircleOutlined className="text-rose-600 text-xs" />
                      <span className="text-xs font-medium text-rose-700">TRANS TIME</span>
                  </div>
                    <div className="text-xs font-semibold text-gray-900">{deviceDetails[selectedDevice].transtime || 'N/A'}</div>
                </div>
              </div>
            ) : (
                <div className="text-center py-4">
                  <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                    <MobileOutlined className="text-gray-400 text-sm" />
                  </div>
                  <h3 className="text-xs font-medium text-gray-900 mb-1">Chọn thiết bị</h3>
                  <p className="text-xs text-gray-500">Click vào một thiết bị để xem thông tin chi tiết</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Page Modal */}
      {showPageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-72 max-w-md mx-4">
            <h3 className="text-base font-semibold text-gray-900 mb-3">
              {editingPage ? 'Chỉnh sửa trang' : 'Tạo trang mới'}
            </h3>
            <input
              type="text"
              value={newPageName}
              onChange={(e) => setNewPageName(e.target.value)}
              placeholder="Nhập tên trang"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-3"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowPageModal(false);
                  setEditingPage(null);
                  setNewPageName('');
                }}
                className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors duration-200"
              >
                Hủy
              </button>
              <button
                onClick={editingPage ? handleEditPage : handleCreatePage}
                className="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors duration-200 font-medium"
              >
                {editingPage ? 'Lưu' : 'Tạo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles */}
          <style jsx="true">{`
            @keyframes fadeIn {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            .animate-fadeIn {
              animation: fadeIn 0.3s ease-out forwards;
            }
            .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: #f1f1f1;
          border-radius: 2px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #c5c5c5;
          border-radius: 2px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: #a8a8a8;
            }
          `}</style>
    </div>
  );
};

export default DeviceCards;
