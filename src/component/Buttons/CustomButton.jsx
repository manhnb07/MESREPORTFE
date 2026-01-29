import React from 'react';

const CustomButton = ({
  children,
  onClick,
  disabled = false,
  loading = false,
  variant = 'primary', // primary, secondary, success, warning, danger, info
  size = 'small', // small, medium, large
  icon,
  className = '',
  style = {}
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
          color: 'white',
          border: 'none'
        };
      case 'secondary':
        return {
          background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
          color: 'white',
          border: 'none'
        };
      case 'success':
        return {
          background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          color: 'white',
          border: 'none'
        };
      case 'warning':
        return {
          background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
          color: 'white',
          border: 'none'
        };
      case 'danger':
        return {
          background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
          color: 'white',
          border: 'none'
        };
      case 'info':
        return {
          background: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
          color: 'white',
          border: 'none'
        };
      case 'purple':
        return {
          background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
          color: 'white',
          border: 'none'
        };
      case 'ocean':
        return {
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          color: 'white',
          border: 'none'
        };
      case 'sunset':
        return {
          background: 'linear-gradient(135deg, #dc2626 0%, #f59e0b 100%)',
          color: 'white',
          border: 'none'
        };
      case 'forest':
        return {
          background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          color: 'white',
          border: 'none'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
          color: 'white',
          border: 'none'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          padding: '4px 10px',
          height: '28px',
          fontSize: '12px'
        };
      case 'medium':
        return {
          padding: '6px 12px',
          height: '32px',
          fontSize: '14px'
        };
      case 'large':
        return {
          padding: '8px 16px',
          height: '36px',
          fontSize: '16px'
        };
      default:
        return {
          padding: '4px 10px',
          height: '28px',
          fontSize: '12px'
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`flex items-center gap-1 rounded font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${className}`}
      style={{
        ...variantStyles,
        ...sizeStyles,
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.6 : 1,
        ...style
      }}
    >
      {loading && (
        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
      )}
      {icon && !loading && icon}
      <span>{children}</span>
    </button>
  );
};

export default CustomButton; 