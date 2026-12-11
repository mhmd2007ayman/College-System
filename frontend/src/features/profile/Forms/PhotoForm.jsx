

// 

//     ? (user.avatar.startsWith('http') ? user.avatar : `${BASE_URL}/storage/${user.avatar}`)
//     : '/default-avatar.png';

import React, { useState, useContext, useCallback } from 'react';
import api from '../../../api/axios';
import styles from '../../../styles/ProfileSettings.module.css';
import { FaCloudUploadAlt, FaCamera, FaTrash } from 'react-icons/fa';
import { AuthContext } from '../../../context/AuthContextUser';
import { BASE_URL } from '../../../config/env';

const PhotoForm = ({ onUpdate }) => {
  const { user, setUser } = useContext(AuthContext);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const currentAvatarUrl = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `${BASE_URL}/storage/${user.avatar}`)
    : '/default-avatar.png';

  const handleFileChange = useCallback((e) => {
    const f = e.target.files?.[0];
    if (f) {
      // ✅ التحقق من نوع الملف
      if (!f.type.startsWith('image/')) {
        if (onUpdate) onUpdate({ error: 'الملف يجب أن يكون صورة (JPG, PNG, GIF)' });
        return;
      }
      // ✅ التحقق من حجم الملف (10 ميجابايت)
      if (f.size > 10 * 1024 * 1024) {
        if (onUpdate) onUpdate({ error: 'حجم الصورة يجب أن لا يتجاوز 10 ميجابايت' });
        return;
      }
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  }, [onUpdate]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) {
      if (!f.type.startsWith('image/')) {
        if (onUpdate) onUpdate({ error: 'الملف يجب أن يكون صورة (JPG, PNG, GIF)' });
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        if (onUpdate) onUpdate({ error: 'حجم الصورة يجب أن لا يتجاوز 10 ميجابايت' });
        return;
      }
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  }, [onUpdate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setLoading(true);
    try {
      const res = await api.post('/user/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const updatedUser = { ...user, avatar: res.data.avatar };

      // ✅ تحديث التخزين المحلي والسياق
      localStorage.setItem('user', JSON.stringify(updatedUser));
      if (setUser) setUser(updatedUser);

      if (onUpdate) onUpdate({
        success: res.data.message || 'تم رفع الصورة بنجاح',
        user: updatedUser
      });

      // ✅ تنظيف المعاينة
      if (preview) URL.revokeObjectURL(preview);
      setFile(null);
      setPreview(null);
    } catch (err) {
      console.error('Avatar upload error:', err);

      if (err.response) {
        const errorMessage = err.response.data?.message ||
          (err.response.data?.errors?.avatar?.[0]) ||
          'فشل رفع الصورة';
        if (onUpdate) onUpdate({ error: errorMessage });
      } else if (err.request) {
        if (onUpdate) onUpdate({ error: 'لا يمكن الاتصال بالخادم' });
      } else {
        if (onUpdate) onUpdate({ error: 'حدث خطأ غير متوقع' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearPreview = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
  }, [preview]);

  return (
    <form onSubmit={handleSubmit} className={styles.formCard}>
      <h3>
        <FaCamera style={{ marginLeft: '8px' }} />
        تغيير الصورة الشخصية
      </h3>

      {/* منطقة الرفع */}
      <div
        className={`${styles.uploadArea} ${dragActive ? styles.dragActive : ''}`}
        onClick={() => document.getElementById('avatarInput').click()}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{ cursor: 'pointer' }}
      >
        {preview ? (
          <div className="position-relative">
            <img src={preview} alt="Preview" className={styles.previewImage} />
            <button
              type="button"
              className="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 rounded-circle"
              onClick={(e) => {
                e.stopPropagation();
                handleClearPreview();
              }}
            >
              <FaTrash />
            </button>
          </div>
        ) : (
          <div className={styles.uploadPlaceholder}>
            <FaCloudUploadAlt size={48} color="#6c757d" />
            <p className="mt-2 mb-1">انقر لاختيار صورة أو اسحبها هنا</p>
            <img
              src={currentAvatarUrl}
              alt="Current"
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                marginTop: '10px',
                border: '2px solid #C9A03D',
                objectFit: 'cover'
              }}
              onError={(e) => { e.target.src = '/default-avatar.png'; }}
            />
          </div>
        )}
        <input
          id="avatarInput"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/jpg"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {/* زر الرفع */}
      <button
        type="submit"
        className={styles.btnPrimary}
        disabled={!file || loading}
      >
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
            جاري الرفع...
          </>
        ) : (
          <>
            <FaCloudUploadAlt className="me-2" />
            رفع الصورة
          </>
        )}
      </button>

      <p className="text-muted small mt-2">
        <i className="fas fa-info-circle me-1"></i>
        الصيغ المدعومة: JPG, PNG, GIF - الحد الأقصى 10 ميجابايت
      </p>
    </form>
  );
};

export default PhotoForm;