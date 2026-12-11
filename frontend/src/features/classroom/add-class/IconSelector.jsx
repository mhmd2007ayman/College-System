

//           >

import React from 'react';

function IconSelector({ selectedIcon, onSelect }) {
  const icons = [
    { icon: '💻', name: 'تقنية' },
    { icon: '⚡', name: 'طاقة' },
    { icon: '🚆', name: 'سكك' },
    { icon: '🤖', name: 'تحكم' },
    { icon: '📊', name: 'إحصاء' },
    { icon: '🧪', name: 'فيزياء' },
  ];

  return (
    <div className="bg-white rounded-4 p-4 mb-4">
      <h5 className="fw-bold mb-3" style={{ color: 'var(--btu-deep)' }}>🎨 اختر أيقونة للفصل (اختياري)</h5>
      <div className="subject-icon-grid">
        {icons.map((item) => (
          <div 
            key={item.name}
            className={`subject-icon ${selectedIcon === item.name ? 'selected' : ''}`}
            onClick={() => onSelect(item.name)}
          >
            <div className="icon">{item.icon}</div>
            <div>{item.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default IconSelector;