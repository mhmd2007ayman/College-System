// components/StudentsSection.jsx
import React from 'react';
import StudentItem from './StudentItem';

const StudentsSection = ({ students }) => {
  return (
    <div className="container my-4" id="students">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="section-title">👥 إدارة الطلاب</h2>
        <a href="#" className="btn-gold">+ إضافة طالب</a>
      </div>

      {/* شريط البحث */}
      <div className="bg-white rounded-5 p-2 mb-4 d-flex">
        <input type="text" className="form-control border-0" placeholder="🔍 بحث عن طالب..." readOnly />
      </div>

      {/* قائمة الطلاب */}
      <div className="bg-white rounded-4 p-3">
        {students.map((student) => (
          <StudentItem key={student.id} student={student} />
        ))}
      </div>
    </div>
  );
};

export default StudentsSection;