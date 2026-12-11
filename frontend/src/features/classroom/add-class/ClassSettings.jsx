import React from 'react';

function ClassSettings({ settings, onChange }) {
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: checked }));
  };

  return (
    <div className="options-card">
      <h4 className="fw-bold mb-4" style={{ color: 'var(--btu-deep)' }}>⚙️ إعدادات الفصل</h4>
      
      <div className="option-row">
        <div className="option-item">
          <input
            type="checkbox"
            id="comment"
            name="add_comments"
            checked={settings.add_comments}
            onChange={handleCheckboxChange}
          />
          <label htmlFor="comment">السماح للطلاب بالتعليق على المنشورات</label>
        </div>

        <div className="option-item">
          <input
            type="checkbox"
            id="send"
            name="add_contents"
            checked={settings.add_contents}
            onChange={handleCheckboxChange}
          />
          <label htmlFor="send">السماح للطلاب والمساعدين بالنشر في الفصل</label>
        </div>
      </div>

    </div>
  );
}

export default ClassSettings;