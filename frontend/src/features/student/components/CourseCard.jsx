// components/CourseCard.jsx
// src/PagesSections/HomeStudent/CourseCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

function CourseCard({ assignment }) {
  const dueDate = assignment.due_date ? new Date(assignment.due_date).toLocaleDateString('ar-EG') : 'غير محدد';

  return (
    <div className="assignment-card">
      <div className="assignment-card-icon">📄</div>
      <div className="assignment-card-content">
        <h4 className="assignment-title">{assignment.title}</h4>
        <p className="assignment-description">
          {assignment.description ? assignment.description.substring(0, 80) : 'لا يوجد وصف'}
          {assignment.description?.length > 80 && '...'}
        </p>
        <div className="assignment-meta">
          <span><i className="fas fa-calendar-alt"></i> آخر موعد: {dueDate}</span>
        </div>
        <Link to={`/assignment/${assignment.id}`} className="assignment-link">
          تسليم الواجب
        </Link>
      </div>
    </div>
  );
}

export default CourseCard;