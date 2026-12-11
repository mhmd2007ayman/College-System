import React, { useState } from 'react';
import { FaFileAlt, FaTrashAlt, FaPaperPlane } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { deleteAssignment } from '../../api/services/assignments';
import { downloadFile } from '../../api/services/files';
import { getApiError } from '../../api/errors';
import PublishAssignmentForm from './PublishAssignmentForm';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// قائمة الواجبات (templates). {assignment} في الباك بيتعرف بالـ code.
const AssignmentList = ({ assignments, loading, onRefresh }) => {
  const [publishingCode, setPublishingCode] = useState(null);

  const handleDelete = async (a) => {
    const count = a.publications_count || 0;
    const result = await Swal.fire({
      title: '⚠️ تأكيد الحذف',
      html:
        `هل أنت متأكد من حذف الواجب <strong>"${esc(a.title)}"</strong>؟` +
        (count
          ? `<br/><small>منشور في ${count} فصل، وحذفه قد يحذف ما يرتبط به من نشر وتسليمات.</small>`
          : ''),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    try {
      await deleteAssignment(a.code);
      Swal.fire('✅ تم الحذف', 'تم حذف الواجب بنجاح', 'success');
      onRefresh?.();
    } catch (err) {
      Swal.fire('❌ خطأ', getApiError(err), 'error');
    }
  };

  if (loading) return <div className="text-center p-5">جاري التحميل...</div>;
  if (!assignments.length) return <p className="text-center text-secondary p-5">لا توجد واجبات بعد.</p>;

  return (
    <div className="assignments-list p-3">
      {assignments.map((a) => (
        <div key={a.code} className="course-card">
          <div className="course-header">
            <h4 className="fw-bold">{a.title}</h4>
            <span className="course-code">{a.code}</span>
          </div>
          <p className="text-secondary">منشور في {a.publications_count || 0} فصل</p>
          <div className="d-flex justify-content-between align-items-center mt-3">
            {a.file ? (
              <button className="btn-outline-gold" onClick={() => downloadFile(a.file.id, a.file.original_name)}>
                <FaFileAlt /> ملف الواجب
              </button>
            ) : (
              <span className="text-muted">بدون ملف</span>
            )}
            <div className="d-flex gap-2">
              <button
                className="btn-gold"
                onClick={() => setPublishingCode(publishingCode === a.code ? null : a.code)}
              >
                <FaPaperPlane /> نشر في فصل
              </button>
              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(a)}>
                <FaTrashAlt />
              </button>
            </div>
          </div>
          {publishingCode === a.code && (
            <PublishAssignmentForm
              assignment={a}
              onPublished={() => { setPublishingCode(null); onRefresh?.(); }}
              onCancel={() => setPublishingCode(null)}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default AssignmentList;
