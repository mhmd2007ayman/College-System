

import React, { useState, useContext, useCallback } from 'react';
import styles from '../../styles/ProfileSettings.module.css';
import { AuthContext } from '../../context/AuthContextUser';
import { PasswordProvider } from '../../context/Password';
import NameEmailForm from './Forms/NameEmailForm';
import PasswordForm from './Forms/PasswordForm';
import PhotoForm from './Forms/PhotoForm';
import DangerZone from './Forms/DangerZone';
import AlertModal from '../../shared/ui/AlertModal';
import { BASE_URL } from '../../config/env';

const ProfileSettings = () => {
  const { user, setUserAndToken } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('profile');
  const [modal, setModal] = useState({ message: '', type: 'success', isOpen: false });

  const showModal = useCallback((message, type = 'success') => {
    setModal({ message, type, isOpen: true });
  }, []);

  const closeModal = useCallback(() => {
    setModal({ message: '', type: 'success', isOpen: false });
  }, []);

  const handleProfileUpdate = useCallback((result) => {
    if (result.error) {
      showModal(result.error, 'error');
    } else if (result.success) {
      // ✅ تحديث المستخدم في السياق والتخزين المحلي
      if (result.user) {
        setUserAndToken(result.user, localStorage.getItem('token'));
      }
      showModal(result.success, 'success');
    }
  }, [showModal, setUserAndToken]);

  const handlePasswordUpdate = useCallback((result) => {
    if (result.error) {
      showModal(result.error, 'error');
    } else if (result.success) {
      showModal(result.success, 'success');
    }
  }, [showModal]);

  const handleAvatarUpdate = useCallback((result) => {
    if (result.error) {
      showModal(result.error, 'error');
    } else if (result.success) {
      // ✅ تحديث المستخدم في السياق والتخزين المحلي
      if (result.user) {
        setUserAndToken(result.user, localStorage.getItem('token'));
      }
      showModal(result.success, 'success');
    }
  }, [showModal, setUserAndToken]);

  // ✅ التحقق من وجود المستخدم
  if (!user) {
    return (
      <div className={styles.bodyy}>
        <div className="d-flex justify-content-center align-items-center vh-100">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.bodyy}>
      <div className={styles.container}>
        <AlertModal
          message={modal.message}
          type={modal.type}
          onClose={closeModal}
          autoClose={3000}
        />

        {/* ✅ ترويسة الملف الشخصي */}
        <div className={styles.profileHeader}>
          <div className={styles.userSummary}>
            <img
              src={
                user?.avatar
                  ? user.avatar.startsWith('http')
                    ? user.avatar
                    : `${BASE_URL}/storage/${user.avatar}`
                  : '/default-avatar.png'
              }
              alt="Avatar"
              className={styles.avatar}
              onError={(e) => { e.target.src = '/default-avatar.png'; }}
            />
            <div>
              <h2>{user?.name || 'المستخدم'}</h2>
              <p className="text-muted">{user?.email}</p>
              <span className={styles.roleBadge}>
                {user?.role === 'doctor' ? 'دكتور' : user?.role === 'admin' ? 'مسؤول' : 'طالب'}
              </span>
            </div>
          </div>
        </div>

        {/* ✅ علامات التبويب */}
        <div className={styles.tabsContainer}>
          <button
            className={`${styles.tab} ${activeTab === 'profile' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="fas fa-user me-2"></i>
            الملف الشخصي
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'security' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <i className="fas fa-lock me-2"></i>
            الأمان
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'photo' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('photo')}
          >
            <i className="fas fa-camera me-2"></i>
            الصورة الشخصية
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'danger' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('danger')}
          >
            <i className="fas fa-exclamation-triangle me-2"></i>
            منطقة الخطر
          </button>
        </div>

        {/* ✅ محتوى التبويبات */}
        <div className={styles.tabContent}>
          {activeTab === 'profile' && (
            <NameEmailForm onUpdate={handleProfileUpdate} />
          )}
          {activeTab === 'security' && (
            <PasswordProvider>
              <PasswordForm onUpdate={handlePasswordUpdate} />
            </PasswordProvider>
          )}
          {activeTab === 'photo' && (
            <PhotoForm onUpdate={handleAvatarUpdate} />
          )}
          {activeTab === 'danger' && <DangerZone />}
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;