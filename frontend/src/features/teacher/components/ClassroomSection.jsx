import React, { useState, useEffect } from 'react';
import ClassroomCard from './ClassroomCard';
import api from '../../../api/axios';
import { getApiError } from '../../../api/errors';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaSearch, FaPlus, FaRedo, FaChalkboardTeacher,
  FaUserGraduate, FaSpinner, FaExclamationTriangle
} from 'react-icons/fa';
import { MdClass } from 'react-icons/md';
import '../../../styles/ClassRoom/class.css';

const ClassroomSection = () => {
  const [ownedClassrooms, setOwnedClassrooms] = useState([]);
  const [joinedClassrooms, setJoinedClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchClassrooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/classrooms');
      // الباك اند مابقاش يرجّع success: true
      setOwnedClassrooms(response.data.classrooms || []);
      setJoinedClassrooms(response.data.joined_classrooms || []);
    } catch (err) {
      setError(getApiError(err, 'حدث خطأ أثناء التحميل'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const handleDeleteClassroom = (deletedId) => {
    setOwnedClassrooms(prev => prev.filter(c => c.id !== deletedId));
    setJoinedClassrooms(prev => prev.filter(c => c.id !== deletedId));
    toast.info('تم تحديث القائمة');
  };

  const filterClassrooms = (classrooms) => {
    if (!searchTerm) return classrooms;
    const term = searchTerm.toLowerCase();
    return classrooms.filter(c =>
      c.name?.toLowerCase().includes(term) ||
      c.owner?.name?.toLowerCase().includes(term) ||
      c.description?.toLowerCase().includes(term) ||
      c.section?.toLowerCase().includes(term)
    );
  };

  const filteredOwned = filterClassrooms(ownedClassrooms);
  const filteredJoined = filterClassrooms(joinedClassrooms);
  const allFiltered = [...filteredOwned, ...filteredJoined];

  if (loading) {
    return (
      <div className="classes-page-wrapper">
        <div className="container my-4 text-center">
          <div className="loading-spinner-box">
            <FaSpinner className="spin-icon text-gold" />
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="classes-page-wrapper">
        <div className="container my-4">
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <FaExclamationTriangle /> {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="classes-page-wrapper">
      <div className="container my-4" id="classroom">
        <h2 className="section-title">
          <MdClass /> إدارة الفصل الدراسي
        </h2>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Link to="/AddClass" className="btn-gold">
            <FaPlus /> إنشاء صف جديد
          </Link>
          <div className="search-wrapper d-flex gap-2">
            <FaSearch className="search-icon" />
            <input
              type="text"
              className="search-box"
              placeholder="ابحث عن فصل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {searchTerm && (
          <div className="mb-3">
            <span className="badge bg-gold p-2 d-inline-flex align-items-center gap-2">
              <FaSearch /> نتائج البحث عن "{searchTerm}" : {allFiltered.length} فصل
            </span>
          </div>
        )}

        {filteredOwned.length > 0 && (
          <>
            <h4 className="mb-3 section-subtitle">
              <FaChalkboardTeacher className="subtitle-icon" /> الفصول التي أملكها
            </h4>
            <div className="row g-4 mb-5">
              {filteredOwned.map((classroom) => (
                <div key={classroom.id} className="col-lg-5 col-md-6">
                  <ClassroomCard classroom={classroom} onDelete={handleDeleteClassroom} />
                </div>
              ))}
            </div>
          </>
        )}

        {filteredJoined.length > 0 && (
          <>
            <h4 className="mb-3 section-subtitle">
              <FaUserGraduate className="subtitle-icon" /> الفصول التي انضممت إليها
            </h4>
            <div className="row g-4 mb-5">
              {filteredJoined.map((classroom) => (
                <div key={classroom.id} className="col-lg-4 col-md-6">
                  <ClassroomCard classroom={classroom} onDelete={handleDeleteClassroom} />
                </div>
              ))}
            </div>
          </>
        )}

        {allFiltered.length === 0 && (
          <div className="text-center py-5">
            <p className="text-secondary">
              {searchTerm ? 'لا توجد فصول تطابق بحثك' : 'لا توجد فصول بعد. قم بإنشاء أول فصل لك!'}
            </p>
            {searchTerm && (
              <button className="btn-outline-gold" onClick={() => setSearchTerm('')}>
                <FaRedo className="btn-icon" /> عرض جميع الفصول
              </button>
            )}
          </div>
        )}

        <div className="mt-5">
          <h3 className="fw-bold mb-3">آخر النشاطات</h3>
          <div className="bg-white rounded-4 p-3">
            <p className="text-center text-secondary">لا توجد نشاطات حديثة</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassroomSection;
