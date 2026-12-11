import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../../../api/axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaArrowRight, FaSpinner, FaCheck, FaTimes, FaEdit } from 'react-icons/fa';
import '../../../../styles/Exams/ExamResults.css';
import { BASE_URL } from '../../../../config/env';
 
/**
 * صفحة مراجعة إجابات طالب معين (للمدرس)
 * Route: /exam/:examId/student/:studentId
 * تعرض كل سؤال مع إجابة الطالب والإجابة الصحيحة مع التلوين
 */
const StudentAnswerReview = () => {
  const { examId, studentId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [essayGrades, setEssayGrades] = useState({});
  const [saving, setSaving] = useState(false);
 
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/student-quiz-answers/student/${studentId}/quiz/${examId}`);
        setData(res.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'فشل تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [examId, studentId]);
 
  const handleEssayGradeChange = (qIdx, value) => {
    setEssayGrades(prev => ({ ...prev, [qIdx]: value }));
  };
 
  const handleSaveGrades = async () => {
    setSaving(true);
    try {
      await api.post(`/student-quiz-answers/${data.answer.id}/grade-essays`, { grades: essayGrades });
      toast.success('تم حفظ الدرجات بنجاح');
    } catch {
      toast.error('فشل حفظ الدرجات');
    } finally {
      setSaving(false);
    }
  };
 
  if (loading) return (
    <div className="bsu-results-page">
      {/* <Navbar /> */}
      <div className="bsu-results-loading">
        <FaSpinner className="spin-icon" />
        <p>جاري التحميل...</p>
      </div>
    </div>
  );
 
  if (!data) return (
    <div className="bsu-results-page">
      {/* <Navbar /> */}
      <div className="alert alert-warning m-5">لا توجد بيانات</div>
    </div>
  );
 
  const { quiz, student, answer } = data;
  const questions = Array.isArray(quiz.questions) ? quiz.questions : JSON.parse(quiz.questions || '[]');
 
  const isAnswerCorrect = (q, idx) => {
    const studentAns = answer.answers?.[idx];
    const correctAns = q.correct_answer ?? q.correctAnswers ?? q.tfCorrect;
    if (studentAns === undefined || studentAns === null || correctAns === undefined) return null;
    return JSON.stringify(studentAns) === JSON.stringify(correctAns);
  };
 
  const renderStudentAnswer = (q, idx) => {
    const studentAns = answer.answers?.[idx];
    if (studentAns === undefined || studentAns === null) return <span className="text-muted fst-italic">لم يجب</span>;
 
    switch (q.type) {
      case 'mcq':
        return Array.isArray(studentAns)
          ? studentAns.map(i => q.options?.[i]).join('، ')
          : q.options?.[studentAns] || String(studentAns);
      case 'tf':
        return studentAns === 'true' ? 'صح' : 'خطأ';
      case 'matching':
        if (typeof studentAns === 'object') {
          return (
            <ul className="list-unstyled mb-0">
              {Object.entries(studentAns).map(([li, ri]) => (
                <li key={li} className="small">
                  {q.pairs?.[Number(li)]?.left} ⟶ {q.pairs?.[Number(ri)]?.right}
                </li>
              ))}
            </ul>
          );
        }
        return String(studentAns);
      case 'essay':
        return <span style={{ whiteSpace: 'pre-wrap' }}>{studentAns}</span>;
      default:
        return String(studentAns);
    }
  };
 
  const renderCorrectAnswer = (q) => {
    const correct = q.correct_answer ?? q.correctAnswers ?? q.tfCorrect;
    if (correct === undefined || correct === null) return <span className="text-muted">غير محددة</span>;
 
    switch (q.type) {
      case 'mcq':
        return Array.isArray(correct)
          ? correct.map(i => q.options?.[i]).join('، ')
          : q.options?.[correct] || String(correct);
      case 'tf':
        return correct === 'true' ? 'صح' : 'خطأ';
      case 'matching':
        return (
          <ul className="list-unstyled mb-0">
            {q.pairs?.map((pair, i) => (
              <li key={i} className="small">{pair.left} ⟶ {pair.right}</li>
            ))}
          </ul>
        );
      default:
        return String(correct);
    }
  };
 
  const hasEssayQuestions = questions.some(q => q.type === 'essay');
  const correctCount = questions.filter((q, idx) => isAnswerCorrect(q, idx) === true).length;
  const wrongCount = questions.filter((q, idx) => isAnswerCorrect(q, idx) === false).length;
  const essayCount = questions.filter(q => q.type === 'essay').length;
 
  return (
    <div className="bsu-results-page">
      {/* <Navbar /> */}
      <ToastContainer position="top-center" rtl />
      <main className="bsu-results-main">
        <div className="bsu-results-container">
 
          {/* Header */}
          <div className="bsu-results-header">
            <Link to={`/exam-results/${examId}`} className="bsu-results-back">
              <FaArrowRight /> العودة لنتائج الامتحان
            </Link>
            <h1>📋 مراجعة إجابات الطالب</h1>
            <p className="bsu-results-subtitle">
              {quiz.title} — {quiz.subject}
            </p>
          </div>
 
          {/* بطاقة الطالب */}
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <img
                    src={student?.avatar ? `${BASE_URL}/storage/${student.avatar}` : '/default-avatar.png'}
                    alt={student?.name}
                    onError={(e) => e.target.src = '/default-avatar.png'}
                    style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                </div>
                <div className="col">
                  <h5 className="mb-0">{student?.name}</h5>
                  <small className="text-muted">{student?.email}</small>
                </div>
                <div className="col-auto text-end">
                  <div className="d-flex gap-3">
                    <div className="text-center">
                      <div className="fs-4 fw-bold text-primary">{answer.score} / {quiz.total_marks}</div>
                      <small className="text-muted">الدرجة</small>
                    </div>
                    <div className="text-center">
                      <div className="fs-4 fw-bold text-success">{correctCount}</div>
                      <small className="text-muted">صحيح</small>
                    </div>
                    <div className="text-center">
                      <div className="fs-4 fw-bold text-danger">{wrongCount}</div>
                      <small className="text-muted">خطأ</small>
                    </div>
                    {essayCount > 0 && (
                      <div className="text-center">
                        <div className="fs-4 fw-bold text-warning">{essayCount}</div>
                        <small className="text-muted">مقالي</small>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
 
          {/* الأسئلة والإجابات */}
          {questions.map((q, idx) => {
            const correct = isAnswerCorrect(q, idx);
            const isEssay = q.type === 'essay';
            const borderColor = isEssay ? 'warning' : correct === true ? 'success' : correct === false ? 'danger' : 'secondary';
            const headerBg = isEssay ? 'warning' : correct === true ? 'success' : correct === false ? 'danger' : 'secondary';
 
            return (
              <div key={idx} className={`card mb-3 border-${borderColor}`}>
                <div className={`card-header bg-${headerBg} text-white d-flex justify-content-between align-items-center`}>
                  <span className="fw-bold">السؤال {idx + 1} — {q.grade} درجة</span>
                  <span>
                    {isEssay ? (
                      <span className="badge bg-white text-warning">📝 مقالي</span>
                    ) : correct === true ? (
                      <span><FaCheck /> صحيح</span>
                    ) : correct === false ? (
                      <span><FaTimes /> خطأ</span>
                    ) : (
                      <span>غير محدد</span>
                    )}
                  </span>
                </div>
                <div className="card-body">
                  {q.image && (
                    <img src={q.image} alt="" className="img-fluid mb-3 rounded" style={{ maxHeight: '250px' }} />
                  )}
                  <p className="fw-bold">{q.text}</p>
 
                  <div className="row mt-3">
                    <div className="col-md-6">
                      <div className={`p-3 rounded border border-${isEssay ? 'warning' : correct ? 'success' : 'danger'}`}>
                        <div className="fw-bold mb-1 text-muted small">إجابة الطالب</div>
                        <div>{renderStudentAnswer(q, idx)}</div>
                      </div>
                    </div>
                    {!isEssay && (
                      <div className="col-md-6">
                        <div className="p-3 rounded border border-success bg-success bg-opacity-10">
                          <div className="fw-bold mb-1 text-success small">الإجابة الصحيحة</div>
                          <div>{renderCorrectAnswer(q)}</div>
                        </div>
                      </div>
                    )}
                  </div>
 
                  {/* تصحيح يدوي للمقالي */}
                  {isEssay && (
                    <div className="mt-3">
                      {q.modelAnswer && (
                        <div className="p-3 rounded border border-info bg-info bg-opacity-10 mb-2">
                          <div className="fw-bold mb-1 text-info small">الإجابة النموذجية</div>
                          <div style={{ whiteSpace: 'pre-wrap' }}>{q.modelAnswer}</div>
                        </div>
                      )}
                      <div className="d-flex align-items-center gap-2 mt-2">
                        <label className="fw-bold small">الدرجة اليدوية:</label>
                        <input
                          type="number"
                          className="form-control"
                          style={{ width: '100px' }}
                          min="0"
                          max={q.grade}
                          value={essayGrades[idx] ?? ''}
                          onChange={(e) => handleEssayGradeChange(idx, Number(e.target.value))}
                          placeholder={`0 - ${q.grade}`}
                        />
                        <span className="text-muted small">من {q.grade}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
 
          {/* زر حفظ التصحيح اليدوي */}
          {hasEssayQuestions && (
            <div className="text-center my-4">
              <button
                className="btn btn-warning btn-lg px-5"
                onClick={handleSaveGrades}
                disabled={saving || Object.keys(essayGrades).length === 0}
              >
                {saving ? 'جاري الحفظ...' : <><FaEdit className="me-2" />حفظ التصحيح اليدوي</>}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
 
export default StudentAnswerReview;