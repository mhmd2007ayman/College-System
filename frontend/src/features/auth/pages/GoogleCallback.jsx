

//         "Content-Type": "application/json",
//       .then(async (res) => {
//           throw new Error(`HTTP ${res.status}: ${text}`);
//       .then((userData) => {

//       .catch((err) => {
        
//       .finally(() => {

//         .then((res) => {

//         .catch(() => {
//           delete api.defaults.headers.common['Authorization'];

import { useEffect, useContext, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContextUser';
import api from '../../../api/axios';

export default function GoogleCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setUserAndToken } = useContext(AuthContext);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('processing'); // processing | error | redirecting

  useEffect(() => {
    const token = params.get('token');
    const errorParam = params.get('error');

    // ✅ التعامل مع أخطاء Google OAuth
    if (errorParam) {
      setError('فشل المصادقة عبر Google. يرجى المحاولة مرة أخرى.');
      setStatus('error');
      return;
    }

    // ✅ التحقق من وجود التوكن
    if (!token) {
      setError('لم يتم استلام توكن المصادقة. يرجى المحاولة مرة أخرى.');
      setStatus('error');
      return;
    }

    // ✅ حفظ التوكن مؤقتاً والحصول على بيانات المستخدم
    localStorage.setItem('token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setStatus('processing');

    api.get('/auth/me')
      .then((res) => {
        const user = res.data.user ?? res.data;

        if (!user) {
          throw new Error('لم يتم العثور على بيانات المستخدم');
        }

        // ✅ حفظ بيانات المستخدم
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user_id', user.id);

        setUserAndToken(user, token);
        setStatus('redirecting');

        // ✅ التوجيه حسب الدور
        setTimeout(() => {
          if (user.role === 'admin') {
            navigate('/admin-dashboard', { replace: true });
          } else if (user.role === 'doctor') {
            navigate('/Doctor', { replace: true });
          } else if (user.role === 'student') {
            navigate('/student', { replace: true });
          } else {
            navigate('/', { replace: true });
          }
        }, 500);
      })
      .catch((err) => {
        console.error('Google callback error:', err);

        // ✅ تنظيف البيانات عند الفشل
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_id');
        localStorage.removeItem('token_expires_at');
        delete api.defaults.headers.common['Authorization'];

        const errorMessage = err.response?.data?.message || 'فشل تسجيل الدخول عبر Google';
        setError(errorMessage);
        setStatus('error');

        // ✅ إعادة التوجيه لصفحة تسجيل الدخول بعد 3 ثواني
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 3000);
      });
  }, [params, navigate, setUserAndToken]);

  // ✅ عرض حالة المعالجة
  if (status === 'processing' || status === 'redirecting') {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
          <p className="fs-5 text-muted">
            {status === 'redirecting' ? 'جاري التوجيه...' : 'جاري تسجيل الدخول...'}
          </p>
        </div>
      </div>
    );
  }

  // ✅ عرض حالة الخطأ بدون إعادة تحميل الصفحة
  if (status === 'error') {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center vh-100 bg-light">
        <div className="text-center p-4 bg-white rounded shadow-sm" style={{ maxWidth: '400px', width: '90%' }}>
          <div className="text-danger mb-3">
            <i className="fas fa-times-circle" style={{ fontSize: '3rem' }}></i>
          </div>
          <h4 className="text-danger mb-3">فشل تسجيل الدخول</h4>
          <p className="text-muted mb-3">{error}</p>
          <p className="text-muted small">سيتم إعادة توجيهك لصفحة تسجيل الدخول...</p>
          <button
            className="btn btn-primary w-100"
            onClick={() => navigate('/login', { replace: true })}
          >
            الذهاب لتسجيل الدخول الآن
          </button>
        </div>
      </div>
    );
  }

  return null;
}