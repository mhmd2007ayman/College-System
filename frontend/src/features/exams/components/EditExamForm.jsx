import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { FaSave, FaTrashAlt, FaPlus, FaSpinner } from 'react-icons/fa';
import QuestionCard from './QuestionCard';
import QuestionForm from './QuestionForm';
import {
  fromApiExamQuestion,
  persistQuestions,
  uploadPendingPhotos,
} from './QuestionMapper';
import { updateExam, deleteExam } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';

/**
 * props.exam: الامتحان (template) بشكل الباك: { id, title, ..., exam_questions: [...] }
 * onUpdate(exam) بعد الحفظ، onDelete(id) بعد الحذف
 */
const EditExamForm = ({ exam, onUpdate, onDelete }) => {
  const [form, setForm] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [questionsDirty, setQuestionsDirty] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!exam) return;
    setForm({
      title: exam.title || '',
      subject: exam.subject || '',
      grade_level: exam.grade_level || 'first',
      description: exam.description || '',
      shuffle: !!exam.shuffle,
      show_answers_after: !!exam.show_answers_after,
    });
    setQuestions((exam.exam_questions || []).map(fromApiExamQuestion));
    setQuestionsDirty(false);
  }, [exam]);

  if (!form) {
    return (
      <div className="container my-4">
        <div className="text-center p-5">
          <FaSpinner className="spin-icon" style={{ fontSize: '2rem', color: '#c9a03d' }} />
          <p className="mt-3">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const busy = saving || deleting;
  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.grade) || 0), 0);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // معاينة محلية للصورة (الرفع الفعلي بعد الحفظ)
  const withPreview = (q) => ({
    ...q,
    image: q.imageFile ? URL.createObjectURL(q.imageFile) : q.image,
  });

  const handleAddQuestion = (q) => {
    setQuestions((prev) => [...prev, withPreview({ ...q, id: Date.now() })]);
    setQuestionsDirty(true);
    setShowQuestionForm(false);
    toast.success('تمت إضافة السؤال');
  };

  const handleUpdateQuestion = (q) => {
    setQuestions((prev) => prev.map((old) => (old.id === q.id ? withPreview(q) : old)));
    setQuestionsDirty(true);
    setEditingQuestion(null);
    setShowQuestionForm(false);
    toast.success('تم تعديل السؤال');
  };

  const handleDeleteQuestion = (qid) => {
    setQuestions((prev) => prev.filter((q) => q.id !== qid));
    setQuestionsDirty(true);
    toast.info('تم حذف السؤال');
  };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('يجب إدخال عنوان الامتحان');
    if (questionsDirty && questions.length === 0) {
      return toast.error('يجب أن يحتوي الامتحان على سؤال واحد على الأقل');
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        subject: form.subject || null,
        grade_level: form.grade_level || null,
        description: form.description || null,
        shuffle: form.shuffle,
        show_answers_after: form.show_answers_after,
      };
      // الأسئلة بتتبعت بس لو اتغيّرت (الباك بيرفض تغييرها لو فيه محاولات)
      if (questionsDirty) payload.questions = await persistQuestions(questions);

      const updated = await updateExam(exam.id, payload);

      if (questionsDirty) {
        const { failed, message } = await uploadPendingPhotos(questions);
        if (failed > 0) {
          toast.warning(`اتحفظ لكن ${failed} صورة لم تُرفع: ${message}`);
          return; // نفضل في الصفحة عشان تعيد المحاولة
        }
      }

      await Swal.fire({
        title: '✅ تم الحفظ',
        text: 'تم حفظ التعديلات بنجاح',
        icon: 'success',
        confirmButtonColor: '#c9a03d',
        customClass: { popup: 'swal-rtl' },
      });
      onUpdate?.(updated);
    } catch (err) {
      const msg =
        err.response?.data?.errors?.questions?.[0] ||
        getApiError(err, 'حدث خطأ أثناء الحفظ');
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExam = async () => {
    const result = await Swal.fire({
      title: '⚠️ تأكيد الحذف',
      text: `هل أنت متأكد من حذف "${form.title}"؟`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    setDeleting(true);
    setError('');
    try {
      await deleteExam(exam.id);
      toast.success('تم الحذف بنجاح');
      onDelete?.(exam.id);
    } catch (err) {
      const msg =
        err.response?.data?.errors?.exam?.[0] || getApiError(err, 'فشل الحذف');
      setError(msg);
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="section-title">✏️ تعديل: {form.title}</h2>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="exam-form">
        <h4 className="fw-bold mb-4">البيانات الأساسية</h4>
        <div className="row g-4">
          <div className="col-md-6">
            <label className="form-label">العنوان</label>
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
              <input type="checkbox" className="form-check-input" id="editShuffle" name="shuffle" checked={form.shuffle} onChange={handleChange} />
              <label className="form-check-label" htmlFor="editShuffle">ترتيب عشوائي للأسئلة</label>
            </div>
          </div>
          <div className="col-md-6">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="editShowAnswersAfter" name="show_answers_after" checked={form.show_answers_after} onChange={handleChange} />
              <label className="form-check-label" htmlFor="editShowAnswersAfter">عرض الإجابات الصحيحة للطلاب بعد الانتهاء</label>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <span className="badge bg-primary p-2">الدرجة النهائية: {totalMarks}</span>
        </div>
        <p className="text-muted small mt-2 mb-0">
          المواعيد والمدة والكود بتتحدد من "نشر في فصل" في قائمة الامتحانات.
        </p>
      </div>

      <div className="questions-section mt-5">
        <h4 className="fw-bold mb-4">الأسئلة ({questions.length})</h4>
        {questions.length === 0 && (
          <p className="text-center text-secondary py-3">لا توجد أسئلة بعد. أضف أسئلة باستخدام الزر أدناه.</p>
        )}
        {questions.map((q, idx) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={idx}
            // الأسئلة اللي جاية من الـ bank بتتشال بس، الجديدة بس هي اللي بتتعدّل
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
            <button
              className="btn-gold btn-lg"
              onClick={() => { setEditingQuestion(null); setShowQuestionForm(true); }}
              disabled={busy}
            >
              <FaPlus /> إضافة سؤال
            </button>
          </div>
        )}
      </div>

      <div className="d-flex gap-3 justify-content-center my-5">
        <button className="btn btn-primary btn-lg px-5" onClick={handleSave} disabled={busy}>
          {saving ? <FaSpinner className="spin-icon" /> : <><FaSave /> حفظ التعديلات</>}
        </button>
        <button className="btn btn-danger btn-lg px-5" onClick={handleDeleteExam} disabled={busy}>
          {deleting ? <FaSpinner className="spin-icon" /> : <><FaTrashAlt /> حذف الامتحان</>}
        </button>
      </div>
    </div>
  );
};

export default EditExamForm;