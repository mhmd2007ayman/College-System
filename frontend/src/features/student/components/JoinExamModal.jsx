import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';

const JoinExamModal = ({ show, onClose, onJoinSuccess }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const getContainer = () => {
    let container = document.getElementById('student-modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'student-modal-container';
      document.body.appendChild(container);
    }
    return container;
  };

  const handleJoin = () => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError('الرجاء إدخال كود الامتحان');
      return;
    }
    setError('');
    setCode('');
    onJoinSuccess?.(clean);
    onClose();
    navigate(`/Exam/${encodeURIComponent(clean)}`);
  };

  if (!show) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h4>📋 دخول امتحان بكود</h4>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <label>كود الامتحان</label>
          <input
            type="text"
            className="form-control"
            placeholder="مثال: AB12CD34"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            maxLength={12}
            autoFocus
          />
          {error && <div className="text-danger mt-2 small">{error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>إلغاء</button>
          <button className="btn-primary" onClick={handleJoin}>دخول</button>
        </div>
      </div>
    </div>,
    getContainer()
  );
};

export default JoinExamModal;