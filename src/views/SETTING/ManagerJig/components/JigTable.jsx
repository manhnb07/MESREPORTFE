import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import {
  Button,
  Col,
  Form,
  Image,
  Select,
  Input,
  Row,
  Upload,
  DatePicker,
  message,
  InputNumber,
  Tooltip,
  Modal,
} from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { PlusOutlined, UploadOutlined, DeleteOutlined, FileOutlined, DownloadOutlined } from '@ant-design/icons'
// Mock implementations for missing imports
import { HOST_API_SERVER } from '../../../../services/config'

// Mock PostAvatar function
const PostAvatar = async (formData, toolSeq) => {
  try {
    const jigName = formData.get('jigName') || 'NEW';
    const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/upload-image`, {
      method: 'POST',
      body: formData
    });
    const json = await res.json();
    if (!res.ok || json?.error) throw new Error(json?.message || 'Upload failed');
    return {
      success: true,
      data: [{ IdSeq: Date.now(), Path: json.data.path, webPath: json.data.webPath }],
      message: 'Upload successful'
    };
  } catch (error) {
    console.error('PostAvatar error:', error);
    return {
      success: false,
      message: error.message || 'Upload failed'
    };
  }
}

// Mock PostFile function (for generic documents)
const PostFile = async (formData, toolSeq) => {
  try {
    const jigName = formData.get('jigName') || 'NEW';
    const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/upload-files`, {
      method: 'POST',
      body: formData
    });
    const json = await res.json();
    if (!res.ok || json?.error) throw new Error(json?.message || 'Upload failed');
    return {
      success: true,
      data: json.data.map(file => ({ IdSeq: Date.now(), Path: file.path })),
      message: 'Upload successful'
    };
  } catch (error) {
    console.error('PostFile error:', error);
    return {
      success: false,
      message: error.message || 'Upload failed'
    };
  }
}

// Mock HrFileD function
const HrFileD = async (fileData) => {
  // Mock implementation - replace with actual API call
  console.log('HrFileD called with:', fileData)
  return {
    success: true,
    message: 'Delete successful'
  }
}

// Use HOST_API_SERVER instead of HOST_API_SERVER_14
const HOST_API_SERVER_14 = HOST_API_SERVER

// Helper to build placeholder text
const getPlaceholder = (label) => `Nhập ${label}`

// Add global CSS for consistent placeholder styling
const globalStyles = `
  * {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  ::placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  .ant-input::placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  .ant-picker-input > input::placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  .ant-input-number-input::placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  .ant-select-selection-placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
    font-weight: 400 !important;
  }
  .ant-input {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-picker-input > input {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-input-number-input {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-select-selection-item {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
  }
  .ant-select-selection-placeholder {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
  }
  .ant-select-item-option-content {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
    font-size: 14px !important;
  }
  .ant-select-selector { min-height: 36px !important; height: 36px !important; }
  .ant-select-single .ant-select-selector .ant-select-selection-search-input,
  .ant-select-single .ant-select-selector .ant-select-selection-item,
  .ant-select-single .ant-select-selector .ant-select-selection-placeholder {
    line-height: 34px !important;
  }
  .ant-picker { height: 36px !important; }
  .ant-picker-input > input { font-size: 14px !important; }
  .ant-picker-input {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-input-number {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-select {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-form-item-label > label {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-input-group-addon {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-input-affix-wrapper {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-input-affix-wrapper input {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-select-dropdown {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-select-dropdown .ant-select-item {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-picker-dropdown {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-picker-dropdown .ant-picker-panel {
    font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
  }
  .ant-form-item { margin-bottom: 12px !important; }
`

// No dropdowns currently

// No dropdown selection components needed now

