import React from 'react';
import { FaUsers } from 'react-icons/fa';

    const icons = {
    'تقنية': '💻',
    'طاقة': '⚡',
    'سكك': '🚆',
    'تحكم': '🤖',
    'إحصاء': '📊',
    'فيزياء': '🧪',
  };
 
const ClassroomHeader = ({ classroom }) => {
  if (!classroom) return null;
const icon = icons[classroom.icon] || '📚';
  return (
    <div className="teacher-header">
      <div className="chat-header">
        <div className="teacher-avatar">
          {icon}
        </div>
        <div>
          <h2 className="mb-1" style={{ color: 'white' }}>
            {classroom.name}
          </h2>
          <p className="mb-0 opacity-75">
            {classroom.owner?.name} •{' '}
            {classroom.level === 'first'
              ? 'الفرقة الأولى'
              : classroom.level === 'second'
              ? 'الفرقة الثانية'
              : classroom.level === 'third'
              ? 'الفرقة الثالثة'
              : 'الفرقة الرابعة'}
          </p>
          <div className="d-flex gap-3 mt-1">
            <span className="small">
              <FaUsers /> {classroom.enrollments_count || 0} عضو
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassroomHeader;