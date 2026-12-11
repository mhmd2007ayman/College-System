

//     resendResetCode, // ← تصدير الدالة الجديدة

//       throw err;

//       user, 
//       loading, 
//       login, 
//       logout, 
//       isDoctor, 
//       isStudent, 
//       isAdmin 

import React, { createContext, useState, useEffect, useCallback } from 'react';
import api, { setTokenExpiry, clearAuth } from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      const expiresAt = localStorage.getItem('token_expires_at');

      if (storedUser && token && expiresAt) {
        if (new Date(expiresAt) > new Date()) {
          setUser(JSON.parse(storedUser));
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
          clearAuth();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const setUserAndToken = useCallback((userData, token) => {
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const expiry = setTokenExpiry(7);
      localStorage.setItem('token_expires_at', expiry);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user: userData, token, expires_at } = res.data;

      if (!userData || !token) {
        throw new Error('بيانات الاستجابة غير مكتملة من الخادم');
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('user_id', userData.id);

      const expiry = expires_at || setTokenExpiry(7);
      localStorage.setItem('token_expires_at', expiry);

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || err.message || 'فشل تسجيل الدخول',
        status: err.response?.status,
        response: err.response
      };
    }
  }, []);

  const resendVerificationCode = useCallback(async (email) => {
    try {
      const res = await api.post('/auth/resend-verification', { email });
      return { success: true, message: res.data.message };
    } catch (err) {
      throw err;
    }
  }, []);

  const googleLogin = useCallback(async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');

      if (!token) {
        throw new Error('لم يتم العثور على توكن المصادقة');
      }

      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const res = await api.get('/auth/me');
      const userData = res.data.user ?? res.data;

      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('user_id', userData.id);
        setTokenExpiry(7);
        setUser(userData);
      }

      return { success: true, user: userData };
    } catch (err) {
      clearAuth();
      setUser(null);
      return {
        success: false,
        error: err.response?.data?.message || err.message || 'فشل تسجيل الدخول عبر Google'
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // تجاهل الأخطاء عند تسجيل الخروج
    } finally {
      clearAuth();
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  const isDoctor = user?.role === 'doctor';
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      loading,
      login,
      logout,
      googleLogin,
      resendVerificationCode,
      setUserAndToken,
      isDoctor,
      isStudent,
      isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
};