import React, { useState, useEffect } from 'react';
import { listJoinedClassrooms, listUpcomingAssignments, loadStudentExams, percentOf } from '../../../api/services/student';
import StudentHeader from '../components/StudentHeader';
import DashboardCard from '../components/DashboardCard';
import CoursesSection from '../components/CoursesSection';
import ExamsSection from '../components/ExamsSection';
import JoinClassroomModal from '../components/JoinClassroomModal';
import JoinExamModal from '../components/JoinExamModal';
import '../../../styles/HomeStudent/HomeStudent.css';
import { toast } from 'react-toastify';

function HomeStudents() {
  const [stats, setStats] = useState({
    completedExams: 0, upcomingExams: 0, joinedClassrooms: 0, averageGrade: 0, upcomingAssignments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showJoinClassroomModal, setShowJoinClassroomModal] = useState(false);
  const [showJoinExamModal, setShowJoinExamModal] = useState(false);

  const fetchStats = async () => {
    try {
      const [classrooms, assignments, exams] = await Promise.all([
        listJoinedClassrooms(),
        listUpcomingAssignments(),
        loadStudentExams(),
      ]);

      const done = exams.past;
      const average = done.length
        ? Math.round(done.reduce((sum, a) => sum + percentOf(a), 0) / done.length)
        : 0;

      setStats({
        completedExams: done.length,
        upcomingExams: exams.available.length,
        joinedClassrooms: classrooms.length,
        averageGrade: average,
        upcomingAssignments: assignments.length,
      });
    } catch (error) {
      console.error(error);
      toast.error('حدث خطأ في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  const dashboardCards = [
    { title: 'الامتحانات المؤداة', value: stats.completedExams, description: 'عدد الامتحانات التي سلّمتها', icon: '📊', color: 'success' },
    { title: 'امتحانات متاحة', value: stats.upcomingExams, description: 'مفتوحة الآن أو قادمة', icon: '⏳', color: 'warning' },
    { title: 'واجبات قادمة', value: stats.upcomingAssignments, description: 'واجبات لم تسلم بعد', icon: '📄', color: 'info' },
    { title: 'الفصول المنضم إليها', value: stats.joinedClassrooms, description: 'فصول دراسية نشطة', icon: '🏫', color: 'primary' },
    { title: 'المعدل التراكمي', value: `${stats.averageGrade}%`, description: 'متوسط درجاتك', icon: '⭐', color: 'gold' },
  ];

  return (
    <div className="home-student-page">
      <StudentHeader />
      <div className="container my-4" id="dashboard">
        <h2 className="section-title">لوحة الطالب</h2>

        <div className="row g-3 mb-4">
          {dashboardCards.map((card) => (
            <div className="col-md-2 col-sm-4 col-6" key={card.title}>
              <div className={`stat-card-dynamic ${card.color}`}>
                <div className="stat-icon">{card.icon}</div>
                <div className="stat-number">{loading ? '...' : card.value}</div>
                <div className="stat-title">{card.title}</div>
                <div className="stat-desc">{card.description}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <DashboardCard
              title="الامتحانات"
              description="الامتحانات الإلكترونية والنتائج"
              target="/my-exams"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></svg>}
            />
          </div>
          <div className="col-md-6">
            <DashboardCard
              title="الفصل الدراسي"
              description="الواجبات والملفات الدراسية"
              target="/myClass"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>}
            />
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-6">
            <button className="btn-gold w-100" onClick={() => setShowJoinClassroomModal(true)}>
              <i className="fas fa-door-open"></i> انضم لفصل بكود
            </button>
          </div>
          <div className="col-6">
            <button className="btn-gold w-100" onClick={() => setShowJoinExamModal(true)}>
              <i className="fas fa-qrcode"></i> دخول امتحان بكود
            </button>
          </div>
        </div>

        <ExamsSection />
        <CoursesSection />
      </div>

      <div id="student-modal-container"></div>

      <JoinClassroomModal
        show={showJoinClassroomModal}
        onClose={() => setShowJoinClassroomModal(false)}
        onJoinSuccess={() => fetchStats()}
      />
      <JoinExamModal
        show={showJoinExamModal}
        onClose={() => setShowJoinExamModal(false)}
      />
    </div>
  );
}

export default HomeStudents;