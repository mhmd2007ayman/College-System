import React, { useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContextUser';
import api from '../../../api/axios';
import styles from '../../../styles/ProfileSettings.module.css';
import { FaSignOutAlt } from 'react-icons/fa';

const DangerZone = () => {
  const { logout } = useContext(AuthContext);
  const navigate   = useNavigate();
  const isLoggingOut = useRef(false);

  const handleLogout = async () => {
    if (isLoggingOut.current) return;
    if (!window.confirm('هل أنت متأكد من تسجيل الخروج؟')) return;

    isLoggingOut.current = true;

    try {
      // ✅ أولاً: أرسل الطلب للسيرفر (التوكن لا يزال موجوداً)
      await api.post('/auth/logout');
    } catch {
      // تجاهل الخطأ — سننظف من الـ client على أي حال
    } finally {
      // ✅ ثانياً: نظف الـ state المحلية
      logout();
      // ✅ ثالثاً: انتقل للصفحة — بعد cleanup وليس قبله
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className={styles.dangerZone}>
      <h3><FaSignOutAlt style={{ marginLeft: '8px' }} /> تسجيل الخروج</h3>
      <p>سيتم إنهاء جلستك الحالية وستحتاج إلى تسجيل الدخول مرة أخرى للوصول إلى حسابك.</p>
      <button className={styles.btnDanger} onClick={handleLogout}>
        تأكيد تسجيل الخروج
      </button>
    </div>
  );
};

export default DangerZone;