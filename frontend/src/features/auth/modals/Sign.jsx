

//                 .oneOf([Yup.ref("password")], 'كلمة المرور غير متطابقة')
//                 .required('تأكيد كلمة المرور مطلوب'),

//                         >

//                         >

//                         لديك حساب ؟
//                         >
//                             تسجيل الدخول

//                 Register with Google

//         .oneOf([Yup.ref('password')], 'كلمة المرور غير متطابقة')
//         .required('تأكيد كلمة المرور مطلوب'),

//               إسم المستخدم

//               البريد الإلكتروني

//             >
//               كلمة المرور

//             >
//               تأكيد كلمة المرور

//                 طالب
//                 دكتور

//               تسجيل حساب جديد

//             لديك حساب ؟
//             >
//               تسجيل الدخول

//         Register with Google

import { useFormik } from 'formik';
import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { AuthContext } from '../../../context/AuthContextUser';
import { PasswordContext } from '../../../context/Password';
import { SwitchContext } from '../../../context/SwitchBody';
import { LoginByGoogleContext } from '../../../context/LoginByGoogle';
import { toast } from 'react-toastify';
import api from '../../../api/axios';
import Google from '../../../assets/logos/google-color.svg';
import '../../../styles/login.css';
 
const Sign = () => {
  const { login } = useContext(AuthContext);
  const { showHiddenPass, eye, passwords } = useContext(PasswordContext);
  const { verficationSign, register , Login } = useContext(SwitchContext);
  const { loginWithGoogle } = useContext(LoginByGoogleContext);
  const navigate = useNavigate();
 
  const [isLoading, setIsLoading] = useState(false);
  const [customError, setCustomError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
 
  async function handleRegister(formValues) {
    setIsLoading(true);
    setCustomError('');
    setSuccessMessage('');
 
    try {
      const res = await api.post('/auth/register', {
        name: formValues.name,
        email: formValues.email,
        password: formValues.password,
        role: formValues.role,
      });
 
      if (res.data.message) {
        setSuccessMessage('تم إنشاء الحساب بنجاح! يرجى التحقق من بريدك الإلكتروني لإكمال التسجيل.');
        toast.success('تم إنشاء الحساب! تحقق من بريدك الإلكتروني.');
 
        setTimeout(() => {
         verficationSign()
        }, 3000);
      }
    } catch (err) {
      console.error('Register error:', err);
      setCustomError(err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  }
 
  const validationSchema = Yup.object({
    name: Yup.string()
      .required('الاسم مطلوب')
      .min(3, 'الاسم يجب أن يكون 3 أحرف على الأقل'),
    email: Yup.string()
      .email('البريد الإلكتروني غير صحيح')
      .required('البريد الإلكتروني مطلوب'),
    password: Yup.string()
      .required('كلمة المرور مطلوبة')
      .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    //   .oneOf([Yup.ref('password')], 'كلمتا المرور غير متطابقتين')
    //   .required('تأكيد كلمة المرور مطلوب'),
    role: Yup.string()
      .required('اختر الدور'),
  });
 
  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      role: '',
    },
    validationSchema,
    onSubmit: handleRegister,
  });
 
  return (
    <div className={`login__form ${register}`}>
      <form onSubmit={formik.handleSubmit}>
        <p className="text-dark fs-2 fw-bolder text-center">إنشاء حساب</p>
 
        {/* رسالة النجاح */}
        {successMessage && (
          <div className="alert alert-success">{successMessage}</div>
        )}
 
        {/* رسالة الخطأ */}
        {customError && (
          <div className="alert alert-danger">{customError}</div>
        )}
 
        {/* الاسم */}
        <div className="input-group mb-3">
          <div className="form-floating">
            <input
              type="text"
              className={`form-control ${formik.errors.name && formik.touched.name ? 'is-invalid' : ''}`}
              id="sign-name"
              name="name"
              placeholder="الاسم"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.name}
            />
            {formik.errors.name && formik.touched.name && (
              <div className="invalid-feedback d-block">{formik.errors.name}</div>
            )}
            <label htmlFor="sign-name" className='rtlInput'>الاسم الكامل</label>
          </div>
        </div>
 
        {/* البريد الإلكتروني */}
        <div className="input-group mb-2">
          <div className="form-floating">
            <input
              type="email"
              className={`form-control ${formik.errors.email && formik.touched.email ? 'is-invalid' : ''}`}
              id="sign-email"
              name="email"
              placeholder="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            {formik.errors.email && formik.touched.email && (
              <div className="invalid-feedback d-block">{formik.errors.email}</div>
            )}
            <label htmlFor="sign-email" className='rtlInput'>البريد الإلكتروني</label>
          </div>
        </div>
 
        {/* كلمة المرور */}
        <div className="input-group mb-2">
          <div className="form-floating position-relative">           
            <span
              onClick={showHiddenPass}
              style={{
                cursor: 'pointer',
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
              }}
            >
              {eye}
            </span>
            <input
              type={passwords}
              className={`form-control ${formik.errors.password && formik.touched.password ? 'is-invalid' : ''}`}
              style={{ paddingLeft: '40px' }}
              id="sign-password"
              name="password"
              placeholder="password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
            />
            {formik.errors.password && formik.touched.password && (
              <div className="invalid-feedback d-block">{formik.errors.password}</div>
            )}
            <label htmlFor="sign-password" className='rtlInput'>كلمة المرور</label>
          </div>
        </div>

        {/* اختيار الدور */}
        <div className="input-group mb-2">
          <label className="form-label w-100">اختر نوع الحساب:</label>
          <div className="d-flex w-100 flex-row justify-content-around align-items-center p-2 border rounded">
            <div className="form-check">
              <input
                type="radio"
                id="sign-student"
                value="student"
                name="role"
                className="form-check-input"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                checked={formik.values.role === 'student'}
              />
              <label className="form-check-label" htmlFor="sign-student">
                طالب
              </label>
            </div>
            <div className="form-check">
              <input
                type="radio"
                id="sign-doctor"
                value="doctor"
                name="role"
                className="form-check-input"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                checked={formik.values.role === 'doctor'}
              />
              <label className="form-check-label" htmlFor="sign-doctor">
                دكتور
              </label>
            </div>
          </div>
          {formik.errors.role && formik.touched.role && (
            <div className="text-danger small mt-1 text-center w-100">{formik.errors.role}</div>
          )}
        </div>
 
        {/* زر التسجيل */}
        <div className="d-grid gap-2 m-2">
          {isLoading ? (
            <button className="btn btn-success" type="button" disabled>
              <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
              جاري إنشاء الحساب...
            </button>
          ) : (
            <button className="btn btn-success" type="submit">
              إنشاء حساب
            </button>
          )}
        </div>
 
        {/* تسجيل الدخول */}
        <div className="text-center mt-2">
          <span className="text-dark fs-6 fw-normal">
            لديك حساب بالفعل؟{' '}
            <span
              className="fs-6 text-primary text-decoration-underline"
              onClick={Login}
              style={{ cursor: 'pointer' }}
            >
              سجل الدخول
            </span>
          </span>
        </div>

      </form>
    </div>
  );
};
 
export default Sign;
 