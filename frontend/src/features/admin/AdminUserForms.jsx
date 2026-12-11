// src/pages/Admin/AdminUserForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import {
  FaSave, FaTimes, FaUser, FaSpinner, FaArrowRight
} from 'react-icons/fa';
import '../../styles/Admin/AdminForms.css';

const AdminUserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'student',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);

  useEffect(() => {
    if (id) {
      api.get(`/admin/users/${id}`)
        .then(res => {
          const u = res.data.user;
          setForm({
            name: u.name || '',
            email: u.email || '',
            role: u.role || 'student',
            password: ''
          });
        })
        .catch(err => {
          console.error(err);
          Swal.fire('❌ خطأ', 'فشل تحميل بيانات المستخدم', 'error');
        })
        .finally(() => setFetching(false));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      Swal.fire('⚠️ تنبيه', 'الاسم مطلوب', 'warning');
      return;
    }
    if (!form.email.trim()) {
      Swal.fire('⚠️ تنبيه', 'البريد الإلكتروني مطلوب', 'warning');
      return;
    }
    if (!id && !form.password) {
      Swal.fire('⚠️ تنبيه', 'كلمة المرور مطلوبة للمستخدم الجديد', 'warning');
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form };
      if (id && !payload.password) {
        delete payload.password; // لا ترسل كلمة مرور فارغة في التعديل
      }

      if (id) {
        await api.put(`/admin/users/${id}`, payload);
        Swal.fire('✅ تم التحديث', 'تم تحديث المستخدم بنجاح', 'success');
      } else {
        await api.post('/admin/users', payload);
        Swal.fire('✅ تم الإنشاء', 'تم إنشاء المستخدم بنجاح', 'success');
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

  if (fetching) {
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
              <FaUser /> {id ? 'تعديل مستخدم' : 'مستخدم جديد'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="bsu-admin-form__body">
            <div className="bsu-admin-form__group">
              <label>الاسم <span className="bsu-admin-form__required">*</span></label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="الاسم الكامل"
                required
              />
            </div>

            <div className="bsu-admin-form__group">
              <label>البريد الإلكتروني <span className="bsu-admin-form__required">*</span></label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="example@bsu.edu.eg"
                required
              />
            </div>

            <div className="bsu-admin-form__group">
              <label>الدور</label>
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
              >
                <option value="student">طالب</option>
                <option value="doctor">معلم</option>
                <option value="admin">أدمن</option>
              </select>
            </div>

            <div className="bsu-admin-form__group">
              <label>
                {id ? 'كلمة المرور (اتركها فارغة للإبقاء على القديمة)' : 'كلمة المرور *'}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder={id ? 'اتركها فارغة إذا لم ترد التغيير' : 'كلمة المرور'}
                required={!id}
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

export default AdminUserForm;