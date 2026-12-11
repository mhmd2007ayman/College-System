// كل إعدادات البيئة في مكان واحد. غيّرها من ملف .env مش من الكود.
export const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '');
export const BASE_URL = API_URL.replace(/\/api$/, '');

// رابط الصور اللي متخزنة في storage (avatars, الأخبار...)
export const storageUrl = (path, fallback = null) => {
  if (!path) return fallback;
  if (/^https?:\/\//.test(path)) return path;
  return `${BASE_URL}/storage/${String(path).replace(/^\/?(storage\/)?/, '')}`;
};
