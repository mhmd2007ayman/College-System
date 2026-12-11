import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import JoinExamModal from './JoinExamModal';
import { listMyAttempts } from '../../../api/services/attempts';
import { percentOf, PASS_PERCENT } from '../../../api/services/student';
import '../../../styles/StudentExams/StudentExams2.css';

function StudentExamsList() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const all = await listMyAttempts();
        setAttempts(all.filter((a) => a.submitted_at));
      } catch (error) {
        console.error('Error fetching exams:', error);
        toast.error('فشل في تحميل الامتحانات');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="student-exams-page">
        <div className="text-center mt-5">جاري تحميل الامتحانات...</div>
      </div>
    );
  }

  return (
    <div className="student-exams-page">
      <div className="container my-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="section-title">📝 امتحاناتي السابقة</h2>
          <button className="btn-gold" onClick={() => setShowJoinModal(true)}>
            <i className="fas fa-qrcode"></i> دخول امتحان بكود
          </button>
        </div>

        {attempts.length === 0 ? (
          <div className="alert alert-info text-center">
            لم تقم بأداء أي امتحان حتى الآن.
            <br />
            <button className="btn-link mt-2" onClick={() => setShowJoinModal(true)}>
              اضغط هنا لدخول أول امتحان بكود
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {attempts.map((a) => {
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
                      <p><i className="fas fa-school"></i> {a.classroom?.name}</p>
                      <p><i className="fas fa-calendar"></i> {new Date(a.submitted_at).toLocaleDateString('ar-EG')}</p>
                      <p><i className="fas fa-star"></i> الدرجة: <strong>{a.score}</strong> / {a.total_points}</p>
                      <div className="progress mb-2">
                        <div className="progress-bar bg-success" style={{ width: `${percent}%` }}></div>
                      </div>
                    </div>
                    <div className="exam-footer">
                      <Link to={`/exam-result/${a.id}`} className="btn-outline-primary btn-sm">عرض التفاصيل</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div id="student-modal-container"></div>
      <JoinExamModal show={showJoinModal} onClose={() => setShowJoinModal(false)} />
    </div>
  );
}

export default StudentExamsList;