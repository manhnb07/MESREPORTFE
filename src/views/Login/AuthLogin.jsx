import React, { useState, useEffect } from 'react';
import { Form, Input, Button, message } from 'antd';
import { EyeInvisibleOutlined, EyeTwoTone, UserOutlined, LockOutlined } from '@ant-design/icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import { addTab, setActiveTab } from 'store/tabsReducer';
import { AuthLoginService } from 'services/Auth/GetTokenService';
import Cookies from 'js-cookie';
import { GetUserService } from 'services/Auth/GetUserService';
import { HOST_API_SERVER } from 'services/config';

const AuthLogin = ({ setIsLoggedIn, ...rest }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  // Kiểm tra trạng thái đăng nhập khi component mount
  useEffect(() => {
    const checkLoginStatus = () => {
      const loginTime = localStorage.getItem('loginTime');
      const currentTime = new Date().getTime();
      
      // Kiểm tra nếu có thời gian đăng nhập và chưa hết hạn (1 giờ)
      if (loginTime && (currentTime - parseInt(loginTime)) < 7200000) {
        const username = localStorage.getItem('username');
        const role = localStorage.getItem('role');
        const menu = localStorage.getItem('menu');
        
        if (username && role && menu) {
          setIsLoggedIn(true);
          dispatch(addTab({
            key: "home",
            label: "Trang chủ",
            component: "DashboardDefault",
            permission: null,
          }));
          dispatch(setActiveTab('home'));
        }
      } else {
        // Xóa thông tin đăng nhập nếu đã hết hạn
        localStorage.removeItem('loginTime');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        localStorage.removeItem('menu');
        Cookies.remove('token');
      }
    };

    checkLoginStatus();
  }, [dispatch, setIsLoggedIn]);

  const handleLoginSuccess = () => {
    // Lưu thời gian đăng nhập
    localStorage.setItem('loginTime', new Date().getTime().toString());
    
    // Đảm bảo sidebar mở rộng khi đăng nhập
    localStorage.setItem('SIDEBAR_STATE', JSON.stringify(true));
    
    setTimeout(() => {
      setIsLoggedIn(true);
      dispatch(addTab({
        key: "home",
        label: "Trang chủ",
        component: "DashboardDefault",
        permission: null,
      }));
      dispatch(setActiveTab('home'));
    }, 1500);
  };

  const onSubmit = async (values, { setSubmitting }) => {
    setLoading(true);
    setError('');
    try {
      // Đăng nhập động qua API /api/login
      const res = await fetch(`${HOST_API_SERVER}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: values.username, password: values.password })
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.detail || 'Đăng nhập thất bại!');
        message.error(err.detail || 'Đăng nhập thất bại!');
        setLoading(false);
        setSubmitting(false);
        return;
      }
      const data = await res.json();
      localStorage.setItem('username', JSON.stringify(data.username));
      localStorage.setItem('role', JSON.stringify(data.role));
      // Lấy quyền menu từ permissions API
      const permsRes = await fetch(`${HOST_API_SERVER}/api/permissions`);
      const perms = await permsRes.json();
      localStorage.setItem('menu', JSON.stringify(perms[data.username] || []));
      // Lưu token nếu muốn dùng cho các API khác
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      message.success('Đăng nhập thành công!');
      handleLoginSuccess();
    } catch (error) {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!');
      message.error('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!');
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      {/* Left side - Factory Image */}
      <div className="hidden lg:block lg:w-7/9 relative">
        <img 
          src="/images/factory-bg.jpg" 
          alt="Factory" 
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ filter: 'brightness(0.9)' }}
        />
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-xl">
          {/* Header */}
          <div className="text-center mb-8">
            <img 
              src="/images/ItmLogo.png" 
              alt="logo" 
              className="w-100 h-15 mx-auto mb-6"
            />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Đăng nhập hệ thống
            </h2>
            <p className="text-gray-600">
              Công ty TNHH ITM Semiconductor Việt Nam
            </p>
          </div>

          {/* Login Form */}
          <Formik
            initialValues={{
              username: '',
              password: '',
            }}
            validationSchema={Yup.object().shape({
              username: Yup.string().required('Vui lòng nhập tên đăng nhập'),
              password: Yup.string().required('Vui lòng nhập mật khẩu')
            })}
            onSubmit={onSubmit}
          >
            {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
              <Form layout="vertical" onFinish={handleSubmit} className="space-y-4">
                <Form.Item
                  label={<span className="text-gray-700 font-medium">Tên đăng nhập</span>}
                  validateStatus={touched.username && errors.username ? 'error' : ''}
                  help={touched.username && errors.username}
                >
                  <Input
                    name="username"
                    placeholder="Nhập tên đăng nhập của bạn"
                    prefix={<UserOutlined className="text-gray-400" />}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.username}
                    size="large"
                    className="h-12 rounded-lg border-gray-300 hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </Form.Item>

                <Form.Item
                  label={<span className="text-gray-700 font-medium">Mật khẩu</span>}
                  validateStatus={touched.password && errors.password ? 'error' : ''}
                  help={touched.password && errors.password}
                >
                  <Input.Password
                    name="password"
                    placeholder="Nhập mật khẩu của bạn"
                    prefix={<LockOutlined className="text-gray-400" />}
                    iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.password}
                    size="large"
                    className="h-12 rounded-lg border-gray-300 hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </Form.Item>

                {error && (
                  <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm text-center border border-red-200">
                    {error}
                  </div>
                )}

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    size="large"
                    // loading={loading}
                    className="h-12 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                  </Button>
                </Form.Item>
              </Form>
            )}
          </Formik>

          {/* Footer */}
          <div className="text-center mt-8 text-gray-500 text-sm border-t pt-6">
            © 2025 ITM Semiconductor MES System
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLogin;
