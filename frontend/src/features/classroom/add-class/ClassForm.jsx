

import React from 'react';

function ClassForm({ formData, onChange }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange(name, value);
  };

  return (
    <div className="class-form">
      <h4 className="fw-bold mb-4" style={{ color: 'var(--btu-deep)' }}>البيانات الأساسية للفصل</h4>
      
      <div className="row g-4">
        <div className="col-md-6">
          <label className="form-label">اسم الفصل <span className="required-star">*</span></label>
          <input
            type="text"
            name="name"
            className="form-control"
            placeholder="مثال: بايثون"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">القسم <span className="required-star">*</span></label>
          <input
            type="text"
            name="section"
            className="form-control"
            placeholder="مثال: جروب 1"
            value={formData.section}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">الفرقة <span className="required-star">*</span></label>
          <select
            name="level"
            className="form-select"
            value={formData.level}
            onChange={handleChange}
            required
          >
            <option value="" disabled>-- اختر الفرقة --</option>
            <option value="first">الفرقة الأولى</option>
            <option value="second">الفرقة الثانية</option>
            <option value="third">الفرقة الثالثة</option>
            <option value="fourth">الفرقة الرابعة</option>
          </select>
        </div>
        
        <div className="col-md-6">
          <label className="form-label">الفصل الدراسي <span className="required-star">*</span></label>
          <select
            name="semester"
            className="form-select"
            value={formData.semester}
            onChange={handleChange}
            required
          >
            <option value="" disabled>-- اختر الفصل --</option>
            <option value="first">الفصل الأول</option>
            <option value="second">الفصل الثاني</option>
            <option value="summer">الفصل الصيفي</option>
          </select>
        </div>

        <div className="col-12">
          <label className="form-label">وصف الفصل (اختياري)</label>
          <textarea
            name="description"
            className="form-control"
            rows="3"
            placeholder="أي معلومات إضافية عن الفصل، المنهج، المتطلبات..."
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>
      </div>
    </div>
  );
}

export default ClassForm;