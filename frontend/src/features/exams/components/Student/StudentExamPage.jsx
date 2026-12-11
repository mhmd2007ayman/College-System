import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import api from '../../../../api/axios';
import { getApiError } from '../../../../api/errors';
import {
  joinExamByCode,
  startExam,
  saveAnswer,
  submitAttempt,
  sendProctoringEvent,
} from '../../../../api/services/attempts';
import '../../../../styles/Exams/Student.css';

const clock = (seconds) => {
  const two = (n) => String(n).padStart(2, '0');
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
};

const isFilled = (v = {}) =>
  (v.option_ids && v.option_ids.length > 0) || (v.text_answer || '').trim() !== '';

// صورة السؤال محمية بالتوكن، فبنجيبها blob ونعرضها
const QuestionPhoto = ({ id }) => {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let objectUrl = '';
    let cancelled = false;
    api
      .get(`/photos/${id}`, { responseType: 'blob' })
      .then((r) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(r.data);
        setSrc(objectUrl);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (!src) return null;
  return <img src={src} alt="صورة السؤال" className="img-fluid rounded mb-3" style={{ maxHeight: 300 }} />;
};

const serverError = (err, fallback) => {
  const e = err.response?.data?.errors;
  return e?.exam?.[0] || e?.access_code?.[0] || e?.attempt?.[0] || getApiError(err, fallback);
};

/**
 * Routes:
 *   /Exam/:code                         (دخول بالكود)
 *   /exam-session/:publicationId        (دخول من الفصل)
 */
const StudentExamPage = () => {
  const { code, publicationId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null); // { attempt, deadline, answers, exam }
  const [answers, setAnswers] = useState({}); // question_id -> { option_ids, text_answer }
  const [done, setDone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [sending, setSending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);

  const answersRef = useRef({});
  const timers = useRef({});
  const submittedRef = useRef(false);
  const attemptId = data?.attempt?.id;

  // ───────── 1) بدء المحاولة أو استكمالها (الباك بيرجّع نفس المحاولة) ─────────
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = publicationId ? await startExam(publicationId) : await joinExamByCode(code);
        if (!alive) return;

        if (!res.exam) {
          setDone(res.attempt); // مسلّم قبل كده
          return;
        }

        const saved = res.answers && !Array.isArray(res.answers) ? res.answers : {};
        answersRef.current = saved;
        setAnswers(saved);
        setData(res);
        setTimeLeft(Math.max(0, Math.round((new Date(res.deadline).getTime() - Date.now()) / 1000)));
      } catch (err) {
        if (alive) setError(serverError(err, 'فشل تحميل الامتحان'));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [code, publicationId]);

  // ───────── الحفظ ─────────
  const persist = useCallback(
    (questionId) => {
      if (!attemptId) return Promise.resolve();
      const v = answersRef.current[questionId] || {};
      return saveAnswer(attemptId, {
        question_id: Number(questionId),
        option_ids: v.option_ids || [],
        text_answer: v.text_answer || null,
      }).catch((err) => toast.error(serverError(err, 'الإجابة ما اتحفظتش، تأكد من الاتصال')));
    },
    [attemptId]
  );

  const setAnswer = (questionId, value, debounce = false) => {
    const next = { ...answersRef.current, [questionId]: value };
    answersRef.current = next;
    setAnswers(next);

    clearTimeout(timers.current[questionId]);
    if (debounce) {
      timers.current[questionId] = setTimeout(() => {
        delete timers.current[questionId];
        persist(questionId);
      }, 800);
    } else {
      persist(questionId);
    }
  };

  // يبعت أي إجابة لسه مستنية الـ debounce
  const flush = async () => {
    const pending = Object.keys(timers.current);
    pending.forEach((qid) => clearTimeout(timers.current[qid]));
    timers.current = {};
    await Promise.all(pending.map((qid) => persist(qid)));
  };

  // ───────── التسليم ─────────
  const handleSubmit = async (auto = false) => {
    if (!data || submittedRef.current) return;

    if (auto) {
      toast.warning('انتهى الوقت! جاري التسليم تلقائياً...');
    } else {
      const total = data.exam.questions?.length || 0;
      const answered = (data.exam.questions || []).filter((q) => isFilled(answersRef.current[q.question_id])).length;
      const r = await Swal.fire({
        title: 'تسليم الامتحان',
        text: answered < total
          ? `لسه فيه ${total - answered} سؤال بدون إجابة. متأكد إنك عايز تسلّم؟ مش هتقدر تعدّل بعد كده.`
          : 'متأكد إنك عايز تسلّم الامتحان؟ مش هتقدر تعدّل بعد كده.',
        icon: answered < total ? 'warning' : 'question',
        showCancelButton: true,
        confirmButtonText: 'نعم، سلّم',
        cancelButtonText: 'إلغاء',
        reverseButtons: true,
        customClass: { popup: 'swal-rtl' },
      });
      if (!r.isConfirmed) return;
    }

    submittedRef.current = true;
    setSending(true);
    try {
      await flush();
      const res = await submitAttempt(attemptId);
      toast.success('تم تسليم الامتحان');
      navigate(`/exam-result/${res.attempt.id}`, { replace: true });
    } catch (err) {
      submittedRef.current = false;
      setSending(false);
      toast.error(serverError(err, 'فشل تسليم الامتحان'));
    }
  };
  const submitRef = useRef(handleSubmit);
  submitRef.current = handleSubmit;

  // ───────── 2) العداد (من deadline السيرفر) + التسليم التلقائي ─────────
  useEffect(() => {
    if (!data) return undefined;
    const deadline = new Date(data.deadline).getTime();
    const tick = () => {
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) submitRef.current(true);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data]);

  // ───────── 3) تسجيل تبديل التاب ─────────
  useEffect(() => {
    if (!attemptId) return undefined;
    const onHide = () => {
      if (document.hidden && !submittedRef.current) {
        sendProctoringEvent(attemptId, 'tab_switch').catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [attemptId]);

  useEffect(() => () => {
    Object.values(timers.current).forEach(clearTimeout);
  }, []);

  // ───────── الشاشات ─────────
  if (loading) {
    return (
      <div className="student-exam-wrapper">
        <div className="text-center my-5">
          <div className="spinner-border text-warning" />
          <p>جاري تحميل الامتحان...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-exam-wrapper">
        <ToastContainer position="top-center" rtl />
        <div className="alert alert-danger m-5">{error}</div>
        <div className="text-center">
          <Link to="/Student" className="btn-gold">رجوع للرئيسية</Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="student-exam-wrapper">
        <ToastContainer position="top-center" rtl />
        <div className="container my-5">
          <div className="exam-start-card text-center">
            <h1 className="mb-3">سلّمت الامتحان ده قبل كده</h1>
            <p className="fs-5">الدرجة: <strong>{done.score}</strong></p>
            <Link to={`/exam-result/${done.id}`} className="btn-gold">عرض النتيجة</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const questions = data.exam.questions || [];
  const q = questions[index];
  if (!q) return <div className="alert alert-warning m-5">الامتحان مفيهوش أسئلة</div>;

  const mine = answers[q.question_id] || {};
  const chosen = mine.option_ids || [];
  const totalPoints = questions.reduce((sum, item) => sum + Number(item.points || 0), 0);
  const answeredCount = questions.filter((item) => isFilled(answers[item.question_id])).length;

  const choose = (optionId) => {
    if (q.type === 'multi') {
      const next = chosen.includes(optionId) ? chosen.filter((id) => id !== optionId) : [...chosen, optionId];
      setAnswer(q.question_id, { option_ids: next });
    } else {
      setAnswer(q.question_id, { option_ids: [optionId] });
    }
  };

  const typeLabel =
    q.type === 'essay' ? 'مقالي' : q.type === 'multi' ? 'اختيار متعدد' : q.type === 'tf' ? 'صح / خطأ' : 'اختيار واحد';

  return (
    <div className="student-exam-wrapper">
      <ToastContainer position="top-center" rtl />
      <div className="container-fluid my-4">
        <div className="row">
          {/* قائمة الأسئلة */}
          <div className="col-md-3 mb-3">
            <div className="card">
              <div className="card-header bg-warning text-white">
                <h5 className="mb-0">قائمة الأسئلة</h5>
              </div>
              <div className="card-body" style={{ maxHeight: 500, overflowY: 'auto' }}>
                {questions.map((item, idx) => {
                  const answered = isFilled(answers[item.question_id]);
                  return (
                    <div
                      key={item.question_id}
                      className={`p-2 mb-2 border rounded text-center ${
                        idx === index ? 'bg-primary text-white' : answered ? 'bg-success text-white' : 'bg-light'
                      }`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setIndex(idx)}
                    >
                      سؤال {idx + 1}
                      {answered && <span className="ms-1">✓</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* منطقة السؤال */}
          <div className="col-md-9">
            <div className="exam-header-bar">
              <div className="d-flex justify-content-between align-items-center flex-wrap">
                <div>
                  <h5 className="mb-0">{data.exam.title}</h5>
                  <small className="text-muted">
                    جاوبت {answeredCount} من {questions.length} — الدرجة النهائية {totalPoints}
                  </small>
                </div>
                <div className="text-center">
                  <div className="exam-progress" style={{ width: 200 }}>
                    <div className="progress-bar bg-warning" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
                  </div>
                  <small>سؤال {index + 1} من {questions.length}</small>
                </div>
                <div className={`exam-timer ${(timeLeft ?? 0) < 300 ? 'timer-warning' : ''}`}>
                  ⏱️ {clock(timeLeft ?? 0)}
                </div>
              </div>
            </div>

            <div className="exam-question-card">
              <div className="question-header">
                <span className="badge bg-warning">الدرجة: {q.points}</span>
                <span className="badge bg-secondary ms-2">{typeLabel}</span>
              </div>

              {(q.photos || []).map((photo) => (
                <QuestionPhoto key={photo.id} id={photo.id} />
              ))}

              <h5 className="mt-3" style={{ whiteSpace: 'pre-wrap' }}>{q.body}</h5>

              {q.type === 'essay' ? (
                <div className="essay-answer-area mt-3">
                  <textarea
                    className="form-control"
                    rows="6"
                    placeholder="اكتب إجابتك هنا..."
                    value={mine.text_answer || ''}
                    onChange={(e) => setAnswer(q.question_id, { text_answer: e.target.value }, true)}
                  />
                </div>
              ) : (
                <div className="mcq-options-area mt-3">
                  {(q.options || []).map((option) => (
                    <div key={option.id} className="mcq-option">
                      <input
                        type={q.type === 'multi' ? 'checkbox' : 'radio'}
                        name={`q-${q.question_id}`}
                        id={`q-${q.question_id}-${option.id}`}
                        checked={chosen.includes(option.id)}
                        onChange={() => choose(option.id)}
                      />
                      <label htmlFor={`q-${q.question_id}-${option.id}`}>{option.text}</label>
                    </div>
                  ))}
                  {chosen.length > 0 && q.type !== 'multi' && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm"
                      onClick={() => setAnswer(q.question_id, { option_ids: [] })}
                    >
                      مسح الإجابة
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="exam-navigation-buttons mt-4">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setIndex((i) => i - 1)}
                disabled={index === 0}
              >
                ← السابق
              </button>

              {index === questions.length - 1 ? (
                <button type="button" className="btn btn-warning" onClick={() => handleSubmit(false)} disabled={sending}>
                  {sending ? 'جاري التسليم...' : 'تسليم الامتحان'}
                </button>
              ) : (
                <button type="button" className="btn btn-warning" onClick={() => setIndex((i) => i + 1)}>
                  التالي →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentExamPage;