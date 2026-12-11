

//     async function loginWithGoogle() {

import React, { createContext } from 'react';
import { API_URL } from '../config/env';

export const LoginByGoogleContext = createContext();

export const LoginByGoogleProvider = ({ children }) => {
  // ✅ إعادة التوجيه لصفحة Google OAuth في الباكيند
  const loginWithGoogle = () => {
    try {
      // ✅ استخدام window.location لإعادة التوجيه المباشرة

    window.location.href = `${API_URL}/auth/google/redirect`;
      
    } catch (error) {
      console.error('Google login error:', error);
      // ✅ إظهار خطأ للمستخدم بدون إعادة تحميل
      alert('حدث خطأ أثناء محاولة الدخول عبر Google. يرجى المحاولة مرة أخرى.');
    }
  };

  return (
    <LoginByGoogleContext.Provider value={{ loginWithGoogle }}>
      {children}
    </LoginByGoogleContext.Provider>
  );
};