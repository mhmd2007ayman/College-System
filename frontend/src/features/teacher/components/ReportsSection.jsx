// components/ReportsSection.jsx
import React from 'react';

const ReportsSection = ({ reports }) => {
  return (
    <div className="container my-4" id="reports">
      <h2 className="section-title">📊 التقارير والإحصائيات</h2>
      
      <div className="row g-4">
        <div className="col-md-6">
          <div className="bg-white rounded-4 p-4 shadow-sm">
            <h5 className="fw-bold mb-3">{reports.courseProgress.title}</h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between">
                <span>متوسط الدرجات</span>
                <span className="fw-bold">{reports.courseProgress.averageScore}</span>
              </div>
              <div className="progress mt-1">
                <div className="progress-bar" style={{ width: `${reports.courseProgress.averageScorePercent}%`, background: 'var(--btu-gold)' }}></div>
              </div>
            </div>
            <div className="mb-3">
              <div className="d-flex justify-content-between">
                <span>نسبة إتمام المهام</span>
                <span className="fw-bold">{reports.courseProgress.tasksCompletion}</span>
              </div>
              <div className="progress mt-1">
                <div className="progress-bar" style={{ width: `${reports.courseProgress.tasksCompletionPercent}%`, background: 'var(--btu-deep)' }}></div>
              </div>
            </div>
            <a href="#" className="btn-gold btn-sm mt-3">تقرير كامل</a>
          </div>
        </div>

        <div className="col-md-6">
          <div className="bg-white rounded-4 p-4 shadow-sm">
            <h5 className="fw-bold mb-3">إحصائيات الامتحانات</h5>
            <p>امتحان منتصف الفصل: معدل النجاح {reports.examStats.midtermPassRate}</p>
            <p>الامتحان الأسبوعي: متوسط الدرجات {reports.examStats.weeklyAverage}</p>
            <p>المشاريع المسلمة: {reports.examStats.projectsSubmitted}</p>
            <a href="#" className="btn-gold btn-sm mt-3">تحليل متقدم</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsSection;