import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { listClassrooms } from '../../api/services/classrooms';
import { publishAssignment } from '../../api/services/assignments';
import { getApiError } from '../../api/errors';

// نشر الواجب (template) على فصل: POST /manager/assignments/{code}/publish
// الباك بيقبل: classroom_id (إلزامي)، due_at (اختياري، فاضي = مفتوح)، max_grade (1-1000، فاضي = من 100)
const PublishAssignmentForm = ({ assignment, onPublished, onCancel }) => {
  const [classrooms, setClassrooms] = useState([]); // الفصول اللي أملكها بس (من الباك)
  const [form, setForm] = useState({ classroom_id: '', due_at: '', max_grade: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listClassrooms()
      .then(setClassrooms)
      .catch((e) => toast.error(getApiError(e, 'تعذر تحميل الفصول')));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.classroom_id) return toast.error('اختر الفصل');
    if (form.max_grade && (Number(form.max_grade) < 1 || Number(form.max_grade) > 1000)) {
      return toast.error('الدرجة لازم تكون بين 1 و 1000');
    }
    if (form.due_at && new Date(form.due_at) <= new Date()) {
      return toast.error('الميعاد لازم يكون في المستقبل');
    }

    setLoading(true);
    try {
      // datetime-local بيطلع بتوقيت جهازك، فنحوّله ISO (UTC) عشان الميعاد يتعرض صح عند الطلاب
      const pub = await publishAssignment(assignment.code, {
        ...form,
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
      });
      toast.success('تم نشر الواجب في الفصل');
      onPublished?.(pub);
    } catch (err) {
      toast.error(getApiError(err, 'فشل نشر الواجب'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="border rounded p-3 mt-3 bg-light">
      <h6 className="fw-bold">نشر "{assignment.title}" في فصل</h6>
      <div className="row g-2">
        <div className="col-md-4">
          <select
            name="classroom_id"
            className="form-select"
            value={form.classroom_id}
            onChange={change}
            required
          >
            <option value="">-- اختر الفصل --</option>
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <input
            type="datetime-local"
            name="due_at"
            className="form-control"
            value={form.due_at}
            onChange={change}
          />
          <small className="text-muted">آخر ميعاد (اتركه فاضي = مفتوح)</small>
        </div>
        <div className="col-md-2">
          <input
            type="number"
            name="max_grade"
            min="1"
            max="1000"
            step="1"
            className="form-control"
            placeholder="الدرجة"
            value={form.max_grade}
            onChange={change}
          />
        </div>
        <div className="col-md-2 d-flex gap-2">
          <button type="submit" className="btn-gold flex-grow-1" disabled={loading}>
            {loading ? '...' : 'نشر'}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
              إلغاء
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

export default PublishAssignmentForm;