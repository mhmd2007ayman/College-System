

//         .min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل')
//         .required('كلمة المرور الجديدة مطلوبة'),
//         .oneOf([Yup.ref('new_password')], 'كلمة المرور غير متطابقة')
//         .required('تأكيد كلمة المرور مطلوب'),

import React, { useState, useContext } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api, { clearAuth } from '../../../api/axios';
import styles from '../../../styles/ProfileSettings.module.css';
import { FaEye, FaEyeSlash, FaKey } from 'react-icons/fa';
import { PasswordContext } from '../../../context/Password';

const PasswordForm = ({ onUpdate }) => {
  const { showHiddenPass, eye, passwords } = useContext(PasswordContext);
  const [loading, setLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const formik = useFormik({
    initialValues: {
      current_password: '',
      new_password: '',
      new_password_confirmation: '',
    },
    validationSchema: Yup.object({
      current_password: Yup.string()
        .required('كلمة المرور الحالية مطلوبة'),
      new_password: Yup.string()
        .min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل')
        .required('كلمة المرور الجديدة مطلوبة')
        .notOneOf([Yup.ref('current_password')], 'كلمة المرور الجديدة يجب أن تختلف عن الحالية'),
      new_password_confirmation: Yup.string()
        .oneOf([Yup.ref('new_password')], 'كلمة المرور غير متطابقة')
        .required('تأكيد كلمة المرور مطلوب'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const res = await api.put('/user/password', {
          current_password: values.current_password,
          new_password: values.new_password,
          new_password_confirmation: values.new_password_confirmation,
        });

        onUpdate({ success: res.data.message || 'تم تغيير كلمة المرور بنجاح' });
        formik.resetForm();
        // الباك بيمسح كل التوكنات بعد تغيير الباسورد، فلازم لوجين جديد
        setTimeout(() => {
          clearAuth();
          window.location.href = '/login';
        }, 1500);
      } catch (err) {
        console.error('Password update error:', err);

        if (err.response) {
          const status = err.response.status;
          const serverMessage = err.response.data?.message;
          const serverErrors = err.response.data?.errors;

          if (status === 422 && serverMessage === 'كلمة المرور الحالية غير صحيحة') {
            onUpdate({ error: 'كلمة المرور الحالية غير صحيحة' });
          } else if (serverErrors) {
            const errorMessages = Object.values(serverErrors).flat().join(' - ');
            onUpdate({ error: errorMessages });
          } else if (serverMessage) {
            onUpdate({ error: serverMessage });
          } else {
            onUpdate({ error: 'فشل تغيير كلمة المرور' });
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
        <FaKey style={{ marginLeft: '8px' }} />
        تغيير كلمة المرور
      </h3>

      {/* كلمة المرور الحالية */}
      <div className={styles.formGroup}>
        <label>كلمة المرور الحالية</label>
        <div className={styles.passwordField}>
          <input
            type={showCurrent ? 'text' : 'password'}
            {...formik.getFieldProps('current_password')}
            className={`form-control ${formik.touched.current_password && formik.errors.current_password ? 'is-invalid' : ''}`}
            placeholder="أدخل كلمة المرور الحالية"
            disabled={loading}
          />
          <span className={styles.passwordToggle} onClick={() => setShowCurrent(!showCurrent)}>
            {showCurrent ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {formik.touched.current_password && formik.errors.current_password && (
          <div className="text-danger small mt-1">{formik.errors.current_password}</div>
        )}
      </div>

      {/* كلمة المرور الجديدة */}
      <div className={styles.formGroup}>
        <label>كلمة المرور الجديدة</label>
        <div className={styles.passwordField}>
          <input
            type={showNew ? 'text' : 'password'}
            {...formik.getFieldProps('new_password')}
            className={`form-control ${formik.touched.new_password && formik.errors.new_password ? 'is-invalid' : ''}`}
            placeholder="أدخل كلمة المرور الجديدة (8 أحرف على الأقل)"
            disabled={loading}
          />
          <span className={styles.passwordToggle} onClick={() => setShowNew(!showNew)}>
            {showNew ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {formik.touched.new_password && formik.errors.new_password && (
          <div className="text-danger small mt-1">{formik.errors.new_password}</div>
        )}
      </div>

      {/* تأكيد كلمة المرور الجديدة */}
      <div className={styles.formGroup}>
        <label>تأكيد كلمة المرور الجديدة</label>
        <div className={styles.passwordField}>
          <input
            type={showConfirm ? 'text' : 'password'}
            {...formik.getFieldProps('new_password_confirmation')}
            className={`form-control ${formik.touched.new_password_confirmation && formik.errors.new_password_confirmation ? 'is-invalid' : ''}`}
            placeholder="أعد إدخال كلمة المرور الجديدة"
            disabled={loading}
          />
          <span className={styles.passwordToggle} onClick={() => setShowConfirm(!showConfirm)}>
            {showConfirm ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>
        {formik.touched.new_password_confirmation && formik.errors.new_password_confirmation && (
          <div className="text-danger small mt-1">{formik.errors.new_password_confirmation}</div>
        )}
      </div>

      <button
        type="submit"
        className={styles.btnPrimary}
        disabled={loading || !formik.isValid || !formik.dirty}
      >
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
            جاري التحديث...
          </>
        ) : (
          <>
            <FaKey className="me-2" />
            تحديث كلمة المرور
          </>
        )}
      </button>
    </form>
  );
};

export default PasswordForm;