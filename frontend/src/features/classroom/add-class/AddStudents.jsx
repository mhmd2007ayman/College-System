import React, { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AddStudents({ emails, onChange }) {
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

  // Enter يضيف الطالب بدل ما يعمل submit للفورم
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="class-form">
      <h4 className="fw-bold mb-4" style={{ color: 'var(--btu-deep)' }}>📚 إضافة طلاب</h4>

      <div className="row g-3 mb-2">
        <div className="col-md-8">
          <label className="form-label">إضافة طلاب (بالبريد)</label>
          <input
            type="email"
            className="form-control"
            placeholder="example@student.btu.edu.eg"
            value={inputEmail}
            onChange={(e) => setInputEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <div className="col-md-4 d-flex align-items-end">
          <button type="button" className="btn-gold w-100" onClick={handleAdd}>
            إضافة طالب
          </button>
        </div>
      </div>
      {localError && <div className="text-danger small mb-3">{localError}</div>}

      <div className="students-list mt-3">
        {emails.map((email) => (
          <div key={email} className="student-item">
            <div className="student-avatar">👤</div>
            <div className="flex-grow-1">
              <p className="fw-bold mb-0">{email}</p>
            </div>
            <button
              type="button"
              className="btn-outline-gold btn-sm"
              onClick={() => handleRemove(email)}
            >
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AddStudents;