const Equip0Table = forwardRef(function Equip0Table({
  CustData,
  FactData,
  setFactData,
  dataSearch,
  dataRootInfo,
  form,
  dataSheetSearch,

  gridAvatar,
  setGridAvatar,

  CustSeq, 
  setCustSeq,
  CustName,
  setCustName,
  setNationSeq,
  NationSeq,
  NationName, 
  setNationName,
  ToolSeq,
  resetTick,
  
  
}, ref) {
  const uploadRef = useRef()
  const [file, setFile] = useState(null)
  const [img2, setImg2] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)
  const [previewImage2, setPreviewImage2] = useState(null)
  const [attachedFiles, setAttachedFiles] = useState([])
  const [previewFileNames, setPreviewFileNames] = useState([])
  const [imagePath, setImagePath] = useState('') // For database IMAGE_PATH
  const [filePaths, setFilePaths] = useState([]) // For database FILE_A_PATH_00

  const [loading, setLoading] = useState(false)
  const [loading2, setLoading2] = useState(false)
  // No dropdown states

  const { t } = useTranslation()
  // Expose uploadPending to parent (used on Save)
  useImperativeHandle(ref, () => ({
    uploadPending: async () => {
      try {
        // Upload image if selected but not persisted
        if (file) {
          const formData = new FormData()
          const imageBlob = file.originFileObj || (typeof File !== 'undefined' && file instanceof File ? file : null)
          if (imageBlob) {
            formData.append('file', imageBlob, file.name)
            formData.append('jigName', form.getFieldValue('JIG_CODE') || 'NEW')
          }
          const result = imageBlob ? await PostAvatar(formData, ToolSeq) : null
          if (result?.success && result.data?.[0]) {
            const uploaded = result.data[0]
            const webPath = uploaded.webPath || uploaded.Path
            form.setFieldsValue({ IMAGE_PATH: webPath, IMAGE: file.name })
          }
        }

        // Upload files if any pending
        if (attachedFiles.length > 0) {
          const pending = attachedFiles.filter(f => !!f.originFileObj)
          let uploadedPaths = []
          if (pending.length > 0) {
            const formData = new FormData()
            pending.forEach((f) => {
              formData.append('files', f.originFileObj, f.name)
            })
            formData.append('jigName', form.getFieldValue('JIG_CODE') || 'NEW')
            const res = await PostFile(formData, ToolSeq)
            if (!res?.success) throw new Error(res?.message || 'Upload files failed')
            uploadedPaths = res.data.map(item => item.path || item.Path)
          }

          // Overwrite DB list with exactly what is in UI now
          const finalPaths = attachedFiles.map(fileItem => {
            if (fileItem.originFileObj) {
              // Find index in pending by name
              const idx = pending.findIndex(p => p.name === fileItem.name)
              return idx !== -1 ? (uploadedPaths[idx] || '') : ''
            }
            return fileItem.path || ''
          }).filter(Boolean)
          const finalNames = attachedFiles.map(f => f.name).filter(Boolean)

          form.setFieldsValue({
            FILE_A_00: finalPaths.join(','),
            FILE_A_PATH_00: finalNames.join(',')
          })
        } else {
          // No files in UI → clear DB fields
          form.setFieldsValue({ FILE_A_00: '', FILE_A_PATH_00: '' })
        }
      } catch (e) {
        console.error('uploadPending error:', e)
      }

      return {
        imagePath: form.getFieldValue('IMAGE_PATH'),
        filePaths: form.getFieldValue('FILE_A_00'),
        fileNames: form.getFieldValue('FILE_A_PATH_00')
      }
    }
  }))

  // Removed unused refs and selections

  // Initialize default form values from child when mounted under parent Form
  useEffect(() => {
    if (!form) return
    const current = form.getFieldsValue?.() || {}
    if (current && (current.PLANT === undefined || current.PLANT === '')) {
      form.setFieldsValue({
        PLANT: 'SEMI',
        USE_YN: 'USING',
        UNIT: 'EA',
        MAKER: 'HIT',
        IN_DATE: dayjs(),
      })
    }
  }, [form])

  useEffect(() => {
      const rawPath = gridAvatar[0]?.Path
      if (rawPath) {
        const relativePath = rawPath.replace('/ERP_CLOUD/user_files/', '')
      const url = `${HOST_API_SERVER_14}/${relativePath}`
      const cacheBusted = `${url}${url.includes('?') ? '&' : '?'}v=${Date.now()}`
      setPreviewImage(encodeURI(cacheBusted))
    }
  }, [gridAvatar])

  // Watch critical form fields to react to search results
  const watchedImagePath = Form.useWatch('IMAGE_PATH', form)
  const watchedDbFilePaths = Form.useWatch('FILE_A_00', form)
  const watchedDbFileNames = Form.useWatch('FILE_A_PATH_00', form)

  // Update image preview when IMAGE_PATH changes
  useEffect(() => {
    const raw = watchedImagePath
    if (!raw) { setPreviewImage(null); return }

    // Normalize absolute FS path to web path /img/...
    let normalized = raw
    const absPrefix = '/root/dev_covid19_webservice/public/img/'
    if (normalized.startsWith(absPrefix)) {
      const rel = normalized.replace(absPrefix, '')
      normalized = `/img/${rel}`
      if (form.getFieldValue('IMAGE_PATH') !== normalized) {
        form.setFieldsValue({ IMAGE_PATH: normalized })
      }
    }

    setImagePath(normalized)
    if (normalized.startsWith('http')) {
      const cacheBusted = `${normalized}${normalized.includes('?') ? '&' : '?'}v=${Date.now()}`
      setPreviewImage(encodeURI(cacheBusted))
    } else if (normalized.startsWith('/')) {
      const fullImageUrl = `${HOST_API_SERVER}${normalized}`
      const cacheBusted = `${fullImageUrl}${fullImageUrl.includes('?') ? '&' : '?'}v=${Date.now()}`
      setPreviewImage(encodeURI(cacheBusted))
      console.log('Loading image from:', fullImageUrl)
    } else {
      const fullImageUrl = `${HOST_API_SERVER}/${normalized}`
      const cacheBusted = `${fullImageUrl}${fullImageUrl.includes('?') ? '&' : '?'}v=${Date.now()}`
      setPreviewImage(encodeURI(cacheBusted))
      console.log('Loading image from:', fullImageUrl)
    }
  }, [watchedImagePath])

  // Update attachments when FILE_A_00 or FILE_A_PATH_00 change
  useEffect(() => {
    const currentFilePaths = watchedDbFilePaths
    const currentFileNames = watchedDbFileNames
    if (!currentFilePaths) {
      setFilePaths([])
      setAttachedFiles([])
      setPreviewFileNames([])
      return
    }

    const paths = String(currentFilePaths)
      .split(',')
      .map(p => p.trim())
      .filter(p => p)
    const names = currentFileNames
      ? String(currentFileNames).split(',').map(n => n.trim()).filter(n => n)
      : []

    const newFiles = paths.map((originalPath, index) => {
      const safePath = originalPath.replace(/\\\\/g, '/') // normalize backslashes
      const filename = names[index] || safePath.split('/').pop() || safePath

      let downloadUrl
      if (safePath.startsWith('http')) {
        downloadUrl = safePath
      } else if (safePath.startsWith('/root/jig_file/plant2/')) {
        const relative = safePath.replace('/root/jig_file/plant2/', '')
        downloadUrl = `${HOST_API_SERVER}/jig-files/${relative}`
      } else if (safePath.startsWith('/')) {
        downloadUrl = `${HOST_API_SERVER}${safePath}`
      } else {
        downloadUrl = `${HOST_API_SERVER}/${safePath}`
      }

      return { path: originalPath, name: filename, downloadUrl: encodeURI(downloadUrl) }
    })

    setFilePaths(newFiles)
    setAttachedFiles(newFiles)
    setPreviewFileNames(newFiles.map(f => f.name))
  }, [watchedDbFilePaths, watchedDbFileNames])

  // No customer/nation fields to sync


  const handleUploadImage = async () => {
    if (!file) {
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('jigName', form.getFieldValue('JIG_CODE') || 'NEW')

    setLoading(true)
    const result = await PostAvatar(formData, ToolSeq)
    setLoading(false)

    if (result.success) {
      message.success('Tải ảnh thành công!')
      // Update IMAGE_PATH with the uploaded web path (/img/...)
      const uploaded = result.data[0]
      form.setFieldsValue({ IMAGE_PATH: uploaded.webPath || uploaded.Path })
      setGridAvatar(result.data)
    } else {
      message.error(result.message || 'Tải ảnh thất bại!')
    }
  }
  const handleDeleteImage = async () => {
    if (!file && !previewImage) return
    setLoading2(true)

    try {
      // Call backend to delete current image by PLANT & JIG_CODE; optionally pass IMAGE_PATH
      const body = {
        plant: form.getFieldValue('PLANT'),
        jigCode: form.getFieldValue('JIG_CODE'),
        imagePath: form.getFieldValue('IMAGE_PATH')
      }
      const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/delete-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const json = await res.json()
      if (!res.ok || json?.error) throw new Error(json?.message || 'Xóa ảnh thất bại')
        setFile(null)
        setPreviewImage(null)
      form.setFieldsValue({ IMAGE: '', IMAGE_PATH: '' })
      message.success('Xóa ảnh thành công!')
    } catch (e) {
      message.error(e?.message || 'Xóa ảnh thất bại')
    } finally {
      setLoading2(false)
    }
  }



  const renderField = (name, label, icon, onChange, colProps = { xs: 24, sm: 12, lg: 8 }) => (
    <Col {...colProps} key={name}>
      <Form.Item
        name={name}
        label={
          <span className="text-[13.5px] font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 14 }}
      >
        <Input
          placeholder={getPlaceholder(label)}
          variant="outlined"
          className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-xl"
          onChange={onChange}
          size="middle"
          style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}
        />
      </Form.Item>
    </Col>
  )

  const renderDropdownFieldPUCustName = (name, label, icon, CustName) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        label={
          <span className="text-base font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <div className="relative">
        <Input
            value={CustName || ''}
            placeholder={getDropdownPlaceholder(label)}
            variant="outlined"
            className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-md bg-blue-50 cursor-pointer"
            style={{ backgroundColor: '#f0f8ff', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
          onFocus={() => setDropdownVisiblePUCustName(true)}
            size="middle"
            readOnly
        />
        {dropdownVisiblePUCustName && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownVisiblePUCustName(false)}
              />
              <DropdownCustData
            data={CustData}
            setCustName={setCustName}
            setCustSeq={setCustSeq}
                setDropdownVisible={setDropdownVisiblePUCustName}
                dropdownVisible={dropdownVisiblePUCustName}
                searchText={custSearch}
                setSearchText={setCustSearch}
          />
            </>
        )}
        </div>
      </Form.Item>
    </Col>
  )

  const renderDropdownFieldNationName = (name, label, icon) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        label={
          <span className="text-base font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <div className="relative">
        <Input
            value={NationName || ''}
            placeholder={getDropdownPlaceholder(label)}
            variant="outlined"
            className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-md bg-blue-50 cursor-pointer"
            style={{ backgroundColor: '#f0f8ff', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
          onFocus={() => setDropdownVisibleNationName(true)}
            size="middle"
            readOnly
        />
        {dropdownVisibleNationName && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setDropdownVisibleNationName(false)}
              />
          <DropdownFactData
            helpData={FactData}
            setHelpData05={setFactData}
            NationName={NationName}
            setNationName={setNationName}
            setNation={setNationSeq}
            setDropdownVisible={setDropdownVisibleNationName}
            dropdownVisible={dropdownVisibleNationName}
                searchText={nationSearch}
                setSearchText={setNationSearch}
          />
            </>
        )}
        </div>
      </Form.Item>
    </Col>
  )
  const renderFieldReadOnly = (name, label, value, icon) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        label={
          <span className="text-base font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <div className="relative">
        <Input
          value={value || ''}
            placeholder={t('No data available')}
          readOnly
            className="h-9 text-sm bg-gray-50 border-gray-200 text-gray-600 rounded-md"
            variant="outlined"
            size="middle"
            style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
        />
          <LockOutlined
            className="absolute right-3 top-1/3 -translate-y-1/2 text-gray-400 pointer-events-none text-base"
        />
        </div>
      </Form.Item>
    </Col>
  )

  const renderFieldCheckbox = (name, label, icon) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        name={name}
        valuePropName="checked"
        label={
          <span className="text-base font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <Checkbox className="text-sm" />
      </Form.Item>
    </Col>
  )

  const renderFieldDateTime = (name, label, icon, format = 'DD/MM/YYYY', colProps = { xs: 24, sm: 12, lg: 8 }) => (
    <Col {...colProps} key={name}>
      <Form.Item
        name={name}
        label={
          <span className="text-[13.5px] font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 14 }}
      >
        <DatePicker
          format={format}
          placeholder="Chọn ngày mua"
          className="w-full h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-xl"
          style={{ width: '100%', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}
          variant="outlined"
          size="middle"
        />
      </Form.Item>
    </Col>
  )
  const renderFieldNumber = (name, label, icon, colProps = { xs: 24, sm: 12, lg: 8 }) => (
    <Col {...colProps} key={name}>
      <Form.Item
        name={name}
        label={
          <span className="text-[13.5px] font-semibold text-gray-700 flex items-center gap-2 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            {icon}
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 14 }}
      >
        <InputNumber
          variant="outlined"
          style={{ width: '100%', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}
          className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-xl"
          placeholder={t('Nhập số lượng')}
          controls={false}
          formatter={(value) =>
            value?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          }
          parser={(value) => value?.replace(/,/g, '')}
          step={0.01}
          size="middle"
        />
      </Form.Item>
    </Col>
  )

  const handleChangeType = (setter) => (value) => {
    setter(value)
  }

  const renderFieldSelect = (name, label, helpData, handleChangeType) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        name={name}
        label={
          <span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 16 }}
      >
        <Select
          showSearch
          defaultValue=""
          size="middle"
          style={{
            width: '100%',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
          }}
          variant="outlined"
          onChange={handleChangeType}
          className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-md"
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={[
            { label: 'Select option', value: '' },
            ...(helpData?.map((item) => ({
              label: item?.MinorName,
              value: item?.Value,
            })) || []),
          ]}
        />
      </Form.Item>
    </Col>
  )

  const renderStaticSelect = (name, label, options, colProps = { xs: 24, sm: 12, lg: 8 }) => (
    <Col {...colProps} key={name}>
      <Form.Item
        name={name}
        label={
          <span className="text-[13.5px] font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
            <span className="capitalize">{t(label)}</span>
          </span>
        }
        style={{ marginBottom: 14 }}
      >
        <Select
          size="middle"
          style={{ width: '100%', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}
          className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-xl"
          options={options}
        />
      </Form.Item>
    </Col>
  )
  const handleImageChange = (file) => {
    setFile(file)
    // Update IMAGE field with selected image file name
    form.setFieldsValue({ 
      IMAGE: file?.name || '',
      IMAGE_PATH: file?.name ? `/img/${file.name}` : ''
    })

    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewImage(e.target.result)
    }
    reader.readAsDataURL(file)

    return false
  }

  const handleFileChange = (file, fileList) => {
    const newFiles = fileList.filter(f => !attachedFiles.some(existing => existing.name === f.name))

    const jigName = form.getFieldValue('JIG_CODE') || 'NEW'
    const absBase = '/root/jig_file/plant2'
    const dir = `FILE_A_00^${jigName}`

    const newEntries = newFiles.map(f => ({
      name: f.name,
      path: `${absBase}/${dir}/${f.name}`,
      uid: f.uid || Date.now() + Math.random(),
      originFileObj: f
    }))

    const combined = attachedFiles.concat(newEntries)
    setAttachedFiles(combined)
    setPreviewFileNames(prev => prev.concat(newFiles.map(f => f.name)))

    // Auto-fill FILE_A_PATH_00 with file names and FILE_A_00 with absolute paths
    const allFileNames = combined.map(f => f.name).join(',')
    const allAbsPaths = combined.map(f => f.path).join(',')
    form.setFieldsValue({ FILE_A_PATH_00: allFileNames, FILE_A_00: allAbsPaths })

    return false // Prevent default upload
  }

  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewTitle, setPreviewTitle] = useState('Xem tệp')
  const [previewContent, setPreviewContent] = useState(null)

  const [downloadingIndex, setDownloadingIndex] = useState(null)
  const handleDownloadFile = async (file, index) => {
    try {
      setDownloadingIndex(index)
      
      if (file.originFileObj) {
        // Handle uploaded file (has blob)
        const url = URL.createObjectURL(file.originFileObj)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name || 'download'
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
        message.success('Tải xuống hoàn tất!')
      } else if (file.path) {
        // Handle file from database (has server path)
        let downloadUrl
        if (file.path.startsWith('http')) {
          downloadUrl = file.path
        } else if (file.path.startsWith('/root/')) {
          // Convert server absolute path to backend route
          // /root/jig_file/plant2/FILE_A_00^JIG_NAME/filename.xlsx -> /jig-files/FILE_A_00^JIG_NAME/filename.xlsx
          const relativePath = file.path.replace('/root/jig_file/plant2/', '')
          downloadUrl = `${HOST_API_SERVER}/jig-files/${relativePath}`
        } else {
          // Handle relative paths
          downloadUrl = `${HOST_API_SERVER}${file.path}`
        }

        // If image type, open in preview modal instead of new tab
        const isImage = /\.(jpe?g|png|gif|webp)$/i.test(file.name || downloadUrl)
        if (isImage) {
          setPreviewTitle(file.name || 'Xem ảnh')
          setPreviewContent({ type: 'image', url: encodeURI(downloadUrl) })
          setPreviewVisible(true)
        } else {
          console.log('Downloading file from:', downloadUrl)
          window.open(downloadUrl, '_blank')
          message.success('Mở file trong tab mới!')
        }
      } else {
        // Fallback for files without proper data
        message.warning('Không thể tải file này')
      }
    } catch (e) {
      console.error('Download error:', e)
      message.error('Tải xuống thất bại')
    } finally {
      setDownloadingIndex(null)
    }
  }

  // Clear attachments on parent reset signal
  useEffect(() => {
    if (resetTick > 0) {
      resetFileStates()
      // Reset form fields
      form.setFieldsValue({
        IMAGE: '',
        IMAGE_PATH: '',
        FILE_A_00: '',
        FILE_A_PATH_00: ''
      })
    }
  }, [resetTick, form])

    const handleImageChange2 = (file) => {
    setImg2(file)
    // Also reflect latest image file name into IMAGE field
    form.setFieldsValue({ IMAGE: file?.name || '' })

    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewImage2(e.target.result)
    }
    reader.readAsDataURL(file)

    return false
  }

  const handleRemoveFile = async (index) => {
    const removedFile = attachedFiles[index]
    try {
      // Call backend to delete this file and update DB arrays
      const body = {
        plant: form.getFieldValue('PLANT'),
        jigCode: form.getFieldValue('JIG_CODE'),
        filePath: removedFile.path
      }
      const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/delete-file`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const json = await res.json()
      if (!res.ok || json?.error) throw new Error(json?.message || 'Xóa tệp thất bại')

      const remainingFiles = attachedFiles.filter((_, i) => i !== index)
      setAttachedFiles(remainingFiles)
      setPreviewFileNames(prev => prev.filter((_, i) => i !== index))
      form.setFieldsValue({
        FILE_A_00: (json.data?.paths || []).join(','),
        FILE_A_PATH_00: (json.data?.names || []).join(',')
      })
      message.success(`Đã xóa ${removedFile.name}`)
    } catch (e) {
      message.error(e?.message || `Xóa ${removedFile?.name || 'tệp'} thất bại`)
    }
  }

  const handleUploadAllFiles = async () => {
    if (attachedFiles.length === 0) return

    const formData = new FormData()
    attachedFiles.forEach((f) => {
      const blob = f.originFileObj || f
      formData.append('files', blob, f.name)
    })
    formData.append('jigName', form.getFieldValue('JIG_CODE') || 'NEW')

    setLoading(true)
    const res = await PostFile(formData, ToolSeq)
    setLoading(false)

    if (res.success) {
      message.success(`Đã tải lên ${attachedFiles.length} tệp thành công!`)
      // Update FILE_A_00 with uploaded file paths and FILE_A_PATH_00 with names
      const uploadedPaths = res.data.map(item => item.Path).join(',')
      const uploadedNames = attachedFiles.map(f => f.name).join(',')
      form.setFieldsValue({ FILE_A_00: uploadedPaths, FILE_A_PATH_00: uploadedNames })
      setAttachedFiles([])
      setPreviewFileNames([])
    } else {
      message.error(res.message || 'Tải tệp thất bại!')
    }
  }

  // Removed obsolete change handlers

  // Reset function to clear all file/image states
  const resetFileStates = () => {
    setPreviewImage(null)
    setFile(null)
    setAttachedFiles([])
    setPreviewFileNames([])
    setImagePath('')
    setFilePaths([])
  }

  useEffect(() => {
    if (resetTick > 0) {
      resetFileStates()
      // Reset form fields
      form.setFieldsValue({
        IMAGE: '',
        IMAGE_PATH: '',
        FILE_A_00: '',
        FILE_A_PATH_00: ''
      })
    }
  }, [resetTick, form])

  const handleFileUpload = (info) => {
    if (info.file.status === 'done') {
      const newFile = {
        name: info.file.name,
        path: info.file.response?.path || `/uploads/${info.file.name}`,
        uid: info.file.uid
      }
      
      setAttachedFiles(prev => [...prev, newFile])
      setPreviewFileNames(prev => [...prev, info.file.name])
      
      // Auto-fill FILE_A_PATH_00 with file names
      const currentFileNames = form.getFieldValue('FILE_A_PATH_00') || ''
      const newFileNames = currentFileNames ? `${currentFileNames},${info.file.name}` : info.file.name
      form.setFieldsValue({ FILE_A_PATH_00: newFileNames })
      
      message.success(`${info.file.name} uploaded successfully`)
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} upload failed`)
    }
  }

  const handleFileRemove = (fileToRemove) => {
    setAttachedFiles(prev => prev.filter(f => f.uid !== fileToRemove.uid))
    setPreviewFileNames(prev => prev.filter(name => name !== fileToRemove.name))
    
    // Update FILE_A_PATH_00 when removing files
    const remainingFiles = attachedFiles.filter(f => f.uid !== fileToRemove.uid)
    const remainingFileNames = remainingFiles.map(f => f.name).join(',')
    form.setFieldsValue({ FILE_A_PATH_00: remainingFileNames })
    
    message.success(`${fileToRemove.name} removed successfully`)
  }

  const handleBulkFileUpload = (info) => {
    if (info.file.status === 'done') {
      const newFiles = info.fileList.filter(f => f.status === 'done' && !attachedFiles.some(existing => existing.uid === f.uid))
      
      newFiles.forEach(file => {
        const newFile = {
          name: file.name,
          path: file.response?.path || `/uploads/${file.name}`,
          uid: file.uid
        }
        setAttachedFiles(prev => [...prev, newFile])
        setPreviewFileNames(prev => [...prev, file.name])
      })
      
      // Auto-fill FILE_A_PATH_00 with all file names
      const allFileNames = attachedFiles.map(f => f.name).concat(newFiles.map(f => f.name)).join(',')
      form.setFieldsValue({ FILE_A_PATH_00: allFileNames })
      
      message.success(`${newFiles.length} files uploaded successfully`)
    }
  }

  const handleBulkFileDelete = () => {
    setAttachedFiles([])
    setPreviewFileNames([])
    
    // Clear FILE_A_PATH_00 when deleting all files
    form.setFieldsValue({ FILE_A_PATH_00: '' })
    
    message.success('All files removed successfully')
  }


  return (
    <div className="w-full mb-0" style={{ width: '100%', marginBottom: 0 }}>
      <style>{globalStyles}</style>
        <Row gutter={[20, 20]} justify="space-around" align="middle" className="mb-0" style={{ width: '100%', marginBottom: 0 }}>
          <Col span={24}>
            <Row gutter={[10, 0]} className="w-">
              {/* Requested inputs only */}
              {renderStaticSelect('PLANT', 'PLANT', [
                { label: 'SEMI', value: 'SEMI' },
              ], { xs: 24, sm: 12, lg: 2 })}
              {renderField('JIG_CODE', 'JIG_CODE', '', (e) => form.setFieldsValue({ JIG_CODE: e.target.value }), { xs: 24, sm: 12, lg: 5 })}
              {renderField('JIG_NAME', 'JIG_NAME', '', (e) => form.setFieldsValue({ JIG_NAME: e.target.value }), { xs: 24, sm: 12, lg: 4 })}
              {renderField('MODEL', 'MODEL', '', (e) => form.setFieldsValue({ MODEL: e.target.value }), { xs: 24, sm: 12, lg: 4 })}
              {renderStaticSelect('MAKER', 'MAKER', [
                { label: 'HIT', value: 'HIT' },
              ], { xs: 24, sm: 12, lg: 3 })}
              {renderStaticSelect('UNIT', 'UNIT', [
                { label: 'EA', value: 'EA' },
              ], { xs: 24, sm: 12, lg: 2 })}
              {renderFieldNumber('IN_QTY', 'IN_QTY', '', { xs: 24, sm: 12, lg: 2 })}
              {renderFieldNumber('OUT_QTY', 'OUT_QTY', '', { xs: 24, sm: 12, lg: 2 })}
              {renderFieldDateTime('IN_DATE', 'IN_DATE', '', 'YYYYMMDD', { xs: 24, sm: 12, lg: 3 })}
              {renderFieldDateTime('OUT_DATE', 'OUT_DATE', '', undefined, { xs: 24, sm: 12, lg: 3 })}              
              {renderStaticSelect('USE_YN', 'USE_YN', [
                { label: 'USING', value: 'USING' },
                { label: 'NOT-USE', value: 'NOT-USE' },
              ], { xs: 24, sm: 12, lg: 2 })}
              {renderField('AREA', 'AREA', '', (e) => form.setFieldsValue({ AREA: e.target.value }), { xs: 24, sm: 12, lg: 4 })}
              {renderField('EMAIL', 'EMAIL', '', (e) => form.setFieldsValue({ EMAIL: e.target.value }), { xs: 24, sm: 12, lg: 3 })}
              {renderField('IMAGE', 'IMAGE', '', (e) => form.setFieldsValue({ IMAGE: e.target.value }), { xs: 24, sm: 12, lg: 4 })}

              {/* Wide fields */}
              <Col xs={24} lg={5}>
                <Form.Item
                  name="IMAGE_PATH"
                  label={
                    <span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
                      IMAGE_PATH
                    </span>
                  }
                  style={{ marginBottom: 0 }}
                >
                  <Input
                    placeholder={'Nhập đường dẫn ảnh'}
                    variant="outlined"
                    className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-md"
                    onChange={(e) => form.setFieldsValue({ IMAGE_PATH: e.target.value })}
                    size="middle"
                    style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
                  />
                </Form.Item>
              </Col>

              {renderField('FILE_A_PATH_00', 'FILE_A_PATH_00', '', (e) => form.setFieldsValue({ FILE_A_PATH_00: e.target.value }), { xs: 24, sm: 12, lg: 7 })}

              <Col xs={24} lg={17}>
                <Form.Item
                  name="FILE_A_00"
                  label={
                    <span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
                      FILE_A_00
                    </span>
                  }
                  style={{ marginBottom: 0 }}
                >
                  <Input
                    placeholder={'Nhập đường dẫn tệp'}
                    variant="outlined"
                    className="h-9 text-sm border-gray-300 hover:border-blue-400 focus:border-blue-500 rounded-md"
                    onChange={(e) => form.setFieldsValue({ FILE_A_00: e.target.value })}
                    size="middle"
                    style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Col>
          <Col xs={24} sm={12} lg={8} style={{ marginBottom: 0 }}>
            <Form.Item
              label={<span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>Ảnh Chính</span>}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 515,
                  height: 340,
                  border: '1px solid #d9d9d9',
                  borderRadius: 8,
                  overflow: 'hidden',
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt="Main Image"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    preview={true}
                  />
                ) : (
                  <Upload
                    accept="image/*"
                    showUploadList={false}
                    beforeUpload={handleImageChange}
                  >
                    <Button
                      type="text"
                      block
                      icon={<PlusOutlined />}
                    >
                      {t('Chọn ảnh')}
                    </Button>
                  </Upload>
                )}
              </div>
              <div className="mt-2 gap-2 flex items-center">
                <Tooltip title="Cập nhật">
                  <Button
                    shape="circle"
                    loading={loading}
                    onClick={handleUploadImage}
                    disabled={!file}
                    icon={<UploadOutlined />}
                  />
                </Tooltip>
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={handleImageChange}
                >
                  <Tooltip title="Thêm ảnh">
                    <Button
                      // disabled={dataSheetSearch.length === 0}
                      shape="circle"
                      icon={<PlusOutlined />}
                    />
                  </Tooltip>
                </Upload>
                <Tooltip title="Xóa ảnh">
                  <Button
                    shape="circle"
                    loading={loading2}
                    onClick={handleDeleteImage}
                    icon={<DeleteOutlined />}
                  />
                </Tooltip>
              </div>
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Form.Item
              label={<span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>Ảnh Phụ</span>}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 515,
                  height: 340,
                  border: '1px solid #d9d9d9',
                  borderRadius: 8,
                  overflow: 'hidden',
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt="Avatar2"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    preview={true}
                  />
                ) : (
                  <Upload
                    accept="image/*"
                    showUploadList={false}
                    beforeUpload={handleImageChange}
                  >
                    <Button
                      disabled={dataSheetSearch.length === 0}
                      type="text"
                      block
                      icon={<PlusOutlined />}
                    >
                      {t('Chọn ảnh')}
                    </Button>
                  </Upload>
                )}
              </div>
              <div className="mt-2 gap-2 flex items-center">
                <Tooltip title="Cập nhật">
                  <Button
                    shape="circle"
                    loading={loading}
                    onClick={handleUploadImage}
                    disabled={!file}
                    icon={<UploadOutlined />}
                  />
                </Tooltip>
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={handleImageChange}
                >
                  <Tooltip title="Thêm ảnh">
                    <Button
                      shape="circle"
                      icon={<PlusOutlined />}
                    />
                  </Tooltip>
                </Upload>
                <Tooltip title="Xóa ảnh">
                  <Button
                    shape="circle"
                    loading={loading2}
                    onClick={handleDeleteImage}
                    icon={<DeleteOutlined />}
                  />
                </Tooltip>
              </div>
            </Form.Item>
          </Col>

          {/* File Attachment */}
          <Col xs={24} sm={12} lg={8}>
            <Form.Item
              label={
                <span className="text-base font-semibold text-gray-700 mb-0" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
                  Tệp Đính Kèm
                </span>
              }
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 515,
                  height: 340,
                  border: '1px solid #d9d9d9',
                  borderRadius: 8,
                  overflow: 'hidden',
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  alignItems: 'stretch',
                  justifyContent: 'center',
                }}
              >
                {previewFileNames.length > 0 ? (
                  <div className="w-full h-full p-3 overflow-y-auto">
                    {previewFileNames.map((fileName, index) => {
                      const fileObj = attachedFiles[index] || filePaths[index] || { name: fileName, path: '' }
                      return (
                        <div key={index} className="flex items-center gap-2 p-2 bg-white rounded-md mb-2 border border-gray-200">
                          <FileOutlined className="text-blue-500" />
                          <span className="text-sm text-gray-700 truncate flex-1" title={fileName}>{fileName}</span>
                          <Tooltip title="Tải xuống">
                            <Button
                              type="text"
                              size="small"
                              icon={<DownloadOutlined spin={downloadingIndex === index} />}
                              onClick={() => handleDownloadFile(fileObj, index)}
                            />
                          </Tooltip>
                          <Tooltip title="Xóa">
                            <Button
                              type="text"
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleRemoveFile(index)}
                            />
                          </Tooltip>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Upload
                      accept=".pdf,.doc,.docx,.xlsx,.xls,.txt,.jpg,.jpeg,.png,.gif,.webp"
                      showUploadList={false}
                      beforeUpload={handleFileChange}
                      multiple
                    >
                      <Button
                        type="text"
                        icon={<PlusOutlined />}
                      >
                        {t('Chọn tệp')}
                      </Button>
                    </Upload>
                  </div>
                )}
              </div>
              <div className="mt-2 gap-2 flex items-center">
                <Tooltip title="Tải tất cả tệp lên">
                  <Button
                    shape="circle"
                    loading={loading}
                    onClick={handleUploadAllFiles}
                    disabled={attachedFiles.length === 0}
                    icon={<UploadOutlined />}
                  />
                </Tooltip>
                <Upload
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.txt,.jpg,.jpeg,.png,.gif,.webp"
                  showUploadList={false}
                  beforeUpload={handleFileChange}
                  multiple
                >
                  <Tooltip title="Thêm tệp">
                    <Button
                      shape="circle"
                      icon={<PlusOutlined />}
                    />
                  </Tooltip>
                </Upload>
                <Tooltip title="Xóa tất cả tệp">
                  <Button
                    shape="circle"
                    icon={<DeleteOutlined />}
                    onClick={() => { 
                      setAttachedFiles([]); 
                      setPreviewFileNames([]);
                      form.setFieldsValue({ FILE_A_PATH_00: '' });
                    }}
                    disabled={attachedFiles.length === 0}
                    danger
                  />
                </Tooltip>
              </div>
              <Modal
                open={previewVisible}
                onCancel={() => setPreviewVisible(false)}
                footer={null}
                title={previewTitle}
                width={900}
                styles={{ body: { height: 600 } }}
              >
                {previewContent?.type === 'image' && (
                  <div className="w-full h-full flex items-center justify-center">
                    <img src={previewContent.url} alt={previewTitle} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                  </div>
                )}
                {previewContent?.type === 'pdf' && (
                  <iframe src={previewContent.url} title={previewTitle} style={{ width: '100%', height: '100%', border: 'none' }} />
                )}
                {previewContent?.type === 'text' && (
                  <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', height: '100%', overflow: 'auto' }}>{previewContent.text}</pre>
                )}
                {previewContent?.type === 'download' && (
                  <div className="w-full h-full flex items-center justify-center">
                    <a href={previewContent.url} download className="text-blue-600">Tải tệp xuống</a>
                  </div>
                )}
              </Modal>
            </Form.Item>
          </Col>
        </Row>
      
    </div>
  )
})

export default Equip0Table
