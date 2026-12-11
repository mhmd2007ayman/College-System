import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loadStudentExams, percentOf, PASS_PERCENT } from '../../../api/services/student';

const fmt = (d) => (d ? new Date(d).toLocaleString('ar-EG') : '—');

const ExamsSection = () => {
  const [available, setAvailable] = useState([]);
  const [past, setPast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await loadStudentExams();
        setAvailable(data.available);
        setPast(data.past);
      } catch (error) {
        console.error(error);
        toast.error('فشل تحميل الامتحانات');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="text-center py-4">جاري تحميل الامتحانات...</div>;
  if (available.length === 0 && past.length === 0) {
    return <div className="alert alert-info">لا توجد امتحانات حتى الآن</div>;
  }

  return (
    <div className="mt-4">
      <h3 className="fw-bold fs-5 mb-3">📝 الامتحانات</h3>

      {available.length > 0 && (
        <div className="mb-4">
          <h4 className="mb-3">⏳ امتحانات متاحة وقادمة</h4>
          <div className="row g-3">
            {available.map((s) => (
              <div className="col-md-6 col-lg-4" key={s.id}>
                <div className="exam-card-upcoming">
                  <div className="exam-header">
                    <h5>{s.exam?.title}</h5>
                    <span className={`badge ${s.isOpen ? 'bg-success' : 'bg-warning text-dark'}`}>
                      {s.isOpen ? 'متاح الآن' : 'قادم'}
                    </span>
                  </div>
                  <div className="exam-body">
                    <p><i className="fas fa-book"></i> {s.exam?.subject || 'بدون مادة'}</p>
                    <p><i className="fas fa-school"></i> {s.classroom?.name}</p>
                    {s.duration_min && <p><i className="fas fa-clock"></i> المدة: {s.duration_min} دقيقة</p>}
                    <p><i className="fas fa-calendar"></i> يبدأ: {fmt(s.start_at)}</p>
                    <p><i className="fas fa-hourglass-end"></i> ينتهي: {fmt(s.end_at)}</p>
                  </div>
                  <div className="exam-footer">
                    {s.isOpen ? (
                      <Link to={`/Exam/${s.access_code}`} className="btn-exam-start">
                        {s.attempt ? 'متابعة الامتحان' : 'دخول الامتحان'}
                      </Link>
                    ) : (
                      <span className="text-muted small">لم يبدأ بعد</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h4 className="mb-3">📊 الامتحانات السابقة</h4>
          <div className="row g-3">
            {past.map((a) => {
              const percent = percentOf(a);
              const passed = percent >= PASS_PERCENT;
              return (
                <div className="col-md-6 col-lg-4" key={a.id}>
                  <div className="exam-card-result">
                    <div className="exam-header">
                      <h5>{a.exam?.title}</h5>
                      <span className={`badge ${passed ? 'bg-success' : 'bg-danger'}`}>{passed ? 'ناجح' : 'راسب'}</span>
                    </div>
                    <div className="exam-body">
                      <p>الدرجة: <strong>{a.score}</strong> / {a.total_points}</p>
                      <div className="progress mb-2">
                        <div className="progress-bar" style={{ width: `${percent}%` }}></div>
                      </div>
                      <p><i className="fas fa-calendar"></i> التسليم: {new Date(a.submitted_at).toLocaleDateString('ar-EG')}</p>
                    </div>
                    <div className="exam-footer">
                      <Link to={`/exam-result/${a.id}`} className="btn-exam-details">عرض التفاصيل</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamsSection;