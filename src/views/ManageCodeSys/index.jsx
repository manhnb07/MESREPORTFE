import React, { useEffect, useState } from 'react';
import PermissionForm from '../Login/PermissionForm';
import Register from '../Login/Register';

const ManageCodeSys = () => {
  const [showPermission, setShowPermission] = useState(false);
  useEffect(() => {
    const username = JSON.parse(localStorage.getItem('username'));
    if (username === 'admin') setShowPermission(true);
  }, []);

  return (
    <div
      style={{
        minHeight: '95vh',
        width: 'auto',
        display: 'flex',
        alignItems: 'center',
        // justifyContent: 'center',
        background: 'linear-gradient(135deg, #e0e7ef 0%, #fafdff 100%)',
        padding: 0,
      }}
    >
      {showPermission && (
        <div
          style={{
            width: '100%',
            maxWidth: 1820,
            minWidth: 320,
            borderRadius: 24,
            boxShadow: '0 8px 32px #1677ff22',
            background: 'rgba(255,255,255,0.95)',
            padding: 5,
            margin: 10,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            minHeight: 'auto',
            transition: 'all 0.3s',
            gap: 32,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 2, minWidth: 320 }}>
            <PermissionForm />
          </div>
          <div style={{ flex: 1, minWidth: 340, maxWidth: 500 }}>
            <Register />
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCodeSys;
