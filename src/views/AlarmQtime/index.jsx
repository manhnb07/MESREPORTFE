import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import QTimeTable from "./table/QTimeTable";
import { Card, Row, Col, Statistic, Button, Tooltip, Badge, notification } from "antd";
import { ClockCircleOutlined, AlertOutlined, CheckCircleOutlined, StopOutlined, ReloadOutlined, BarChartOutlined, MailOutlined } from "@ant-design/icons";
import { io } from "socket.io-client";
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

const Qtime = () => {
  // State management with proper typing
  const [qtimeData, setQtimeData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    hold: 0,
    alert: 0,
    ok: 0,
    canNotOut: 0
  });
  const [wsConnected, setWsConnected] = useState(false);
  const [lastEmailSent, setLastEmailSent] = useState(null);
  const [newViolations, setNewViolations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Refs for performance optimization
  const previousLotsRef = useRef(new Set());
  const previousStatusRef = useRef(new Map());
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const dataProcessingTimeoutRef = useRef(null);

  // Constants
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 5000;
  const DATA_PROCESSING_DEBOUNCE = 100; // 100ms debounce for data processing

  // Memoized socket configuration
  const socketConfig = useMemo(() => ({
    transports: ['websocket', 'polling'],
    timeout: 10000,
    reconnection: true,
    reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
    reconnectionDelay: RECONNECT_DELAY,
    forceNew: true
  }), []);

  // Memoized connection URL
  const socketUrl = useMemo(() => {
    const baseUrl = HOST_API_SERVER;
    const namespace = '/ws/qtimestatus';
    return `${baseUrl}${namespace}`;
  }, []);

  // Optimized data processing with debouncing
  const processData = useCallback((data) => {
          if (!Array.isArray(data)) {
            console.error("Received data is not an array:", data);
            return;
          }

    // Clear existing timeout
    if (dataProcessingTimeoutRef.current) {
      clearTimeout(dataProcessingTimeoutRef.current);
    }

    // Debounce data processing
    dataProcessingTimeoutRef.current = setTimeout(() => {
      try {
          // Process and format the data
          const processedData = data.map(item => ({
            ...item,
          // Ensure all required fields are present with fallbacks
            QTIME_STATUS: item.QTIME_STATUS || '',
            LOT_NUMBER: item.LOT_NUMBER || '',
            DEVICE: item.DEVICE || '',
            DEVICE_STYPE: item.DEVICE_STYPE || '',
            FROM_OPERATION: item.FROM_OPERATION || '',
            OPERATION: item.OPERATION || '',
            TRANSACTION: item.TRANSACTION || '',
            OPER_OUT_TIME_DISPLAY: item.OPER_OUT_TIME_DISPLAY || '-',
            MIN_TIME_DISPLAY: item.MIN_TIME_DISPLAY || '-',
            MAX_TIME_DISPLAY: item.MAX_TIME_DISPLAY || '-',
            OPER_IN_MIN_TIME_DISPLAY: item.OPER_IN_MIN_TIME_DISPLAY || '-',
            OPER_IN_MAX_TIME_DISPLAY: item.OPER_IN_MAX_TIME_DISPLAY || '-',
            CURRENT_TIME: item.CURRENT_TIME || '-',
            START_TIME: item.START_TIME || '-',
            SPEC_HOUR_DISPLAY: item.SPEC_HOUR_DISPLAY || '0',
            SPEC_MINUTE_DISPLAY: item.SPEC_MINUTE_DISPLAY || '0'
          }));

          // Check for new violations and status changes
          const currentLots = new Set(processedData.map(item => item.LOT_NUMBER));
          const violatedLots = processedData.filter(item => 
          ['HOLD', 'ALERT_HOLD', 'CHƯA OUT ĐƯỢC LOT'].includes(item.QTIME_STATUS)
          );
          
          // Find lots with new violations or status changes
          const newViolatedLots = violatedLots.filter(lot => {
            const previousStatus = previousStatusRef.current.get(lot.LOT_NUMBER);
            const isNewLot = !previousLotsRef.current.has(lot.LOT_NUMBER);
            const isStatusChange = previousStatus !== lot.QTIME_STATUS;
            
            // Update status tracking
            previousStatusRef.current.set(lot.LOT_NUMBER, lot.QTIME_STATUS);
            
            // Only consider it a new violation if:
            // 1. It's a new lot that wasn't tracked before, or
            // 2. The status has changed from a non-violation to a violation
          return isNewLot || (isStatusChange && ['HOLD', 'ALERT_HOLD', 'CHƯA OUT ĐƯỢC LOT'].includes(lot.QTIME_STATUS));
          });

          if (newViolatedLots.length > 0) {
            setNewViolations(prev => [...newViolatedLots, ...prev].slice(0, 5));
          }

          // Update previous lots reference
          previousLotsRef.current = currentLots;
          
          // Sort data by START_TIME in descending order (newest first)
          const sortedData = processedData.sort((a, b) => {
            const timeA = a.START_TIME ? new Date(a.START_TIME).getTime() : 0;
            const timeB = b.START_TIME ? new Date(b.START_TIME).getTime() : 0;
            return timeB - timeA;
          });
          
          setQtimeData(sortedData);
          setFilteredData(sortedData);
          
          // Calculate statistics
          const newStats = {
            total: data.length,
            hold: data.filter(item => item.QTIME_STATUS === 'HOLD').length,
            alert: data.filter(item => item.QTIME_STATUS === 'ALERT_HOLD').length,
            ok: data.filter(item => item.QTIME_STATUS === 'OK').length,
            canNotOut: data.filter(item => item.QTIME_STATUS === 'CHƯA OUT ĐƯỢC LOT').length
          };
          setStats(newStats);

      } catch (error) {
        console.error("Error processing QTime data:", error);
        }
    }, DATA_PROCESSING_DEBOUNCE);
  }, []);

  // Optimized WebSocket connection
  const connectWebSocket = useCallback(() => {
    // Clear any existing reconnection timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    // Don't try to reconnect if we've exceeded max attempts
    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      // console.log('Max reconnection attempts reached');
      return;
    }

    try {
      const socket = io(socketUrl, socketConfig);
      socketRef.current = socket;
      
      socket.on('connect', () => {
        // console.log("Socket.IO Connected Successfully");
        setWsConnected(true);
        reconnectAttemptsRef.current = 0; // Reset reconnect attempts on successful connection
        setIsLoading(false);
      });

      socket.on('message', (data) => {
        processData(data);
      });

      socket.on('connect_error', (error) => {
        console.error("Socket.IO Connection Error:", error.message);
        setWsConnected(false);
        setIsLoading(false);
      });

      socket.on('disconnect', (reason) => {
        // console.log("Socket.IO Connection Disconnected:", reason);
        setWsConnected(false);
        setIsLoading(false);
        
        // Only attempt to reconnect if the connection was closed unexpectedly
        if (reason !== 'io client disconnect') {
          reconnectAttemptsRef.current += 1;
          // console.log(`Attempting to reconnect (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            // console.log("Initiating reconnection...");
            connectWebSocket();
          }, RECONNECT_DELAY);
        }
      });

    } catch (error) {
      console.error("Error creating Socket.IO connection:", error);
      setWsConnected(false);
      setIsLoading(false);
      }
  }, [socketUrl, socketConfig, processData]);

  // Optimized filter handler
  const handleCardClick = useCallback((status) => {
    if (activeFilter === status) {
      // If already filtering by this status, remove filter
      setActiveFilter(null);
      setFilteredData(qtimeData);
    } else {
      // Filter by new status
      setActiveFilter(status);
      const filtered = qtimeData.filter(item => {
        switch (status) {
          case 'total':
            return true;
          case 'hold':
            return item.QTIME_STATUS === 'HOLD';
          case 'alert':
            return item.QTIME_STATUS === 'ALERT_HOLD';
          case 'ok':
            return item.QTIME_STATUS === 'OK';
          case 'canNotOut':
            return item.QTIME_STATUS === 'CHƯA OUT ĐƯỢC LOT';
          default:
            return true;
        }
      }).sort((a, b) => {
        // Sort by START_TIME in descending order (newest first)
        const timeA = a.START_TIME ? new Date(a.START_TIME).getTime() : 0;
        const timeB = b.START_TIME ? new Date(b.START_TIME).getTime() : 0;
        return timeB - timeA;
      });
      setFilteredData(filtered);
    }
  }, [activeFilter, qtimeData]);

  // Optimized reload handler
  const handleReload = useCallback(() => {
    setIsLoading(true);
    
    // Reset all states
    setQtimeData([]);
    setFilteredData([]);
    setActiveFilter(null);
    setStats({
      total: 0,
      hold: 0,
      alert: 0,
      ok: 0,
      canNotOut: 0
    });
    setLastEmailSent(null);
    setNewViolations([]);
    previousLotsRef.current = new Set();
    previousStatusRef.current = new Map();

    // Close current Socket.IO connection
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    // Reset reconnection attempts
    reconnectAttemptsRef.current = 0;

    // Add loading state
    setWsConnected(false);

    // Reconnect Socket.IO after a short delay
    setTimeout(() => {
      connectWebSocket();
    }, 500);
  }, [connectWebSocket]);

  // Cleanup on unmount
  useEffect(() => {
    connectWebSocket();

    return () => {
      // Cleanup on component unmount
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (dataProcessingTimeoutRef.current) {
        clearTimeout(dataProcessingTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [connectWebSocket]);

  // Memoized statistics cards
  const statisticsCards = useMemo(() => [
    {
      key: 'total',
      title: 'Total Lots',
      value: stats.total,
      icon: <ClockCircleOutlined className="text-blue-500" />,
      color: '#3b82f6',
      filterClass: activeFilter === 'total' ? 'ring-1 ring-blue-500' : ''
    },
    {
      key: 'hold',
      title: 'Hold Status',
      value: stats.hold,
      icon: <AlertOutlined className="text-rose-500" />,
      color: '#f43f5e',
      filterClass: activeFilter === 'hold' ? 'ring-1 ring-rose-500' : ''
    },
    {
      key: 'alert',
      title: 'Alert Status',
      value: stats.alert,
      icon: <AlertOutlined className="text-amber-500" />,
      color: '#f59e0b',
      filterClass: activeFilter === 'alert' ? 'ring-1 ring-amber-500' : ''
    },
    {
      key: 'ok',
      title: 'OK Status',
      value: stats.ok,
      icon: <CheckCircleOutlined className="text-emerald-500" />,
      color: '#10b981',
      filterClass: activeFilter === 'ok' ? 'ring-1 ring-emerald-500' : ''
    },
    {
      key: 'canNotOut',
      title: 'Can Not Out',
      value: stats.canNotOut,
      icon: <StopOutlined className="text-violet-500" />,
      color: '#8b5cf6',
      filterClass: activeFilter === 'canNotOut' ? 'ring-1 ring-violet-500' : ''
    }
  ], [stats, activeFilter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="p-2 bg-white rounded-xl shadow-sm">
        {/* Header Section with Reload Button and Email Status */}
        <div className="mb-2 flex justify-between items-center bg-white rounded-xl shadow-sm p-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1 flex items-center">
              <ClockCircleOutlined className="mr-2 text-blue-500" />
              QTime Monitoring
            </h1>
            <div className="flex items-center text-sm text-gray-600">
              <span className="mr-2">Real-time monitoring</span>
              {wsConnected ? (
                <span className="flex items-center text-emerald-500">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1 animate-pulse"></span>
                  Connected
                </span>
              ) : (
                <span className="flex items-center text-rose-500">
                  <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mr-1"></span>
                  Disconnected
                  {reconnectAttemptsRef.current > 0 && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS && 
                    ` (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})`}
                </span>
              )}
              {lastEmailSent && (
                <span className="ml-4 flex items-center text-blue-500">
                  <MailOutlined className="mr-1" />
                  Last email sent: {new Date(lastEmailSent).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Tooltip 
              title={
                <div>
                  <p>New Violations:</p>
                  {newViolations.map((lot, index) => (
                    <p key={index}>
                      {lot.LOT_NUMBER} - {lot.QTIME_STATUS}
                    </p>
                  ))}
                </div>
              }
            >
              <Badge 
                count={newViolations.length} 
                style={{ 
                  backgroundColor: '#ff4d4f',
                  boxShadow: '0 0 0 1px #fff'
                }}
              >
                <Button
                  type="default"
                  icon={<AlertOutlined />}
                  className="flex items-center gap-1.5"
                  style={{
                    borderRadius: '8px',
                    padding: '8px 16px',
                    height: 'auto'
                  }}
                />
              </Badge>
            </Tooltip>
            <Tooltip title="Email Notifications">
              <Badge 
                count={stats.hold + stats.alert + stats.canNotOut} 
                style={{ 
                  backgroundColor: '#1890ff',
                  boxShadow: '0 0 0 1px #fff'
                }}
              >
                <Button
                  type="default"
                  icon={<MailOutlined />}
                  className="flex items-center gap-1.5"
                  style={{
                    borderRadius: '8px',
                    padding: '8px 16px',
                    height: 'auto'
                  }}
                />
              </Badge>
            </Tooltip>
            <Tooltip title="Reload Data">
              <CustomActionButtons
                onSearch={handleReload}
                searchLoading={isLoading}
                searchText="Reload"
                showReset={false}
                showExport={false}
                customStyle={{
                  buttonStyle: {
                    borderRadius: '8px',
                    padding: '8px 16px',
                    height: 'auto'
                  }
                }}
              />
            </Tooltip>
          </div>
        </div>

        {/* Statistics Cards */}
        <Row gutter={[12, 12]} className="mb-4">
          {statisticsCards.map(card => (
            <Col xs={12} sm={8} md={4} key={card.key}>
            <Card 
              size="small" 
                className={`shadow-sm hover:shadow transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 ${card.filterClass}`}
                onClick={() => handleCardClick(card.key)}
              styles={{ body: { padding: '16px' } }}
            >
              <Statistic
                  title={<span className="text-gray-600 text-sm font-medium">{card.title}</span>}
                  value={card.value}
                  prefix={card.icon}
                  valueStyle={{ color: card.color, fontSize: '1.25rem', fontWeight: '600' }}
              />
            </Card>
          </Col>
          ))}
        </Row>

        {/* Table Section */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ height: 'calc(104vh - 300px)' }}>
          <Card 
            size="small" 
            className="h-full"
            styles={{ body: { padding: '0', height: '100%' } }}
          >
            <div className="p-1 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-800 flex items-center">
                <BarChartOutlined className="mr-2 text-blue-500" />
                QTime Status Details
              </h2>
            </div>
            <div className="overflow-auto" style={{ height: 'calc(108vh - 400px)', minHeight: '400px' }}>
              {filteredData.length > 0 ? (
                <QTimeTable data={filteredData} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">
                    {isLoading ? 'Loading data...' : 'No data available'}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Qtime;
