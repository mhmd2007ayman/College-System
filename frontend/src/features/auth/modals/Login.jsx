  

//     async function handleLogin(formValues) {

//                         >

//                         نسيت كلمة المرور؟

//                         ليس لديك حساب ؟
//                         >
//                             للتسجيل

//                 Login with Google

//   async function handleLogin(formValues) {

//               >

//               البريد الإلكتروني

//             >
//               كلمة المرور

//           >
//             نسيت كلمة المرور؟

//               تسجيل الدخول

//             ليس لديك حساب ؟
//             >
//               للتسجيل

//         Login with Google

import { useFormik } from 'formik';
import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { AuthContext } from '../../../context/AuthContextUser';
import { PasswordContext } from '../../../context/Password';
import { SwitchContext } from '../../../context/SwitchBody';
import { LoginByGoogleContext } from '../../../context/LoginByGoogle';
import { toast } from 'react-toastify';
import Google from '../../../assets/logos/google-color.svg';
import '../../../styles/login.css';
 
const Login = () => {
  const { login, resendVerificationCode } = useContext(AuthContext);
  const { showHiddenPass, eye, passwords } = useContext(PasswordContext);
  const { Regester, register, ForgotPassword, verficationLogin, login: loginClass } = useContext(SwitchContext);
  const { loginWithGoogle } = useContext(LoginByGoogleContext);
  const navigate = useNavigate();
 
  const [isLoading, setIsLoading] = useState(false);
  const [customError, setCustomError] = useState('');
  const [showResendButton, setShowResendButton] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [resending, setResending] = useState(false);
 
  async function handleLogin(formValues) {
    setIsLoading(true);
    setCustomError('');
    setShowResendButton(false);
    setUserEmail(formValues.email);
 
    try {
      const result = await login(formValues.email, formValues.password);
 
      if (!result.success) {
        if (result.status === 403) {
          setCustomError('الرجاء تفعيل حسابك عبر البريد الإلكتروني أولاً');
          setShowResendButton(true);
        } else {
          setCustomError(result.error || 'خطأ في البريد الإلكتروني أو كلمة المرور');
        }
        setIsLoading(false);
        return;
      }
 
      const user = result.user;
 
      if (!user || !user.role) {
        setCustomError('حدث خطأ: لم يتم استلام بيانات المستخدم بشكل صحيح');
        setIsLoading(false);
        return;
      }
 
      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else if (user.role === 'doctor') {
        navigate('/Doctor');
      } else if (user.role === 'student') {
        navigate('/student');
      } else {
        navigate('/');
      }
 
      toast.success('تم تسجيل الدخول بنجاح!');
 
    } catch (error) {
      console.error('Login unexpected error:', error);
      setCustomError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  }
 
  const handleResendVerification = async () => {
    if (!userEmail) return;
    setResending(true);
    try {
      await resendVerificationCode(userEmail);
      toast.success('تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.');
      localStorage.setItem('pending_verification_email', userEmail);
      verficationLogin();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل إرسال رمز التحقق');
    } finally {
      setResending(false);
    }
  };
 
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('الإيميل غير صحيح')
      .required('البريد الإلكتروني مطلوب'),
    password: Yup.string()
      .required('كلمة المرور مطلوبة'),
  });
 
  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema,
    onSubmit: handleLogin,
  });
 
  return (
    <div className={`login__form ${loginClass}`}>
      <form onSubmit={formik.handleSubmit}>
        <p className="text-dark fs-2 fw-bolder text-center">تسجيل الدخول</p>
 
        {customError && (
          <div className="alert alert-danger d-flex flex-column gap-2">
            <span>{customError}</span>
            {showResendButton && (
              <button
                type="button"
                className="btn btn-warning btn-sm w-100"
                onClick={handleResendVerification}
                disabled={resending}
              >
                {resending ? 'جاري الإرسال...' : 'إعادة إرسال رمز التفعيل'}
              </button>
            )}
          </div>
        )}
 
        {/* حقل البريد الإلكتروني */}
        <div className="input-group mb-3">
          <div className="form-floating">
            <input
              type="email"
              className={`form-control ${formik.errors.email && formik.touched.email ? 'is-invalid' : ''}`}
              id="login-email"
              name="email"
              placeholder="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            {formik.errors.email && formik.touched.email && (
              <div className="invalid-feedback d-block">{formik.errors.email}</div>
            )}
            <label htmlFor="login-email" className="rtlInput">
              البريد الإلكتروني
            </label>
          </div>
        </div>
 
        {/* حقل كلمة المرور */}
        <div className="input-group mb-3">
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
              id="login-password"
              name="password"
              placeholder="password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
            />
            {formik.errors.password && formik.touched.password && (
              <div className="invalid-feedback d-block">{formik.errors.password}</div>
            )}
            <label htmlFor="login-password" className="rtlInput">
              كلمة المرور
            </label>
          </div>
        </div>
 
        {/* نسيت كلمة المرور */}
        <div className="d-flex justify-content-end mb-3">
          <span
            className="text-dark fs-6 fw-normal text-decoration-none"
            onClick={ForgotPassword}
            style={{ cursor: 'pointer' }}
          >
            نسيت كلمة المرور؟
          </span>
        </div>
 
        {/* زر تسجيل الدخول */}
        <div className="d-grid gap-2 m-2">
          {isLoading ? (
            <button className="btn btn-primary" type="button" disabled>
              <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
              جاري تسجيل الدخول...
            </button>
          ) : (
            <button className="btn btn-primary" type="submit">
              تسجيل الدخول
            </button>
          )}
        </div>
 
        {/* التسجيل */}
        <div className="text-center mt-3">
          <span className="text-dark fs-6 fw-normal">
            ليس لديك حساب؟{' '}
            <span
              className="fs-6 text-primary text-decoration-underline"
              onClick={Regester}
              style={{ cursor: 'pointer' }}
            >
              سجل الآن
            </span>
          </span>
        </div>
 
        {/* فاصل */}
        <div className="divider my-3">
          <span>أو</span>
        </div>
      </form>
 
      {/* زر تسجيل الدخول عبر Google */}
      <button
        className="google-btn w-100 py-2 d-flex align-items-center justify-content-center gap-2"
        onClick={loginWithGoogle}
        type="button"
      >
        <img src={Google} alt="Google" style={{ width: '20px', height: '20px' }} />
        <span>الدخول باستخدام Google</span>
      </button>
    </div>
  );
};
 
export default Login;