import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthImage from '../AuthImage';
import { getAttemptResult } from '../../../../api/services/attempts';
import { PASS_PERCENT } from '../../../../api/services/student';
import { getApiError } from '../../../../api/errors';
import '../../../../styles/Exams/Student.css';

/** Route: /exam-result/:attemptId */
const ExamResult = () => {
  const { attemptId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setResult(await getAttemptResult(attemptId));
      } catch (err) {
        const msg = getApiError(err, 'فشل تحميل النتيجة');
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [attemptId]);

  if (loading) {
    return <div className="student-exam-wrapper"><div className="text-center my-5"><div className="spinner-border" /></div></div>;
  }
  if (error || !result) {
    return <div className="student-exam-wrapper"><div className="alert alert-danger text-center m-5">{error || 'لا توجد نتيجة'}</div></div>;
  }

  const { attempt, exam, total_points: total, shows_answers: showsAnswers, questions } = result;
  const score = Number(attempt.score) || 0;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = percent >= PASS_PERCENT;
  const seconds = attempt.started_at && attempt.submitted_at
    ? Math.max(0, Math.round((new Date(attempt.submitted_at) - new Date(attempt.started_at)) / 1000))
    : null;
  const hasEssay = (questions || []).some((x) => x.type === 'essay');

  const renderQuestion = (q, idx) => {
    const full = Number(q.points_awarded) >= Number(q.points);
    const partial = !full && Number(q.points_awarded) > 0;
    const isEssay = q.type === 'essay';
    const tone = isEssay ? 'warning' : full ? 'success' : partial ? 'info' : 'danger';

    return (
      <div key={q.question_id} className={`card mb-3 border-${tone}`}>
        <div className={`card-header bg-${tone} text-white d-flex justify-content-between`}>
          <span>السؤال {idx + 1}</span>
          <span>{q.points_awarded} / {q.points}</span>
        </div>
        <div className="card-body">
          {q.photos?.map((p) => (
            <AuthImage key={p.id} src={p.url} alt="" className="img-fluid mb-2 rounded" style={{ maxHeight: 200 }} />
          ))}
          <p className="fw-bold" style={{ whiteSpace: 'pre-wrap' }}>{q.body}</p>

          {isEssay ? (
            <>
              <div className="p-3 rounded border">
                <div className="small text-muted mb-1">إجابتك</div>
                {q.text_answer
                  ? <span style={{ whiteSpace: 'pre-wrap' }}>{q.text_answer}</span>
                  : <span className="text-muted">لم تجب</span>}
              </div>
              <p className="small text-muted mt-2 mb-0">السؤال المقالي بيتصحح يدوياً بواسطة الدكتور.</p>
            </>
          ) : (
            <ul className="list-unstyled mb-0">
              {q.options.map((o) => (
                <li
                  key={o.id}
                  className={o.is_correct ? 'text-success fw-bold' : o.chosen ? 'text-danger' : ''}
                >
                  {o.is_correct ? '✓' : o.chosen ? '✗' : '○'} {o.text}
                  {o.chosen && <span className="small text-muted"> (اختيارك)</span>}
                </li>
              ))}
              {q.options.every((o) => !o.chosen) && <li className="text-muted fst-italic">لم تجب</li>}
            </ul>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="student-exam-wrapper">
      <div className="container my-5">
        <ToastContainer position="top-center" rtl />
        <div className="card shadow">
          <div className={`card-header ${passed ? 'bg-success' : 'bg-danger'} text-white`}>
            <h3>نتيجة الامتحان</h3>
            <h5>{exam.title}</h5>
          </div>
          <div className="card-body">
            <div className="row mb-4">
              <div className="col-md-6">
                <p><strong>الدرجة:</strong> {score} / {total}</p>
                <p><strong>النسبة المئوية:</strong> {percent}%</p>
                <p>
                  <strong>الحالة: </strong>
                  <span className={`badge ${passed ? 'bg-success' : 'bg-danger'}`}>{passed ? 'ناجح ✓' : 'راسب ✗'}</span>
                </p>
              </div>
              <div className="col-md-6">
                <p><strong>وقت التسليم:</strong> {new Date(attempt.submitted_at).toLocaleString('ar-EG')}</p>
                {seconds !== null && (
                  <p><strong>الوقت المستغرق:</strong> {Math.floor(seconds / 60)} دقيقة {seconds % 60} ثانية</p>
                )}
              </div>
            </div>

            <div className="mb-4">
              <div className="progress" style={{ height: 20 }}>
                <div className={`progress-bar ${passed ? 'bg-success' : 'bg-danger'}`} style={{ width: `${percent}%` }}>
                  {percent}%
                </div>
              </div>
            </div>

            {hasEssay && (
              <div className="alert alert-warning">
                الدرجة الحالية بدون الأسئلة المقالية. الدكتور لسه هيصححها وهتتحدّث درجتك.
              </div>
            )}

            {showsAnswers && questions ? (
              <div className="mt-4">
                <h4 className="mb-3">📋 تفاصيل الإجابات</h4>
                {questions.map(renderQuestion)}
              </div>
            ) : (
              <div className="alert alert-info text-center">
                <strong>📌</strong> لم يتح الدكتور عرض الإجابات التفصيلية.
              </div>
            )}

            <div className="text-center mt-4">
              <Link to="/Student" className="btn btn-primary">العودة للرئيسية</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamResult;
export const ExamResultsPage = ExamResult;