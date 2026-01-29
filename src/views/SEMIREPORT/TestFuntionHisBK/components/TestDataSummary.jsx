import React, { useState, useEffect } from 'react';
import { Card, Table, Typography, Spin, message, Row, Col, Statistic, Progress, Button, Modal, Tag } from 'antd';
import { 
  BarChartOutlined, 
  LoadingOutlined, 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  ExclamationCircleOutlined, 
  TrophyOutlined, 
  TableOutlined, 
  EyeOutlined,
  DatabaseOutlined,
  ReloadOutlined,
  CheckOutlined,
  CloseOutlined,
  WarningOutlined,
  StarOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import axios from 'axios';
import DataDetailModal from './DataDetailModal';
import { HOST_API_SERVER } from 'services/config';

const TestDataSummary = ({ modelTest, fromDate, toDate, lotNumber, qrCode, equipmentId, summaryData, retestData, finalTestData, loading }) => {
  const API_BASE_URL = HOST_API_SERVER;

  // Default data khi không có dữ liệu
  const defaultSummaryData = summaryData || [];
  const defaultRetestData = retestData || [];
  const defaultFinalTestData = finalTestData || [];

  // Helper function to get icon and color for each data type - soft modern color scheme
  const getDataConfig = (key, name) => {
    const configs = {
      // Total quantities - Soft Blue theme
      'total': { icon: <DatabaseOutlined />, color: '#4A90E2', bgColor: '#F0F8FF', borderColor: '#B8D4F0' },
      'retestTotal': { icon: <DatabaseOutlined />, color: '#4A90E2', bgColor: '#F0F8FF', borderColor: '#B8D4F0' },
      'finalTestTotal': { icon: <DatabaseOutlined />, color: '#4A90E2', bgColor: '#F0F8FF', borderColor: '#B8D4F0' },
      
      // OK/Pass quantities - Soft Green theme
      'ok': { icon: <CheckOutlined />, color: '#7ED321', bgColor: '#F0FFF4', borderColor: '#C7E6B8' },
      'retestOk': { icon: <CheckOutlined />, color: '#7ED321', bgColor: '#F0FFF4', borderColor: '#C7E6B8' },
      'finalTestOk': { icon: <CheckOutlined />, color: '#7ED321', bgColor: '#F0FFF4', borderColor: '#C7E6B8' },
      
      // NG/Fail quantities - Soft Red theme
      'ng': { icon: <CloseOutlined />, color: '#FF6B6B', bgColor: '#FFF5F5', borderColor: '#FFB3B3' },
      'retestNg': { icon: <CloseOutlined />, color: '#FF6B6B', bgColor: '#FFF5F5', borderColor: '#FFB3B3' },
      'finalTestNg': { icon: <CloseOutlined />, color: '#FF6B6B', bgColor: '#FFF5F5', borderColor: '#FFB3B3' },
      
      // Special NG types - Soft Orange theme
      'ngContact': { icon: <WarningOutlined />, color: '#FFB347', bgColor: '#FFF8F0', borderColor: '#FFD4A3' },
      'ngEmpty': { icon: <WarningOutlined />, color: '#6B7280', bgColor: '#F9FAFB', borderColor: '#D1D5DB' },
      'ngProcess': { icon: <WarningOutlined />, color: '#8B5CF6', bgColor: '#F3E8FF', borderColor: '#C4B5FD' }
    };
    return configs[key] || { icon: <FileTextOutlined />, color: '#A8A8A8', bgColor: '#FAFAFA', borderColor: '#E0E0E0' };
  };

  // Modern card component for each statistic with soft design
  const StatisticCard = ({ title, data, color, icon, bgColor, borderColor, onView }) => (
    <Card 
      size="small" 
      style={{ 
        marginBottom: 4, 
        borderRadius: 12,
        border: `1px solid ${borderColor}`,
        background: `linear-gradient(135deg, ${bgColor} 0%, ${bgColor}CC 100%)`,
        boxShadow: `0 2px 8px ${color}10`,
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Subtle gradient overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: `linear-gradient(90deg, ${color}40, ${color}80, ${color}40)`,
        borderRadius: '16px 16px 0 0'
      }} />
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ 
            padding: 6, 
            borderRadius: 8, 
            background: `linear-gradient(135deg, ${color} 0%, ${color}CC 100%)`,
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 2px 6px ${color}20`,
            fontSize: '14px'
          }}>
            {icon}
          </div>
          <div>
            <div style={{ 
              fontSize: 13, 
              color: '#6B7280', 
              fontWeight: 500,
              marginBottom: 2,
              letterSpacing: '0.3px'
            }}>
              {title}
            </div>
            <div style={{ 
              fontSize: 18, 
              fontWeight: '700', 
              color: color,
              textShadow: `0 1px 2px ${color}20`
            }}>
              {data.quantity.toLocaleString()}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ 
            fontSize: 20, 
            fontWeight: '700', 
            color: color, 
            marginBottom: 2,
            textShadow: `0 1px 2px ${color}20`
          }}>
            {data.percentage}%
          </div>
          <Progress 
            percent={parseFloat(data.percentage)} 
            strokeColor={color}
            trailColor="#E5E7EB"
            style={{ width: 120, height: 8 }}
            showInfo={false}
            strokeLinecap="round"
            size="default"
          />
        </div>
      </div>
    </Card>
  );

  // Modal state for detailed table view
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalRows, setModalRows] = useState([]);

  const detailColumns = [
    { title: 'QR CODE', dataIndex: 'QR_CODE', key: 'QR_CODE' },
    { title: 'X31_RST', dataIndex: 'X31_RST', key: 'X31_RST', render: (v) => (
      <Tag color={v === 'PASS' ? 'green' : 'red'}>{v}</Tag>
    ) },
    { title: 'X3C_OCV', dataIndex: 'X3C_OCV_VALUE', key: 'X3C_OCV_VALUE' },
    { title: 'XE2_IRP', dataIndex: 'XE2_IRP_VALUE', key: 'XE2_IRP_VALUE' },
    { title: 'XE2_IRN', dataIndex: 'XE2_IRN_VALUE', key: 'XE2_IRN_VALUE' },
    { title: 'XE2_IRTL', dataIndex: 'XE2_IRTL_VALUE', key: 'XE2_IRTL_VALUE' },
    { title: 'XE5_POS_SEN', dataIndex: 'XE5_POS_SEN_VALUE', key: 'XE5_POS_SEN_VALUE' },
    { title: 'XE5_NAG_SEN', dataIndex: 'XE5_NAG_SEN_VALUE', key: 'XE5_NAG_SEN_VALUE' },
    { title: 'TEST_START_TIME', dataIndex: 'TEST_START_TIME', key: 'TEST_START_TIME' }
  ];

  const buildParams = () => {
    return {
      fromDate: typeof fromDate?.format === 'function' ? fromDate.format('YYYYMMDD000000') : fromDate,
      toDate: typeof toDate?.format === 'function' ? toDate.format('YYYYMMDD235959') : toDate,
      modelTest: Array.isArray(modelTest) ? modelTest[0] : modelTest,
      lotNumber: lotNumber || undefined,
      qrCode: qrCode || undefined,
      equipmentId: equipmentId || undefined,
      offset: 0,
      limit: 1000000
    };
  };

  // Group by QR_CODE with row order to derive first/retest/final
  const groupAndFilter = (rows, kind) => {
    const map = new Map();
    (rows || []).forEach(r => {
      const key = r.QR_CODE || '';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    });
    const isFail = (val) => {
      if (val === undefined || val === null) return true;
      const v = String(val).toUpperCase();
      return !(v === '1' || v === 'PASS');
    };
    const result = [];
    map.forEach((arr) => {
      const sorted = arr.sort((a, b) => String(a.TEST_START_TIME).localeCompare(String(b.TEST_START_TIME)));
      if (sorted.length === 0) return;
      if (kind === 'first') {
        result.push(sorted[0]);
      } else if (kind === 'retest') {
        // Include latest test per QR where the FIRST test was FAIL
        if (isFail(sorted[0]?.X31_RST)) {
          result.push(sorted[sorted.length - 1]);
        }
      } else if (kind === 'final') {
        result.push(sorted[sorted.length - 1]);
      }
    });
    return result;
  };

  const openDetail = async (kind) => {
    try {
      setModalOpen(true);
      setModalTitle(kind === 'first' ? 'First Test Results' : kind === 'retest' ? 'Retest Results' : 'Final Results');
      setModalLoading(true);
      
      const params = buildParams();
      let res;
      
      // Gọi API phù hợp cho từng loại
      if (kind === 'retest') {
        res = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/retest-results`, { params });
      } else if (kind === 'final') {
        res = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/final-results`, { params });
      } else {
        // First test results - gọi API first-test-results từ TestDataSummaryController
        res = await axios.post(`${API_BASE_URL}/api/testfunctionsemi/first-test-results`, { params });
      }
      
      if (res.data && res.data.data) {
        const rows = Array.isArray(res.data.data) ? res.data.data : [];
        setModalRows(rows);
      } else {
        message.error('No data available');
        setModalRows([]);
      }
    } catch (e) {
      console.error('Error loading detail data:', e);
      message.error('Failed to load detail data');
      setModalRows([]);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div style={{ height: '100%', background: '#fafbfc', padding: 0, borderRadius: 16 }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        marginBottom: 6,
        padding: '16px 20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 16,
        color: 'white',
        boxShadow: '0 4px 16px rgba(102, 126, 234, 0.2)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative background pattern */}
        <div style={{
          position: 'absolute',
          top: -30,
          right: -30,
          width: 60,
          height: 60,
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          opacity: 0.3
        }} />
        <div style={{
          position: 'absolute',
          bottom: -20,
          left: -20,
          width: 50,
          height: 50,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '50%',
          opacity: 0.4
        }} />
        
        <div style={{ 
          padding: 12, 
          borderRadius: 12, 
          background: 'rgba(255,255,255,0.15)',
          marginRight: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <BarChartOutlined style={{ fontSize: 22, color: 'white' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Typography.Title level={3} style={{ 
            margin: 0, 
            color: 'white',
            fontWeight: '700',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
            fontSize: '20px'
          }}>
            Test Data Analytics Dashboard
          </Typography.Title>
          <Typography.Text style={{ 
            color: 'rgba(255,255,255,0.9)', 
            fontSize: 13,
            fontWeight: '400',
            textShadow: '0 1px 2px rgba(0,0,0,0.1)'
          }}>
            Comprehensive test data analysis and statistics
          </Typography.Text>
        </div>
      </div>
      
      <div style={{ position: 'relative', height: 'calc(100% - 100px)' }}>
        {loading && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(8px)',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              borderRadius: 16
            }}
          >
            <Spin
              indicator={<LoadingOutlined style={{ fontSize: 48, color: '#6c7b7f' }} spin />}
              size="large"
            />
            <span style={{ color: '#6c7b7f', fontWeight: 600, marginTop: 16, fontSize: 16 }}>
              Analyzing test data...
            </span>
          </div>
        )}
        
        <Row gutter={[16, 16]} style={{ height: '100%' }}>
          {/* First Test Data */}
          <Col span={8}>
            <Card 
              style={{ 
                height: '100%',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #F0F8FF 0%, #E6F3FF 100%)',
                border: '1px solid #B8D4F0',
                boxShadow: '0 4px 16px rgba(74, 144, 226, 0.12)',
                overflow: 'hidden',
                position: 'relative'
              }}
              styles={{ body: { padding: 18 } }}
            >
              {/* Decorative top border */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #4A90E2, #6BB6FF, #4A90E2)',
                borderRadius: '16px 16px 0 0'
              }} />
              
              <div style={{ color: '#374151', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <div style={{ 
                    padding: 8, 
                    borderRadius: 10, 
                    background: 'linear-gradient(135deg, #4A90E2 0%, #6BB6FF 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(74, 144, 226, 0.25)'
                  }}>
                    <DatabaseOutlined style={{ fontSize: 18 }} />
                  </div>
                  <Typography.Title level={4} style={{ 
                    margin: 0, 
                    color: '#374151',
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    First Test Results
                  </Typography.Title>
                </div>
                <Button 
                  size="small" 
                  icon={<TableOutlined />} 
                  onClick={() => openDetail('first')}
                  style={{
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #4A90E2 0%, #6BB6FF 100%)',
                    border: 'none',
                    color: 'white',
                    fontWeight: '500',
                    boxShadow: '0 2px 8px rgba(74, 144, 226, 0.3)'
                  }}
                >
                  Xem bảng dữ liệu
                </Button>
              </div>
              
              <div style={{ maxHeight: 'calc(100% - 80px)', overflowY: 'auto' }}>
                {defaultSummaryData.length > 0 ? (
                  defaultSummaryData.map((item, index) => {
                    const config = getDataConfig(item.key, item.name);
                    return (
                      <StatisticCard
                        key={index}
                        title={item.name}
                        data={item}
                        color={config.color}
                        icon={config.icon}
                        bgColor={config.bgColor}
                        borderColor={config.borderColor}
                        onView={() => openDetail('first')}
                      />
                    );
                  })
                ) : (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '40px 20px',
                    color: '#8c8c8c',
                    fontSize: 14
                  }}>
                    <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.5 }}>📊</div>
                    <div>Chưa có dữ liệu First Test</div>
                    <div style={{ fontSize: 12, marginTop: 4, opacity: 0.7 }}>
                      Vui lòng chọn điều kiện tìm kiếm
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
          
          {/* Retest Data */}
          <Col span={8}>
            <Card 
              style={{ 
                height: '100%',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #F0FFF4 0%, #E6FFED 100%)',
                border: '1px solid #C7E6B8',
                boxShadow: '0 4px 16px rgba(126, 211, 33, 0.12)',
                overflow: 'hidden',
                position: 'relative'
              }}
              styles={{ body: { padding: 18 } }}
            >
              {/* Decorative top border */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #7ED321, #9AE34E, #7ED321)',
                borderRadius: '16px 16px 0 0'
              }} />
              
              <div style={{ color: '#374151', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <div style={{ 
                    padding: 8, 
                    borderRadius: 10, 
                    background: 'linear-gradient(135deg, #7ED321 0%, #9AE34E 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(126, 211, 33, 0.25)'
                  }}>
                    <ReloadOutlined style={{ fontSize: 18 }} />
                  </div>
                  <Typography.Title level={4} style={{ 
                    margin: 0, 
                    color: '#374151',
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    Retest Results
                  </Typography.Title>
                </div>
                <Button 
                  size="small" 
                  icon={<TableOutlined />} 
                  onClick={() => openDetail('retest')}
                  style={{
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #7ED321 0%, #9AE34E 100%)',
                    border: 'none',
                    color: 'white',
                    fontWeight: '500',
                    boxShadow: '0 2px 8px rgba(126, 211, 33, 0.3)'
                  }}
                >
                  Xem bảng dữ liệu
                </Button>
              </div>
              
              <div style={{ maxHeight: 'calc(100% - 80px)', overflowY: 'auto' }}>
                {defaultRetestData.length > 0 ? (
                  defaultRetestData.map((item, index) => {
                    const config = getDataConfig(item.key, item.name);
                    return (
                      <StatisticCard
                        key={index}
                        title={item.name}
                        data={item}
                        color={config.color}
                        icon={config.icon}
                        bgColor={config.bgColor}
                        borderColor={config.borderColor}
                        onView={() => openDetail('retest')}
                      />
                    );
                  })
                ) : (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '40px 20px',
                    color: '#8c8c8c',
                    fontSize: 14
                  }}>
                    <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.5 }}>🔄</div>
                    <div>Chưa có dữ liệu Retest</div>
                    <div style={{ fontSize: 12, marginTop: 4, opacity: 0.7 }}>
                      Vui lòng chọn điều kiện tìm kiếm
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
          
          {/* Final Test Data */}
          <Col span={8}>
            <Card 
              style={{ 
                height: '100%',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                border: '1px solid #86EFAC',
                boxShadow: '0 4px 16px rgba(34, 197, 94, 0.12)',
                overflow: 'hidden',
                position: 'relative'
              }}
              styles={{ body: { padding: 18 } }}
            >
              {/* Decorative top border */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #22C55E, #4ADE80, #22C55E)',
                borderRadius: '16px 16px 0 0'
              }} />
              
              <div style={{ color: '#374151', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <div style={{ 
                    padding: 8, 
                    borderRadius: 10, 
                    background: 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(34, 197, 94, 0.25)'
                  }}>
                    <StarOutlined style={{ fontSize: 18 }} />
                  </div>
                  <Typography.Title level={4} style={{ 
                    margin: 0, 
                    color: '#374151',
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    Final Results
                  </Typography.Title>
                </div>
                {/* Hidden: no data view for Final Results */}
              </div>
              
              <div style={{ maxHeight: 'calc(100% - 80px)', overflowY: 'auto' }}>
                {defaultFinalTestData.length > 0 ? (
                  <>
                    {/* Total quantity row - always show at top */}
                    {(() => {
                      const totalQuantity = defaultFinalTestData.reduce((sum, item) => sum + (item.quantity || 0), 0);
                      const totalPercentage = defaultFinalTestData.length > 0 ? 
                        ((totalQuantity / totalQuantity) * 100).toFixed(2) : '0.00';
                      
                      return (
                        <StatisticCard
                          title="Total Quantity"
                          data={{
                            quantity: totalQuantity,
                            percentage: totalPercentage
                          }}
                          color="#4A90E2"
                          icon={<DatabaseOutlined />}
                          bgColor="#F0F8FF"
                          borderColor="#B8D4F0"
                        />
                      );
                    })()}
                    {defaultFinalTestData.map((item, index) => {
                      const config = getDataConfig(item.key, item.name);
                      return (
                        <StatisticCard
                          key={index}
                          title={item.name}
                          data={item}
                          color={config.color}
                          icon={config.icon}
                          bgColor={config.bgColor}
                          borderColor={config.borderColor}
                        />
                      );
                    })}
                  </>
                ) : (
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '40px 20px',
                    color: '#8c8c8c',
                    fontSize: 14
                  }}>
                    <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.5 }}>🏆</div>
                    <div>Chưa có dữ liệu Final Test</div>
                    <div style={{ fontSize: 12, marginTop: 4, opacity: 0.7 }}>
                      Vui lòng chọn điều kiện tìm kiếm
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      <DataDetailModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        loading={modalLoading}
        rows={modalRows}
        columns={detailColumns}
        modelTest={modelTest}
      />
    </div>
  );
};

export default TestDataSummary;
