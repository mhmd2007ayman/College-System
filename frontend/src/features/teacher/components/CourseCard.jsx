
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaCogs, FaFileAlt } from 'react-icons/fa';
import { downloadFile } from '../../../api/services/files';

const CourseCard = ({ course, loading }) => {
  const navigate = useNavigate();
  
  if (loading) return <div className="text-center p-5">جاري التحميل...</div>;
  if (!course) return <div className="text-center text-secondary p-5">لا توجد بيانات للواجب.</div>;

  const handleManage = () => {
    // ✅ الانتقال لتاب الواجبات + فتح الواجب مباشرة
    navigate('/Doctor', {
      replace: false,
      state: {
        activeSection: 'Assignments',
        selectedAssignmentCode: course.code
      }
    });
  };

  return (
    <div className="assignments-list p-3">
      <div className="course-card">
        <div className="course-header">
          <h4 className="fw-bold">{course.title}</h4>
          <span className="course-code">{course.code}</span>
        </div>
        <p className="text-secondary">منشور في {course.publications_count || 0} فصل</p>
        <div className="d-flex justify-content-between align-items-center mt-3">
          {course.file ? (
            <button className="btn-outline-gold" onClick={() => downloadFile(course.file.id, course.file.original_name)}>
              <FaFileAlt /> عرض الواجب
            </button>
          ) : <span className="text-muted">بدون ملف</span>}
          
          {/* ✅ زر الإدارة المتصل */}
          <button className="btn-gold" onClick={handleManage}>
            <FaCogs /> إدارة
          </button>
        </div>
      </div>
    </div> 
  );
};

export default CourseCard;