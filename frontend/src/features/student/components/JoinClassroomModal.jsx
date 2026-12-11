import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { joinClassroom } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import { toast } from 'react-toastify';
import { FaTimes, FaSpinner } from 'react-icons/fa';

const JoinClassroomModal = ({ show, onClose, onJoinSuccess }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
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

  const handleJoin = async () => {
    if (!code.trim()) {
      setError('الرجاء إدخال كود الفصل');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await joinClassroom(code.trim());
      toast.success('✅ تم الانضمام إلى الفصل بنجاح');
      const classroom = data.classroom;
      onClose();
      if (onJoinSuccess) onJoinSuccess(classroom);
      navigate(`/classroom/${classroom.id}`);
      setCode('');
    } catch (err) {
      const errorMessage = getApiError(err, 'حدث خطأ أثناء الانضمام');
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h4>🔑 انضمام إلى فصل جديد</h4>
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <label>كود الفصل</label>
          <input
            type="text"
            className="form-control"
            placeholder="مثال: ABC123XY"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
            disabled={loading}
          />
          {error && <div className="text-danger mt-2 small">{error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
            إلغاء
          </button>
          <button className="btn btn-primary" onClick={handleJoin} disabled={loading}>
            {loading ? <FaSpinner className="spinner" /> : 'انضمام'}
          </button>
        </div>
      </div>
    </div>,
    getContainer()
  );
};

export default JoinClassroomModal;