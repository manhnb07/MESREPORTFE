import React, { useCallback, useEffect, useState } from 'react';
import { DatePicker, Select, message, Spin, Row, Col, Card, Typography } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import BarChartCard from './card/BarChartCard';
import Charttop10loss from './card/Charttop10loss';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import { LoadingOutlined } from '@ant-design/icons';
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

const ChartQty = () => {
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(dayjs().startOf('day'));
  const [toDate, setToDate] = useState(dayjs().endOf('day'));
  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [lossData, setLossData] = useState([]);

  // Lấy danh sách model từ backend (dùng API chartqty GET)
  const fetchModelOptions = useCallback(async () => {
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/allmodel`);
      // Nếu backend trả về { data: [...] }
      let apiData = response.data;
      if (apiData && apiData.data) apiData = apiData.data;
      // Lấy danh sách model duy nhất
      setModelOptions(Array.isArray(apiData) ? apiData : []);
      setModelOptionsLoaded(true);
    } catch (error) {
      setModelOptions([]);
    } finally {
      setModelOptionsLoading(false);
    }
  }, [API_BASE_URL, modelOptionsLoaded, modelOptionsLoading]);

  useEffect(() => {
    // Intentionally left blank to avoid auto-loading options
  }, []);

  // Tự động truy vấn dữ liệu khi mở trang
  useEffect(() => {
    handleQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Truy vấn dữ liệu biểu đồ (dùng API chartqty POST)
  const handleQuery = async () => {
    try {
      setLoading(true);
      // Lấy role từ localStorage
      let role = localStorage.getItem('role');
      if (role && role.startsWith('"')) role = JSON.parse(role);
      let plantParam;
      if (role === 'semi') plantParam = 'ITMVIET';
      else if (role === 'psg') plantParam = 'ITMVPSG';
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model.length ? model : undefined,
      };
      if (role === 'semi' || role === 'psg') {
        params.plant = plantParam;
      }
      // Gọi song song cả 2 API
      const [qtyRes, lossRes] = await Promise.all([
        axios.post(`${API_BASE_URL}/api/chartqty`, { params }),
        axios.post(`${API_BASE_URL}/api/chartlosstop10`, { params })
      ]);
      // Xử lý dữ liệu chartqty
      let qtyData = qtyRes.data;
      if (qtyData && qtyData.data) qtyData = qtyData.data;
      if (!Array.isArray(qtyData)) {
        if (qtyData && typeof qtyData === 'object') {
          qtyData = [qtyData];
        } else {
          qtyData = [];
        }
      }
      const cleanQtyData = qtyData.map(item => ({
        model: item.model || item.DEVICE_STYPE,
        total: Number(item.total ?? item.TOTAL)
      })).filter(item => item.model && !isNaN(item.total));
      setChartData(cleanQtyData);
      // Xử lý dữ liệu loss
      let lossData = lossRes.data;
      if (lossData && lossData.data) lossData = lossData.data;
      if (!Array.isArray(lossData)) {
        if (lossData && typeof lossData === 'object') {
          lossData = [lossData];
        } else {
          lossData = [];
        }
      }
      const cleanLossData = lossData.map(item => ({
        LBR_DESC: item.LBR_DESC,
        TOTAL: Number(item.TOTAL),
        TRANS_DATE: item.TRANS_DATE
      })).filter(item => item.LBR_DESC && item.TRANS_DATE && !isNaN(item.TOTAL));
      setLossData(cleanLossData);
      if (!cleanQtyData.length && !cleanLossData.length) message.info('Không có dữ liệu phù hợp hoặc dữ liệu trả về không hợp lệ!');
    } catch (error) {
      message.error('Lỗi khi truy vấn dữ liệu!');
      setChartData([]);
      setLossData([]);
    } finally {
      setLoading(false);
    }
  };

  // Hàm lấy dữ liệu top 10 loss (LBR_DESC, TOTAL, TRANS_DATE)
  const fetchLossData = useCallback(async () => {
    try {
      setLoading(true);
      // Thay URL này bằng endpoint thực tế trả về LBR_DESC, TOTAL, TRANS_DATE
      const params = {
        fromDate: fromDate.format('YYYYMMDD000000'),
        toDate: toDate.format('YYYYMMDD235959'),
        model: model.length ? model : undefined,
      };
      const response = await axios.post(`${API_BASE_URL}/api/chartlosstop10`, { params });
      let apiData = response.data;
      if (apiData && apiData.data) apiData = apiData.data;
      if (!Array.isArray(apiData)) {
        if (apiData && typeof apiData === 'object') {
          apiData = [apiData];
        } else {
          apiData = [];
        }
      }
      // Chuẩn hóa dữ liệu: { LBR_DESC, TOTAL, TRANS_DATE }
      const cleanData = apiData.map(item => ({
        LBR_DESC: item.LBR_DESC,
        TOTAL: Number(item.TOTAL),
        TRANS_DATE: item.TRANS_DATE
      })).filter(item => item.LBR_DESC && item.TRANS_DATE && !isNaN(item.TOTAL));
      setLossData(cleanData);
    } catch (error) {
      setLossData([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, model]);

  // Reset bộ lọc
  const handleReset = () => {
    setFromDate(dayjs().startOf('day'));
    setToDate(dayjs().endOf('day'));
    setModel([]);
    setChartData([]);
  };

  // Không cần gọi fetchLossData riêng nữa vì handleQuery đã gọi cả hai API

  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to AgingHistory */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <BarChartOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              BIỂU ĐỒ SẢN LƯỢNG THEO MODEL
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Truy vấn và phân tích sản lượng theo từng model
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

      {/* Search Filters Section styled similar to AgingHistory */}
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
              <FloatingLabel label="Model">
                <Select
                  mode="multiple"
                  value={model}
                  onChange={setModel}
                  options={modelOptions}
                  loading={modelOptionsLoading}
                  suffixIcon={modelOptionsLoading ? <LoadingOutlined spin /> : undefined}
                  notFoundContent={modelOptionsLoading ? <div style={{ padding: 8, textAlign: 'center' }}><Spin size="small" /></div> : null}
                  onDropdownVisibleChange={(open) => { if (open) fetchModelOptions(); }}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  placeholder="Chọn Model"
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

      {/* Bar Chart Section */}
      <Card size="small" style={{ marginBottom: 8 }}>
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
              <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
              `}</style>
              <Spin
                indicator={
                  <LoadingOutlined
                    style={{
                      fontSize: 48,
                      color: '#1677ff'
                    }}
                    spin
                  />
                }
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
            </div>
          )}
          <BarChartCard data={chartData.length === 0 ? [] : chartData} />
        </div>
      </Card>

      {/* Line Chart Top 10 Loss Section */}
      <Card size="small">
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
              <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
              `}</style>
              <Spin
                indicator={
                  <LoadingOutlined
                    style={{
                      fontSize: 48,
                      color: '#1677ff'
                    }}
                    spin
                  />
                }
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang tải dữ liệu...</span>
            </div>
          )}
          <Charttop10loss data={lossData} />
        </div>
      </Card>
    </div>
  );
};

export default ChartQty;