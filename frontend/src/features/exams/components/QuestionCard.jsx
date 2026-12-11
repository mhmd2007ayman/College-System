import React from 'react';
import { FaEdit, FaTrashAlt } from 'react-icons/fa';
import AuthImage from './AuthImage';

const TYPE_LABEL = {
  mcq: 'اختيار من متعدد',
  tf: 'صح/خطأ',
  truefalse: 'صح/خطأ',
  essay: 'مقالي',
};

const QuestionCard = ({ question, index, onEdit, onDelete }) => {
  const renderBody = () => {
    switch (question.type) {
      case 'mcq':
        return (
          <ul className="options-list">
            {question.options?.map((opt, i) => (
              <li key={i} className={question.correctAnswers?.includes(i) ? 'correct-option' : ''}>
                {opt}
              </li>
            ))}
          </ul>
        );
      case 'truefalse':
      case 'tf':
        return <p>الإجابة الصحيحة: {question.tfCorrect === 'true' ? 'صح' : 'خطأ'}</p>;
      case 'essay':
        return question.modelAnswer
          ? <p><strong>الإجابة النموذجية:</strong> {question.modelAnswer}</p>
          : null;
      default:
        return null;
    }
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">السؤال {index + 1}</span>
        <span className="question-type-badge">{TYPE_LABEL[question.type] || 'سؤال'}</span>
        <span className="question-grade-badge">{question.grade} درجة</span>
        <div className="question-actions">
          {onEdit && <button type="button" onClick={() => onEdit(question)}><FaEdit /></button>}
          <button type="button" onClick={() => onDelete(question.id)}><FaTrashAlt /></button>
        </div>
      </div>

      <div className="question-text">{question.text}</div>
      {question.image && <AuthImage src={question.image} alt="سؤال" className="question-image" />}
      {renderBody()}
    </div>
  );
};

export default QuestionCard;