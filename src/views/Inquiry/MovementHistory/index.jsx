import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Row, Col, Select, message, Card, Spin, Typography, Tag, Button, Modal, Input, DatePicker, Radio } from 'antd';
import { FileExcelOutlined, SearchOutlined, ReloadOutlined, TableOutlined, LoadingOutlined, EditOutlined } from '@ant-design/icons';
import axios from 'axios';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
// project import
import { loadFromLocalStorageSheet } from 'utils/local-storage/column';
import { GridColumnIcon, GridCellKind } from '@glideapps/glide-data-grid';
import { useTranslation } from 'react-i18next';
import MovementHisTable from './table/MovementHisTable';
import CustomActionButtons from 'component/Buttons/CustomActionButtons';
import ExportProgressModal from './table/ExportProgressModal';
import { HOST_API_SERVER } from 'services/config';
// ==============================|| OPERATION PAGE ||============================== //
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

const MovementHistory = ({
  canCreate,
  canEdit,
  canDelete,
  canView,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  // New selection states
  const [selectedOperation, setSelectedOperation] = useState([]);
  const [selectedModel, setSelectedModel] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [operationType, setOperationType] = useState('Operation Insert');
  const [gridData, setGridData] = useState([]);
  const [numRows, setNumRows] = useState(0);
  const [queryOffset, setQueryOffset] = useState(0);
  const [queryLimit, setQueryLimit] = useState(5000);
  // Build grid with per-device and per-operation summary rows
  const buildGridWithTotals = useCallback((rows) => {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    
    // Filter out summary rows for calculation
    const dataRows = rows.filter(r => !r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL);
    
    // Calculate Grand Total (all data)
    const allValidRows = dataRows.filter(r => !r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL);
    
    let grandTotalRow = null;
    if (allValidRows.length > 0) {
      // LOT_COUNT: tổng số distinct lots
      const grandLotSet = new Set(allValidRows.map(x => x.LOT_NUMBER || '').filter(Boolean));
      const grandLotCount = grandLotSet.size;
      
      // YIELD: trung bình cộng (null tính là 0)
      const grandYields = allValidRows.map(x => {
        const val = x.YIELD;
        if (val === '' || val === null || val === undefined) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      });
      const grandAvgYield = grandYields.length > 0 ? grandYields.reduce((sum, v) => sum + v, 0) / grandYields.length : 0;
      
      // CREATION_QTY: tổng (null tính là 0)
      const grandTotalCreationQty = allValidRows.reduce((sum, x) => {
        const val = x.CREATION_QTY;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // QTY1_OLD: tổng (null tính là 0)
      const grandTotalQty1Old = allValidRows.reduce((sum, x) => {
        const val = x.QTY1_OLD;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // QTY1_NEW: tổng (null tính là 0)
      const grandTotalQty1New = allValidRows.reduce((sum, x) => {
        const val = x.QTY1_NEW;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LOSS_QTY1: tổng (null tính là 0)
      const grandTotalLossQty1 = allValidRows.reduce((sum, x) => {
        const val = x.LOSS_QTY1;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // OPER_SAMPLE_LOSS: tổng (null tính là 0)
      const grandTotalOperSampleLoss = allValidRows.reduce((sum, x) => {
        const val = x.OPER_SAMPLE_LOSS;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // SAMPLE_LOSS: tổng (null tính là 0)
      const grandTotalSampleLoss = allValidRows.reduce((sum, x) => {
        const val = x.SAMPLE_LOSS;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // CUM_YIELD: trung bình cộng (null tính là 0)
      const grandCumYields = allValidRows.map(x => {
        const val = x.CUM_YIELD;
        if (val === '' || val === null || val === undefined) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      });
      const grandAvgCumYield = grandCumYields.length > 0 ? grandCumYields.reduce((sum, v) => sum + v, 0) / grandCumYields.length : 0;
      
      // TOTAL_YIELD: trung bình cộng (null tính là 0)
      const grandTotalYields = allValidRows.map(x => {
        const val = x.TOTAL_YIELD;
        if (val === '' || val === null || val === undefined) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      });
      const grandAvgTotalYield = grandTotalYields.length > 0 ? grandTotalYields.reduce((sum, v) => sum + v, 0) / grandTotalYields.length : 0;
      
      // BONUS_QTY: tổng (null tính là 0)
      const grandTotalBonusQty = allValidRows.reduce((sum, x) => {
        const val = x.BONUS_QTY;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // QTY2_OLD: tổng (null tính là 0)
      const grandTotalQty2Old = allValidRows.reduce((sum, x) => {
        const val = x.QTY2_OLD;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // QTY2_NEW: tổng (null tính là 0)
      const grandTotalQty2New = allValidRows.reduce((sum, x) => {
        const val = x.QTY2_NEW;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LBR_QTY1: tổng (null tính là 0)
      const grandTotalLbrQty1 = allValidRows.reduce((sum, x) => {
        const val = x.LBR_QTY1;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LBR_QTY2: tổng (null tính là 0)
      const grandTotalLbrQty2 = allValidRows.reduce((sum, x) => {
        const val = x.LBR_QTY2;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LOT_QTY1: tổng (null tính là 0)
      const grandTotalLotQty1 = allValidRows.reduce((sum, x) => {
        const val = x.LOT_QTY1;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LOT_QTY2: tổng (null tính là 0)
      const grandTotalLotQty2 = allValidRows.reduce((sum, x) => {
        const val = x.LOT_QTY2;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LOT_QTY3: tổng (null tính là 0)
      const grandTotalLotQty3 = allValidRows.reduce((sum, x) => {
        const val = x.LOT_QTY3;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      // LOT_QTY4: tổng (null tính là 0)
      const grandTotalLotQty4 = allValidRows.reduce((sum, x) => {
        const val = x.LOT_QTY4;
        return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
      }, 0);
      
      grandTotalRow = {
        OPERATION_PREV: 'Total',
        LOT_COUNT: grandLotCount,
        YIELD: Number(grandAvgYield.toFixed(2)),
        CREATION_QTY: grandTotalCreationQty,
        QTY1_OLD: grandTotalQty1Old,
        QTY1_NEW: grandTotalQty1New,
        LOSS_QTY1: grandTotalLossQty1,
        OPER_SAMPLE_LOSS: grandTotalOperSampleLoss,
        SAMPLE_LOSS: grandTotalSampleLoss,
        CUM_YIELD: Number(grandAvgCumYield.toFixed(2)),
        TOTAL_YIELD: Number(grandAvgTotalYield.toFixed(2)),
        BONUS_QTY: grandTotalBonusQty,
        QTY2_OLD: grandTotalQty2Old,
        QTY2_NEW: grandTotalQty2New,
        LBR_QTY1: grandTotalLbrQty1,
        LBR_QTY2: grandTotalLbrQty2,
        LOT_QTY1: grandTotalLotQty1,
        LOT_QTY2: grandTotalLotQty2,
        LOT_QTY3: grandTotalLotQty3,
        LOT_QTY4: grandTotalLotQty4,
        IS_GRAND_TOTAL: true
      };
    }
    
    // First group by OPERATION then by DEVICE for nested totals
    const byOperation = new Map();
    for (const r of dataRows) {
      const opKey = r.OPERATION_PREV || r.OPERATION || '';
      if (!byOperation.has(opKey)) byOperation.set(opKey, []);
      byOperation.get(opKey).push(r);
    }

    const result = [];
    byOperation.forEach((opRows, operation) => {
      // Group by device within operation
      const byDevice = new Map();
      for (const r of opRows) {
        const deviceKey = r.DEVICE_OLD || r.DEVICE || '';
        if (!byDevice.has(deviceKey)) byDevice.set(deviceKey, []);
        byDevice.get(deviceKey).push(r);
      }

      byDevice.forEach((list, device) => {
        // Group by DEVICE_OLD first
        const byDeviceOld = new Map();
        for (const r of list) {
          const deviceOldKey = r.DEVICE_OLD || '';
          if (!byDeviceOld.has(deviceOldKey)) byDeviceOld.set(deviceOldKey, []);
          byDeviceOld.get(deviceOldKey).push(r);
        }

        byDeviceOld.forEach((deviceOldRows, deviceOld) => {
          // Append original rows for this DEVICE_OLD
          for (const r of deviceOldRows) {
            if (!r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL) {
              result.push(r);
            }
          }
          
          // Calculate totals for DEVICE_OLD
          const validRows = deviceOldRows.filter(r => !r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL);
          
          if (validRows.length > 0) {
            // LOT_COUNT: tổng số distinct lots
            const lotSet = new Set(validRows.map(x => x.LOT_NUMBER || '').filter(Boolean));
            const lotCount = lotSet.size;
            
            // YIELD: trung bình cộng (null tính là 0)
            const yields = validRows.map(x => {
              const val = x.YIELD;
              if (val === '' || val === null || val === undefined) return 0;
              const num = Number(val);
              return isNaN(num) ? 0 : num;
            });
            const avgYield = yields.length > 0 ? yields.reduce((sum, v) => sum + v, 0) / yields.length : 0;
            
            // CREATION_QTY: tổng (null tính là 0)
            const totalCreationQty = validRows.reduce((sum, x) => {
              const val = x.CREATION_QTY;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // QTY1_OLD: tổng (null tính là 0)
            const totalQty1Old = validRows.reduce((sum, x) => {
              const val = x.QTY1_OLD;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // QTY1_NEW: tổng (null tính là 0)
            const totalQty1New = validRows.reduce((sum, x) => {
              const val = x.QTY1_NEW;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LOSS_QTY1: tổng (null tính là 0)
            const totalLossQty1 = validRows.reduce((sum, x) => {
              const val = x.LOSS_QTY1;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // OPER_SAMPLE_LOSS: tổng (null tính là 0)
            const totalOperSampleLoss = validRows.reduce((sum, x) => {
              const val = x.OPER_SAMPLE_LOSS;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // SAMPLE_LOSS: tổng (null tính là 0)
            const totalSampleLoss = validRows.reduce((sum, x) => {
              const val = x.SAMPLE_LOSS;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // CUM_YIELD: trung bình cộng (null tính là 0)
            const cumYields = validRows.map(x => {
              const val = x.CUM_YIELD;
              if (val === '' || val === null || val === undefined) return 0;
              const num = Number(val);
              return isNaN(num) ? 0 : num;
            });
            const avgCumYield = cumYields.length > 0 ? cumYields.reduce((sum, v) => sum + v, 0) / cumYields.length : 0;
            
            // TOTAL_YIELD: trung bình cộng (null tính là 0)
            const totalYields = validRows.map(x => {
              const val = x.TOTAL_YIELD;
              if (val === '' || val === null || val === undefined) return 0;
              const num = Number(val);
              return isNaN(num) ? 0 : num;
            });
            const avgTotalYield = totalYields.length > 0 ? totalYields.reduce((sum, v) => sum + v, 0) / totalYields.length : 0;
            
            // BONUS_QTY: tổng (null tính là 0)
            const totalBonusQty = validRows.reduce((sum, x) => {
              const val = x.BONUS_QTY;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // QTY2_OLD: tổng (null tính là 0)
            const totalQty2Old = validRows.reduce((sum, x) => {
              const val = x.QTY2_OLD;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // QTY2_NEW: tổng (null tính là 0)
            const totalQty2New = validRows.reduce((sum, x) => {
              const val = x.QTY2_NEW;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LBR_QTY1: tổng (null tính là 0)
            const totalLbrQty1 = validRows.reduce((sum, x) => {
              const val = x.LBR_QTY1;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LBR_QTY2: tổng (null tính là 0)
            const totalLbrQty2 = validRows.reduce((sum, x) => {
              const val = x.LBR_QTY2;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LOT_QTY1: tổng (null tính là 0)
            const totalLotQty1 = validRows.reduce((sum, x) => {
              const val = x.LOT_QTY1;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LOT_QTY2: tổng (null tính là 0)
            const totalLotQty2 = validRows.reduce((sum, x) => {
              const val = x.LOT_QTY2;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LOT_QTY3: tổng (null tính là 0)
            const totalLotQty3 = validRows.reduce((sum, x) => {
              const val = x.LOT_QTY3;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            // LOT_QTY4: tổng (null tính là 0)
            const totalLotQty4 = validRows.reduce((sum, x) => {
              const val = x.LOT_QTY4;
              return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
            }, 0);
            
            result.push({
              DEVICE_OLD: `[Tổng DEVICE_OLD: ${deviceOld}]`,
              LOT_COUNT: lotCount,
              YIELD: Number(avgYield.toFixed(2)),
              CREATION_QTY: totalCreationQty,
              QTY1_OLD: totalQty1Old,
              QTY1_NEW: totalQty1New,
              LOSS_QTY1: totalLossQty1,
              OPER_SAMPLE_LOSS: totalOperSampleLoss,
              SAMPLE_LOSS: totalSampleLoss,
              CUM_YIELD: Number(avgCumYield.toFixed(2)),
              TOTAL_YIELD: Number(avgTotalYield.toFixed(2)),
              BONUS_QTY: totalBonusQty,
              QTY2_OLD: totalQty2Old,
              QTY2_NEW: totalQty2New,
              LBR_QTY1: totalLbrQty1,
              LBR_QTY2: totalLbrQty2,
              LOT_QTY1: totalLotQty1,
              LOT_QTY2: totalLotQty2,
              LOT_QTY3: totalLotQty3,
              LOT_QTY4: totalLotQty4,
              IS_DEVICE_SUMMARY: true
            });
          }
        });
      });

      // Calculate totals for OPERATION_PREV
      const validOpRows = opRows.filter(r => !r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL);
      
      if (validOpRows.length > 0) {
        // LOT_COUNT: tổng số distinct lots
        const opPrevLotSet = new Set(validOpRows.map(x => x.LOT_NUMBER || '').filter(Boolean));
        const opPrevLotCount = opPrevLotSet.size;
        
        // YIELD: trung bình cộng (null tính là 0)
        const opPrevYields = validOpRows.map(x => {
          const val = x.YIELD;
          if (val === '' || val === null || val === undefined) return 0;
          const num = Number(val);
          return isNaN(num) ? 0 : num;
        });
        const opPrevAvgYield = opPrevYields.length > 0 ? opPrevYields.reduce((sum, v) => sum + v, 0) / opPrevYields.length : 0;
        
        // CREATION_QTY: tổng (null tính là 0)
        const opPrevTotalCreationQty = validOpRows.reduce((sum, x) => {
          const val = x.CREATION_QTY;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // QTY1_OLD: tổng (null tính là 0)
        const opPrevTotalQty1Old = validOpRows.reduce((sum, x) => {
          const val = x.QTY1_OLD;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // QTY1_NEW: tổng (null tính là 0)
        const opPrevTotalQty1New = validOpRows.reduce((sum, x) => {
          const val = x.QTY1_NEW;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LOSS_QTY1: tổng (null tính là 0)
        const opPrevTotalLossQty1 = validOpRows.reduce((sum, x) => {
          const val = x.LOSS_QTY1;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // OPER_SAMPLE_LOSS: tổng (null tính là 0)
        const opPrevTotalOperSampleLoss = validOpRows.reduce((sum, x) => {
          const val = x.OPER_SAMPLE_LOSS;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // SAMPLE_LOSS: tổng (null tính là 0)
        const opPrevTotalSampleLoss = validOpRows.reduce((sum, x) => {
          const val = x.SAMPLE_LOSS;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // CUM_YIELD: trung bình cộng (null tính là 0)
        const opPrevCumYields = validOpRows.map(x => {
          const val = x.CUM_YIELD;
          if (val === '' || val === null || val === undefined) return 0;
          const num = Number(val);
          return isNaN(num) ? 0 : num;
        });
        const opPrevAvgCumYield = opPrevCumYields.length > 0 ? opPrevCumYields.reduce((sum, v) => sum + v, 0) / opPrevCumYields.length : 0;
        
        // TOTAL_YIELD: trung bình cộng (null tính là 0)
        const opPrevTotalYields = validOpRows.map(x => {
          const val = x.TOTAL_YIELD;
          if (val === '' || val === null || val === undefined) return 0;
          const num = Number(val);
          return isNaN(num) ? 0 : num;
        });
        const opPrevAvgTotalYield = opPrevTotalYields.length > 0 ? opPrevTotalYields.reduce((sum, v) => sum + v, 0) / opPrevTotalYields.length : 0;
        
        // BONUS_QTY: tổng (null tính là 0)
        const opPrevTotalBonusQty = validOpRows.reduce((sum, x) => {
          const val = x.BONUS_QTY;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // QTY2_OLD: tổng (null tính là 0)
        const opPrevTotalQty2Old = validOpRows.reduce((sum, x) => {
          const val = x.QTY2_OLD;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // QTY2_NEW: tổng (null tính là 0)
        const opPrevTotalQty2New = validOpRows.reduce((sum, x) => {
          const val = x.QTY2_NEW;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LBR_QTY1: tổng (null tính là 0)
        const opPrevTotalLbrQty1 = validOpRows.reduce((sum, x) => {
          const val = x.LBR_QTY1;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LBR_QTY2: tổng (null tính là 0)
        const opPrevTotalLbrQty2 = validOpRows.reduce((sum, x) => {
          const val = x.LBR_QTY2;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LOT_QTY1: tổng (null tính là 0)
        const opPrevTotalLotQty1 = validOpRows.reduce((sum, x) => {
          const val = x.LOT_QTY1;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LOT_QTY2: tổng (null tính là 0)
        const opPrevTotalLotQty2 = validOpRows.reduce((sum, x) => {
          const val = x.LOT_QTY2;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LOT_QTY3: tổng (null tính là 0)
        const opPrevTotalLotQty3 = validOpRows.reduce((sum, x) => {
          const val = x.LOT_QTY3;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        // LOT_QTY4: tổng (null tính là 0)
        const opPrevTotalLotQty4 = validOpRows.reduce((sum, x) => {
          const val = x.LOT_QTY4;
          return sum + (val === null || val === undefined || val === '' ? 0 : (Number(val) || 0));
        }, 0);
        
        result.push({
          OPERATION_PREV: `[Tổng OPERATION_PREV: ${operation}]`,
          LOT_COUNT: opPrevLotCount,
          YIELD: Number(opPrevAvgYield.toFixed(2)),
          CREATION_QTY: opPrevTotalCreationQty,
          QTY1_OLD: opPrevTotalQty1Old,
          QTY1_NEW: opPrevTotalQty1New,
          LOSS_QTY1: opPrevTotalLossQty1,
          OPER_SAMPLE_LOSS: opPrevTotalOperSampleLoss,
          SAMPLE_LOSS: opPrevTotalSampleLoss,
          CUM_YIELD: Number(opPrevAvgCumYield.toFixed(2)),
          TOTAL_YIELD: Number(opPrevAvgTotalYield.toFixed(2)),
          BONUS_QTY: opPrevTotalBonusQty,
          QTY2_OLD: opPrevTotalQty2Old,
          QTY2_NEW: opPrevTotalQty2New,
          LBR_QTY1: opPrevTotalLbrQty1,
          LBR_QTY2: opPrevTotalLbrQty2,
          LOT_QTY1: opPrevTotalLotQty1,
          LOT_QTY2: opPrevTotalLotQty2,
          LOT_QTY3: opPrevTotalLotQty3,
          LOT_QTY4: opPrevTotalLotQty4,
          IS_OPERATION_PREV_SUMMARY: true
        });
      }

    });
    
    // Add grand total row at the beginning
    if (grandTotalRow) {
      result.unshift(grandTotalRow);
    }
    
    return result;
  }, []);

  const [model, setModel] = useState([]);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelOptionsLoaded, setModelOptionsLoaded] = useState(false);
  const [modelOptionsLoading, setModelOptionsLoading] = useState(false);
  const [operationOptions, setOperationOptions] = useState([]);
  const [operationOptionsLoading, setOperationOptionsLoading] = useState(false);
  const [deviceOptions, setDeviceOptions] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(false);

  // Plant selection based on role
  const [plant, setPlant] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(false);

  // Export progress modal states
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportCurrentStep, setExportCurrentStep] = useState(0);
  const [exportStepDetails, setExportStepDetails] = useState({});
  const [exportError, setExportError] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Update REMARK modal states
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [remarkValue, setRemarkValue] = useState('');
  const [updatingRemark, setUpdatingRemark] = useState(false);

  // Base API URL
  const API_BASE_URL = HOST_API_SERVER;

  // Custom tag render for better vertical alignment and clarity
  const renderCompactTag = (props) => {
    const { label, closable, onClose } = props;
    const onPreventMouseDown = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    return (
      <Tag
        onMouseDown={onPreventMouseDown}
        closable={closable}
        onClose={onClose}
        style={{
          marginInlineEnd: 4,
          marginBlock: 2,
          height: 22,
          lineHeight: '22px',
          display: 'inline-flex',
          alignItems: 'center',
          color: 'blue',
          backgroundColor: 'lightblue',
          borderRadius: 4,
          border: '1px solid #e6f4ff',
          padding: '0 4px',
          fontSize: 12,
          color: '#1677ff',
          lineHeight: 1,
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        {label}
      </Tag>
    );
  };

  const fetchModelOptions = useCallback(async () => {
    if (modelOptionsLoaded || modelOptionsLoading) return;
    try {
      setModelOptionsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/allmodelplant`, { params: { plant } });
      setModelOptions(response.data);
      setModelOptionsLoaded(true);
    } catch (error) {
      console.error('Error fetching model plant options:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch model plant options');
    } finally {
      setModelOptionsLoading(false);
    }
  }, [API_BASE_URL, modelOptionsLoaded, modelOptionsLoading, plant]);

  const loadDevices = useCallback(async () => {
    try {
      setLoadingDevices(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/devices`, { params: { plant } });
      const list = (res.data?.data || res.data || []).map(d => ({ value: d.device || d.DEVICE || d.value || d, label: d.device || d.DEVICE || d.label || String(d) }));
      setDeviceOptions(list);
    } catch (e) {
      console.error('Failed to load devices', e);
      message.error('Failed to load devices');
    } finally {
      setLoadingDevices(false);
    }
  }, [API_BASE_URL, plant]);

  // Load operations for dropdown
  const loadOperations = useCallback(async () => {
    try {
      setOperationOptionsLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/qtime/operations`, { params: { plant } });
      const ops = (res.data?.data || res.data || []).map(op => ({ value: op.operation || op.OPERATION || op.value || op, label: `${op.operation || op.OPERATION || op}` + (op.longDesc || op.LONG_DESC ? ` : ${op.longDesc || op.LONG_DESC}` : '') }));
      setOperationOptions(ops);
    } catch (e) {
      console.error('Failed to load operations', e);
      message.error('Failed to load operations');
    } finally {
      setOperationOptionsLoading(false);
    }
  }, [API_BASE_URL, plant]);

  // Default columns
  const defaultCols = useMemo(() => [
    {
        title: t('OPERATION'),
        id: 'OPERATION_PREV',
        kind: 'Custom',
        readonly: false,
        width: 200,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPERATION_NEXT'),
      id: 'OPERATION_NEXT',
      kind: 'Text',
      readonly: false,
      width: 180,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('MODEL'),
      id: 'PACKAGETYPE',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
    },
    {
      title: t('DEVICE'),
      id: 'DEVICE_OLD',
      kind: 'Custom',
      readonly: false,
      width: 250,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
        
    },
    {
      title: t('LOT_COUNT'),
      id: 'LOT_COUNT',
      kind: 'Custom',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
    },
    {
      title: t('LOT_NUMBER'),
      id: 'LOT_NUMBER',
      kind: 'Text',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPER IN TIME'),
      id: 'PRIOR_OPER_IN_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPER START TIME'),
      id: 'SPIN_TRANS_TIME',
      kind: 'Text',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OPER OUT TIME'),
      id: 'TRANS_TIME',
      kind: 'Text',
      readonly: false,
      width: 160,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('PTC_TERMINAL'),
      id: 'PTC_TERMINAL',
      kind: 'Text',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('COATING'),
      id: 'COATING',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('YIELD'),
      id: 'YIELD',
      kind: 'Text',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
      title: t('CREATION_QTY'),
      id: 'CREATION_QTY',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
      title: t('IN QTY'),
      id: 'QTY1_OLD',
      kind: 'Custom',
      readonly: false,
      width: 100,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
        title: t('OUT QTY'),
        id: 'QTY1_NEW',
        kind: 'Custom',
        readonly: false,
        width: 120,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true },
        group: 'UNIT INFORMATION'
    },
    {
      title: t('LOSS QTY'),
      id: 'LOSS_QTY1',
      kind: 'Custom',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    
    {
      title: t('SAMPLE LOSS'),
      id: 'SAMPLE_LOSS',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
      title: t('CUM YIELD'),
      id: 'CUM_YIELD',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
      title: t('TOTAL YIELD'),
      id: 'TOTAL_YIELD',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'UNIT INFORMATION'
    },
    {
      title: t('BONUS_QTY'),
      id: 'BONUS_QTY',
      kind: 'Custom',
      readonly: false,
      width: 130,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('DEFLASH_NAME'),
      id: 'DEFLASH_NAME',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('GOLD_PLATE_NAME'),
      id: 'GOLD_PLATE_NAME',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('IN QTY'),
      id: 'QTY2_OLD',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'STRIP INFO'
    },
    {
      title: t('OUT QTY'),
      id: 'QTY2_NEW',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'STRIP INFO'
    },
    {
      title: t('LOSS QTY '),
      id: 'LOSS_QTY2',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'STRIP INFO'
    },
    {
      title: t('ELAPSED TIME'),
      id: 'TIME',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('WORK TIME'),
      id: 'TIME2',
      kind: 'Custom',
      readonly: false,
      width: 120,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOSS CODE VE'),
      id: 'LBR_CODE_VE',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOSS CODE EN'),
      id: 'LBR_CODE_EN',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('LOSS CODE KOR'),
      id: 'LBR_CODE_KOR',
      kind: 'Custom',
      readonly: false,
      width: 150,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('UNIT'),
      id: 'LBR_QTY1',
      kind: 'Custom',
      readonly: false,
      width: 90,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'LOSS INFO'
    },
    {
      title: t('STRIP'),
      id: 'LBR_QTY2',
      kind: 'Custom',
      readonly: false,
      width: 90,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'LOSS INFO'
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER1',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT QTY'),
      id: 'LOT_QTY1',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER2',
        kind: 'Custom',
        readonly: false,
        width: 140,
        hasMenu: true,
        visible: true,
        icon: GridColumnIcon.HeaderRowID,
        trailingRowOptions: { disabled: true },
        group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT QTY'),
      id: 'LOT_QTY2',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER3',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT QTY'),
      id: 'LOT_QTY3',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT NUMBER'),
      id: 'LOT_NUMBER4',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('LOT QTY'),
      id: 'LOT_QTY4',
      kind: 'Custom',
      readonly: false,
      width: 110,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true },
      group: 'REEL(TRAY) INFO'
    },
    {
      title: t('IN_COMMENT'),
      id: 'IN_COMMENT',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OUT_COMMENT'),
      id: 'OUT_COMMENT',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('CUSTOMER'),
      id: 'CUSTOMER',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    },
    {
      title: t('OWNER'),
      id: 'OWNER',
      kind: 'Custom',
      readonly: false,
      width: 140,
      hasMenu: true,
      visible: true,
      icon: GridColumnIcon.HeaderRowID,
      trailingRowOptions: { disabled: true }
    }
  ], [t]);

  const [cols, setCols] = useState(() =>
    loadFromLocalStorageSheet(
      'S_ERP_COLS_PAGE_OPERATION_LIST',
      defaultCols.filter((col) => col.visible)
    )
  );

  // Query data from backend
  const handleQuery = async () => {
    try {
      setLoading(true);
      const hasOp = Array.isArray(selectedOperation) && selectedOperation.length > 0;
      const hasModel = Array.isArray(selectedModel) && selectedModel.length > 0;
      const hasDevice = Array.isArray(selectedDevice) && selectedDevice.length > 0;
      if (!hasOp && !hasModel && !hasDevice) {
        message.warning('Vui lòng chọn OPERATION, MODEL hoặc DEVICE');
        setLoading(false);
        return;
      }

      const params = {
        operation: hasOp ? selectedOperation : undefined,
        model: hasModel ? selectedModel : undefined,
        device: hasDevice ? selectedDevice : undefined,
        plant: plant || undefined,
        fromDate: fromDate ? fromDate.format('YYYY-MM-DD') : undefined,
        toDate: toDate ? toDate.format('YYYY-MM-DD') : undefined,
        operationType: operationType || undefined,
        offset: 0,
        limit: queryLimit
      };
  
      // console.log('Querying data with params:', params);
  
      const response = await axios.post(`${API_BASE_URL}/api/movement-history-inquiry`, { params });
  
      const built = buildGridWithTotals(response.data.data);
      setGridData(built);
      setNumRows(built.length);
      setQueryOffset(response.data.data.length);
      // console.log('Data fetched:', response.data.data);
      message.success(`Fetched ${response.data.data.length} records successfully`);
    } catch (error) {
      console.error('Error querying data:', error);
      message.error(error.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Load more for infinite scroll
  const handleLoadMore = async () => {
    const hasOp = Array.isArray(selectedOperation) && selectedOperation.length > 0;
    const hasModel = Array.isArray(selectedModel) && selectedModel.length > 0;
    const hasDevice = Array.isArray(selectedDevice) && selectedDevice.length > 0;
    if (!hasOp && !hasModel && !hasDevice) return [];
    try {
      const params = {
        operation: hasOp ? selectedOperation : undefined,
        model: hasModel ? selectedModel : undefined,
        device: hasDevice ? selectedDevice : undefined,
        plant: plant || undefined,
        fromDate: fromDate ? fromDate.format('YYYY-MM-DD') : undefined,
        toDate: toDate ? toDate.format('YYYY-MM-DD') : undefined,
        operationType: operationType || undefined,
        offset: queryOffset,
        limit: queryLimit
      };
      const res = await axios.post(`${API_BASE_URL}/api/movement-history-inquiry`, { params });
      const rows = res.data?.data || [];
      if (rows.length > 0) {
        const appended = [...gridData.filter(r => !r.IS_DEVICE_SUMMARY && !r.IS_OPERATION_PREV_SUMMARY && !r.IS_GRAND_TOTAL), ...rows];
        const built = buildGridWithTotals(appended);
        setGridData(built);
        setNumRows(built.length);
        setQueryOffset(prev => prev + rows.length);
      }
      return rows;
    } catch (e) {
      console.error('Load more failed:', e);
      return [];
    }
  };

  // Export to Excel with progress modal - export from gridData with summary rows
  const handleExportExcel = async () => {
    try {
      if (!gridData || gridData.length === 0) {
        message.warning('Không có dữ liệu để xuất Excel');
        return;
      }

      // Reset export states
      setExportModalVisible(true);
      setExportProgress(10);
      setExportCurrentStep(0);
      setExportStepDetails({
        prepare: { status: 'processing', message: 'Đang chuẩn bị thông tin xuất file...' }
      });
      setExportError(null);
      setExportSuccess(false);

      // Prepare export data from gridData (includes summary rows)
      setExportCurrentStep(0);
      setExportProgress(30);
      
      // Create header map from defaultCols
      const headerMap = {};
      defaultCols.forEach(col => {
        headerMap[col.id] = col.title || col.id;
      });
      
      const numericColumnsAll = new Set([
        'QTY1','LOT_QTY1','LOT_QTY2','LOT_QTY3','LOT_QTY4','LOT_COUNT','CREATION_QTY','QTY1_OLD','QTY1_NEW','LOSS_QTY1','OPER_SAMPLE_LOSS','SAMPLE_LOSS','BONUS_QTY','QTY2_OLD','QTY2_NEW','LBR_QTY1','LBR_QTY2','YIELD','CUM_YIELD','TOTAL_YIELD'
      ]);
      const exportData = gridData.map((row, idx) => {
        const obj = {};
        cols.forEach((col) => {
          const key = col.id;
          const raw = row[key];
          const isNumeric = numericColumnsAll.has(key);
          const normalized = (raw === null || raw === undefined || raw === '') && isNumeric ? 0 : raw ?? '';
          obj[headerMap[key] || key] = normalized;
        });
        return { ...obj, _rowIndex: idx, _isDeviceSummary: row.IS_DEVICE_SUMMARY, _isOperationPrevSummary: row.IS_OPERATION_PREV_SUMMARY, _isGrandTotal: row.IS_GRAND_TOTAL };
      });

      setExportProgress(50);

      // Build group headers mapping
      const groupMap = new Map(); // group -> { startCol, endCol, count }
      cols.forEach((col, idx) => {
        if (col.group) {
          if (!groupMap.has(col.group)) {
            groupMap.set(col.group, { startCol: idx, endCol: idx, count: 1 });
          } else {
            const g = groupMap.get(col.group);
            g.endCol = idx;
            g.count++;
          }
        }
      });

      // Create worksheet with data starting from row 2 (row 0 = group header, row 1 = column header)
      const dataForSheet = exportData.map(r => {
        const { _rowIndex, _isDeviceSummary, _isOperationPrevSummary, _isGrandTotal, ...rest } = r;
        return rest;
      });
      
      const groupHeaderRow = 0;
      const columnHeaderRow = 1;
      const dataStartRow = 2;
      const numCols = cols.length;
      const numRows = dataForSheet.length;
      
      // Create new worksheet manually
      const worksheet = {};
      worksheet['!ref'] = XLSX.utils.encode_range({
        s: { r: groupHeaderRow, c: 0 },
        e: { r: numRows + dataStartRow - 1, c: numCols - 1 }
      });
      
      // Add data rows (starting from row 2)
      dataForSheet.forEach((row, rowIdx) => {
        cols.forEach((col, colIdx) => {
          const key = col.id;
          const value = row[headerMap[key] || key] || '';
          const address = XLSX.utils.encode_cell({ r: rowIdx + dataStartRow, c: colIdx });
          worksheet[address] = { v: value, t: typeof value === 'number' ? 'n' : 's' };
        });
      });
      
      // Add group headers row
      cols.forEach((col, colIdx) => {
        if (col.group) {
          const groupInfo = groupMap.get(col.group);
          if (groupInfo.startCol === colIdx) {
            // First column of group - create merged cell
            const startAddr = XLSX.utils.encode_cell({ r: groupHeaderRow, c: colIdx });
            const endAddr = XLSX.utils.encode_cell({ r: groupHeaderRow, c: groupInfo.endCol });
            
            worksheet[startAddr] = { v: col.group, t: 's' };
            worksheet[startAddr].s = {
              font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 },
              fill: { fgColor: { rgb: col.group === 'DEVICE' ? "2196F3" : "9C27B0" } },
              alignment: { horizontal: "center", vertical: "center" },
              border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "thin", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "000000" } },
                right: { style: "thin", color: { rgb: "000000" } }
              }
            };
            
            if (!worksheet['!merges']) worksheet['!merges'] = [];
            worksheet['!merges'].push({
              s: { r: groupHeaderRow, c: colIdx },
              e: { r: groupHeaderRow, c: groupInfo.endCol }
            });
          }
        } else {
          // Empty cell for columns without group
          const addr = XLSX.utils.encode_cell({ r: groupHeaderRow, c: colIdx });
          worksheet[addr] = { v: '', t: 's' };
          worksheet[addr].s = {
            fill: { fgColor: { rgb: "F5F5F5" } },
            border: {
              top: { style: "thin", color: { rgb: "000000" } },
              bottom: { style: "thin", color: { rgb: "000000" } },
              left: { style: "thin", color: { rgb: "000000" } },
              right: { style: "thin", color: { rgb: "000000" } }
            }
          };
        }
      });

      // Add column headers row (row 1)
      cols.forEach((col, colIdx) => {
        const headerAddr = XLSX.utils.encode_cell({ r: columnHeaderRow, c: colIdx });
        worksheet[headerAddr] = { v: headerMap[col.id] || col.id, t: 's' };
        worksheet[headerAddr].s = {
          font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 },
          fill: { fgColor: { rgb: "4472C4" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } }
          }
        };
      });

      // Set column widths
      const columnWidths = cols.map(col => ({ wch: Math.max(12, (col.width || 120) / 8) }));
      worksheet['!cols'] = columnWidths;

      // Apply styles to data rows (including summary rows) - data starts at row 2
      const newRange = XLSX.utils.decode_range(worksheet['!ref']);
      for (let R = dataStartRow; R <= newRange.e.r; ++R) {
        const dataRowIndex = R - dataStartRow;
        const rowData = exportData[dataRowIndex];
        if (!rowData) continue;
        
        const isDeviceSummary = rowData._isDeviceSummary;
        const isOperationPrevSummary = rowData._isOperationPrevSummary;
        const isGrandTotal = rowData._isGrandTotal;
        
        for (let C = newRange.s.c; C <= newRange.e.c; ++C) {
          const address = XLSX.utils.encode_cell({ r: R, c: C });
          if (!worksheet[address]) continue;

          let fillColor = R % 2 === 0 ? "F2F2F2" : "FFFFFF";
          let fontColor = "000000";
          let isBold = false;

          if (isGrandTotal) {
            // Dark blue theme for Grand Total (match web: #1976d2 background, #ffffff text)
            fillColor = "1976D2";
            fontColor = "FFA726";
            isBold = true;
          } else if (isOperationPrevSummary) {
            // Purple theme for OPERATION_PREV summary (match web: #f3e5f5 background, #4a148c text)
            fillColor = "F3E5F5";
            fontColor = "4A148C";
            isBold = true;
          } else if (isDeviceSummary) {
            // Green theme for DEVICE_OLD summary (match web: #e8f5e9 background, #1b5e20 text)
            fillColor = "E8F5E9";
            fontColor = "1B5E20";
            isBold = true;
          }

          worksheet[address].s = {
            font: { bold: isBold, color: { rgb: fontColor }, sz: isBold ? 10 : 9 },
            fill: { fgColor: { rgb: fillColor } },
            alignment: { horizontal: "left", vertical: "center" },
            border: {
              top: { style: "thin", color: { rgb: "E0E0E0" } },
              bottom: { style: "thin", color: { rgb: "E0E0E0" } },
              left: { style: "thin", color: { rgb: "E0E0E0" } },
              right: { style: "thin", color: { rgb: "E0E0E0" } }
            }
          };

          // Right align numeric columns
          const colKey = cols[C]?.id || '';
          if (['QTY1', 'LOT_QTY1', 'LOT_QTY2', 'LOT_QTY3', 'LOT_QTY4'].includes(colKey)) {
            worksheet[address].s.alignment.horizontal = 'right';
          }
        }
      }

      setExportProgress(80);

      // Create workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Device Operation Inquiry');

      // Generate filename with timestamp
      const timestamp = dayjs().format('YYYYMMDD_HHmmss');
      const filename = `Device_Operation_Inquiry_${timestamp}.xlsx`;

      setExportProgress(90);

      // Save file
      XLSX.writeFile(workbook, filename);

      setExportProgress(100);
      setExportSuccess(true);
      setExportStepDetails(prev => ({
        prepare: { status: 'success', message: 'Đã chuẩn bị xong thông tin', records: gridData.length },
        download: { status: 'success', message: 'Đã tải file về máy thành công' }
      }));

      message.success('Xuất Excel thành công!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      setExportError(error.message || 'Lỗi xuất file không xác định');
      setExportProgress(0);
      message.error('Xuất Excel thất bại');
    }
  };

  const handleCloseExportModal = () => {
    setExportModalVisible(false);
    setExportProgress(0);
    setExportCurrentStep(0);
    setExportStepDetails({});
    setExportError(null);
    setExportSuccess(false);
  };

  // Handle open Update REMARK modal - get from table selection if available
  const handleOpenUpdateRemark = (rowIndex = null) => {
    // Get first selected row or show message
    if (!gridData || gridData.length === 0) {
      message.warning('Vui lòng truy vấn dữ liệu trước');
      return;
    }
    
    // Prefer the provided rowIndex (from table selection). Fallback to first non-summary row.
    let dataRow = null;
    if (rowIndex !== null && gridData[rowIndex] && !gridData[rowIndex].IS_DEVICE_SUMMARY && !gridData[rowIndex].IS_OPERATION_PREV_SUMMARY && !gridData[rowIndex].IS_GRAND_TOTAL) {
      dataRow = gridData[rowIndex];
    } else {
      dataRow = gridData.find(row => !row.IS_DEVICE_SUMMARY && !row.IS_OPERATION_PREV_SUMMARY && !row.IS_GRAND_TOTAL);
    }
    
    if (!dataRow) {
      message.warning('Không tìm thấy dữ liệu để cập nhật. Vui lòng chọn một dòng dữ liệu (không phải dòng tổng).');
      return;
    }

    setSelectedRow(dataRow);
    // Only use REMARK, not USER_COMMENT
    setRemarkValue(dataRow.REMARK || '');
    setRemarkModalVisible(true);
  };

  // Handle cell edit - specifically for REMARK column
  const handleCellEdited = useCallback(async (cell, newValue) => {
    const [colIndex, rowIndex] = cell;
    const column = cols[colIndex];
    const columnKey = column?.id || '';

    // Only handle REMARK column
    if (columnKey !== 'REMARK') {
      return;
    }

    // Check if row is summary row
    const rowData = gridData[rowIndex];
    if (!rowData || rowData.IS_DEVICE_SUMMARY || rowData.IS_OPERATION_PREV_SUMMARY || rowData.IS_GRAND_TOTAL) {
      message.warning('Không thể chỉnh sửa REMARK cho dòng tổng');
      return;
    }

    // Validate new value
    if (newValue.kind !== GridCellKind.Text) {
      return;
    }

    const newRemarkValue = newValue.data || '';

    try {
      // Get device_stype from selectedModel
      const deviceStype = selectedModel && selectedModel.length > 0 ? selectedModel[0] : null;

      const params = {
        plant: plant || 'ITMVPSG',
        lotNumber: rowData.LOT_NUMBER || '',
        transTime: rowData.TRANS_TIME || null,
        transaction: rowData.TRANSACTION || null,
        device: rowData.DEVICE || '',
        operation: rowData.OPERATION_CODE || rowData.OPERATION || '',
        qty1: rowData.QTY1 || 0,
        deviceStype: deviceStype,
        remark: newRemarkValue || ''
      };

      // Validate required fields
      if (!params.lotNumber || !params.device || !params.operation || params.qty1 === 0) {
        message.error('Dòng này thiếu thông tin bắt buộc để cập nhật REMARK');
        return;
      }

      // Update local state first for immediate feedback
      setGridData((prevData) => {
        const updatedData = [...prevData];
        if (!updatedData[rowIndex]) updatedData[rowIndex] = {};
        // Only update REMARK, not USER_COMMENT
        updatedData[rowIndex] = { ...updatedData[rowIndex], REMARK: newRemarkValue };
        return updatedData;
      });

      // Call API to save
      const response = await axios.post(`${API_BASE_URL}/api/device-operation-inquiry/update-remark`, { params });

      if (response.data.success) {
        message.success('Cập nhật REMARK thành công!');
      } else {
        message.error(response.data.message || 'Cập nhật REMARK thất bại');
        // Revert on error - only revert REMARK, not USER_COMMENT
        setGridData((prevData) => {
          const updatedData = [...prevData];
          updatedData[rowIndex] = { ...updatedData[rowIndex], REMARK: rowData.REMARK || '' };
          return updatedData;
        });
      }
    } catch (error) {
      console.error('Error updating REMARK:', error);
      message.error(error.response?.data?.message || error.message || 'Cập nhật REMARK thất bại');
      // Revert on error
      setGridData((prevData) => {
        const updatedData = [...prevData];
        updatedData[rowIndex] = { ...updatedData[rowIndex], REMARK: rowData.REMARK || rowData.USER_COMMENT || '' };
        return updatedData;
      });
    }
  }, [cols, gridData, plant, selectedModel, API_BASE_URL]);

  // Handle update REMARK
  const handleUpdateRemark = async () => {
    if (!selectedRow) {
      message.error('Không có dòng được chọn');
      return;
    }

    try {
      setUpdatingRemark(true);

      // Get device_stype from selectedModel (first selected model)
      // If not available, it will be null and backend will handle it
      const deviceStype = selectedModel && selectedModel.length > 0 ? selectedModel[0] : null;

      const params = {
        plant: plant || 'ITMVPSG',
        lotNumber: selectedRow.LOT_NUMBER || '',
        transTime: selectedRow.TRANS_TIME || null,
        transaction: selectedRow.TRANSACTION || null,
        device: selectedRow.DEVICE || '',
        operation: selectedRow.OPERATION_CODE || selectedRow.OPERATION || '',
        qty1: selectedRow.QTY1 || 0,
        deviceStype: deviceStype,
        remark: remarkValue || null
      };

      // Validate required fields
      if (!params.lotNumber || !params.device || !params.operation || params.qty1 === 0) {
        message.error('Dòng được chọn thiếu thông tin bắt buộc: LOT_NUMBER, DEVICE, OPERATION, QTY1');
        return;
      }

      const response = await axios.post(`${API_BASE_URL}/api/device-operation-inquiry/update-remark`, { params });

      if (response.data.success) {
        message.success(response.data.message || 'Cập nhật REMARK thành công!');
        setRemarkModalVisible(false);
        setSelectedRow(null);
        setRemarkValue('');
        
        // Optionally refresh data
        // handleQuery();
      } else {
        message.error(response.data.message || 'Cập nhật REMARK thất bại');
      }
    } catch (error) {
      console.error('Error updating REMARK:', error);
      message.error(error.response?.data?.message || error.message || 'Cập nhật REMARK thất bại');
    } finally {
      setUpdatingRemark(false);
    }
  };

  // Reset all input fields
  const handleReset = () => {
    // console.log('Resetting form fields');
    setSelectedOperation([]);
    setSelectedModel([]);
    setSelectedDevice([]);
    setFromDate(null);
    setToDate(null);
    setOperationType('Operation Insert');
    setGridData([]);
    setNumRows(0);
    message.info('Form reset');
  };

  // Load options on mount
  useEffect(() => {
    // Determine role and default plant
    try {
      const roleRaw = localStorage.getItem('role') || '';
      const role = roleRaw && roleRaw.startsWith('"') ? JSON.parse(roleRaw) : roleRaw;
      const admin = role === 'admin' || (typeof role === 'string' && role.includes('admin'));
      setIsAdmin(admin);
      if (admin) {
        setPlant('ITMVPSG');
      } else if (role === 'semi') {
        setPlant('ITMVIET');
      } else if (role === 'psg') {
        setPlant('ITMVPSG');
      } else {
        setPlant('ITMVSNR');
      }
    } catch (e) {
      setIsAdmin(false);
      setPlant('ITMVSNR');
    }
  }, []);

  // When plant changes, clear dependent selections and options
  useEffect(() => {
    if (!plant) return;
    setSelectedOperation([]);
    setSelectedDevice([]);
    setOperationOptions([]);
    setDeviceOptions([]);
  }, [plant]);

  // if (loading) {
  //   return <LoadingBlur />;
  // }

  return (
    <div style={{ padding: '20px 0px' }}>
      {/* Header Section styled similar to warehouse/index.jsx */}
      <Card size="small" styles={{ body: { padding: 12 } }} style={{ marginBottom: 1 }}>
        <div className="flex justify-between items-center">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              <TableOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
              REPORT MOVEMENT HISTORY
            </Typography.Title>
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Monitor and analyze movement history data
            </Typography.Text>
          </div>
          <div className="flex items-center gap-1.5">
            {/* <Button
              type="primary"
              icon={<EditOutlined />}
            onClick={() => handleOpenUpdateRemark(handleOpenUpdateRemark.__lastRowIndex ?? null)}
              disabled={loading || gridData.length === 0}
              style={{
                background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 50%, #e65100 100%)',
                border: 'none',
                height: '28px',
                boxShadow: '0 4px 6px rgba(255, 152, 0, 0.3)'
              }}
            >
              Update REMARK
            </Button> */}
            <CustomActionButtons
              onSearch={handleQuery}
              onReset={handleReset}
              onExport={handleExportExcel}
              searchLoading={loading}
              exportDisabled={loading || gridData.length === 0}
              searchText="Truy vấn"
              resetText="Reset"
              exportText="Export Excel"
            />
          </div>
        </div>
      </Card>

      {/* Search Filters Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-0 mb-1">
        <Card size="small" styles={{ body: { padding: 16, paddingBottom: 20 } }}>
          <Row gutter={[16, 16]} align="middle">
            {isAdmin && (
              <Col span={2}>
                <FloatingLabel label="PLANT">
                  <Select
                  size="small"
                    value={plant}
                    onChange={setPlant}
                    options={[
                      { value: 'ITMVIET', label: 'ITMVIET' },
                      { value: 'ITMVPSG', label: 'ITMVPSG' },
                      { value: 'ITMVSNR', label: 'ITMVSNR' }
                    ]}
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            )}
            <Col span={3}>
              <FloatingLabel label="Từ ngày">
                <DatePicker
                  size="small"
                  value={fromDate}
                  onChange={setFromDate}
                  format="DD/MM/YYYY"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Chọn từ ngày"
                />
              </FloatingLabel>
            </Col>
            <Col span={3}>
              <FloatingLabel label="Đến ngày">
                <DatePicker
                  size="small"
                  value={toDate}
                  onChange={setToDate}
                  format="DD/MM/YYYY"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                  placeholder="Chọn đến ngày"
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="OPERATION">
                <Select
                  mode="multiple"
                  allowClear
                  size="small"
                  value={selectedOperation}
                  onChange={setSelectedOperation}
                  onOpenChange={(open) => {
                    if (open && operationOptions.length === 0 && plant) {
                      loadOperations();
                    }
                  }}
                  options={operationOptions}
                  loading={operationOptionsLoading}
                  notFoundContent={operationOptionsLoading ? <Spin size="small" /> : null}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  maxTagCount="responsive"
                  maxTagTextLength={12}
                  tagRender={renderCompactTag}
                  styles={{ selector: { alignItems: 'center', minHeight: 32 }, tag: { display: 'inline-flex', alignItems: 'center' } }}
                  placeholder="Chọn OPERATION"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={2}>
              <FloatingLabel label="MODEL">
                <Select
                  mode="multiple"
                  allowClear
                  size="small"
                  value={selectedModel}
                  onChange={setSelectedModel}
                  onOpenChange={(open) => {
                    if (open && !modelOptionsLoaded && !modelOptionsLoading) {
                      fetchModelOptions();
                    }
                  }}
                  options={modelOptions}
                  loading={modelOptionsLoading}
                  notFoundContent={modelOptionsLoading ? <Spin size="small" /> : null}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  maxTagCount="responsive"
                  maxTagTextLength={12}
                  tagRender={renderCompactTag}
                  styles={{ selector: { alignItems: 'center', minHeight: 32 }, tag: { display: 'inline-flex', alignItems: 'center' } }}
                  placeholder="Chọn MODEL"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={4}>
              <FloatingLabel label="DEVICE">
                <Select
                  mode="multiple"
                  allowClear
                  size="small"
                  value={selectedDevice}
                  onChange={setSelectedDevice}
                  onOpenChange={(open) => {
                    if (open && deviceOptions.length === 0 && plant) {
                      loadDevices();
                    }
                  }}
                  options={deviceOptions}
                  loading={loadingDevices}
                  notFoundContent={loadingDevices ? <Spin size="small" /> : null}
                  showSearch
                  filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  maxTagCount="responsive"
                  maxTagTextLength={12}
                  tagRender={renderCompactTag}
                  styles={{ selector: { alignItems: 'center', minHeight: 32 }, tag: { display: 'inline-flex', alignItems: 'center' } }}
                  placeholder="Chọn DEVICE"
                  style={{ width: '100%', height: '32px', marginTop: 0 }}
                />
              </FloatingLabel>
            </Col>
            <Col span={6}>
              {/* <FloatingLabel label="Loại Operation"> */}
                <Radio.Group
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  style={{ width: '100%', marginTop: 0 }}
                >
                  <Radio value="Operation Insert">Operation Insert</Radio>
                  <Radio value="Operation Result">Operation Result</Radio>
                </Radio.Group>
              {/* </FloatingLabel> */}
            </Col>
          </Row>
        </Card>
      </div>

      {/* Table Section styled similar to warehouse page */}
      <Card size="small" style={{ height: 'calc(102vh - 220px)' }} styles={{ body: { height: '100%', padding: 0 } }}>
        <div style={{ position: 'relative', height: '100%' }}>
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
                flexDirection: 'column'
              }}
            >
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 48, color: '#1677ff' }} spin />}
                size="large"
              />
              <span style={{ color: '#1677ff', fontWeight: 600, marginTop: 8 }}>Đang truy vấn dữ liệu...</span>
            </div>
          )}
          <MovementHisTable
            defaultCols={defaultCols}
            gridData={gridData}
            setGridData={setGridData}
            cols={cols}
            setCols={setCols}
            numRows={numRows}
            setNumRows={setNumRows}
            onLoadMore={handleLoadMore}
            onCellEdited={handleCellEdited}
            canEdit={true}
            onRowSelected={(ri) => {
              // keep latest selected row index for update remark button
              // no state needed; pass into handler when clicked
              // we redefine the handler to use latest index
              handleOpenUpdateRemark.__lastRowIndex = ri;
            }}
          />
        </div>
      </Card>

      {/* Update REMARK Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <EditOutlined style={{ color: '#ff9800' }} />
            <span>Cập nhật REMARK</span>
          </div>
        }
        open={remarkModalVisible}
        onOk={handleUpdateRemark}
        onCancel={() => {
          setRemarkModalVisible(false);
          setSelectedRow(null);
          setRemarkValue('');
        }}
        confirmLoading={updatingRemark}
        okText="Cập nhật"
        cancelText="Hủy"
        width={600}
      >
        {selectedRow && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded">
              <Typography.Text strong>Thông tin dòng được chọn:</Typography.Text>
              <div className="mt-2 space-y-1 text-sm">
                <div><strong>PLANT:</strong> {selectedRow.PLANT || plant || 'N/A'}</div>
                <div><strong>LOT_NUMBER:</strong> {selectedRow.LOT_NUMBER || 'N/A'}</div>
                <div><strong>DEVICE:</strong> {selectedRow.DEVICE || 'N/A'}</div>
                <div><strong>OPERATION:</strong> {selectedRow.OPERATION || 'N/A'}</div>
                <div><strong>QTY1:</strong> {selectedRow.QTY1 || 'N/A'}</div>
                <div><strong>TRANS_TIME:</strong> {selectedRow.TRANS_TIME || 'N/A'}</div>
                <div><strong>TRANSACTION:</strong> {selectedRow.TRANSACTION || 'N/A'}</div>
              </div>
            </div>
            <div>
              <Typography.Text strong>REMARK:</Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: 4 }}>
                (Lưu vào bảng ASFC_LOT_STATUS_REMARK_REMARK, không lấy từ USER_COMMENT)
              </Typography.Text>
              <Input.TextArea
                rows={4}
                value={remarkValue}
                onChange={(e) => setRemarkValue(e.target.value)}
                placeholder="Nhập thông tin REMARK..."
                style={{ marginTop: 8 }}
              />
            </div>
            <div className="bg-blue-50 p-2 rounded text-xs text-blue-700">
              <Typography.Text type="secondary">
                Lưu ý: Hệ thống sẽ kiểm tra trùng lặp dựa trên LOT_NUMBER, DEVICE, OPERATION, QTY1, TRANSACTION, DEVICE_STYPE.
                Nếu đã tồn tại, sẽ cập nhật; nếu chưa có, sẽ thêm mới.
              </Typography.Text>
            </div>
          </div>
        )}
      </Modal>

      {/* Export Progress Modal */}
      <ExportProgressModal
        visible={exportModalVisible}
        onCancel={handleCloseExportModal}
        exportKey="export-progress"
        currentStep={exportCurrentStep}
        totalSteps={2}
        progress={exportProgress}
        stepDetails={exportStepDetails}
        error={exportError}
        success={exportSuccess}
      />
    </div>
  );
};

export default MovementHistory;