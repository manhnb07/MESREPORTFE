import React, { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Button,
  Row,
  Col,
  Typography,
  Divider,
  message,
  Alert,
  Input,
  Modal,
  Statistic,
} from 'antd'
import {
  FileTextOutlined,
  ToolOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import JigTable from './components/JigTable'
import DataTable from './components/DataTable'
import { useRef } from 'react'
import dayjs from 'dayjs'
import { HOST_API_SERVER } from '../../../services/config'

const { Title } = Typography

const ManagerJig = () => {
  const pageStyles = `
    .manager-jig-page { font-family: 'Inter', system-ui, -apple-system, sans-serif !important; }
    .manager-jig-page .ant-card,
    .manager-jig-page .ant-typography,
    .manager-jig-page .ant-input,
    .manager-jig-page .ant-select,
    .manager-jig-page .ant-btn,
    .manager-jig-page .ant-input-number,
    .manager-jig-page .ant-form-item-label > label {
      font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
      font-size: 14px;
    }
    .manager-jig-page .toolbar-btn {
      transition: all .2s ease;
      border-radius: 10px !important;
    }
    .manager-jig-page .toolbar-btn:hover { filter: brightness(0.98); box-shadow: 0 4px 12px rgba(0,0,0,.12) !important; }
    .manager-jig-page .toolbar-input { border-radius: 10px !important; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
    .manager-jig-page .card-title-accent { letter-spacing: .4px; }
  `
  const [form] = Form.useForm()
  const jigRef = useRef(null)
  
  // State management for form data
  const [loading, setLoading] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedJigId, setSelectedJigId] = useState(null)
  
  // Minimal state for current UI
  const [dataSheetSearch, setDataSheetSearch] = useState([])
  const [toolSeq, setToolSeq] = useState(null)
  
  // State for avatar/images
  const [gridAvatar, setGridAvatar] = useState([])
  const [resetTick, setResetTick] = useState(0)
  const [searchText, setSearchText] = useState('')
  const [canDelete, setCanDelete] = useState(false)
  
  // Stats state
  const [jigStats, setJigStats] = useState({
    total: 0
  })
  
  // Keep canDelete in sync with form values even when updated programmatically
  const plantWatch = Form.useWatch('PLANT', form)
  const jigCodeWatch = Form.useWatch('JIG_CODE', form)
  useEffect(() => {
    const ok = Boolean(String(plantWatch || '').trim() && String(jigCodeWatch || '').trim())
    setCanDelete(ok)
  }, [plantWatch, jigCodeWatch])
  
  // Initialize form data
  useEffect(() => {
    // Load initial data
    loadInitialData()
    loadJigStats()
  }, [])

  const loadInitialData = async () => {
    try {
      setLoading(true)
      // Mock data for enabling file/image actions
      setDataSheetSearch([
        { IdSeq: 1, SheetName: 'Sheet 1' },
        { IdSeq: 2, SheetName: 'Sheet 2' },
      ])
      
    } catch (error) {
      message.error('Failed to load initial data')
      console.error('Error loading initial data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadJigStats = async () => {
    try {
      const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ params: { limit: 100000 } })
      })
      const json = await res.json()
      if (!res.ok || json?.error) return
      
      const rows = Array.isArray(json.data) ? json.data : []
      const total = rows.length
      const active = rows.filter(r => r.USE_YN === 'Y').length
      const inactive = total - active
      const inUse = rows.filter(r => r.IN_DATE && !r.OUT_DATE).length
      const available = total - inUse
      
      setJigStats({ total, active, inactive, inUse, available })
    } catch (e) {
      // silent
    }
  }

  const handleDelete = () => {
    const plant = (form.getFieldValue('PLANT') || '').toString().trim()
    const jigCode = (form.getFieldValue('JIG_CODE') || '').toString().trim()
    if (!plant || !jigCode) {
      message.warning('Vui lòng nhập PLANT và JIG_CODE để xóa')
      return
    }
    Modal.confirm({
      title: 'Xác nhận xóa thiết bị JIG',
      content: `Bạn có chắc chắn muốn xóa JIG "${jigCode}"? Thao tác này sẽ xóa cả ảnh và tệp đính kèm liên quan.`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          setLoading(true)
          const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: { PLANT: plant, JIG_CODE: jigCode } })
          })
          const json = await res.json()
          if (!res.ok || json?.error) throw new Error(json?.message || 'Delete failed')
          message.success(`Đã xóa thiết bị JIG ${jigCode}`)
          handleReset()
          loadJigStats() // Refresh stats after delete
        } catch (e) {
          message.error(e?.message || 'Xóa thiết bị JIG thất bại')
        } finally {
          setLoading(false)
        }
      }
    })
  }

  const handleSubmit = async (values) => {
    try {
      setLoading(true)
      // Ensure pending uploads are committed before save
      if (jigRef.current?.uploadPending) {
        await jigRef.current.uploadPending()
      }
      // Re-read latest values after uploads to include IMAGE_PATH/FILE_A_00 updates
      const latest = form.getFieldsValue()
      const payload = {
        ...latest,
        IN_DATE: latest?.IN_DATE ? dayjs(latest.IN_DATE).format('YYYYMMDD') : null,
        OUT_DATE: latest?.OUT_DATE ? dayjs(latest.OUT_DATE).format('YYYYMMDD') : null,
      }
      const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload }),
      })
      const json = await res.json()
      if (!res.ok || json?.error) throw new Error(json?.message || 'Save failed')
      message.success(isEditMode ? 'Cập nhật JIG thành công!' : 'Đăng ký JIG thành công!')
      handleReset()
      loadJigStats() // Refresh stats after save
    } catch (error) {
      message.error(error?.message || 'Lưu dữ liệu JIG thất bại')
      console.error('Error saving JIG:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    form.resetFields()
    setToolSeq(null)
    setGridAvatar([])
    setIsEditMode(false)
    setSelectedJigId(null)
    setResetTick((v) => v + 1)
    setSearchText('')
    // Reset new input fields to defaults
    form.setFieldsValue({
      PLANT: '',
      JIG_CODE: '',
      JIG_NAME: '',
      MODEL: '',
      IMAGE: '',
      IMAGE_PATH: '',
      MAKER: '',
      UNIT: '',
      IN_DATE: null,
      IN_QTY: null,
      OUT_DATE: null,
      OUT_QTY: null,
      USE_YN: '',
      AREA: '',
      EMAIL: '',
      FILE_A_00: '',
      FILE_A_PATH_00: '',
    })
  }

  // Removed unused handleEdit

  const handleSearch = async (searchTerm) => {
    try {
      setLoading(true)
      const currentValues = form.getFieldsValue()
      const params = {
        plant: currentValues?.PLANT || undefined,
        jigCode: searchTerm || undefined,
        useYn: currentValues?.USE_YN || undefined,
        limit: 50,
      }
      const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ params }),
      })
      const json = await res.json()
      if (!res.ok || json?.error) throw new Error(json?.message || 'Query failed')
      const rows = json?.data || []
      if (rows.length === 0) {
        message.info('Không tìm thấy dữ liệu phù hợp')
        return
      }
      if (rows.length > 1) {
        message.info(`Tìm thấy ${rows.length} bản ghi, sẽ nạp bản ghi đầu tiên`)
      }
      const r = rows[0]
      form.setFieldsValue({
        PLANT: r.PLANT,
        JIG_CODE: r.JIG_CODE,
        JIG_NAME: r.JIG_NAME,
        MODEL: r.MODEL,
        IMAGE: r.IMAGE,
        IMAGE_PATH: r.IMAGE_PATH,
        MAKER: r.MAKER,
        UNIT: r.UNIT,
        IN_DATE: r.IN_DATE ? dayjs(r.IN_DATE) : null,
        IN_QTY: r.IN_QTY,
        OUT_DATE: r.OUT_DATE ? dayjs(r.OUT_DATE) : null,
        OUT_QTY: r.OUT_QTY,
        USE_YN: r.USE_YN,
        AREA: r.AREA,
        EMAIL: r.EMAIL,
        FILE_A_00: r.FILE_A_00,
        FILE_A_PATH_00: r.FILE_A_PATH_00,
      })
    } catch (e) {
      console.error('Search error:', e)
      message.error(e?.message || 'Tìm kiếm thất bại')
    } finally {
      setLoading(false)
    }
  }

  const doSearch = () => {
    const q = (searchText || '').trim()
    if (!q) {
      message.warning('Vui lòng nhập từ khóa tìm kiếm')
      return
    }
    handleSearch(q)
  }

  return (
    <div className="manager-jig-page bg-gray-100" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <style>{pageStyles}</style>
      <div className="w-full" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* Header */}
        <Card 
          className="mb-0 mx-6 mt-3"
          style={{
            background: 'linear-gradient(120deg, #e9f3ff 0%, #f4fbff 50%, #eef7ff 100%)',
            border: '1px solid #e6eef8',
            borderRadius: 16,
            boxShadow: '0 8px 20px rgba(0,0,0,0.08)'
          }}
        >
          <Row gutter={[16, 16]} align="middle">
            <Col flex="auto">
              <Title level={3} className="mb-0 flex items-center gap-3 text-blue-900 font-semibold tracking-wide card-title-accent">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <ToolOutlined className="text-blue-600 text-xl" />
                </div>
                <div>
                  <div className="text-[22px]">
                    {isEditMode ? 'CHỈNH SỬA THIẾT BỊ JIG' : 'ĐĂNG KÝ THIẾT BỊ JIG MỚI'}
                  </div>
                  <div className="text-blue-600 font-medium text-[13.5px] mt-1 opacity-90">
                    {isEditMode 
                      ? 'Cập nhật thông tin và cài đặt thiết bị JIG hiện có'
                      : 'Đăng ký thiết bị JIG mới với đầy đủ thông tin kỹ thuật'
                    }
                  </div>
                </div>
              </Title>
            </Col>
            
            {/* Stats Section */}
            <Col>
              <Row gutter={[16, 8]} align="middle">
                <Col>
                  <Statistic
                    title={<span style={{ fontSize: '11px', color: '#1e40af', fontWeight: 600 }}>TỔNG JIG</span>}
                    value={jigStats.total}
                    valueStyle={{ fontSize: '20px', fontWeight: 700, color: '#1e40af' }}
                    prefix={<DatabaseOutlined style={{ fontSize: '16px' }} />}
                  />
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>

        {/* Main Content */}
        <Row gutter={[12, 12]} className="mx-6" style={{ flex: 1, overflow: 'hidden' }}>
          {/* Form Section */}
          <Col xs={24} lg={20}>
            <Card 
              title={
                <span className="flex items-center gap-2 text-base font-semibold text-blue-800 border-b-2 border-blue-100 pb-2">
                  <div className="p-1.5 bg-blue-50 rounded-lg">
                    <FileTextOutlined className="text-blue-600 text-[18px]" />
                  </div>
                  <span className="uppercase tracking-wide">
                    {isEditMode ? 'Chỉnh Sửa Thông Tin Thiết Bị JIG' : 'Form Đăng Ký Thiết Bị JIG'}
                  </span>
                </span>
              }
              extra={
                <div className="flex items-center gap-2">
                  <Input
                    allowClear
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onPressEnter={doSearch}
                    placeholder="Nhập từ khóa..."
                    style={{ height: 36, width: 320, borderRadius: 10 }}
                    className="toolbar-input"
                  />
                  <Button
                    // icon={<SearchOutlined />}
                    onClick={doSearch}
                    disabled={!String(searchText || '').trim()}
                    style={{
                      background: 'linear-gradient(135deg, #e0edff 0%, #cfe4ff 100%)',
                      borderColor: '#9cc3ff',
                      color: '#163e8f',
                      fontWeight: 600,
                      padding: '0 18px',
                      height: 36,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.10)'
                    }}
                    className="toolbar-btn"
                  >
                    🔍 Tìm
                  </Button>
                  <Button
                    // icon={<ClearOutlined />}
                    onClick={handleDelete}
                    disabled={loading || !canDelete}
                    style={{
                      background: 'linear-gradient(135deg, #ffe2e2 0%, #ffc9c9 100%)',
                      borderColor: '#ffb3b3',
                      color: '#c01818',
                      fontWeight: 600,
                      padding: '0 18px',
                      height: 36,
                      boxShadow: '0 2px 8px rgba(255,0,0,0.06)'
                    }}
                    className="toolbar-btn"
                  >
                    🗑️ Xóa
                  </Button>
                  <Button
                    // icon={<ClearOutlined />}
                    onClick={handleReset}
                    disabled={loading}
                    style={{
                      background: 'linear-gradient(135deg, #ffe8cc 0%, #ffd9ad 100%)',
                      borderColor: '#ffc58a',
                      color: '#b55300',
                      fontWeight: 600,
                      padding: '0 18px',
                      height: 36,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}
                    className="toolbar-btn"
                  >
                    ⟳ Reset
                  </Button>
                  <Button
                    // icon={<SaveOutlined />}
                    onClick={() => form.submit()}
                    loading={loading}
                    style={{
                      background: 'linear-gradient(135deg, #c9f8da 0%, #aef0c5 100%)',
                      borderColor: '#8fe8b0',
                      color: '#12753c',
                      fontWeight: 700,
                      padding: '0 22px',
                      height: 38,
                      boxShadow: '0 3px 10px rgba(0,0,0,0.10)'
                    }}
                    className="toolbar-btn"
                  >
                    {isEditMode ? '💾 Cập Nhật Thiết Bị JIG' : '💾 Lưu'}
                  </Button>
                </div>
              }
              className="shadow-sm"
              style={{ display: 'flex', flexDirection: 'column', height: '100%', borderRadius: 16, boxShadow: '0 10px 24px rgba(0,0,0,0.06)' }}
              styles={{ body: { flex: 1, overflowY: 'hidden' } }}
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                onValuesChange={(changedValues, allValues) => {
                  const ok = Boolean(String(allValues?.PLANT || '').trim() && String(allValues?.JIG_CODE || '').trim())
                  setCanDelete(ok)
                }}
                initialValues={{}}
                disabled={loading}
              >
                <JigTable
                  ref={jigRef}
                  form={form}
                  dataSheetSearch={dataSheetSearch}
                  gridAvatar={gridAvatar}
                  setGridAvatar={setGridAvatar}
                  ToolSeq={toolSeq}
                  resetTick={resetTick}
                />
                
                <Divider />
                
                {/* Buttons moved to card header */}
              </Form>
            </Card>
          </Col>
          <Col xs={24} lg={4}>
            <DataTable 
              onPick={(code) => {
                const v = String(code || '').trim()
                if (!v) return
                // Reuse existing search to load and fill the form
                handleSearch(v)
              }}
              onRefresh={loadJigStats}
            />
          </Col>
        </Row>

        {/* Alert Messages */}
        {isEditMode && (
          <Alert
            message={
              <span className="font-bold text-blue-800">
                🔧 Chế Độ Chỉnh Sửa Thiết Bị JIG
              </span>
            }
            description={
              <span className="text-blue-700">
                Bạn đang chỉnh sửa thiết bị JIG hiện có. Tất cả thay đổi sẽ được lưu khi bạn nhấn '💾 Cập Nhật Thiết Bị JIG'.
              </span>
            }
            type="info"
            showIcon
            className="mt-4 mx-6 border-l-4 border-l-blue-500 shadow-md"
          />
        )}
      </div>
    </div>
  )
}

export default ManagerJig
