// src/Pages/HomeTeacher/HomeTeacher.jsx
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TeacherHeader from '../components/TeacherHeader';
import NavLinks from '../components/NavLinks';
import StatsGrid from '../components/StatsGrid';
import CourseCard from '../components/CourseCard';
import ExamsSection from '../components/ExamsSection';
import ClassroomSection from '../components/ClassroomSection';
import StudentsSection from '../components/StudentsSection';
import ReportsSection from '../components/ReportsSection';
import LibraryPage from '../../library/LibraryPage';
import AssignmentsManager from '../../assignments/AssignmentsManager';
import "../../../styles/HomeTeacher/HomeTeacher.css";
import api from '../../../api/axios';
import { listClassrooms } from '../../../api/services/classrooms';
import { listMyAssignments } from '../../../api/services/assignments';
import { getApiError } from '../../../api/errors';
 
const HomeTeacher = () => {
  const location = useLocation();
 
  const [activeSection, setActiveSection] = useState(() => {
    return location.state?.activeSection || 'dashboard';
  });
 
  const [selectedAssignmentCode, setSelectedAssignmentCode] = useState(() => {
    return location.state?.selectedAssignmentCode || null;
  });
 
  const [Assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState([]);
 
  const getData = async () => {
    try {
      // مفيش endpoint للإحصائيات في الباك، فبنحسبها من القوائم الموجودة
      const [classes, assignments, exams] = await Promise.all([
        listClassrooms(),
        listMyAssignments(),
        api.get('/manager/exams').then((r) => r.data),
      ]);
      const me = JSON.parse(localStorage.getItem('user') || 'null');
      setData([
        { id: 1, number: classes.filter((c) => c.owner_id === me?.id).length, label: 'عدد الفصول' },
        { id: 2, number: assignments.total ?? assignments.data?.length ?? 0, label: 'عدد الواجبات' },
        { id: 4, number: exams.total ?? exams.data?.length ?? 0, label: 'جميع الامتحانات' },
      ]);
    } catch (err) {
      console.error(err);
    }
  };
 
  useEffect(() => {
    getData();
  }, []);
 
  const fetchAssignments = async () => {
    setLoading(true);
    setError('');
    try {
      const page = await listMyAssignments();
      setAssignments(page.data || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    fetchAssignments();
  }, []);
 
  // ✅ استقبال activeSection من navigation state (مثلاً من ExamResultsPage)
  useEffect(() => {
    if (location.state?.activeSection) {
      setActiveSection(location.state.activeSection);
    }
    if (location.state?.selectedAssignmentCode) {
      setSelectedAssignmentCode(location.state.selectedAssignmentCode);
    }
    // ✅ مسح الـ state بعد الاستخدام
    if (location.state) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);
 
  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <>
            <StatsGrid stats={data} />
            <h2 className="section-title">المقررات النشطة</h2>
            <div className="row g-4">
              {Assignments.map((assignment) => (
                <div key={assignment.id} className="col-md-6">
                  <CourseCard course={assignment} loading={loading} />
                </div>
              ))}
            </div>
          </>
        );
      case 'exams':
        return <ExamsSection courses={[]} levels={[]} />;
      case 'classroom':
        return <ClassroomSection />;
      case 'students':
        return <StudentsSection />;
      case 'reports':
        return <ReportsSection />;
      case 'Assignments':
        return (
          <AssignmentsManager
            assignments={Assignments}
            loading={loading}
            onRefresh={fetchAssignments}
          />
        );
      case 'library':
        return <LibraryPage />;
      default:
        return null;
    }
  };
 
  return (
    <div className="home-teacher-page">
      <TeacherHeader />
      <NavLinks
        activeLink={activeSection}
        onLinkClick={(section) => {
          setActiveSection(section);
          setSelectedAssignmentCode(null);
        }}
      />
      <div className="container my-4" id={activeSection}>
        {renderSection()}
      </div>
    </div>
  );
};
 
export default HomeTeacher;