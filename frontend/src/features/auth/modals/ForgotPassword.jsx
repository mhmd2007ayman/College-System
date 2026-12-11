

//           أدخل بريدك الإلكتروني وسنرسل لك رمز تحقق لإعادة تعيين كلمة المرور.

//           >
//             العودة لتسجيل الدخول

import React, { useState, useContext } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { SwitchContext } from '../../../context/SwitchBody';
import api from '../../../api/axios';
import { toast } from 'react-toastify';
import '../../../styles/login.css';
 
const ForgotPassword = () => {
  const { Login, verficationLogin, forgotPassword } = useContext(SwitchContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
 
  const formik = useFormik({
    initialValues: { email: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('البريد الإلكتروني غير صحيح').required('البريد الإلكتروني مطلوب'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError('');
      setSuccess('');
      try {
        const res = await api.post('/auth/forgot-password', { email: values.email });
        setSuccess(res.data.message || 'تم إرسال رمز التحقق إلى بريدك الإلكتروني');
        toast.success('تم إرسال رمز التحقق!');
        localStorage.setItem('pending_reset_email', values.email);
        setTimeout(() => verficationLogin(), 2000);
      } catch (err) {
        console.error('Forgot password error:', err);
        setError(err.response?.data?.message || 'فشل إرسال رمز التحقق');
      } finally {
        setLoading(false);
      }
    },
  });
 
  return (
    <div className={`login__form ${forgotPassword}`}>
      <h3 className="text-center mb-4">نسيت كلمة المرور</h3>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <p className="text-muted text-center mb-3">
        أدخل بريدك الإلكتروني وسنرسل لك رمز تحقق لإعادة تعيين كلمة المرور
      </p>
      <form onSubmit={formik.handleSubmit}>
        <div className="input-group mb-3">
          <div className="form-floating">
            <input
              type="email"
              className={`form-control ${formik.errors.email && formik.touched.email ? 'is-invalid' : ''}`}
              id="forgot-email"
              name="email"
              placeholder="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            {formik.errors.email && formik.touched.email && (
              <div className="invalid-feedback d-block">{formik.errors.email}</div>
            )}
            <label htmlFor="forgot-email">البريد الإلكتروني</label>
          </div>
        </div>
        <div className="d-grid gap-2 m-2">
          {loading ? (
            <button className="btn btn-primary" type="button" disabled>
              <span className="spinner-border spinner-border-sm ms-2" role="status"></span>
              جاري الإرسال...
            </button>
          ) : (
            <button className="btn btn-primary" type="submit">إرسال رمز التحقق</button>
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
 
export default ForgotPassword;
 