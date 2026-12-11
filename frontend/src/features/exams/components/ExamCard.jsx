import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEdit, FaTrashAlt, FaPaperPlane } from 'react-icons/fa';
import { STATUS_MAP, getPublicationStatus } from './ExamStatus';

const fmt = (d) => (d ? new Date(d).toLocaleString('ar-EG') : '—');

const ExamCard = ({ exam, status, onDelete, onPublish, onUnpublish }) => {
  const navigate = useNavigate();
  const info = STATUS_MAP[status];
  const pubs = exam.publications || [];

  return (
    <div className="exam-card">
      <div className="exam-header">
        <h5 className="exam-title">{exam.title}</h5>
        <span className={`badge ${info.cls} px-3 py-2`}>{info.label}</span>
      </div>

      <div className="exam-body">
        <p><strong>المادة:</strong> {exam.subject || '—'}</p>
        <p><strong>عدد الأسئلة:</strong> {exam.exam_questions_count ?? 0}</p>
        <p><strong>منشور في:</strong> {pubs.length} فصل</p>

        {pubs.length > 0 && (
          <div className="mt-2">
            {pubs.map((p) => {
              const ps = STATUS_MAP[getPublicationStatus(p)];
              return (
                <div key={p.id} className="border rounded p-2 mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div>
                    <strong>{p.classroom?.name ?? `فصل #${p.classroom_id}`}</strong>{' '}
                    <span className={`badge ${ps.cls}`}>{ps.label}</span>
                    <div className="small text-muted">
                      من {fmt(p.start_at)} إلى {fmt(p.end_at)}
                      {p.duration_min ? ` • ${p.duration_min} دقيقة` : ''}
                    </div>
                    <div className="small">الكود: <span className="exam-code">{p.access_code}</span></div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => onUnpublish(p, exam)}>
                    شيل من الفصل
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="exam-actions d-flex gap-2 mt-3 flex-wrap">
        <button className="btn btn-sm btn-outline-success" onClick={() => onPublish(exam)}>
          <FaPaperPlane /> نشر في فصل
        </button>
        <button className="btn btn-sm btn-outline-primary" onClick={() => navigate(`/edit-exam/${exam.id}`)}>
          <FaEdit /> تعديل
        </button>
        <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(exam)}>
          <FaTrashAlt /> حذف
        </button>
      </div>
    </div>
  );
};

export default ExamCard;