// components/ClassroomCard.jsx

//     'تقنية': '💻',
//     'طاقة': '⚡',
//     'سكك': '🚆',
//     'تحكم': '🤖',
//     'إحصاء': '📊',
//     'فيزياء': '🧪',

//     'first':'الفرقه  الأول',
//     'second':'الفرقه  الثانيه',
//     'third':'الفرقه  الثالثه',
//     'fourth':'الفرقه  الرابعه',

//           دخول الفصل

// src/components/ClassroomCard.jsx
// src/components/ClassroomCard.jsx
import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { deleteClassroom } from '../../../api/services/classrooms';
import { AuthContext } from '../../../context/AuthContextUser';
import linky from '../../../config/links';
import {
  FaUsers, FaUserTie, FaEdit, FaTrashAlt,
  FaChalkboardTeacher, FaExclamationTriangle,
  FaSpinner, FaDoorOpen
} from 'react-icons/fa';
import { MdClass } from 'react-icons/md';
import "../../../styles/ClassRoom/class.css";

const ClassroomCard = ({ classroom, onDelete }) => {
  const { user } = useContext(AuthContext);
  const isOwner = user && classroom.owner_id === user.id;
  const [deleting, setDeleting] = useState(false);

  const iconMap = {
    'تقنية': '💻',
    'طاقة': '⚡',
    'سكك': '🚆',
    'تحكم': '🤖',
    'إحصاء': '📊',
    'فيزياء': '🧪',
  };

  const levelMap = {
    'first': 'الفرقة الأولى',
    'second': 'الفرقة الثانية',
    'third': 'الفرقة الثالثة',
    'fourth': 'الفرقة الرابعة',
  };

  const icon = iconMap[classroom.icon] || '📚';
  const levelText = levelMap[classroom.level] || classroom.level || '';

  let imageUrl = '/images/default-classroom.jpg';
  if (classroom.image) {
    if (classroom.image.startsWith('http')) {
      imageUrl = classroom.image;
    } else {
      imageUrl = `${linky.baseURL}/storage/${classroom.image}`;
    }
  }

  const studentsCount = classroom.students?.length || 0;
  const assistantsCount = classroom.assistants?.length || 0;

  // ─── مودال الحذف بدل alert ───────────────────────────────
  const handleDelete = async () => {
    const result = await Swal.fire({
      title: '<div class="swal-title-custom">⚠️ تأكيد الحذف</div>',
      html: `
        <div class="swal-content-custom">
          <p>هل أنت متأكد من حذف الفصل؟</p>
          <div class="swal-classroom-name">"${classroom.name}"</div>
          <div class="swal-warning-box">
            <span>🚨</span>
            <span>هذا الإجراء لا يمكن التراجع عنه!</span>
          </div>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '<span>نعم، احذف الفصل</span>',
      cancelButtonText: '<span>إلغاء</span>',
      customClass: {
        popup: 'swal-rtl swal-delete-modal',
        confirmButton: 'swal-confirm-btn',
        cancelButton: 'swal-cancel-btn',
      },
      reverseButtons: true,
      allowOutsideClick: false,
    });

    if (!result.isConfirmed) return;

    setDeleting(true);
    try {
      await deleteClassroom(classroom.id);
      toast.success('✅ تم حذف الفصل بنجاح');
      if (onDelete) onDelete(classroom.id);
    } catch (err) {
      toast.error(err.response?.data?.message || '❌ فشل الحذف');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="class-card">
      <img src={imageUrl} alt={classroom.name} className="class-image" />
      <div className="class-content">
        <div className="class-header">
          <div className="class-icon">{icon}</div>
          <div>
            <h3 className="class-title">{classroom.name}</h3>
            <div className="class-teacher">
              <FaChalkboardTeacher /> {classroom.owner?.name || 'المالك'}
            </div>
          </div>
        </div>
        <div className="class-tags w-100">
          {levelText && <span className="class-code">{levelText}</span>}
          {classroom.section && <span className="class-code">القسم: {classroom.section}</span>}
        </div>
        <span className="class-code">الكود: {classroom.code}</span>
        <p className="class-description">
          <strong>الوصف:</strong>
          {classroom.description?.substring(0, 80) || 'لا يوجد وصف'}
          {classroom.description?.length > 80 && '...'}
        </p>
        <div className="class-stats">
          <span>
            <Link to={`/classroom/${classroom.id}/members?role=student`} className="btn-members">
              <FaUsers /> {studentsCount} طالب
            </Link>
          </span>
          <span>
            <Link to={`/classroom/${classroom.id}/members?role=assistant`} className="btn-members">
              <FaUserTie /> {assistantsCount} مساعد
            </Link>
          </span>
        </div>

        {/* زر الدخول الرئيسي */}
        <div className="class-actions-main w-100">
          <Link to={`/classroom/${classroom.id}`} className="btn-class w-100">
            <FaDoorOpen /> دخول الفصل
          </Link>
        </div>

        {/* أزرار التعديل والحذف (للمالك فقط) */}
        {isOwner && (
          <div className="class-actions-owner d-flex justify-content-between w-100">
            <Link to={`/edit-classroom/${classroom.id}`} className="owner-action edit-action" title="تعديل الفصل">
              <FaEdit />
              <span>تعديل</span>
            </Link>
            <button
              onClick={handleDelete}
              className="owner-action delete-action"
              title="حذف الفصل"
              disabled={deleting}
            >
              {deleting ? (
                <FaSpinner className="spin-icon" />
              ) : (
                <><FaTrashAlt /><span>حذف</span></>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassroomCard;