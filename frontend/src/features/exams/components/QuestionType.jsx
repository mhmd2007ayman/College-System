// components/exams/QuestionTypeSelector.jsx
// components/exams/QuestionTypeSelector.jsx
import React from 'react';

const QuestionTypeSelector = ({ selectedType, onTypeChange }) => {
  const types = [
    { id: 'mcq', label: 'اختيار من متعدد', icon: '☑️', color: '#0a2e5c', desc: 'اختر إجابة واحدة أو متعددة' },
    { id: 'essay', label: 'مقالي', icon: '📝', color: '#c9a03d', desc: 'إجابة مفتوحة مع إمكانية وضع إجابة نموذجية' },
    { id: 'tf', label: 'صح/خطأ', icon: '✓/✗', color: '#1e4a7a', desc: 'اختر بين صح أو خطأ' }]

  return (
    <div className="question-type-selector">
      <span className="fw-bold">نوع السؤال:</span>
      {types.map((type) => (
        <div 
          key={type.id}
          className={`type-option ${selectedType === type.id ? 'active' : ''}`}
          onClick={() => onTypeChange(type.id)}
          title={type.desc}
        >
          <input
            type="radio"
            name="question-type"
            id={type.id}
            checked={selectedType === type.id}
            onChange={() => onTypeChange(type.id)}
          />
          <label 
            htmlFor={type.id}
            style={selectedType === type.id ? { color: type.color, fontWeight: 700 } : {}}
          >
            {type.icon} {type.label}
          </label>
        </div>
      ))}
    </div>
  );
};

export default QuestionTypeSelector;