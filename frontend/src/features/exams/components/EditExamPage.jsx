import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaArrowRight, FaSpinner } from 'react-icons/fa';
import QuestionCard from './QuestionCard';
import QuestionForm from './QuestionForm';
import { fromApiExamQuestion, persistQuestions, uploadPendingPhotos } from './QuestionMapper';
import { getExam, updateExam } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';
import '../../../styles/Exams/Exams.css';

/** Route: /edit-exam/:id  (id = id الـ template) */
const EditExamPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionsDirty, setQuestionsDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getExam(id);
        const e = data.exam;
        setForm({
          title: e.title || '',
          subject: e.subject || '',
          grade_level: e.grade_level || 'first',
          description: e.description || '',
          shuffle: !!e.shuffle,
          show_answers_after: !!e.show_answers_after,
        });
        setQuestions((e.exam_questions || []).map(fromApiExamQuestion));
      } catch (err) {
        toast.error(getApiError(err, 'فشل تحميل الامتحان'));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const withPreview = (q) => ({ ...q, image: q.imageFile ? URL.createObjectURL(q.imageFile) : q.image });

  const handleAddQuestion = (q) => {
    setQuestions((p) => [...p, withPreview({ ...q, id: Date.now() })]);
    setQuestionsDirty(true);
    setShowQuestionForm(false);
    toast.success('تمت إضافة السؤال');
  };

  const handleUpdateQuestion = (q) => {
    setQuestions((p) => p.map((old) => (old.id === q.id ? withPreview(q) : old)));
    setQuestionsDirty(true);
    setEditingQuestion(null);
    setShowQuestionForm(false);
  };

  const handleDeleteQuestion = (qid) => {
    setQuestions((p) => p.filter((q) => q.id !== qid));
    setQuestionsDirty(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('يجب إدخال عنوان الامتحان');
    if (questionsDirty && questions.length === 0) {
      return toast.error('يجب أن يحتوي الامتحان على سؤال واحد على الأقل');
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        subject: form.subject || null,
        grade_level: form.grade_level || null,
        description: form.description || null,
        shuffle: form.shuffle,
        show_answers_after: form.show_answers_after,
      };
      if (questionsDirty) payload.questions = await persistQuestions(questions);

      await updateExam(id, payload);

      if (questionsDirty) {
        const { failed, message } = await uploadPendingPhotos(questions);
        if (failed > 0) {
          toast.warning(`اتحفظ لكن ${failed} صورة لم تُرفع: ${message}`);
          return; // نفضل في الصفحة عشان تعيد المحاولة
        }
      }

      toast.success('✅ تم حفظ التعديلات');
      setTimeout(() => navigate('/Exams'), 1200);
    } catch (err) {
      const apiErr = err.response?.data?.errors?.questions?.[0];
      toast.error(apiErr || getApiError(err, 'حدث خطأ أثناء الحفظ'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="exams-page-wrapper">
        <div className="text-center my-5"><FaSpinner className="spin-icon" /><p>جاري التحميل...</p></div>
      </div>
    );
  }
  if (!form) {
    return <div className="exams-page-wrapper"><div className="alert alert-danger m-5">فشل تحميل الامتحان</div></div>;
  }

  const totalMarks = questions.reduce((s, q) => s + (Number(q.grade) || 0), 0);

  return (
    <div className="exams-page-wrapper">
      <ToastContainer position="top-center" rtl autoClose={4000} />
      <div className="container my-4">
        <div className="d-flex align-items-center gap-3 mb-4">
          <Link to="/Exams" className="btn btn-outline-secondary"><FaArrowRight /> العودة</Link>
          <h2 className="section-title mb-0">✏️ تعديل الامتحان</h2>
        </div>

        <div className="exam-form">
          <h4 className="fw-bold mb-4">البيانات الأساسية</h4>
          <div className="row g-4">
            <div className="col-md-6">
              <label className="form-label">عنوان الامتحان</label>
              <input type="text" name="title" className="form-control" value={form.title} onChange={handleChange} />
            </div>
            <div className="col-md-3">
              <label className="form-label">المادة</label>
              <input type="text" name="subject" className="form-control" value={form.subject} onChange={handleChange} />
            </div>
            <div className="col-md-3">
              <label className="form-label">الفرقة</label>
              <select name="grade_level" className="form-select" value={form.grade_level} onChange={handleChange}>
                <option value="first">الفرقة الأولى</option>
                <option value="second">الفرقة الثانية</option>
                <option value="third">الفرقة الثالثة</option>
                <option value="fourth">الفرقة الرابعة</option>
              </select>
            </div>
            <div className="col-md-12">
              <label className="form-label">الوصف</label>
              <textarea name="description" className="form-control" rows="2" value={form.description} onChange={handleChange} />
            </div>
            <div className="col-md-6">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="shuffle" name="shuffle" checked={form.shuffle} onChange={handleChange} />
                <label className="form-check-label" htmlFor="shuffle">ترتيب عشوائي للأسئلة</label>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="saa" name="show_answers_after" checked={form.show_answers_after} onChange={handleChange} />
                <label className="form-check-label" htmlFor="saa">عرض الإجابات بعد الانتهاء</label>
              </div>
            </div>
          </div>
          <div className="mt-3"><span className="badge bg-primary p-2">الدرجة النهائية: {totalMarks}</span></div>
        </div>

        <div className="questions-section mt-5">
          <h4 className="fw-bold mb-2">الأسئلة ({questions.length})</h4>
          <p className="text-muted small">
            الأسئلة الموجودة تتشال بس (تعديلها بيأثر على امتحانات تانية بتستخدمها). الأسئلة الجديدة ينفع تتعدّل قبل الحفظ.
          </p>
          {questions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={idx}
              onEdit={q.question_id ? undefined : (x) => { setEditingQuestion(x); setShowQuestionForm(true); }}
              onDelete={handleDeleteQuestion}
            />
          ))}
          {showQuestionForm && (
            <QuestionForm
              question={editingQuestion}
              onSave={editingQuestion ? handleUpdateQuestion : handleAddQuestion}
              onCancel={() => { setShowQuestionForm(false); setEditingQuestion(null); }}
            />
          )}
          {!showQuestionForm && (
            <div className="text-center mt-4">
              <button className="btn-gold btn-lg" onClick={() => { setEditingQuestion(null); setShowQuestionForm(true); }}>
                ➕ إضافة سؤال جديد
              </button>
            </div>
          )}
        </div>

        <div className="text-center my-5">
          <button className="btn-gold btn-lg px-5" onClick={handleSave} disabled={saving}>
            {saving ? 'جاري الحفظ...' : '💾 حفظ التعديلات'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditExamPage;