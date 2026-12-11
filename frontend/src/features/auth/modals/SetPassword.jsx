

//         .min(8, "كلمة المرور لا تقل عن 8 أحرف")
//         .required("كلمة المرور مطلوبة"),
//         .oneOf([Yup.ref("password")], "كلمة المرور غير متطابقة")
//         .required("تأكيد كلمة المرور مطلوب"),

//             >

//             >

//             طالب

//             دكتور

//           ? '/auth/complete-google-registration'
//           : '/auth/set-password';

//           ? { ...values, temp_token: tempToken }
//           : values;

import React, { useContext, useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContextUser';
import { PasswordContext } from '../../../context/Password';
import api from '../../../api/axios';
import { toast } from 'react-toastify';
import '../../../styles/login.css';

const SetPassword = () => {
  const [params] = useSearchParams();
  const tempToken = params.get('temp_token');
  const navigate = useNavigate();

  const { setUserAndToken } = useContext(AuthContext);
  const { showHiddenPass, eye, passwords } = useContext(PasswordContext);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // ✅ التحقق من صحة temp_token عند تحميل الصفحة
  useEffect(() => {
    if (!tempToken) {
      setError('رابط غير صالح أو مفقود. يرجى المحاولة مرة أخرى.');
      setPageLoading(false);
      return;
    }

    // التحقق من أن التوكن يمكن فك تشفيره (اختياري - يمكن إزالته إذا كان الباكيند يتولى ذلك)
    setPageLoading(false);
  }, [tempToken]);

  const formik = useFormik({
    initialValues: {
      password: '',
      password_confirmation: '',
      role: '',
    },
    validationSchema: Yup.object({
      password: Yup.string()
        .min(8, 'كلمة المرور لا تقل عن 8 أحرف')
        .required('كلمة المرور مطلوبة'),
      password_confirmation: Yup.string()
        .oneOf([Yup.ref('password')], 'كلمتا المرور غير متطابقتين')
        .required('تأكيد كلمة المرور مطلوب'),
      role: Yup.string()
        .required('اختر نوع الحساب (طالب أو دكتور)'),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      setError('');

      try {
        // ✅ التحقق من وجود temp_token قبل الإرسال
        if (tempToken) {
          // ✅ حالة التسجيل عبر Google لأول مرة - إكمال التسجيل
          const payload = {
            temp_token: tempToken,
            password: values.password,
            password_confirmation: values.password_confirmation,
            role: values.role,
          };

          const res = await api.post('/auth/complete-google-registration', payload);

          const { user, token, expires_at, message } = res.data;

          if (!user || !token) {
            throw new Error('استجابة غير مكتملة من الخادم');
          }

          // ✅ حفظ بيانات المستخدم والتوكن
          setUserAndToken(user, token);

          toast.success(message || 'تم إنشاء الحساب بنجاح!');

          // ✅ التوجيه حسب الدور
          if (user.role === 'doctor') {
            navigate('/Doctor');
          } else if (user.role === 'student') {
            navigate('/student');
          } else {
            navigate('/');
          }
        } else {
          // ✅ حالة تحديث كلمة المرور للمستخدم المسجل
          const res = await api.post('/auth/set-password', {
            password: values.password,
            password_confirmation: values.password_confirmation,
            role: values.role,
          });

          toast.success(res.data.message || 'تم تحديث البيانات بنجاح');
          navigate('/login');
        }
      } catch (err) {
        console.error('SetPassword error:', err);

        if (err.response) {
          const serverMessage = err.response.data?.message;
          const serverErrors = err.response.data?.errors;

          if (serverErrors) {
            // عرض أخطاء التحقق من Laravel
            const errorMessages = Object.values(serverErrors).flat().join(' - ');
            setError(errorMessages);
          } else if (serverMessage) {
            setError(serverMessage);
          } else {
            setError(`خطأ من الخادم: ${err.response.status}`);
          }
        } else if (err.request) {
          setError('لا يمكن الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت.');
        } else {
          setError(err.message || 'حدث خطأ غير متوقع');
        }
      } finally {
        setLoading(false);
      }
    },
  });

  if (pageLoading) {
    return (
      <div className="login__form">
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
          <p className="mt-2">جاري التحقق من الرابط...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login__form">
      <h3 className="text-center mb-4">
        {tempToken ? 'إكمال التسجيل باستخدام Google' : 'تعيين كلمة المرور'}
      </h3>

      <p className="text-muted text-center mb-3">
        {tempToken
          ? 'اختر نوع حسابك وأدخل كلمة المرور لإكمال التسجيل'
          : 'أدخل كلمة المرور الجديدة'}
      </p>

      {/* عرض الأخطاء */}
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      <form onSubmit={formik.handleSubmit}>
        {/* حقل كلمة المرور */}
        <div className="input-group mb-3">
          <div className="form-floating position-relative">
            <input
              type={passwords}
              className={`form-control ${formik.errors.password && formik.touched.password ? 'is-invalid' : ''}`}
              placeholder="كلمة المرور"
              style={{ paddingLeft: '40px' }}
              {...formik.getFieldProps('password')}
            />
            <span
              onClick={showHiddenPass}
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', zIndex: 10 }}
            >
              {eye}
            </span>
            <label >كلمة المرور</label>
            {formik.errors.password && formik.touched.password && (
              <div className="invalid-feedback">{formik.errors.password}</div>
            )}
          </div>
        </div>

        {/* تأكيد كلمة المرور */}
        <div className="input-group mb-3">
          <div className="form-floating position-relative">
            <input
              type={passwords}
              className={`form-control ${formik.errors.password_confirmation && formik.touched.password_confirmation ? 'is-invalid' : ''}`}
              placeholder="تأكيد كلمة المرور"
              style={{ paddingLeft: '40px' }}
              {...formik.getFieldProps('password_confirmation')}
            />
            <span
              onClick={showHiddenPass}
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', zIndex: 10 }}
            >
              {eye}
            </span>
            <label >تأكيد كلمة المرور</label>
            {formik.errors.password_confirmation && formik.touched.password_confirmation && (
              <div className="invalid-feedback">{formik.errors.password_confirmation}</div>
            )}
          </div>
        </div>

        {/* اختيار الدور */}
        <div className="input-group mb-3">
          <label className="form-label w-100">اختر نوع الحساب:</label>
          <div className="d-flex w-100 flex-row justify-content-around align-items-center p-2 border rounded">
            <div className="form-check">
              <input
                type="radio"
                id="set-student"
                value="student"
                name="role"
                className="form-check-input"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                checked={formik.values.role === 'student'}
              />
              <label className="form-check-label" htmlFor="set-student">
                طالب
              </label>
            </div>
            <div className="form-check">
              <input
                type="radio"
                id="set-doctor"
                value="doctor"
                name="role"
                className="form-check-input"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                checked={formik.values.role === 'doctor'}
              />
              <label className="form-check-label" htmlFor="set-doctor">
                دكتور
              </label>
            </div>
          </div>
          {formik.errors.role && formik.touched.role && (
            <div className="text-danger small mt-1">{formik.errors.role}</div>
          )}
        </div>

        {/* زر الإرسال */}
        <button
          className="btn btn-primary w-100"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
              جاري الحفظ...
            </>
          ) : (
            tempToken ? 'إكمال التسجيل' : 'حفظ كلمة المرور'
          )}
        </button>
      </form>
    </div>
  );
};

export default SetPassword;