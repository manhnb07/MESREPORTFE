import {
  HomeOutlined,
  ProductFilled,
  SettingOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { FactoryOutlined, LineAxis, OutboxOutlined } from '@mui/icons-material';
import DesktopWindowsOutlinedIcon from '@mui/icons-material/DesktopWindowsOutlined';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import RouterOutlinedIcon from '@mui/icons-material/RouterOutlined';
import MemoryOutlinedIcon from '@mui/icons-material/MemoryOutlined';
import DevicesOtherOutlinedIcon from '@mui/icons-material/DevicesOtherOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import SettingsSuggestOutlinedIcon from '@mui/icons-material/SettingsSuggestOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import ImportContactsOutlinedIcon from '@mui/icons-material/ImportContactsOutlined';
import FactoryIcon from '@mui/icons-material/Factory';
import TestFuntionHis from './views/TestFunTionHis';
import ManageMenu from './views/SETTING/ManageMenu';
const menuItems = [
  
  {
    key: '/',
    icon: <HomeOutlined />,
    label: 'Dashboard'
  },
  // {
  //   key: 'model',
  //   icon: <ProductFilled />,
  //   label: 'Cấu hình sản phẩm sản xuất',
  //   children: [
  //     { key: 'mng-model', label: 'Danh sách cấu hình sản phẩm', component: "ManageModelPage", permission: null, },
  //     { key: 'model-register', label: 'Đăng ký cấu hình sản phẩm', component: "ManageModelPageDetails", permission: null, },
  //   ]
  // },
  // {
  //   key: 'manage-process-line',
  //   icon: <LineAxis />,
  //   label: 'Quản lý quy trình',
  //   children: [
  //     { key: 'list-process-line', label: 'Danh sách quy trình', component: "ManageRouteSetPage", permission: null, },
  //     { key: 'process-line-register', label: 'Đăng ký thông tin quy trình', component: "ManageRouteSetDetails", permission: null, },
  //   ]
  // },
  {
    key: 'report-history',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <ArticleOutlinedIcon style={{ fontSize: 25, color: '#1976d2' }} />
    </span>, 
    label: 'Báo cáo truy xuất Data',
    children: [
      { key: 'test-bobcad', label: 'Báo Cáo Test Bobcad', component: "TestBobcad", permission: null, },
      { key: 'aging-history', label: 'Báo Cáo Data Aging History', component: "AgingHistory", permission: null, },
      { key: 'sip-history', label: 'Báo Cáo Data Sip History', component: "SipHistory", permission: null, },
      { key: 'bmu-history', label: 'Báo Cáo Data Bmu History', component: "BmuHistory", permission: null, },
      { key: 'ben-history', label: 'Báo Cáo Data Bending History', component: "BenHistory", permission: null, },
      { key: 'tool-history', label: 'Báo Cáo Data Tool History', component: "ToolHistory", permission: null, },
      { key: 'saw-history', label: 'Báo Cáo Data Saw History', component: "SawHistory", permission: null, },
      { key: 'jig-history', label: 'Báo Cáo Data Jig History', component: "JigHistory", permission: null, },
      { key: 'mold-history', label: 'Data Mold History', component: "MoldHistory", permission: null, },
      { key: 'auto-deflux-history', label: 'Data Auto Deflux History', component: "AutoDefluxHistory", permission: null, },
      { key: 'bakesaw-matching', label: 'Data Bake Saw Matching', component: "BakeSawMatching", permission: null, },
      { key: 'test11', label: 'TEST11', component: "Test11", permission: null, },
    ]
  },
  {
    key: 'bincode-history',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <DevicesOutlinedIcon style={{ fontSize: 25, color: '#0097a7' }} />
    </span>, 
    label: 'Báo cáo Kiểm Tra Bincode',
    children: [
      { key: 'qrcodeaoi-history', label: 'Báo Cáo Data Qrcode Sip Aoi', component: "QrcodeAoi", permission: null, },
      { key: 'bincode-upacking', label: 'Kiểm Tra Bincode Sau Unpacking', component: "CheckBincodeUpacking", permission: null, },
      { key: 'bincodedata-history', label: 'Báo Cáo Data Bincode History', component: "BincodeHistory", permission: null, },
    ]
  },
  {
    key: 'report-history2',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <MemoryOutlinedIcon style={{ fontSize: 25, color: '#7c4dff' }} />
    </span>, // Thiết Bị
    label: 'Báo cáo Data Rpt',
    children: [
      { key: 'rptsip-history', label: 'Rpt Sip History', component: "QrSipLotHistory", permission: null, },
      { key: 'rptsipbmulot-history', label: 'Rpt Sip Bmu Lot History', component: "SipBmuLot", permission: null, },
      { key: 'rpt-material-his', label: 'Rpt Material History', component: "RptMaterialHis", permission: null, },
      { key: 'ship-trace-report-qr', label: 'Ship Traceability Report QR', component: "ShipTraceReportQr", permission: null, },
      { key: 'test-funtion-psg', label: 'Test Funtion Data History', component: "TestFunTionHis", permission: null, },
      { key: 'material-smt', label: 'Material SMT', component: "MaterialSMT", permission: null, },
      { key: 'matching-lot-bmu-lot-sip', label: 'Matching Lot Bmu Lot Sip', component: "MatchingLotBmuLotSip", permission: null, },
      // { key: 'psg-spi-inspection', label: 'Psg Spi Inspection Data', component: "PsgSpiInspection", permission: null, },
    ]
  },
  {
    key: 'device-status',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <DevicesOtherOutlinedIcon style={{ fontSize: 25, color: '#388e3c' }} />
    </span>, // Thiết Bị
    label: 'Thiết Bị',
    children: [
      { key: 'eqp-status', label: 'Trạng Thái Thiết Bị', component: "DeviceStatus", permission: null, },
      { key: 'qtime-status', label: 'Trạng Thái Qtime', component: "Qtime", permission: null, },
      { key: 'temp-status', label: 'Trạng Thái Temp', component: "TempStatus", permission: null, },
      { key: 'device-mcserrver', label: 'Giám sát thiết bị Mc Server', component: "MonitorDevice", permission: null, },
      // { key: 'ftp-status', label: 'Trạng Thái Ftp', component: "FtpConnect", permission: null, },
      // { key: 'ftp-manager', label: 'Quản Lý FTP', component: "FTPManager", permission: null, },
      { key: 'monitor-ip', label: 'Giám sát IP', component: "MonitorIP", permission: null, },
      // { key: 'realtime-monitor', label: 'Giám sát thời gian thực', component: "RealtimeMonitor", permission: null, },
    ]
  },
  {
    key: 'semi-history',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <ImportContactsOutlinedIcon style={{ fontSize: 25, color: '#ff9800' }} />
    </span>, // Báo Cáo Data Semi
    label: 'Báo Cáo Data Semi',
    children: [
      { key: 'report-smtsemi', label: 'Semi Spi/Aoi Data Report', component: "SemiSpiAoiHis", permission: null, },
      { key: 'report-fpcb', label: 'Semi Spi/Aoi FPCB Data Report', component: "SemiFPCBHis", permission: null, },
      { key: 'report-ufsemi', label: 'Semi Underfill Data Report', component: "SemiUfHis", permission: null, },
      { key: 'report-moldsemi', label: 'Semi Mold Data Report', component: "SemiMoldHis", permission: null, },
      { key: 'report-testfuntionsemi-bk', label: 'Test Parameter Semi History', component: "TestFuntionHisBK", permission: null, },
      { key: 'semispiinspec-history', label: 'Semi Inspection Data', component: "SemiSpiInspec", permission: null, },
      { key: 'SemiImageInspec-history', label: 'Semi Image Inspection Data', component: "SemiImageInspec", permission: null, },
      { key: 'SemiMarking-history', label: 'Semi Marking Laser Data Report', component: "SemimarkingHis", permission: null, },
      { key: 'nvt-transmission-history', label: 'NVT Transmission History', component: "NVTTransmissinonHis", permission: null, },
      { key: 'qr-history', label: 'QR History', component: "QrHistory", permission: null, },
      { key: 'sip-test-history', label: 'SIP Test History', component: "SipTestHistory", permission: null, },
      { key: 'oqc2-history', label: 'OQC2 Qty Check History', component: "OQC2History", permission: null, },
      { key: 'aoi3rd-report', label: '3RD AOI REPORT', component: "Aoi3rdReport", permission: null, },
    ]
  },
  {
    key: 'mongodb-report',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <RouterOutlinedIcon style={{ fontSize: 25, color: '#cc8899' }} />
    </span>, // Báo Cáo Data inspection
    label: 'Báo Cáo Data Inspection',
    children: [
      { key: 'Datasip-inspection', label: 'Psg Spi Inspection Data', component: "PsgSpiInspection", permission: null, },
      { key: 'PsgSpiImageInspection-history', label: 'Psg Spi Image Inspection Data', component: "PsgSpiImageInspection", permission: null, },
      { key: 'Dataaoi-inspection', label: 'Psg Aoi Inspection Data', component: "PsgAoiInspection", permission: null, },
      { key: 'PsgAoiImageInspection-history', label: 'Psg Aoi Image Inspection Data', component: "PsgAoiImageInspection", permission: null, },
    ]
  },

  {
    key: 'chart-report',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <AssessmentOutlinedIcon style={{ fontSize: 25, color: '#e53935' }} />
    </span>, // Chart Report
    label: 'Chart Report',
    children: [
      { key: 'chart-qty', label: 'Biểu đồ sản lượng', component: "ChartQty", permission: null,},
      { key: 'chart-qty-customer', label: 'Biểu đồ sản lượng khách hàng', component: "ChartQtyCustomer", permission: null,},
      { key: 'agent-make-qr-code', label: 'Agent Make Qr Code', component: "AgentMakeQrCode", permission: null,},
    ]
  },
  {
    key: 'setting-label',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <FactoryIcon style={{ fontSize: 25, color: '#667eea' }} />
    </span>,
    label: 'Cấu hình Label',
    children: [
      { key: 'material-lable', label: 'Thiết kế Label', component: "MaterialLable", permission: null,},
      { key: 'warehouse', label: 'Quản lý Kho', component: "WarehouseManagement", permission: null,},
      { key: 'fwarehouse', label: 'Quản lý Kho', component: "FWareHouse", permission: null,},
      { key: 'user-defined-code', label: 'Quản lý Code User Defined', component: "UserDefinedCode", permission: null,},
      { key: 'viewer-emap', label: 'Viewer Emap', component: "ViewerEmap", permission: null,},
    ]
  },
   
  {
    key: 'Inquiry-report',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <PrecisionManufacturingIcon style={{ fontSize: 25, color: '#1890ff' }} />
    </span>,
    label: 'Inquiry Report',
    children: [
      { key: 'device-operation', label: 'REPORT DEVICE AND OPERATION INQUIRY', component: "DeviceOperationInquiry", permission: null, },    
      { key: 'movement-history', label: 'REPORT MOVEMENT HISTORY', component: "MovementHistory", permission: null, },
    ]
  },

  // {
  //   key: 'manage-operation',
  //   icon: <LineAxis />,
  //   label: 'Quản lý công đoạn',
  //   children: [
  //     { key: 'list-process', label: 'Danh sách công đoạn', component: "ManageOperation", permission: null, },
  //     { key: 'process-register', label: 'Đăng ký thông tin công đoạn', component: "ManageOperationDetails", permission: null, },
  //   ]
  // },
  // {
  //   key: 'manage-machine',
  //   icon: <OutboxOutlined />,
  //   label: 'Quản lý thiết bị',
  //   children: [
  //     { key: 'list-machine', label: 'Danh sách thiết bị', component: "ManageMachinePage", permission: null, },
  //     { key: 'machine-register', label: 'Đăng ký thiết bị', component: "ManageMachineDetails", permission: null, },
  //     { key: 'machine-event', label: 'Đăng ký sự kiện thiết bị' },
  //     { key: 'machine-event-setting', label: 'Cấu hình sự kiện thiết bị' },
  //   ]
  // },
  // {
  //   key: 'manage-accessory',
  //   icon: <OutboxOutlined />,
  //   label: 'Quản lý phụ kiện',
  //   children: [
  //     { key: 'list-accessory', label: 'Danh sách phụ kiện' },
  //     { key: 'accessory-register', label: 'Đăng ký phụ kiện' },
  //   ]
  // },
  // {
  //   key: 'manage-interlock',
  //   icon: <OutboxOutlined />,
  //   label: 'Quản lý Interlock',
  //   children: [
  //     { key: 'list-interlock', label: 'Danh sách Interlock' },
  //     { key: 'interlock-register', label: 'Đăng ký Interlock' },
  //   ]
  // },
  // {
  //   key: 'system',
  //   icon: <FactoryOutlined />,
  //   label: 'Hệ thống sản xuất',
  //   children: [
  //     { key: 'system-manuf-code', label: 'Đăng ký thông tin hệ thống', component: "ManageCodeSys", permission: null, },
  //     { key: 'system-manuf-param', label: 'Đăng ký bổ sung' },
  //   ]
  // },
  {
    key: 'program',
    icon: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30 }}>
      <SettingsSuggestOutlinedIcon style={{ fontSize: 25, color: '#607d8b' }} />
    </span>,
    label: 'Cấu hình hệ thống',
    children: [
      { key: 'system-menu', label: 'Cài đặt menu', component: "ManageCodeSys", permission: null, },    
      { key: 'manage-menu', label: 'Cài đặt menu', component: "ManageMenu", permission: null, },
      { key: 'system-user', label: 'Cài đặt tài khoản' },
      { key: 'setting-bobcat1', label: 'Cài đặt Bobcat1', component: "SettingBobcat1", permission: null, },
      { key: 'setting-jig', label: 'Quản lý Jig Info', component: "ManagerJig", permission: null, },
      { key: 'setting-qtime', label: 'Quản lý Qtime', component: "ManagerQtime", permission: null, },
      { key: 'yield-manager', label: 'Quản lý Yield', component: "YieldManager", permission: null, },
      { key: 'yield-manager2', label: 'Quản lý Yield2', component: "YieldManager2", permission: null, },
    ]
  }
];

// Hàm lọc menu theo quyền (danh sách key)
export function filterMenuByPermission(items, allowedKeys) {
  return items
    .filter(item => allowedKeys.includes(item.key))
    .map(item => ({
      ...item,
      children: item.children ? filterMenuByPermission(item.children, allowedKeys) : undefined
    }));
}

export default menuItems;
