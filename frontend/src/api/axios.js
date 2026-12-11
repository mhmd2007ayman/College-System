import axios from 'axios';
import { API_URL } from '../config/env';

// عميل الـ API الوحيد في المشروع. كل الملفات تستورد منه.
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ─── التوكن: Bearer token (Sanctum) ──────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    // لو بنبعت FormData سيب المتصفح يحط الـ boundary بنفسه
    if (config.data instanceof FormData) delete config.headers['Content-Type'];
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── 401: التوكن باظ أو انتهى → رجّعه للوجين ─────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      if (!path.includes('/login')) {
        clearAuth();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const setTokenExpiry = (days = 7) => {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + days);
  const iso = expiry.toISOString();
  localStorage.setItem('token_expires_at', iso);
  return iso;
};

export const clearAuth = () => {
  ['token', 'user', 'user_id', 'token_expires_at', 'pending_verification_email'].forEach((k) =>
    localStorage.removeItem(k)
  );
  delete api.defaults.headers.common.Authorization;
};

export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const expiresAt = localStorage.getItem('token_expires_at');
  if (!token || !expiresAt) return false;
  return new Date(expiresAt) > new Date();
};

export default api;
