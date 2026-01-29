import React, { useState, useEffect } from 'react';
import { Card, Typography, Tag, Spin, Empty, Badge, Modal, Button, Descriptions } from 'antd';
import axios from 'axios';
import { 
  ToolOutlined, 
  WifiOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import ViewDataModal from './ViewDataModal';
import { HOST_API_SERVER } from 'services/config';

const { Text, Title } = Typography;

const EquipmentInfoCard = ({ equipmentData, loading }) => {
  const [pingStatus, setPingStatus] = useState({});
  const [viewDataModalVisible, setViewDataModalVisible] = useState(false);
  const [rawApiData, setRawApiData] = useState(null);
  const [apiDataLoading, setApiDataLoading] = useState(false);
  const API_BASE_URL = HOST_API_SERVER; // Node.js backend

  // Real ping status for each equipment
  useEffect(() => {
    const updatePingStatus = async () => {
      if (equipmentData.length === 0) return;
      
      try {
        // Call backend API to ping equipment IPs
        const response = await axios.post(`${API_BASE_URL}/api/eqptemp/ping`, {
          equipmentList: equipmentData
        }, {
          timeout: 10000,
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.data?.success && response.data?.data) {
          const pingResults = response.data.data;
          const newPingStatus = {};
          
          equipmentData.forEach(equipment => {
            const result = pingResults[equipment.EQUIPMENT_ID];
            newPingStatus[equipment.EQUIPMENT_ID] = result?.status || 'offline';
          });
          
          setPingStatus(newPingStatus);
        }
      } catch (error) {
        console.error('Error pinging equipment:', error);
        // Fallback to offline status if ping fails
        const newPingStatus = {};
        equipmentData.forEach(equipment => {
          newPingStatus[equipment.EQUIPMENT_ID] = 'offline';
        });
        setPingStatus(newPingStatus);
      }
    };

    updatePingStatus();
    const interval = setInterval(updatePingStatus, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [equipmentData]);

  const getPingStatusColor = (status) => {
    switch (status) {
      case 'online': return 'success';
      case 'offline': return 'error';
      case 'checking': return 'warning';
      default: return 'default';
    }
  };

  const getJudgementColor = (judgement) => {
    switch (judgement?.toUpperCase()) {
      case 'OK': return 'success';
      case 'NG': return 'error';
      case 'WARNING': return 'warning';
      default: return 'default';
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      if (timeString.length === 14 && /^\d{14}$/.test(timeString)) {
        const year = timeString.substring(0, 4);
        const month = timeString.substring(4, 6);
        const day = timeString.substring(6, 8);
        const hour = timeString.substring(8, 10);
        const minute = timeString.substring(10, 12);
        const second = timeString.substring(12, 14);
        
        const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
        return date.toLocaleString('vi-VN');
      }
      const date = new Date(timeString);
      return date.toLocaleString('vi-VN');
    } catch {
      return timeString;
    }
  };

  const renderInfoSection = (icon, title, data, gradientClass, borderClass, textClass) => (
    <div className={`bg-gradient-to-r ${gradientClass} p-1.5 rounded-lg border ${borderClass}`}>
      <div className="flex items-center gap-1 mb-1">
        {icon}
        <Text className="text-xs text-gray-600 font-medium">{title}</Text>
      </div>
      <div className="space-y-0.5">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex items-center justify-between text-xs">
            <Text className="text-gray-600">{key}:</Text>
            <Text className={`font-medium ${textClass}`}>{value}</Text>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <Card 
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg">
              <ToolOutlined className="text-white text-lg" />
            </div>
            <div>
              <Title level={4} className="!mb-0 !text-gray-800 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Equipment Information
              </Title>
              <Text className="text-xs text-gray-500">Real-time equipment monitoring</Text>
            </div>
          </div>
        }
        className="h-full shadow-lg border-0 bg-gradient-to-br from-white to-slate-50"
        size="small"
      >
        <div className="relative">
          {/* Background content with reduced opacity */}
          <div className="opacity-99 pointer-events-none">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((index) => (
                <div key={index} className="group relative">
                  <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-400 to-cyan-500 p-1.5 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <Text className="text-xs text-white/80">Equipment ID</Text>
                          <div className="mt-0.5">
                            <Title level={5} className="!mb-0 !text-white font-bold text-xs">
                              EPO_F00{index}
                            </Title>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400 shadow-sm"></div>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-1 space-y-0.5">
                      {/* Status Indicators */}
                      <div className="grid grid-cols-2 gap-0.5">
                        <div className="bg-emerald-100 p-0.5 rounded border border-emerald-200">
                          <div className="flex items-center gap-0.5 mb-0.5">
                            <WifiOutlined className="text-emerald-700 text-xs" />
                            <Text className="text-xs text-gray-700 font-medium">Status</Text>
                          </div>
                          <Tag size="small" className="text-xs font-medium">🟢 Online</Tag>
                        </div>

                        <div className="bg-blue-100 p-0.5 rounded border border-blue-200">
                          <div className="flex items-center gap-0.5 mb-0.5">
                            <SafetyCertificateOutlined className="text-blue-700 text-xs" />
                            <Text className="text-xs text-gray-700 font-medium">Quality</Text>
                          </div>
                          <Tag size="small" className="text-xs font-medium">OK</Tag>
                        </div>
                      </div>

                      {/* Network Information */}
                      <div className="bg-violet-100 p-0.5 rounded border border-violet-200">
                        <div className="flex items-center gap-0.5 mb-0.5">
                          <GlobalOutlined className="text-violet-700 text-xs" />
                          <Text className="text-xs text-gray-700 font-medium">Network</Text>
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">IP:</Text>
                            <Text className="font-medium text-violet-800">192.168.1.{index}</Text>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">Gateway:</Text>
                            <Text className="font-medium text-violet-800">GW00{index}</Text>
                          </div>
                        </div>
                      </div>

                      {/* Sensor Data */}
                      <div className="bg-amber-100 p-0.5 rounded border border-amber-200">
                        <div className="flex items-center gap-0.5 mb-0.5">
                          <ThunderboltOutlined className="text-amber-700 text-xs" />
                          <Text className="text-xs text-gray-700 font-medium">Sensors</Text>
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">SD1:</Text>
                            <Text className="font-medium text-amber-800">-{40 + index}.{index}</Text>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">SD2:</Text>
                            <Text className="font-medium text-amber-800">{index}</Text>
                          </div>
                        </div>
                      </div>

                      {/* Specifications */}
                      <div className="bg-sky-100 p-0.5 rounded border border-sky-200">
                        <div className="flex items-center gap-0.5 mb-0.5">
                          <ExclamationCircleOutlined className="text-sky-700 text-xs" />
                          <Text className="text-xs text-gray-700 font-medium">Specifications</Text>
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">Upper:</Text>
                            <Text className="font-medium text-sky-800">-{35 + index}</Text>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <Text className="text-gray-700">Lower:</Text>
                            <Text className="font-medium text-sky-800">-{45 + index}</Text>
                          </div>
                        </div>
                      </div>

                      {/* Last Update */}
                      <div className="bg-slate-100 p-0.5 rounded border border-slate-200">
                        <div className="flex items-center gap-0.5 mb-0.5">
                          <ClockCircleOutlined className="text-slate-700 text-xs" />
                          <Text className="text-xs text-gray-700 font-medium">Last Update</Text>
                        </div>
                        <Text className="text-xs font-medium text-slate-800 block">
                          {new Date().toLocaleTimeString()}
                        </Text>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Loading overlay */}
          <div className="absolute inset-0 bg-white/5 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <Spin size="large" />
            <div className="mt-4">
              <Text className="text-gray-600 font-medium">Loading equipment data...</Text>
              <div className="mt-2">
                <Text className="text-xs text-gray-400">Fetching real-time status</Text>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (!equipmentData || equipmentData.length === 0) {
    return (
      <Card 
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg">
              <ToolOutlined className="text-white text-lg" />
            </div>
            <div>
              <Title level={4} className="!mb-0 !text-gray-800 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Equipment Information
              </Title>
              <Text className="text-xs text-gray-500">Real-time equipment monitoring</Text>
            </div>
          </div>
        }
        className="h-full shadow-lg border-0 bg-gradient-to-br from-white to-slate-50"
        size="small"
      >
        <Empty 
          description={
            <div className="text-center">
              <Text className="text-gray-600 font-medium">No equipment data available</Text>
              <div className="mt-2">
                <Text className="text-xs text-gray-400">Please check your connection</Text>
              </div>
            </div>
          }
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Card>
    );
  }

  return (
    <Card 
      title={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg shadow-md">
              <ToolOutlined className="text-white text-lg" />
            </div>
            <div>
              <Title level={4} className="!mb-0 !text-gray-800 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Equipment Information
              </Title>
              <Text className="text-xs text-gray-500">Real-time equipment monitoring</Text>
            </div>
          </div>
            <div className="flex items-center gap-2">
              <Button
                type="primary"
                icon={<EyeOutlined />}
                size="small"
                onClick={() => setViewDataModalVisible(true)}
                className="bg-gradient-to-r from-indigo-500 to-blue-600 border-0 hover:from-indigo-600 hover:to-blue-700"
              >
                View Data
              </Button>
          <Badge 
            count={equipmentData.length} 
            style={{ backgroundColor: '#10b981' }}
            title={`${equipmentData.length} devices`}
          />
            </div>
        </div>
      }
      className="h-full shadow-lg border-0 bg-gradient-to-br from-white to-slate-50"
      size="small"
    >
      <div className="max-h-174 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-1">
          {equipmentData.map((equipment, index) => (
            <div key={equipment.EQUIPMENT_ID || index} className="group relative">
              <div className={`bg-white rounded-md shadow-sm hover:shadow-md transition-all duration-200 border overflow-hidden ${
                equipment.JUDGEMENT?.toUpperCase() === 'OK' ? 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50' :
                equipment.JUDGEMENT?.toUpperCase() === 'NG' ? 'border-red-200 bg-gradient-to-br from-red-50 to-pink-50' :
                'border-gray-100'
              }`}>
                {/* Header */}
                <div className={`p-1.5 text-white ${
                  equipment.JUDGEMENT?.toUpperCase() === 'OK' ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                  equipment.JUDGEMENT?.toUpperCase() === 'NG' ? 'bg-gradient-to-r from-red-500 to-pink-600' :
                  'bg-gradient-to-r from-blue-400 to-cyan-500'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <Text className="text-xs text-white/80">Equipment ID</Text>
                      <div className="mt-0.5">
                        <Title level={5} className="!mb-0 !text-white font-bold text-xs">
                          {equipment.EQUIPMENT_ID}
                        </Title>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        pingStatus[equipment.EQUIPMENT_ID] === 'online' ? 'bg-emerald-400' : 
                        pingStatus[equipment.EQUIPMENT_ID] === 'offline' ? 'bg-red-400' : 'bg-amber-400'
                      } shadow-sm`}></div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-1 space-y-0.5">
                  {/* Status Indicators */}
                  <div className="grid grid-cols-2 gap-0.5">
                    <div className="bg-emerald-100 p-0.5 rounded border border-emerald-200">
                      <div className="flex items-center gap-0.5 mb-0.5">
                        <WifiOutlined className="text-emerald-700 text-xs" />
                        <Text className="text-xs text-gray-700 font-medium">Status</Text>
                      </div>
                      <Tag 
                        color={getPingStatusColor(pingStatus[equipment.EQUIPMENT_ID])} 
                        size="small" 
                        className="text-xs font-medium"
                      >
                        {pingStatus[equipment.EQUIPMENT_ID] === 'online' ? '🟢 Online' : 
                         pingStatus[equipment.EQUIPMENT_ID] === 'offline' ? '🔴 Offline' : '🟡 Checking'}
                      </Tag>
                    </div>

                    <div className={`p-0.5 rounded border ${
                      equipment.JUDGEMENT?.toUpperCase() === 'OK' ? 'bg-green-100 border-green-200' :
                      equipment.JUDGEMENT?.toUpperCase() === 'NG' ? 'bg-red-100 border-red-200' :
                      'bg-blue-100 border-blue-200'
                    }`}>
                      <div className="flex items-center gap-0.5 mb-0.5">
                        <SafetyCertificateOutlined className={`text-xs ${
                          equipment.JUDGEMENT?.toUpperCase() === 'OK' ? 'text-green-700' :
                          equipment.JUDGEMENT?.toUpperCase() === 'NG' ? 'text-red-700' :
                          'text-blue-700'
                        }`} />
                        <Text className="text-xs text-gray-700 font-medium">Quality</Text>
                      </div>
                      <Tag 
                        color={getJudgementColor(equipment.JUDGEMENT)} 
                        size="small" 
                        className="text-xs font-medium"
                      >
                        {equipment.JUDGEMENT}
                      </Tag>
                    </div>
                  </div>

                  {/* Network Information */}
                  <div className="bg-violet-100 p-0.5 rounded border border-violet-200">
                    <div className="flex items-center gap-0.5 mb-0.5">
                      <GlobalOutlined className="text-violet-700 text-xs" />
                      <Text className="text-xs text-gray-700 font-medium">Network</Text>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">IP:</Text>
                        <Text className="font-medium text-violet-800">{equipment.IP}</Text>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">Gateway:</Text>
                        <Text className="font-medium text-violet-800">{equipment.GWID}</Text>
                      </div>
                    </div>
                  </div>

                  {/* Sensor Data */}
                  <div className="bg-amber-100 p-0.5 rounded border border-amber-200">
                    <div className="flex items-center gap-0.5 mb-0.5">
                      <ThunderboltOutlined className="text-amber-700 text-xs" />
                      <Text className="text-xs text-gray-700 font-medium">Sensors</Text>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">SD1:</Text>
                        <Text className="font-medium text-amber-800">{equipment.SD1}</Text>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">SD2:</Text>
                        <Text className="font-medium text-amber-800">{equipment.SD2}</Text>
                      </div>
                    </div>
                  </div>

                  {/* Specifications */}
                  <div className="bg-sky-100 p-0.5 rounded border border-sky-200">
                    <div className="flex items-center gap-0.5 mb-0.5">
                      <ExclamationCircleOutlined className="text-sky-700 text-xs" />
                      <Text className="text-xs text-gray-700 font-medium">Specifications</Text>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">Upper:</Text>
                        <Text className="font-medium text-sky-800">{equipment.SPEC_UPPER}</Text>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <Text className="text-gray-700">Lower:</Text>
                        <Text className="font-medium text-sky-800">{equipment.SPEC_LOW}</Text>
                      </div>
                    </div>
                  </div>

                  {/* Last Update */}
                  {equipment.TRANS_TIME && (
                    <div className="bg-slate-100 p-0.5 rounded border border-slate-200">
                      <div className="flex items-center gap-0.5 mb-0.5">
                        <ClockCircleOutlined className="text-slate-700 text-xs" />
                        <Text className="text-xs text-gray-700 font-medium">Last Update</Text>
                      </div>
                      <Text className="text-xs font-medium text-slate-800 block">
                        {formatTime(equipment.TRANS_TIME)}
                      </Text>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* View Data Modal */}
      <ViewDataModal
        visible={viewDataModalVisible}
        onCancel={() => setViewDataModalVisible(false)}
        equipmentData={equipmentData}
        API_BASE_URL={API_BASE_URL}
      />
    </Card>
  );
};

export default EquipmentInfoCard; 