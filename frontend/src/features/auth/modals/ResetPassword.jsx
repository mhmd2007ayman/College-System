

//         .oneOf([Yup.ref('password')], 'غير متطابق')
//         .required('تأكيد كلمة المرور مطلوب'),

//           >
//               ? 'جاري الإرسال...'
//               : resendCooldown > 0
//               ? `إعادة الإرسال (${resendCooldown} ثانية)`
//               : 'إعادة إرسال الرمز'}
//             العودة لتسجيل الدخول

import React, { useState, useContext } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { SwitchContext } from '../../../context/SwitchBody';
import { PasswordContext } from '../../../context/Password';
import api from '../../../api/axios';
import { toast } from 'react-toastify';
import '../../../styles/login.css';
 
const ResetPassword = () => {
  const { Login, resetPassword: resetPasswordClass } = useContext(SwitchContext);
  const { showHiddenPass, eye, passwords } = useContext(PasswordContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
 
  const email = localStorage.getItem('pending_reset_email') || '';
  const code = localStorage.getItem('pending_reset_code') || '';
 
  const formik = useFormik({
    initialValues: {
      password: '',
      password_confirmation: '',
    },
    validationSchema: Yup.object({
      password: Yup.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل').required('كلمة المرور مطلوبة'),
      password_confirmation: Yup.string()
        .oneOf([Yup.ref('password')], 'كلمتا المرور غير متطابقتين')
        .required('تأكيد كلمة المرور مطلوب'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError('');
      setSuccess('');
      try {
        const res = await api.post('/auth/reset-password', {
          email: email,
          code: code,
          password: values.password,
          password_confirmation: values.password_confirmation,
        });
        setSuccess(res.data.message || 'تم تغيير كلمة المرور بنجاح');
        toast.success('تم تغيير كلمة المرور!');
        localStorage.removeItem('pending_reset_email');
        localStorage.removeItem('pending_reset_code');
        setTimeout(() => Login(), 2000);
      } catch (err) {
        console.error('Reset password error:', err);
        setError(err.response?.data?.message || 'فشل تغيير كلمة المرور');
      } finally {
        setLoading(false);
      }
    },
  });
 
  return (
    <div className={`login__form ${resetPasswordClass}`}>
      <h3 className="text-center mb-4">إعادة تعيين كلمة المرور</h3>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
 
      <form onSubmit={formik.handleSubmit}>
        {/* عرض البريد الإلكتروني كنص ثابت */}
        <div className="mb-3">
          <label className="form-label fw-bold rtlInput" >البريد الإلكتروني</label>
          <div className="form-control-plaintext border rounded p-2 bg-light">{email}</div>
        </div>
 
        {/* رمز التحقق */}
        <div className="input-group mb-3">
          <div className="form-floating">
            {/* <input
              type="text"
              className={`form-control ${formik.errors.code && formik.touched.code ? 'is-invalid' : ''}`}
              id="reset-code"
              name="code"
              placeholder="رمز التحقق"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.code}
              maxLength={6}
            /> */}
            <div className="form-control-plaintext border rounded p-2 bg-light">{code}</div>
           
            {/* {formik.errors.code && formik.touched.code && (
              <div className="invalid-feedback d-block">{formik.errors.code}</div>
            )} */}
            {/* <label htmlFor="reset-code">رمز التحقق (6 أرقام)</label> */}
          </div>
        </div>
 
        {/* كلمة المرور الجديدة */}
        <div className="input-group mb-3">
          <div className="form-floating position-relative">
            <input
              type={passwords}
              className={`form-control ${formik.errors.password && formik.touched.password ? 'is-invalid' : ''}`}
              style={{ paddingLeft: '40px' }}
              id="reset-password"
              name="password"
              placeholder="password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
            />
            <span onClick={showHiddenPass} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', zIndex: 10 }}>
              {eye}
            </span>
            {formik.errors.password && formik.touched.password && (
              <div className="invalid-feedback d-block">{formik.errors.password}</div>
            )}
            <label htmlFor="reset-password" className='rtlInput'>كلمة المرور الجديدة</label>
          </div>
        </div>
 
        {/* تأكيد كلمة المرور */}
        <div className="input-group mb-3">
          <div className="form-floating position-relative">
            <input
              type={passwords}
              className={`form-control ${formik.errors.password_confirmation && formik.touched.password_confirmation ? 'is-invalid' : ''}`}
              style={{ paddingLeft: '40px' }}
              id="reset-password-confirm"
              name="password_confirmation"
              placeholder="تأكيد"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password_confirmation}
            />
            <span onClick={showHiddenPass} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', zIndex: 10 }}>
              {eye}
            </span>
            {formik.errors.password_confirmation && formik.touched.password_confirmation && (
              <div className="invalid-feedback d-block">{formik.errors.password_confirmation}</div>
            )}
            <label htmlFor="reset-password-confirm" className='rtlInput'>تأكيد كلمة المرور</label>
          </div>
        </div>
 
        <div className="d-grid gap-2 m-2">
          {loading ? (
            <button className="btn btn-primary" type="button" disabled>
              <span className="spinner-border spinner-border-sm ms-2" role="status"></span>
              جاري التحديث...
            </button>
          ) : (
            <button className="btn btn-primary" type="submit">تغيير كلمة المرور</button>
          )}
        </div>
 
        <div className="text-center mt-3">
          <span className="text-primary text-decoration-underline" onClick={Login} style={{ cursor: 'pointer' }}>
            العودة لتسجيل الدخول
          </span>
        </div>
      </form>
    </div>
  );
};
 
export default ResetPassword;