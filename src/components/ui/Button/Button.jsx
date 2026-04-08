import React from 'react';
import './Button.css';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // primary, secondary, danger, success, warning, outline
  size = 'md', // sm, md, lg
  disabled = false,
  className = '',
  icon = null,
  fullWidth = false,
  loading = false
}) => {
  const btnClass = `tm-btn tm-btn-${variant} tm-btn-${size} ${fullWidth ? 'tm-btn-full' : ''} ${className}`;

  return (
    <button
      type={type}
      className={btnClass}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <span className="tm-btn-spinner"></span>}
      {icon && !loading && <span className="tm-btn-icon">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;