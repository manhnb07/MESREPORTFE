import React, { useState, useEffect } from 'react';
import { DatePicker, Button, Select, message, Card, Spin } from 'antd';
import { SearchOutlined, ReloadOutlined, BarChartOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import ChartCustomer from '../@component/chartcustomer';
import ChartCustomerLine from '../@component/chartcustomer1';
import ClockAm from '../@component/clockam';
import BarChartCard from '../@component/BarChartCard';
import Charttop10loss from '../@component/Charttop10loss';
import { HOST_API_SERVER } from 'services/config';

const API_BASE_URL = HOST_API_SERVER;

const ChartQtyCustomer = () => {
  const [fromDate, setFromDate] = useState(dayjs().subtract(0, 'day').startOf('day'));
  const [toDate, setToDate] = useState(dayjs().endOf('day'));
  const [customer, setCustomer] = useState([]);

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [barChartData, setBarChartData] = useState([]);
  const [lossChartData, setLossChartData] = useState([]);

  const handleQuery = async () => {
    setLoading(true);
    try {
      // Lấy role từ localStorage
      let role = localStorage.getItem('role');
      if (role && role.startsWith('"')) role = JSON.parse(role); // phòng trường hợp lưu dạng chuỗi JSON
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

      // Gọi song song 2 API cho BarChartCard và Charttop10loss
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
      setBarChartData(cleanQtyData);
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
      setLossChartData(cleanLossData);
    } catch (err) {
      message.error('Lỗi khi truy vấn dữ liệu!');
      setChartData([]);
      setBarChartData([]);
      setLossChartData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleQuery();
    // eslint-disable-next-line
  }, []);

  // Tự động reload lại data sau mỗi 15 phút
  useEffect(() => {
    const interval = setInterval(() => {
      handleQuery();
    }, 900000); // 15 phút
    return () => clearInterval(interval);
  }, [fromDate, toDate, customer]);

  // Tính toán số liệu tổng quan
  const totalQty = chartData.reduce((sum, item) => sum + (item.QTY || 0), 0);
  const uniqueCustomers = Array.from(new Set(chartData.map(i => i.CUSTOMER))).length;
  const uniqueDates = Array.from(new Set(chartData.map(i => i.TRANS_DATE))).length;
  const avgQty = uniqueDates ? Math.round(totalQty / uniqueDates) : 0;



  return (
    <Spin spinning={loading} tip="Đang tải dữ liệu...">
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      {/* Header Section */}
      <div
        className="rounded-lg shadow-sm p-1.5 mb-1 sticky top-6 z-30"
        style={{
          zIndex: 30,
          background: 'linear-gradient(90deg, #e0e7ff 0%, #c7d2fe 100%)',
          boxShadow: '0 4px 24px 0 rgba(37,99,235,0.10)',
        }}
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <BarChartOutlined className="text-blue-500" style={{ fontSize: 36 }} />
              <span style={{
                fontSize: 32,
                fontWeight: 800,
                color: '#2563eb',
                textShadow: '0 2px 8px rgba(37,99,235,0.10)',
                letterSpacing: 1
              }}>
                Dashboard Sản Lượng Xuất Hàng Ngày
              </span>
            </div>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleQuery}
              loading={loading}
              style={{ borderRadius: 6, background: '#e0e7ff', color: '#2563eb', fontWeight: 700, fontSize: 18, boxShadow: '0 1px 4px #2563eb22' }}
              title="Làm mới dữ liệu"
            />
          </div>
          <div className="text-gray-600 text-base mt-0.5" style={{ fontWeight: 500 }}>
            Theo dõi sản lượng xuất hàng, khách hàng và xu hướng ngày.
          </div>
        </div>
      </div>

      {/* Summary Cards*/}
      <div style={{
        display: 'flex',
        gap: 3,
        margin: '4px 0 8px 0',
        flexWrap: 'wrap',
        justifyContent: 'left',
        alignItems: 'stretch',
      }}>
        <Card style={{ flex: 1, minWidth: 140, maxWidth: 200, borderRadius: 10, boxShadow: '0 2px 8px 0 rgba(30,41,59,0.08)', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
          <div style={{ width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 2, fontWeight: 600 }}>Tổng sản lượng</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#2563eb', letterSpacing: 1 }}>{totalQty.toLocaleString()}</div>
          </div>
        </Card>
        <Card style={{ flex: 1, minWidth: 140, maxWidth: 200, borderRadius: 10, boxShadow: '0 2px 8px 0 rgba(30,41,59,0.08)', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
          <div style={{ width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 2, fontWeight: 600 }}>Số khách hàng</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#22c55e', letterSpacing: 1 }}>{uniqueCustomers}</div>
          </div>
        </Card>
        <Card style={{ flex: 1, minWidth: 140, maxWidth: 200, borderRadius: 10, boxShadow: '0 2px 8px 0 rgba(30,41,59,0.08)', height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
          <div style={{ width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 2, fontWeight: 600 }}>Số ngày</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#f59e42', letterSpacing: 1 }}>{uniqueDates}</div>
          </div>
        </Card>
      </div>

      {/* Chart Section */}
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: '0 0 400px', minWidth: 300, maxWidth: 420, display: 'flex', justifyContent: 'center' }}>
        <ClockAm />
        </div>
        <Card
          className="shadow-sm"
          style={{ borderRadius: 12, background: 'rgba(255,255,255,0.95)', flex: 1, minWidth: 340, maxWidth: '100%' }}
          styles={{ body: { padding: 5 } }}
        >
          <div style={{ minHeight: 390, display: 'flex', alignItems: 'left', justifyContent: 'left' }}>
            <BarChartCard data={barChartData} />
          </div>
        </Card>
      </div>

      {/* BarChartCard & Charttop10loss song song */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 24, alignItems: 'flex-start', width: '100%' }}>
      <Card
          className="shadow-sm"
          style={{ borderRadius: 12, background: 'rgba(255,255,255,0.95)', flex: 1, minWidth: 340, maxWidth: '50%' }}
          styles={{ body: { padding: 5 } }}
        >
          <div style={{ minHeight: 500, display: 'flex', alignItems: 'left', justifyContent: 'left' }}>
            <ChartCustomer data={chartData} fromDate={fromDate.format('YYYY-MM-DD')} toDate={toDate.format('YYYY-MM-DD')} />
          </div>
        </Card>
        <Card
          className="shadow-sm"
          style={{ borderRadius: 12, background: 'rgba(255,255,255,0.95)', flex: 1, minWidth: 340, maxWidth: '50%' }}
          styles={{ body: { padding: 5 } }}
        >
          <div style={{ minHeight: 500, display: 'flex', alignItems: 'left', justifyContent: 'left' }}>
            <Charttop10loss data={lossChartData} />
          </div>
        </Card>
        {/* <Card
          className="shadow-sm"
          style={{ borderRadius: 12, background: 'rgba(255,255,255,0.95)', flex: 1, minWidth: 340, maxWidth: '100%' }}
          styles={{ body: { padding: 5 } }}
        >
          <div style={{ minHeight: 420, display: 'flex', alignItems: 'left', justifyContent: 'left' }}>
            <BarChartCard data={barChartData} />
          </div>
        </Card> */}
        {/* <Card
          className="shadow-sm"
          style={{ borderRadius: 12, background: 'rgba(255,255,255,0.95)', flex: 1, minWidth: 340, maxWidth: '50%' }}
          styles={{ body: { padding: 5 } }}
        >
          <div style={{ minHeight: 680, display: 'flex', alignItems: 'left', justifyContent: 'left' }}>
            <ChartCustomerLine data={chartData} fromDate={fromDate.format('YYYY-MM-DD')} toDate={toDate.format('YYYY-MM-DD')} />
          </div>
        </Card> */}
      </div>
    </div>
    </Spin>
  );
};

export default ChartQtyCustomer;