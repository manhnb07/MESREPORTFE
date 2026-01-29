import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Card, Input, Button, Tooltip, Space, message, Statistic, Row, Col } from 'antd'
import { ReloadOutlined, SearchOutlined, CopyOutlined, DatabaseOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import { DataEditor, GridCellKind } from '@glideapps/glide-data-grid'
import dayjs from 'dayjs'
import { HOST_API_SERVER } from '../../../../services/config'

const DataTable = ({ onPick, onRefresh }) => {
  const gridRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState([])
  const [filter, setFilter] = useState('')
  const [refreshTick, setRefreshTick] = useState(0)
  const [hoverRow, setHoverRow] = useState(undefined)
  const [selectedRow, setSelectedRow] = useState(null)

  useEffect(() => {
    let alive = true
    const fetchAll = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${HOST_API_SERVER}/api/jig/manage/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ params: { limit: 100000 } })
        })
        const json = await res.json()
        if (!res.ok || json?.error) throw new Error(json?.message || 'Query failed')
        if (!alive) return
        setRows(Array.isArray(json.data) ? json.data : [])
      } catch (e) {
        // silent
      } finally {
        if (alive) setLoading(false)
      }
    }
    fetchAll()
    return () => { alive = false }
  }, [refreshTick])

  const filtered = useMemo(() => {
    const q = (filter || '').trim().toLowerCase()
    if (!q) return rows
    return rows.filter(r => (
      String(r.JIG_CODE || '').toLowerCase().includes(q) ||
      String(r.JIG_NAME || '').toLowerCase().includes(q) ||
      String(r.MODEL || '').toLowerCase().includes(q) ||
      String(r.USE_YN || '').toLowerCase().includes(q)
    ))
  }, [rows, filter])

  // Calculate stats
  const stats = useMemo(() => {
    const total = rows.length
    const active = rows.filter(r => r.USE_YN === 'Y').length
    const inactive = total - active
    const inUse = rows.filter(r => r.IN_DATE && !r.OUT_DATE).length
    const available = total - inUse
    
    return { total, active, inactive, inUse, available }
  }, [rows])

  const columns = useMemo(() => ([
    { id: 'JIG_CODE', title: 'JIG_CODE', width: 230 },
    // { id: 'JIG_NAME', title: 'JIG_NAME', width: 260 },
    // { id: 'MODEL', title: 'MODEL', width: 160 },
    // { id: 'USE_YN', title: 'USE_YN', width: 110 },
    // { id: 'IN_DATE', title: 'IN_DATE', width: 130 },
    // { id: 'OUT_DATE', title: 'OUT_DATE', width: 130 },
  ]), [])

  const getCellContent = useCallback(([col, row]) => {
    const c = columns[col]
    const r = filtered[row] || {}
    let value = r[c.id] ?? ''
    if (c.id === 'IN_DATE' || c.id === 'OUT_DATE') {
      value = value ? dayjs(value).format('YYYY-MM-DD') : ''
    }
    return {
      kind: GridCellKind.Text,
      displayData: String(value),
      data: String(value),
      allowOverlay: true,
      readonly: true
    }
  }, [columns, filtered])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '97%', gap: '10px' }}>
      {/* Compact DataTable */}
      <Card
        size="small"
        style={{ 
          borderRadius: 8, 
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
        bodyStyle={{ padding: '8px', flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <div style={{ marginBottom: '8px' }}>
          <Space size="small">
            <Input
              allowClear
              size="small"
              placeholder="Tìm JIG..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ width: 200, height: 28, fontSize: '14px' }}
              prefix={<SearchOutlined style={{ color: '#64748b', fontSize: '14px' }} />}
            />
            <Tooltip title="Tải lại">
              <Button 
                size="small"
                icon={<ReloadOutlined />} 
                onClick={() => {
                  setRefreshTick((v) => v + 1)
                  if (onRefresh) onRefresh()
                }}
                style={{ height: 28, width: 28, padding: 0 }}
              />
            </Tooltip>
          </Space>
        </div>
        
        <style>{`
          .glide-jig .dvn-scroller { border-radius: 0px; }
          .glide-jig .dvn-header-cell { font-size: 14px !important; font-weight: 600 !important; }
          .glide-jig .dvn-cell { font-size: 14px !important; }
        `}</style>
        <div className="glide-jig" style={{ flex: 1, minHeight: 0 }}>
          <DataEditor
            ref={gridRef}
            columns={columns}
            getCellContent={getCellContent}
            rows={filtered.length}
            rowMarkers="none"
            width="100%"
            height="100%"
            smoothScrollY={true}
            smoothScrollX={true}
            getCellsForSelection={true}
            onCellClicked={(cell) => {
              const [, r] = cell || []
              const rec = filtered[r]
              setSelectedRow(r)
              if (rec && onPick) onPick(rec.JIG_CODE)
            }}
            getRowThemeOverride={(i) => (
              i === hoverRow ? { bgCell: '#f0f9ff', bgCellMedium: '#e0f2fe' } : 
              i === selectedRow ? { bgCell: '#dbeafe', bgCellMedium: '#bfdbfe' } : undefined
            )}
            onItemHovered={(args) => {
              const [_, row] = args.location
              setHoverRow(args.kind !== 'cell' ? undefined : row)
            }}
            freezeColumns={1}
            headerHeight={32}
            rowHeight={30}
            isDraggable={false}
            isResizable={false}
          />
        </div>
      </Card>
    </div>
  )
}

export default DataTable


