import React, { useState } from 'react';
import { toast } from 'react-toastify';
import QuestionCard from './QuestionCard';
import QuestionForm from './QuestionForm';
import { createExam } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';
import { persistQuestions, uploadPendingPhotos } from './QuestionMapper';
const EMPTY = {
  title: '', subject: '', grade_level: 'first', description: '',
  shuffle: false, show_answers_after: false,
};

// معاينة الصورة محلياً (الرفع الحقيقي بيحصل وقت الحفظ)
const withPreview = (q) => ({ ...q, image: q.imageFile ? URL.createObjectURL(q.imageFile) : q.image });

const AddExamForm = ({ onSave }) => {
  const [form, setForm] = useState(EMPTY);
  const [questions, setQuestions] = useState([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [saving, setSaving] = useState(false);

  const totalMarks = questions.reduce((s, q) => s + (Number(q.grade) || 0), 0);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleAddQuestion = (q) => {
    setQuestions((p) => [...p, withPreview({ ...q, id: Date.now() })]);
    setShowQuestionForm(false);
    toast.success('تمت إضافة السؤال');
  };

  const handleUpdateQuestion = (q) => {
    setQuestions((p) => p.map((old) => (old.id === q.id ? withPreview(q) : old)));
    setEditingQuestion(null);
    setShowQuestionForm(false);
    toast.success('تم تعديل السؤال');
  };

  const handleDeleteQuestion = (id) => {
    setQuestions((p) => p.filter((q) => q.id !== id));
    toast.info('تم حذف السؤال');
  };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('يجب إدخال عنوان الامتحان');
    if (questions.length === 0) return toast.error('يجب إضافة سؤال واحد على الأقل');
  
    setSaving(true);
    try {
      const rows = await persistQuestions(questions);
      const exam = await createExam({
        title: form.title.trim(),
        subject: form.subject || null,
        grade_level: form.grade_level || null,
        description: form.description || null,
        shuffle: form.shuffle,
        show_answers_after: form.show_answers_after,
        questions: rows,
      });
  
      // الامتحان اتحفظ، دلوقتي نرفع الصور
      const { failed, message } = await uploadPendingPhotos(questions);
      if (failed > 0) {
        toast.warning(`الامتحان اتحفظ لكن ${failed} صورة لم تُرفع: ${message}. عدّل الامتحان وحاول تاني.`);
      }
  
      setForm(EMPTY);
      setQuestions([]);
      onSave?.(exam);
    } catch (err) {
      toast.error(getApiError(err, 'حدث خطأ أثناء الحفظ'));
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="container my-4">
      <h2 className="section-title">إنشاء امتحان جديد</h2>
      <div className="alert alert-info">
        الامتحان بيتحفظ كمسودة. المواعيد والمدة والكود بتتحدد وقت ما تنشره في فصل.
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
              <label className="form-check-label" htmlFor="saa">عرض الإجابات الصحيحة بعد الانتهاء</label>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <span className="badge bg-primary p-2">الدرجة النهائية: {totalMarks}</span>
        </div>
      </div>

      <div className="questions-section mt-5">
        <h4 className="fw-bold mb-4">الأسئلة ({questions.length})</h4>
        {questions.map((q, idx) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={idx}
            onEdit={(question) => { setEditingQuestion(question); setShowQuestionForm(true); }}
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
            <button className="btn-gold btn-lg" onClick={() => setShowQuestionForm(true)} disabled={saving}>
              ➕ إضافة سؤال جديد
            </button>
          </div>
        )}
      </div>

      <div className="text-center my-5">
        <button className="btn-gold btn-lg px-5" onClick={handleSave} disabled={saving}>
          {saving ? 'جاري الحفظ...' : '💾 حفظ كمسودة'}
        </button>
      </div>
    </div>
  );
};

export default AddExamForm;