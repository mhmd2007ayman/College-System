import React, { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AssistantTeachers({ emails, onChange }) {
  const [inputEmail, setInputEmail] = useState('');
  const [localError, setLocalError] = useState('');

  const handleAdd = () => {
    const email = inputEmail.trim().toLowerCase();
    if (!email) return;

    if (!EMAIL_RE.test(email)) {
      setLocalError('صيغة البريد غير صحيحة');
      return;
    }
    if (emails.includes(email)) {
      setLocalError('هذا البريد مضاف بالفعل');
      return;
    }

    setLocalError('');
    onChange([...emails, email]);
    setInputEmail('');
  };

  const handleRemove = (emailToRemove) => {
    onChange(emails.filter((email) => email !== emailToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="class-form">
      <h4 className="fw-bold mb-4" style={{ color: 'var(--btu-deep)' }}>👥 معلمون مساعدون</h4>

      <div className="mb-2">
        <label className="form-label">إضافة معلم مساعد (البريد الإلكتروني)</label>
        <div className="d-flex gap-2">
          <input
            type="email"
            className="form-control"
            placeholder="example@btu.edu.eg"
            value={inputEmail}
            onChange={(e) => setInputEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button type="button" className="btn-gold" onClick={handleAdd}>
            إضافة
          </button>
        </div>
      </div>
      {localError && <div className="text-danger small mb-2">{localError}</div>}

      <div className="students-list mt-3">
        {emails.map((email) => (
          <div key={email} className="student-item">
            <div className="student-avatar">👤</div>
            <div className="flex-grow-1">
              <p className="fw-bold mb-0">{email}</p>
            </div>
            <button
              type="button"
              className="btn-delete btn-sm"
              onClick={() => handleRemove(email)}
            >
              إزالة
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AssistantTeachers;