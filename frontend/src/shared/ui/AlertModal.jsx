

//             حسناً

import React, { useEffect } from 'react';
import styles from '../../styles/ProfileSettings.module.css';
import { FaCheckCircle, FaTimesCircle, FaExclamationTriangle } from 'react-icons/fa';

const AlertModal = ({ message, type = 'success', onClose, autoClose = 3000 }) => {
  useEffect(() => {
    if (message && autoClose > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, autoClose);
      return () => clearTimeout(timer);
    }
  }, [message, autoClose, onClose]);

  if (!message) return null;

  const icons = {
    success: <FaCheckCircle className="text-success" size={20} />,
    error: <FaTimesCircle className="text-danger" size={20} />,
    warning: <FaExclamationTriangle className="text-warning" size={20} />,
  };

  const alertClasses = {
    success: 'alert-success',
    error: 'alert-danger',
    warning: 'alert-warning',
  };

  return (
    <div className={`alert ${alertClasses[type] || 'alert-info'} d-flex align-items-center gap-2`}>
      {icons[type] || icons.success}
      <span>{message}</span>
      <button
        type="button"
        className="btn-close ms-auto"
        onClick={onClose}
        aria-label="Close"
      ></button>
    </div>
  );
};

export default AlertModal;