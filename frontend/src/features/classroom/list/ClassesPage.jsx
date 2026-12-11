// src/pages/ClassesPage.jsx
import React, { useState, useEffect } from 'react';
import { listAllClassrooms } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';

import SearchBar from '../components/SearchBar';
import ClassList from '../components/ClassList';
import JoinClassroomModal from '../../student/components/JoinClassroomModal';
import "../../../styles/ClassRoom/class.css";
import { toast } from 'react-toastify';
import { FaPlusCircle, FaArrowRight, FaSearch, FaTimes } from 'react-icons/fa';

function ClassesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const fetchMyClassrooms = async () => {
    setLoading(true);
    try {
      // لازم await الأول، وبعدين نقرأ .joined من النتيجة
      const data = await listAllClassrooms();
      setClasses(Array.isArray(data?.joined) ? data.joined : []);
    } catch (error) {
      toast.error(getApiError(error, 'خطأ في الاتصال'));
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyClassrooms();
  }, []);

  const searchLower = searchTerm.trim().toLowerCase();
  const filteredClasses = classes.filter((classItem) => {
    if (!searchLower) return true;
    return (
      classItem.name?.toLowerCase().includes(searchLower) ||
      classItem.owner?.name?.toLowerCase().includes(searchLower) ||
      classItem.code?.toLowerCase().includes(searchLower) ||
      classItem.description?.toLowerCase().includes(searchLower)
    );
  });

  const handleJoinSuccess = (newClassroom) => {
    if (!newClassroom) return;
    setClasses((prev) =>
      prev.some((c) => c.id === newClassroom.id) ? prev : [newClassroom, ...prev]
    );
    toast.info(`✅ انضممت إلى فصل: ${newClassroom.name}`);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="classes-loading-state">
          <div className="spinner-border text-gold" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
          <p>جاري تحميل فصولك...</p>
        </div>
      );
    }
    if (filteredClasses.length === 0) {
      return (
        <div className="classes-empty-state">
          <div className="empty-icon">📚</div>
          <h3>{searchTerm ? 'لا توجد نتائج مطابقة' : 'ليس لديك فصول دراسية بعد'}</h3>
          <p>
            {searchTerm
              ? `لا توجد فصول تحتوي على "${searchTerm}"`
              : 'انضم إلى فصل باستخدام الكود أو انتظر دعوة من معلمك'}
          </p>
          <div className="empty-actions">
            {!searchTerm && (
              <button className="btn-gold" onClick={() => setShowJoinModal(true)}>
                <FaPlusCircle /> انضم إلى فصل جديد
              </button>
            )}
            {searchTerm && (
              <button className="btn-outline-gold" onClick={() => setSearchTerm('')}>
                <FaArrowRight /> عرض جميع الفصول
              </button>
            )}
          </div>
        </div>
      );
    }
    return <ClassList classes={filteredClasses} />;
  };

  return (
    <div className="classes-page-wrapper">
      <main className="classes-main">
        <div className="container">
          <div className="classes-header">
            <div className="classes-header-content">
              <h1 className="classes-title">📚 فصولي الدراسية</h1>
              <p className="classes-subtitle">إدارة ومتابعة جميع فصولك الدراسية في مكان واحد</p>
            </div>
            <div className="classes-actions">
              <div className="search-wrapper">
                <SearchBar onSearch={setSearchTerm} placeholder="🔍 ابحث عن فصل..." />
              </div>
              <button className="btn-gold join-btn" onClick={() => setShowJoinModal(true)}>
                <FaPlusCircle /> انضمام بكود
              </button>
            </div>
          </div>

          {searchTerm && filteredClasses.length > 0 && (
            <div className="classes-search-info">
              <FaSearch /> نتائج البحث عن "{searchTerm}" : {filteredClasses.length} فصل
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <FaTimes /> إلغاء
              </button>
            </div>
          )}

          {renderContent()}
        </div>
      </main>

      <JoinClassroomModal
        show={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoinSuccess={handleJoinSuccess}
      />
    </div>
  );
}

export default ClassesPage;