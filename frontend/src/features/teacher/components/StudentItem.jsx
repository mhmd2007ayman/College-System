// components/StudentItem.jsx
import React from 'react';

const StudentItem = ({ student }) => {
  const getStatusBadge = (status) => {
    if (status === 'active') {
      return <span className="badge bg-success text-white">نشط</span>;
    }
    return <span className="badge bg-warning text-dark">متأخر</span>;
  };

  return (
    <div className="student-item">
      <div className="student-avatar-small">{student.avatar}</div>
      <div className="flex-grow-1">
        <div className="d-flex justify-content-between">
          <div>
            <p className="fw-bold mb-0">{student.name}</p>
            <small className="text-secondary">{student.course} - {student.level}</small>
          </div>
          <div>
            {getStatusBadge(student.status)}
            <a href="#" className="btn-outline-gold btn-sm me-2">ملف</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentItem;