import React, { useState, useMemo } from 'react';
import ExamCard from './ExamCard';
import { getExamStatus, STATUS_MAP } from './ExamStatus';

const FILTERS = [
  { value: 'all', label: 'الكل', cls: 'bg-primary' },
  { value: 'draft', label: 'مسودة', cls: 'bg-info' },
  { value: 'upcoming', label: 'قادمة', cls: 'bg-warning' },
  { value: 'active', label: 'نشطة', cls: 'bg-success' },
  { value: 'completed', label: 'منتهية', cls: 'bg-secondary' },
];

const AllExamsList = ({ exams = [], loading, error, onDelete, onPublish, onUnpublish }) => {
  const [filter, setFilter] = useState('all');

  const withStatus = useMemo(
    () => exams.map((e) => ({ exam: e, status: getExamStatus(e) })),
    [exams]
  );

  const counts = useMemo(() => {
    const c = { all: withStatus.length };
    Object.keys(STATUS_MAP).forEach((k) => { c[k] = withStatus.filter((x) => x.status === k).length; });
    return c;
  }, [withStatus]);

  const visible = filter === 'all' ? withStatus : withStatus.filter((x) => x.status === filter);

  if (loading) return <div className="text-center my-5">جاري التحميل...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container my-4">
      <h2 className="section-title">جميع الامتحانات</h2>
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {FILTERS.map((f) => (
          <span
            key={f.value}
            className={`badge p-3 ${f.cls} text-white ${filter === f.value ? 'opacity-100' : 'opacity-50'}`}
            style={{ cursor: 'pointer' }}
            onClick={() => setFilter(f.value)}
          >
            {f.label} ({counts[f.value] ?? 0})
          </span>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-center text-secondary">لا توجد امتحانات</p>
      ) : (
        visible.map(({ exam, status }) => (
          <ExamCard
            key={exam.id}
            exam={exam}
            status={status}
            onDelete={onDelete}
            onPublish={onPublish}
            onUnpublish={onUnpublish}
          />
        ))
      )}
    </div>
  );
};

export default AllExamsList;