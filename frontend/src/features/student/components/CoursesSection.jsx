// components/CoursesSection.jsx
// src/PagesSections/HomeStudent/CoursesSection.jsx
// src/PagesSections/HomeStudent/CoursesSection.jsx
import React, { useState, useEffect } from 'react';
import { listUpcomingAssignments } from '../../../api/services/student';
import CourseCard from './CourseCard';
import { toast } from 'react-toastify';

function CoursesSection() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setAssignments(await listUpcomingAssignments());
      } catch (error) {
        console.error(error);
        toast.error('حدث خطأ في تحميل الواجبات');
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  if (loading) return <div className="text-center py-4">جاري تحميل الواجبات...</div>;
  if (assignments.length === 0) {
    return (
      <div className="mt-4">
        <h3 className="fw-bold fs-5 mb-3">📄 الواجبات الدراسية</h3>
        <div className="alert alert-info">لا توجد واجبات حالياً.</div>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h3 className="fw-bold fs-5 mb-3">📄 الواجبات الدراسية القادمة</h3>
      <div className="row g-3">
        {assignments.map(assignment => (
          <div className="col-md-6 col-lg-4" key={assignment.id}>
            <CourseCard assignment={assignment} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CoursesSection;