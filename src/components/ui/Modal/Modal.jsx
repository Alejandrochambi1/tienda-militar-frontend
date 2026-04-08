import React, { useEffect } from 'react';
import './Modal.css';

const Modal = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="tm-modal-overlay" onClick={onClose} onKeyDown={handleKeyDown}>
      <div className={`tm-modal-content tm-modal-${size}`} onClick={e => e.stopPropagation()}>
        <div className="tm-modal-header">
          <h2>{title}</h2>
          <button className="tm-modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="tm-modal-body">
          {children}
        </div>
        {footer && (
          <div className="tm-modal-footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;