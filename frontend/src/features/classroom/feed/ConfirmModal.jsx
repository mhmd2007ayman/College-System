// src/components/ConfirmModal.jsx
import React from 'react';
import { FaTimes, FaTrashAlt } from 'react-icons/fa';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="confirm-modal-overlay" onClick={onCancel}>
      <div className="confirm-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal-header">
          <div className="confirm-modal-title">
            <FaTrashAlt className="confirm-icon" />
            <span>{title || 'تأكيد الحذف'}</span>
          </div>
          <button className="confirm-modal-close" onClick={onCancel}>
            <FaTimes />
          </button>
        </div>
        <div className="confirm-modal-body">
          <p>{message || 'هل أنت متأكد من حذف هذا العنصر؟'}</p>
        </div>
        <div className="confirm-modal-footer">
          <button className="confirm-btn-cancel" onClick={onCancel}>
            إلغاء
          </button>
          <button className="confirm-btn-delete" onClick={onConfirm}>
            حذف
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;