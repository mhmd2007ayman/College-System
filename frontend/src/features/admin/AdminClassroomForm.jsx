// src/pages/Admin/AdminClassroomForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import {
  FaSave, FaTimes, FaDoorOpen, FaUserTie,
  FaSpinner, FaArrowRight
} from 'react-icons/fa';
import '../../styles/Admin/AdminForms.css';

const AdminClassroomForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    owner_id: '',
    code: ''
  });
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [fetchingTeachers, setFetchingTeachers] = useState(true);

  useEffect(() => {
    // جلب المعلمين
    const fetchTeachers = async () => {
      try {
        const res = await api.get('/admin/users?role=doctor&limit=100');
        const data = res.data.users?.data || res.data.users || [];
        setTeachers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        Swal.fire('❌ خطأ', 'فشل تحميل قائمة المعلمين', 'error');
      } finally {
        setFetchingTeachers(false);
      }
    };
    fetchTeachers();

    // جلب بيانات الفصل للتعديل
    if (id) {
      api.get(`/admin/classrooms/${id}`)
        .then(res => {
          const c = res.data.classroom;
          setForm({
            name: c.name || '',
            description: c.description || '',
            owner_id: String(c.owner_id || ''),
            code: c.code || ''
          });
        })
        .catch(err => {
          console.error(err);
          Swal.fire('❌ خطأ', 'فشل تحميل بيانات الفصل', 'error');
        })
        .finally(() => setFetching(false));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.name.trim()) {
      Swal.fire('⚠️ تنبيه', 'اسم الفصل مطلوب', 'warning');
      return;
    }
    if (!form.owner_id) {
      Swal.fire('⚠️ تنبيه', 'يجب اختيار المعلم', 'warning');
      return;
    }

    setLoading(true);
    try {
      if (id) {
        await api.put(`/admin/classrooms/${id}`, form);
        Swal.fire('✅ تم التحديث', 'تم تحديث الفصل بنجاح', 'success');
      } else {
        await api.post('/admin/classrooms', form);
        Swal.fire('✅ تم الإنشاء', 'تم إنشاء الفصل بنجاح', 'success');
      }
      navigate('/admin/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message
        || Object.values(err.response?.data?.errors || {})[0]?.[0]
        || 'حدث خطأ أثناء الحفظ';
      Swal.fire('❌ خطأ', msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (fetching || fetchingTeachers) {
    return (
      <div className="bsu-admin-form-wrapper">
        <div className="bsu-admin-form__loading">
          <FaSpinner className="spin-icon" />
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bsu-admin-form-wrapper">
      <div className="bsu-admin-form__container">
        <div className="bsu-admin-form__card">
          <div className="bsu-admin-form__header">
            <button className="bsu-admin-form__back" onClick={() => navigate('/admin/dashboard')}>
              <FaArrowRight />
            </button>
            <h2>
              <FaDoorOpen /> {id ? 'تعديل فصل' : 'فصل جديد'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="bsu-admin-form__body">
            <div className="bsu-admin-form__group">
              <label>اسم الفصل <span className="bsu-admin-form__required">*</span></label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="مثال: مقدمة في البرمجة"
                required
              />
            </div>

            <div className="bsu-admin-form__group">
              <label>الوصف</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows="3"
                placeholder="وصف مختصر للفصل..."
              />
            </div>

            <div className="bsu-admin-form__group">
              <label>المالك (المعلم) <span className="bsu-admin-form__required">*</span></label>
              <select
                value={form.owner_id}
                onChange={e => setForm({ ...form, owner_id: e.target.value })}
                required
              >
                <option value="">-- اختر معلماً --</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
              {teachers.length === 0 && (
                <small className="bsu-admin-form__hint">لا يوجد معلمون مسجلون</small>
              )}
            </div>

            <div className="bsu-admin-form__group">
              <label>كود الفصل (اختياري)</label>
              <input
                type="text"
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
                placeholder="يتم التوليد تلقائياً إذا تركته فارغاً"
              />
            </div>

            <div className="bsu-admin-form__actions">
              <button type="submit" className="bsu-admin-form__btn-save" disabled={loading}>
                {loading ? <FaSpinner className="spin-icon" /> : <FaSave />}
                {loading ? ' جاري الحفظ...' : (id ? 'تحديث' : 'حفظ')}
              </button>
              <button
                type="button"
                className="bsu-admin-form__btn-cancel"
                onClick={() => navigate('/admin/dashboard')}
                disabled={loading}
              >
                <FaTimes /> إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminClassroomForm;