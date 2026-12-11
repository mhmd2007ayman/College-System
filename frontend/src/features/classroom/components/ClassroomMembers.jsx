import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { getClassroom, listMembers, removeMember } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import { storageUrl } from '../../../config/env';

import {
  FaArrowRight, FaUserSlash, FaSpinner, FaUsers, FaUserTie,
  FaEnvelope, FaIdBadge, FaExclamationTriangle
} from 'react-icons/fa';
import '../../../styles/ClassRoom/ClassroomMembers.css';

const getAvatarUrl = (avatar) => storageUrl(avatar, '/default-avatar.png');

const ClassroomMembers = () => {
  const { id } = useParams();
  const location = useLocation();
  const [canManage, setCanManage] = useState(false);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classroomName, setClassroomName] = useState('');
  const [roleType, setRoleType] = useState('student');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const role = params.get('role');
    if (role === 'assistant') setRoleType('assistant');
    else setRoleType('student');
  }, [location.search]);

  useEffect(() => {
    const fetchMembers = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const cls = await getClassroom(id);
        setClassroomName(cls.classroom?.name || 'الفصل');
        setCanManage(!!cls.can_manage);
        // الباك بيرجّع كل الأعضاء، والدور في member.pivot.role
        const data = await listMembers(id);
        setMembers((data.members || []).filter((m) => m.pivot?.role === roleType));
      } catch (err) {
        console.error(err);
        toast.error('فشل تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, [id, roleType]);

  const handleRemoveMember = async (memberId, memberName) => {
    const result = await Swal.fire({
      title: '⚠️ تأكيد الإزالة',
      html: `هل أنت متأكد من إزالة <strong>"${memberName}"</strong> من هذا الفصل؟`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، إزالة',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setRemovingId(memberId);
    try {
      await removeMember(id, memberId);
      toast.success(`تمت إزالة ${memberName} بنجاح`);
      setMembers(prev => prev.filter(m => m.id !== memberId));
    } catch (err) {
      toast.error(getApiError(err, 'فشل الإزالة'));
    } finally {
      setRemovingId(null);
    }
  };

  const isOwner = canManage;

  const roleIcon = roleType === 'student' ? <FaUsers /> : <FaUserTie />;
  const roleTitle = roleType === 'student' ? 'قائمة الطلاب' : 'قائمة المساعدين';
  const roleEmpty = roleType === 'student' ? 'طلاب' : 'مساعدين';

  return (
    <div className="bsu-members-page">
     
      <main className="bsu-members-main">
        <div className="bsu-members-container">
          
          {/* Header - تعديل مسار العودة إلى صفحة المعلم مع تفعيل تبويب إدارة الفصل */}
          <div className="bsu-members-header">
            <Link 
              to="/Doctor" 
              state={{ activeSection: 'classroom' }}
              className="bsu-members-back"
            >
              <FaArrowRight /> العودة إلى لوحة التحكم
            </Link>
            <h1>
              {roleIcon} {roleTitle}
              <span className="bsu-members-class-name">{classroomName}</span>
            </h1>
          </div>

          {/* Content */}
          {loading ? (
            <div className="bsu-members-loading">
              <FaSpinner className="bsu-members-spin" />
              <p>جاري التحميل...</p>
            </div>
          ) : members.length === 0 ? (
            <div className="bsu-members-empty">
              <FaUserSlash />
              <h3>لا يوجد {roleEmpty}</h3>
              <p>لم يتم إضافة أي {roleEmpty} إلى هذا الفصل بعد.</p>
            </div>
          ) : (
            <div className="bsu-members-grid">
              {members.map(member => (
                <div key={member.id} className="bsu-member-card">
                  <img 
                    src={getAvatarUrl(member.avatar)} 
                    alt={member.name} 
                    className="bsu-member-avatar"
                    onError={(e) => { e.target.src = '/default-avatar.png'; }}
                  />
                  <div className="bsu-member-info">
                    <h4>{member.name}</h4>
                    <p className="bsu-member-email">
                      <FaEnvelope /> {member.email}
                    </p>
                    <span className="bsu-member-badge">
                      <FaIdBadge /> {roleType === 'student' ? 'طالب' : 'مساعد'}
                    </span>
                  </div>
                  {isOwner && (
                    <button 
                      className="bsu-member-remove"
                      onClick={() => handleRemoveMember(member.id, member.name)}
                      disabled={removingId === member.id}
                      title="إزالة من الفصل"
                    >
                      {removingId === member.id ? (
                        <FaSpinner className="bsu-members-spin" />
                      ) : (
                        <><FaUserSlash /> إزالة</>
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ClassroomMembers;