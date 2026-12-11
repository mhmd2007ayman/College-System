// src/utils/languageDetector.js
import { useEffect, useState } from 'react';

/**
 * كشف لغة النص (عربي / إنجليزي)
 * @param {string} text - النص المراد كشف لغته
 * @returns {string} - 'ar' للعربية، 'en' للإنجليزية، 'mixed' للخليط
 */
export const detectLanguage = (text) => {
  if (!text || text.trim() === '') return 'unknown';
  
  // نطاقات اليونيكود للعربية
  const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const englishPattern = /[a-zA-Z]/;
  
  const hasArabic = arabicPattern.test(text);
  const hasEnglish = englishPattern.test(text);
  
  if (hasArabic && hasEnglish) return 'mixed';
  if (hasArabic) return 'ar';
  if (hasEnglish) return 'en';
  
  return 'unknown';
};

/**
 * الحصول على اتجاه الكتابة بناءً على اللغة
 * @param {string} language - اللغة ('ar', 'en', 'mixed')
 * @returns {string} - 'rtl' أو 'ltr'
 */
export const getDirection = (language) => {
  if (language === 'ar') return 'rtl';
  if (language === 'en') return 'ltr';
  return 'rtl'; // الافتراضي للعربية
};

/**
 * هوك مخصص لاستخدام كشف اللغة
 * @param {string} text - النص المراقب
 * @returns {object} - معلومات اللغة والاتجاه
 */
export const useLanguageDetection = (text) => {
  const [language, setLanguage] = useState('unknown');
  const [direction, setDirection] = useState('rtl');

  useEffect(() => {
    const detectedLang = detectLanguage(text);
    setLanguage(detectedLang);
    setDirection(getDirection(detectedLang));
  }, [text]);

  return { language, direction };
};