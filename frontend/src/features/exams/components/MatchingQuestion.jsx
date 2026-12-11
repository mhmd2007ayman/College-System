// src/components/exams/MatchingQuestion.jsx
import React, { useState, useEffect } from 'react';
 
/**
 * مكون سؤال الوصل (Matching)
 * ✅ مُصلح: لا يكشف الإجابة الصحيحة أثناء الامتحان
 * ✅ يحفظ الإجابات كـ { leftIndex: rightItemId } بدون pairId
 */
const MatchingQuestion = ({ question, onAnswerChange, initialMatches = {} }) => {
  const [leftItems, setLeftItems] = useState([]);
  const [rightItems, setRightItems] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [userMatches, setUserMatches] = useState({});
 
  useEffect(() => {
    if (!question?.pairs) return;
 
    const left = question.pairs.map((pair, index) => ({
      id: index,
      text: pair.left,
    }));
 
    const right = question.pairs
      .map((pair, index) => ({ id: index, text: pair.right }))
      .sort(() => Math.random() - 0.5);
 
    setLeftItems(left);
    setRightItems(right);
 
    if (initialMatches && typeof initialMatches === 'object') {
      setUserMatches(initialMatches);
    }
  }, [question]);
 
  const handleLeftClick = (item) => {
    if (userMatches[item.id] !== undefined) {
      // إلغاء التوصيل بضغطة ثانية
      const newMatches = { ...userMatches };
      delete newMatches[item.id];
      setUserMatches(newMatches);
      onAnswerChange?.(newMatches);
      setSelectedLeft(null);
    } else {
      setSelectedLeft(selectedLeft?.id === item.id ? null : item);
    }
  };
 
  const handleRightClick = (item) => {
    if (!selectedLeft) return;
    const alreadyUsed = Object.values(userMatches).includes(item.id);
    if (alreadyUsed) return;
 
    const newMatches = { ...userMatches, [selectedLeft.id]: item.id };
    setUserMatches(newMatches);
    onAnswerChange?.(newMatches);
    setSelectedLeft(null);
  };
 
  const removeMatch = (leftId) => {
    const newMatches = { ...userMatches };
    delete newMatches[leftId];
    setUserMatches(newMatches);
    onAnswerChange?.(newMatches);
  };
 
  const matchedRightIds = new Set(Object.values(userMatches));
  const totalPairs = question?.pairs?.length || 0;
  const completedCount = Object.keys(userMatches).length;
 
  return (
    <div className="matching-question-container mt-3" dir="rtl">
      {selectedLeft && (
        <div className="alert alert-info py-2 mb-3 d-flex justify-content-between align-items-center">
          <span>تم اختيار: <strong>{selectedLeft.text}</strong> — اختر العنصر المقابل</span>
          <button className="btn btn-sm btn-link text-danger p-0" onClick={() => setSelectedLeft(null)}>
            إلغاء
          </button>
        </div>
      )}
 
      <div className="row g-3">
        <div className="col-6">
          <div className="text-center fw-bold mb-2 text-muted small">العمود الأيمن</div>
          {leftItems.map((item) => {
            const isMatched = userMatches[item.id] !== undefined;
            const isSelected = selectedLeft?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => handleLeftClick(item)}
                style={{ cursor: 'pointer', transition: 'all 0.2s', userSelect: 'none' }}
                className={`p-2 mb-2 border rounded text-center position-relative ${
                  isMatched ? 'bg-success text-white border-success'
                  : isSelected ? 'bg-primary text-white border-primary'
                  : 'bg-light border-secondary'
                }`}
              >
                {item.text}
                {isMatched && (
                  <span
                    className="position-absolute top-0 end-0 px-1"
                    style={{ fontSize: '11px', cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); removeMatch(item.id); }}
                    title="إلغاء التوصيل"
                  >✕</span>
                )}
              </div>
            );
          })}
        </div>
 
        <div className="col-6">
          <div className="text-center fw-bold mb-2 text-muted small">العمود الأيسر</div>
          {rightItems.map((item) => {
            const isUsed = matchedRightIds.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => !isUsed && handleRightClick(item)}
                style={{ cursor: isUsed ? 'not-allowed' : 'pointer', transition: 'all 0.2s', userSelect: 'none' }}
                className={`p-2 mb-2 border rounded text-center ${
                  isUsed ? 'bg-success text-white border-success'
                  : selectedLeft ? 'border-warning bg-warning bg-opacity-25'
                  : 'bg-light border-secondary'
                }`}
              >
                {item.text}
                {isUsed && ' ✓'}
              </div>
            );
          })}
        </div>
      </div>
 
      <div className="mt-3">
        <div className="progress" style={{ height: '6px' }}>
          <div
            className="progress-bar bg-success"
            style={{ width: `${(completedCount / totalPairs) * 100}%`, transition: 'width 0.3s' }}
          />
        </div>
        <p className="text-center mt-1 text-muted small">
          تم توصيل {completedCount} من {totalPairs}
        </p>
      </div>
    </div>
  );
};
 
export default MatchingQuestion;