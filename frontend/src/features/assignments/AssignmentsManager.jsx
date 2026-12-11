import React, { useState } from 'react';
import AssignmentList from './AssignmentList';
import SubmissionsList from './SubmissionsList';
import CreateAssignment from './CreateAssignment';
import "../../styles/AssignmentsManager/AssignmentsManager.css";

const tabs = [
  ['list', '📋 قائمة الواجبات'],
  ['create', '➕ إنشاء واجب جديد'],
  ['submissions', '📥 إدارة التسليمات'],
];

const AssignmentsManager = ({ assignments, loading, onRefresh }) => {
  const [activeTab, setActiveTab] = useState('list');

  return (
    <div className="assignments-manager-wrapper">
      <div className="assignments-inner-tabs d-flex gap-3 mb-4 border-bottom pb-2 flex-wrap">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            className={`btn ${activeTab === key ? 'btn-gold' : 'btn-outline-gold'}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'list' && (
        <AssignmentList assignments={assignments} loading={loading} onRefresh={onRefresh} />
      )}
      {activeTab === 'create' && <CreateAssignment onSuccess={onRefresh} />}
      {activeTab === 'submissions' && <SubmissionsList />}
    </div>
  );
};

export default AssignmentsManager;