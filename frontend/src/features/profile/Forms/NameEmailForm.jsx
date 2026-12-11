

import React, { useState, useContext } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../../api/axios';
import { AuthContext } from '../../../context/AuthContextUser';
import styles from '../../../styles/ProfileSettings.module.css';

const NameEmailForm = ({ onUpdate }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      name: user?.name || '',
      // ✅ تم إزالة حقل الإيميل - يسمح فقط بتعديل الاسم
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      name: Yup.string()
        .required('الاسم مطلوب')
        .min(2, 'الاسم قصير جداً')
        .max(255, 'الاسم طويل جداً'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        // ✅ إرسال الاسم فقط - البريد الإلكتروني للعرض فقط
        const res = await api.put('/user/profile', { name: values.name });

        // ✅ تحديث المستخدم في السياق
        if (res.data.user) {
          // الباك بيرجّع { id, name } بس، فلازم ندمجها مع بيانات المستخدم الحالية
          const merged = { ...user, ...res.data.user };
          localStorage.setItem('user', JSON.stringify(merged));
          onUpdate({ success: res.data.message || 'تم تحديث الاسم بنجاح', user: merged });
        } else {
          // ✅ إذا لم يُرجع الباكيند المستخدم، نقوم بتحديث الاسم محلياً
          const updatedUser = { ...user, name: values.name };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          onUpdate({ success: res.data.message || 'تم تحديث الاسم بنجاح', user: updatedUser });
        }
      } catch (err) {
        console.error('Update profile error:', err);

        if (err.response) {
          const serverErrors = err.response.data?.errors;
          if (serverErrors?.name) {
            onUpdate({ error: serverErrors.name[0] });
          } else {
            onUpdate({ error: err.response.data?.message || 'فشل تحديث الاسم' });
          }
        } else if (err.request) {
          onUpdate({ error: 'لا يمكن الاتصال بالخادم' });
        } else {
          onUpdate({ error: 'حدث خطأ غير متوقع' });
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className={styles.formCard}>
      <h3>
        <i className="fas fa-user-edit me-2"></i>
        تعديل الاسم
      </h3>

      <div className={styles.formGroup}>
        <label htmlFor="profile-name">
          <i className="fas fa-user me-1"></i>
          الاسم الكامل
        </label>
        <input
          type="text"
          id="profile-name"
          {...formik.getFieldProps('name')}
          className={`form-control ${formik.touched.name && formik.errors.name ? 'is-invalid' : ''}`}
          placeholder="أدخل اسمك الكامل"
          disabled={loading}
        />
        {formik.touched.name && formik.errors.name && (
          <div className="invalid-feedback">{formik.errors.name}</div>
        )}
      </div>

      {/* ✅ حقل البريد الإلكتروني للعرض فقط - غير قابل للتعديل */}
      <div className={styles.formGroup}>
        <label htmlFor="profile-email">
          <i className="fas fa-envelope me-1"></i>
          البريد الإلكتروني
        </label>
        <input
          type="email"
          id="profile-email"
          value={user?.email || ''}
          className="form-control"
          disabled
          readOnly
          style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
        />
        <small className="text-muted">
          <i className="fas fa-info-circle me-1"></i>
          البريد الإلكتروني لا يمكن تغييره
        </small>
      </div>

      <button
        type="submit"
        className={styles.btnPrimary}
        disabled={loading || !formik.dirty || !formik.isValid}
      >
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
            جاري الحفظ...
          </>
        ) : (
          <>
            <i className="fas fa-save me-2"></i>
            حفظ التغييرات
          </>
        )}
      </button>
    </form>
  );
};

export default NameEmailForm;