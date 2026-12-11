import React from 'react';

const tabs = [
  { id: 'add-exam', label: '➕ إضافة امتحان جديد' },
  { id: 'all-exams', label: '📋 عرض كل الامتحانات' },
  { id: 'audit', label: '🕵️ سجل العمليات' },
];

const ExamTabs = ({ activeTab, onTabChange }) => (
  <div className="exams-tabs d-flex gap-3 mb-4 border-bottom pb-2 flex-wrap">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        className={`btn ${activeTab === tab.id ? 'btn-gold' : 'btn-outline-gold'}`}
        onClick={() => onTabChange(tab.id)}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export default ExamTabs;