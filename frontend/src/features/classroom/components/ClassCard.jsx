// components/ClassCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaUsers, FaFileAlt } from 'react-icons/fa';
import { storageUrl } from '../../../config/env';

const DEFAULT_IMAGE = '/default-classroom.jpg';

const ICON_MAP = {
  'تقنية': '💻',
  'طاقة': '⚡',
  'سكك': '🚆',
  'تحكم': '🤖',
  'إحصاء': '📊',
  'فيزياء': '🧪',
};

const LEVEL_MAP = {
  first: 'الفرقة الأولى',
  second: 'الفرقة الثانية',
  third: 'الفرقة الثالثة',
  fourth: 'الفرقة الرابعة',
};

function ClassCard({ classData }) {
  
  // المسار النسبي من الباك يتحوّل لرابط /storage كامل
  const imageUrl = storageUrl(
    classData.image,
    DEFAULT_IMAGE
  );

  const icon = ICON_MAP[classData.icon] || '📚';
  const levelText = LEVEL_MAP[classData.level] || classData.level || '';

  // الباك بيرجّع enrollments_count مش students_count
  const membersCount = classData.enrollments_count ?? classData.students_count ?? 0;

  return (
    <div className="class-card">
      <img
        src={imageUrl}
        alt={classData.name}
        className="class-image"

      />
      <div className="class-content">
        <div className="class-header">
          <div className="class-icon">{icon}</div>
          <div>
            <h3 className="class-title">{classData.name}</h3>
            <div className="class-teacher">{classData.owner?.name || 'دكتور'}</div>
          </div>
        </div>

        <div className="class-tags">
          {levelText && <span className="class-code">{levelText}</span>}
          {classData.section && <span className="class-code">القسم: {classData.section}</span>}
        </div>

        {classData.code && (
          <span className="class-code class-code-solo">الكود: {classData.code}</span>
        )}

        <p className="small text-secondary flex-grow-1">
          {classData.description || 'لا يوجد وصف'}
        </p>

        <div className="class-stats">
          <span><FaUsers /> {membersCount} عضو</span>
          {classData.contents_count != null && (
            <span><FaFileAlt /> {classData.contents_count} منشور</span>
          )}
        </div>

        <Link to={`/classroom/${classData.id}`} className="btn-class">دخول الفصل</Link>
      </div>
    </div>
  );
}

export default ClassCard;