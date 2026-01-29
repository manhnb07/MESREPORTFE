import React, { useState, useEffect } from 'react';
import { DatePicker, Select, message, Row, Col, Card, Typography, Spin } from 'antd';
import { BarChartOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import ChartCustomer from './card/chartcustomer';
import ChartCustomerLine from './card/chartcustomer1';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { HOST_API_SERVER } from 'services/config';

const API_BASE_URL = HOST_API_SERVER;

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

const ChartQtyCustomer = () => {
  const [fromDate, setFromDate] = useState(dayjs().startOf('day'));
  const [toDate, setToDate] = useState(dayjs().endOf('day'));
  const [customer, setCustomer] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([
    { label: 'DESAY', value: 'DESAY' },
    { label: 'SUNWODA', value: 'SUNWODA' },
    { label: 'NVT', value: 'NVT' },
    { label: 'SMP', value: 'SMP' },
    { label: 'SUNWODA INDIA', value: 'SUNWODA INDIA' },
  ]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleQuery = async () => {
    setLoading(true);
    try {
      // Lấy role từ localStorage
      let role = localStorage.getItem('role');
      if (role && role.startsWith('"')) role = JSON.parse(role);
      let plantParam;
      if (role === 'semi') plantParam = 'ITMVIET';
      else if (role === 'psg') plantParam = 'ITMVPSG';
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: customer.length ? customer : undefined,
      };
      if (role === 'semi' || role === 'psg') {
        params.plant = plantParam;
      }
      const res = await axios.post(`${API_BASE_URL}/api/chartqtycustomer`, { params });
      let data = res.data;
      if (data && data.data) data = data.data;
      if (!Array.isArray(data)) {
        if (data && typeof data === 'object') data = [data];
        else data = [];
      }
      // Đảm bảo đúng định dạng
      const cleanData = data.map(item => ({
        CUSTOMER: item.CUSTOMER,
        QTY: Number(item.QTY),
        TRANS_DATE: item.TRANS_DATE
      })).filter(item => item.CUSTOMER && item.TRANS_DATE && !isNaN(item.QTY));
      setChartData(cleanData);
    } catch (err) {
      message.error('Lỗi khi truy vấn dữ liệu!');
      setChartData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleQuery();
    // eslint-disable-next-line
  }, []);

  const handleReset = () => {
    setFromDate(dayjs().startOf('day'));
    setToDate(dayjs().endOf('day'));
    setCustomer([]);
    setChartData([]);
    setTimeout(() => handleQuery(), 0);
  };

  // Tính danh sách khách hàng thực tế từ dữ liệu
  const customers = Array.from(new Set(chartData.map(item => item.CUSTOMER)));

  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to ChartQty/AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <BarChartOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              BIỂU ĐỒ SẢN LƯỢNG XUẤT HÀNG THEO NGÀY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Truy vấn và phân tích sản lượng theo ngày từng khách hàng
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              searchLoading={loading}
              showExport={false}
              searchText="Tìm kiếm"
              resetText="Đặt lại"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section styled similar to ChartQty/AgingHistory */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
            <Col span={3}>
              <FloatingLabel label="From Date">
                <DatePicker
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="From Date"
                  format="YYYY-MM-DD"
                  value={fromDate}
                  onChange={setFromDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="To Date">
                <DatePicker
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="To Date"
                  format="YYYY-MM-DD"
                  value={toDate}
                  onChange={setToDate}
                />
              </FloatingLabel>
            </Col>
            <Col span={6}>
              <FloatingLabel label="Customer">
                <Select
                  mode="multiple"
                  value={customer}
                  onChange={setCustomer}
                  options={customerOptions}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Chọn Customer"
                  maxTagCount="responsive"
                  maxTagTextLength={10}
                  styles={{ popup: { root: { maxHeight: 300, overflow: 'auto' } } }}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Bar Chart Section and Line Chart Section on one row */}
      <Row gutter={[8, 8]}>
        <Col xs={24} lg={12}>
          <Card size="small" style={{ height: '100%' }}>
            <div style={{ minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="relative">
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
                    flexDirection: 'column',
                    transition: 'opacity 0.3s',
                  }}
                >
                  <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
                </div>
              )}
              <div style={{ minHeight: 420, display: 'flex', alignItems: 'left', justifyContent: 'left', width: '100%' }}>
                <ChartCustomer data={chartData} fromDate={fromDate.format('YYYY-MM-DD')} toDate={toDate.format('YYYY-MM-DD')} customers={customers} />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card size="small" style={{ height: '100%' }}>
            <div style={{ minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="relative">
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
                    flexDirection: 'column',
                    transition: 'opacity 0.3s',
                  }}
                >
                  <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                    size="large"
                  />
                  <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
                </div>
              )}
              <div style={{ minHeight: 420, display: 'flex', alignItems: 'left', justifyContent: 'left', width: '100%' }}>
                <ChartCustomerLine data={chartData} fromDate={fromDate.format('YYYY-MM-DD')} toDate={toDate.format('YYYY-MM-DD')} customers={customers} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ChartQtyCustomer;