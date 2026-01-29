import React, { lazy, useEffect, useRef, useState } from 'react';

// project import
import {
  BrowserRouter as Router,
  useNavigate,
  useLocation,
  Routes,
  Route,
} from 'react-router-dom'
import { Layout } from 'antd'
const { Content } = Layout
import { Suspense } from 'react';

import Sidebar from 'layout/MainLayout/Sidebar';
import Header from 'layout/MainLayout/Header';
import { useDispatch, useSelector } from 'react-redux';
import ProfileSection from 'layout/MainLayout/Header/ProfileSection';
import Spinner from 'component/Loader/load';
import AuthLogin from 'views/Login/AuthLogin';
const DynamicTabContent = lazy(() => import('layout/MainLayout/DynamicTabs'));



// ==============================|| MAIN ROUTES ||============================== //

const MainRoutes = () => {

  const controllers = useRef({})

  const navigate = useNavigate()
  const location = useLocation()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [menuTransForm, setMenuTransForm] = useState([])
  const [rootMenuItems, setRootMenuItems] = useState([])
  const [errorMenu, setErrorMenu] = useState(false)
  const [userPermissions, setUserPermissions] = useState([])
  const rolesMenu = localStorage.getItem('roles_menu')
  const [keyLanguage, setKeyLanguage] = useState(null)
  // const [collapsed, setCollapsed] = useState(() => {
  //   const savedState = localStorage.getItem('COLLAPSED_STATE')
  //   return savedState ? JSON.parse(savedState) : false
  // })

  const [drawerOpen, setDrawerOpen] = useState(() => {
    // Lấy trạng thái sidebar từ localStorage, mặc định là true (mở rộng)
    const savedState = localStorage.getItem('SIDEBAR_STATE');
    return savedState ? JSON.parse(savedState) : true;
  });

  // Kiểm tra kích thước màn hình
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Tự động đóng sidebar trên mobile
  useEffect(() => {
    if (isMobile) {
      setDrawerOpen(false);
      localStorage.setItem('SIDEBAR_STATE', JSON.stringify(false));
    }
  }, [isMobile]);

  const handleDrawerToggle = () => {
    const newState = !drawerOpen;
    setDrawerOpen(newState);
    // Lưu trạng thái vào localStorage
    localStorage.setItem('SIDEBAR_STATE', JSON.stringify(newState));
  };

  const dispatch = useDispatch();
  const tabList = useSelector((state) => state.tab.tabList);
  const activeTabKey = useSelector((state) => state.tab.activeTabKey);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlTab = searchParams.get("tab");

    if (urlTab && tabList.some((tab) => tab.key === urlTab)) {
      dispatch(setActiveTab(urlTab));
    }
  }, [location.search, tabList, dispatch]);

  // Sync URL with active tab
  useEffect(() => {
    if (isLoggedIn && activeTabKey) {
      navigate(`/${activeTabKey}`, { replace: true });
    }
  }, [activeTabKey, isLoggedIn, navigate]);

  const sidebarWidth = isMobile ? (drawerOpen ? 260 : 0) : (drawerOpen ? 260 : 80);

  if (!isLoggedIn) {
    return <AuthLogin setIsLoggedIn= {setIsLoggedIn} />;
  }

  return (
    <Layout className="h-screen w-full overflow-hidden">
      <div className="fixed top-0 left-0 right-0 z-[1001] bg-white">
        <Header
          drawerOpen={drawerOpen}
          drawerToggle={handleDrawerToggle}
        />
      </div>

      {/* Mobile overlay */}
      {isMobile && drawerOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[999]"
          onClick={() => {
            setDrawerOpen(false);
            localStorage.setItem('SIDEBAR_STATE', JSON.stringify(false));
          }}
        />
      )}

      <div
        className={`fixed bottom-0 z-[1000] border-r bg-white transition-all duration-300 ${
          isMobile && !drawerOpen ? 'transform -translate-x-full' : ''
        }`}
        style={{ width: sidebarWidth }}
      >
        <Sidebar
          drawerOpen={drawerOpen}
          drawerToggle={handleDrawerToggle}
          sidebarWidth={sidebarWidth}
        />
        <div>
          <ProfileSection />
        </div>
      </div>

      <div
        className={`mt-4 w-full h-screen overflow-y-auto bg-slate-100 transition-all duration-300 ${
          isMobile ? '' : ''
        }`}
        style={{ marginLeft: isMobile ? 0 : sidebarWidth }}
      >
        <Content className=" min-h-full">
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route path="/*" element={<DynamicTabContent />} />
            </Routes>
          </Suspense>
        </Content>
      </div>
    </Layout>
  );
};

export default MainRoutes;
