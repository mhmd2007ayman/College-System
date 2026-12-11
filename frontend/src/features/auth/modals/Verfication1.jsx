//   UserContext, 
//   SwitchContext 
// components/Verification.js

//             تم إرسال كود التحقق إلى بريدك الإلكتروني. الرجاء إدخال الكود للتحقق من حسابك.

//           >
//             إرسال مره أخرى

//             أدخل رمز التحقق المكون من 6 أرقام الذي تم إرساله إلى بريدك الإلكتروني:

//           >
//               ? 'جاري الإرسال...'
//               : resendCooldown > 0
//               ? `إعادة الإرسال (${resendCooldown} ثانية)`
//               : 'إرسال رمز جديد'}
//           >
//             تعديل البريد الإلكتروني

import React, { useState, useContext } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { SwitchContext } from '../../../context/SwitchBody';
import api from '../../../api/axios';
import { toast } from 'react-toastify';
import '../../../styles/login.css';
 
const Verfication1 = () => {
  const { Login, showResetPassword, verfication } = useContext(SwitchContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
 
  const pendingEmail = localStorage.getItem('pending_verification_email') || '';
  const resetEmail = localStorage.getItem('pending_reset_email') || '';
 
  const formik = useFormik({
    initialValues: { email: pendingEmail || resetEmail || '', code: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('البريد الإلكتروني غير صحيح').required('البريد الإلكتروني مطلوب'),
      code: Yup.string().required('رمز التحقق مطلوب').length(6, 'رمز التحقق يجب أن يكون 6 أرقام'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError('');
      setSuccess('');
      try {
        const isReset = !!localStorage.getItem('pending_reset_email');
        if (isReset) {
          setSuccess('تم التحقق من الرمز بنجاح');
          localStorage.setItem('pending_reset_code', values.code);
          setTimeout(() => showResetPassword(), 1000);
          return;
        }
        const res = await api.post('/auth/verify-email', { email: values.email, code: values.code });
        setSuccess(res.data.message || 'تم تفعيل البريد بنجاح!');
        toast.success('تم تفعيل حسابك!');
        localStorage.removeItem('pending_verification_email');
        setTimeout(() => Login(), 2000);
      } catch (err) {
        console.error('Verification error:', err);
        setError(err.response?.data?.message || 'رمز التحقق غير صحيح أو منتهي الصلاحية');
      } finally {
        setLoading(false);
      }
    },
  });
 
  const handleResendCode = async () => {
    if (!formik.values.email) {
      setError('أدخل البريد الإلكتروني أولاً');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/resend-verification', { email: formik.values.email });
      toast.success(res.data.message || 'تم إعادة إرسال رمز التحقق');
    } catch (err) {
      setError(err.response?.data?.message || 'فشل إعادة الإرسال');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className={`login__form ${verfication}`}>
      <h3 className="text-center mb-4">التحقق من البريد الإلكتروني</h3>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <p className="text-muted text-center mb-3">
        {localStorage.getItem('pending_reset_email')
          ? 'أدخل رمز التحقق المرسل إلى بريدك لإعادة تعيين كلمة المرور'
          : 'أدخل رمز التحقق المرسل إلى بريدك لتفعيل حسابك'}
      </p>
      <form onSubmit={formik.handleSubmit}>
        <div className="input-group mb-3">
          <div className="form-floating">
            <input
              type="email"
              className={`form-control ${formik.errors.email && formik.touched.email ? 'is-invalid' : ''}`}
              id="verify-email"
              name="email"
              placeholder="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            {formik.errors.email && formik.touched.email && (
              <div className="invalid-feedback d-block">{formik.errors.email}</div>
            )}
            <label htmlFor="verify-email" className='rtlInput'>البريد الإلكتروني</label>
          </div>
        </div>
        <div className="input-group mb-3">
          <div className="form-floating">
            <input
              type="text"
              className={`form-control ${formik.errors.code && formik.touched.code ? 'is-invalid' : ''}`}
              id="verify-code"
              name="code"
              placeholder="رمز التحقق"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.code}
              maxLength={6}
            />
            {formik.errors.code && formik.touched.code && (
              <div className="invalid-feedback d-block">{formik.errors.code}</div>
            )}
            <label htmlFor="verify-code" className='rtlInput'>رمز التحقق (6 أرقام)</label>
          </div>
        </div>
        <div className="d-grid gap-2 m-2">
          {loading ? (
            <button className="btn btn-primary" type="button" disabled>
              <span className="spinner-border spinner-border-sm ms-2" role="status"></span>
              جاري التحقق...
            </button>
          ) : (
            <button className="btn btn-primary" type="submit">تحقق</button>
          )}
        </div>
        <div className="d-flex justify-content-between mt-3">
          <span className="text-primary text-decoration-underline" onClick={handleResendCode} style={{ cursor: 'pointer' }}>
            إعادة إرسال الرمز
          </span>
          <span className="text-secondary text-decoration-underline" onClick={Login} style={{ cursor: 'pointer' }}>
            تسجيل الدخول
          </span>
        </div>
      </form>
    </div>
  );
};
 
export default Verfication1;