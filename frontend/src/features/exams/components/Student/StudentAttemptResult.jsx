import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getAttemptResult } from '../../../../api/services/attempts';
import { getApiError } from '../../../../api/errors';
import '../../../../styles/Exams/Student.css';

const percent = (score, total) => (Number(total) > 0 ? Math.round((Number(score) / Number(total)) * 100) : 0);

const StudentAttemptResult = () => {
  const { attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setResult(await getAttemptResult(attemptId));
      } catch (err) {
        setError(getApiError(err, 'فشل تحميل النتيجة'));
      } finally {
        setLoading(false);
      }
    })();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="student-exam-wrapper">
        <div className="text-center my-5">
          <div className="spinner-border text-warning" />
          <p>جاري تحميل النتيجة...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-exam-wrapper">
        <div className="alert alert-danger m-5">{error}</div>
        <div className="text-center">
          <Link to="/my-exams" className="btn-gold">رجوع لامتحاناتي</Link>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const { attempt, exam, total_points: totalPoints, shows_answers: showsAnswers, questions } = result;
  const scorePercent = percent(attempt.score, totalPoints);

  return (
    <div className="student-exam-wrapper">
      <ToastContainer position="top-center" rtl />
      <div className="container my-5">
        <div className="exam-start-card">
          <h1 className="text-center mb-4">{exam?.title || 'نتيجة الامتحان'}</h1>

          <div className="exam-info-grid">
            <div className="info-item">
              <span className="info-icon">🏆</span>
              <h5>الدرجة</h5>
              <p>
                {attempt.score} / {totalPoints}
              </p>
            </div>
            <div className="info-item">
              <span className="info-icon">📊</span>
              <h5>النسبة</h5>
              <p>{scorePercent}%</p>
            </div>
            <div className="info-item">
              <span className="info-icon">📚</span>
              <h5>المادة</h5>
              <p>{exam?.subject || 'غير محدد'}</p>
            </div>
            <div className="info-item">
              <span className="info-icon">🕒</span>
              <h5>وقت التسليم</h5>
              <p>{attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString('ar-EG') : '—'}</p>
            </div>
          </div>

          {!showsAnswers && (
            <div className="alert alert-info mt-4">
              الدكتور مش مفعّل عرض الإجابات، فالتفاصيل مش ظاهرة.
            </div>
          )}

          {showsAnswers && (questions || []).length > 0 && (
            <div className="mt-4">
              <h4 className="mb-3">تفاصيل الأسئلة</h4>
              {(questions || []).map((q, idx) => {
                const full = Number(q.points_awarded) === Number(q.points);
                const zero = Number(q.points_awarded) === 0;
                return (
                  <div key={q.question_id} className="exam-question-card mb-3">
                    <div className="question-header">
                      <span className="badge bg-secondary">سؤال {idx + 1}</span>
                      <span className={`badge ms-2 ${full ? 'bg-success' : zero ? 'bg-danger' : 'bg-warning text-dark'}`}>
                        {q.points_awarded} / {q.points}
                      </span>
                    </div>
                    <p className="mt-3">{q.body}</p>

                    {q.text_answer && (
                      <p className="mb-2">
                        <strong>إجابتك:</strong> {q.text_answer}
                      </p>
                    )}

                    {(q.options || []).length > 0 && (
                      <ul className="list-unstyled mb-0">
                        {(q.options || []).map((option) => (
                          <li key={option.id} className="mb-1">
                            {option.is_correct ? '✅' : option.chosen ? '❌' : '•'} {option.text}
                            {option.chosen && !option.is_correct && <span className="text-muted small"> (اخترتها)</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/my-exams" className="btn-gold">رجوع لامتحاناتي</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAttemptResult;
