import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../../api/axios';
import { publishExam } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
};
const box = {
  background: '#fff', borderRadius: 16, padding: '1.5rem',
  width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto',
};

const PublishExamModal = ({ exam, onClose, onPublished }) => {
  const [classrooms, setClassrooms] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    classroom_id: '', start_at: '', end_at: '', duration_min: '', show_answers_after: '',
  });

  useEffect(() => {
    api.get('/classrooms')
      .then((r) => setClassrooms(r.data.classrooms || []))
      .catch((err) => toast.error(getApiError(err, 'فشل تحميل الفصول')))
      .finally(() => setLoadingList(false));
  }, []);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.classroom_id) return toast.error('اختر الفصل');
    if (!form.start_at || !form.end_at) return toast.error('حدد وقت البداية والنهاية');
    if (new Date(form.end_at) <= new Date(form.start_at)) {
      return toast.error('وقت النهاية لازم يكون بعد البداية');
    }

    setSaving(true);
    try {
      await publishExam(exam.id, {
        classroom_id: Number(form.classroom_id),
        start_at: new Date(form.start_at).toISOString(),
        end_at: new Date(form.end_at).toISOString(),
        duration_min: form.duration_min ? Number(form.duration_min) : null,
        show_answers_after: form.show_answers_after === '' ? null : form.show_answers_after === 'true',
      });
      onPublished?.();
    } catch (err) {
      toast.error(getApiError(err, 'فشل النشر'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={box} onClick={(e) => e.stopPropagation()} dir="rtl">
        <h4 className="fw-bold mb-3">نشر "{exam.title}" في فصل</h4>

        <div className="mb-3">
          <label className="form-label">الفصل</label>
          <select name="classroom_id" className="form-select" value={form.classroom_id} onChange={handleChange} disabled={loadingList}>
            <option value="">{loadingList ? 'جاري التحميل...' : '-- اختر الفصل --'}</option>
            {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">تاريخ ووقت البدء</label>
            <input type="datetime-local" name="start_at" className="form-control" value={form.start_at} onChange={handleChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label">تاريخ ووقت الانتهاء (deadline)</label>
            <input type="datetime-local" name="end_at" className="form-control" value={form.end_at} onChange={handleChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label">المدة بالدقائق (اختياري)</label>
            <input type="number" min="1" name="duration_min" className="form-control" value={form.duration_min} onChange={handleChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label">عرض الإجابات بعد الانتهاء</label>
            <select name="show_answers_after" className="form-select" value={form.show_answers_after} onChange={handleChange}>
              <option value="">زي إعداد الامتحان</option>
              <option value="true">نعم</option>
              <option value="false">لا</option>
            </select>
          </div>
        </div>

        <p className="text-muted small mt-3 mb-0">الكود بيتولّد تلقائياً بعد النشر وبيظهر للطلبة في الفصل.</p>

        <div className="d-flex gap-2 justify-content-end mt-4">
          <button className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>إلغاء</button>
          <button className="btn-gold" onClick={handleSubmit} disabled={saving}>
            {saving ? 'جاري النشر...' : 'نشر'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PublishExamModal;