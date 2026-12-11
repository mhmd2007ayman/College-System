import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FaSave, FaFileAlt, FaSpinner, FaCheckCircle, FaClock } from 'react-icons/fa';
import { listClassrooms } from '../../api/services/classrooms';
import { listClassroomAssignments, listSubmissions, gradeSubmission } from '../../api/services/assignments';
import { downloadFile } from '../../api/services/files';
import { getApiError } from '../../api/errors';

// التسليمات بتتعرض لكل publication (واجب داخل فصل): اختر فصل ← اختر واجب ← شوف التسليمات.
const SubmissionsList = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [classroomId, setClassroomId] = useState('');
  const [publications, setPublications] = useState([]);
  const [publicationId, setPublicationId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [maxGrade, setMaxGrade] = useState(100);
  const [loadingSub, setLoadingSub] = useState(false);
  const [error, setError] = useState('');
  const [grading, setGrading] = useState({});
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    listClassrooms()
      .then(setClassrooms)
      .catch((e) => setError(getApiError(e)));
  }, []);

  useEffect(() => {
    setPublications([]);
    setPublicationId('');
    setSubmissions([]);
    if (!classroomId) return;
    listClassroomAssignments(classroomId)
      .then((page) => setPublications(page.data || []))
      .catch((e) => setError(getApiError(e)));
  }, [classroomId]);

  const fetchSubmissions = async (id) => {
    setLoadingSub(true);
    setError('');
    try {
      const data = await listSubmissions(id);
      setSubmissions(data.submissions || []);
      setMaxGrade(data.max_grade ?? 100);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoadingSub(false);
    }
  };

  useEffect(() => {
    setSubmissions([]);
    setGrading({});
    if (publicationId) fetchSubmissions(publicationId);
  }, [publicationId]);

  const handleGradeChange = (id, field, value) =>
    setGrading((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));

  const handleGradeSubmit = async (sub) => {
    const g = grading[sub.id];
    const grade = g?.grade ?? sub.grade;

    if (grade === undefined || grade === null || grade === '') {
      return toast.error('اكتب الدرجة أولاً');
    }
    const n = Number(grade);
    if (!Number.isInteger(n)) return toast.error('الدرجة لازم تكون رقم صحيح');
    if (n < 0 || n > maxGrade) return toast.error(`الدرجة من 0 إلى ${maxGrade}`);

    setSavingId(sub.id);
    try {
      await gradeSubmission(sub.id, { grade: n, feedback: g?.feedback ?? sub.feedback ?? '' });
      toast.success('✅ تم حفظ التقييم');
      setGrading((prev) => {
        const next = { ...prev };
        delete next[sub.id];
        return next;
      });
      fetchSubmissions(publicationId);
    } catch (err) {
      // المساعد بياخد 403: التصحيح للدكتور المالك بس
      toast.error(getApiError(err, 'خطأ في حفظ التقييم'));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="submissions-manager p-3">
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label fw-bold">الفصل:</label>
          <select className="form-select" value={classroomId} onChange={(e) => setClassroomId(e.target.value)}>
            <option value="">-- اختر فصل --</option>
            {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label fw-bold">الواجب:</label>
          <select
            className="form-select"
            value={publicationId}
            onChange={(e) => setPublicationId(e.target.value)}
            disabled={!classroomId}
          >
            <option value="">-- اختر واجباً --</option>
            {publications.map((p) => (
              <option key={p.id} value={p.id}>
                {p.assignment?.title}{' '}
                {p.due_at ? `(حتى ${new Date(p.due_at).toLocaleDateString('ar-EG')})` : '(مفتوح)'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loadingSub && (
        <div className="text-center p-4"><FaSpinner className="spin-icon" /> جاري تحميل التسليمات...</div>
      )}
      {publicationId && !loadingSub && submissions.length === 0 && (
        <p className="text-secondary text-center p-4">لا توجد تسليمات لهذا الواجب بعد.</p>
      )}

      <div className="d-flex flex-column bg-white rounded-4 p-3 gap-3">
        {submissions.map((sub) => (
          <div key={sub.id} className="student-item border rounded p-3">
            <div className="d-flex justify-content-between align-items-start">
              <div className="d-flex flex-column gap-2">
                <p className="fw-bold mb-0 fs-5">{sub.student?.name}</p>
                <small className="badge bg-secondary">
                  <FaClock /> سلم في: {new Date(sub.submitted_at).toLocaleString('ar-EG')}
                </small>
              </div>
              <div className="d-flex flex-column gap-2">
                {sub.grade !== null && sub.grade !== undefined && (
                  <span className="badge bg-success">الدرجة: {sub.grade}/{maxGrade}</span>
                )}
                {sub.is_late ? (
                  <span className="badge bg-warning text-dark"><FaClock /> متأخر</span>
                ) : (
                  <span className="badge bg-success"><FaCheckCircle /> ملتزم بالوقت</span>
                )}
              </div>
            </div>

            {sub.file && (
              <div className="mt-3">
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => downloadFile(sub.file.id, sub.file.original_name)}
                >
                  <FaFileAlt /> {sub.file.original_name}
                </button>
              </div>
            )}

            <hr className="my-3" />
            <div className="row g-2">
              <div className="col-md-3">
                <input
                  type="number"
                  min="0"
                  max={maxGrade}
                  step="1"
                  className="form-control"
                  placeholder={`الدرجة (0-${maxGrade})`}
                  value={grading[sub.id]?.grade ?? sub.grade ?? ''}
                  onChange={(e) => handleGradeChange(sub.id, 'grade', e.target.value)}
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  maxLength={2000}
                  className="form-control"
                  placeholder="ملاحظات (اختياري)"
                  value={grading[sub.id]?.feedback ?? sub.feedback ?? ''}
                  onChange={(e) => handleGradeChange(sub.id, 'feedback', e.target.value)}
                />
              </div>
              <div className="col-md-3">
                <button
                  className="btn btn-gold w-100"
                  onClick={() => handleGradeSubmit(sub)}
                  disabled={savingId === sub.id}
                >
                  {savingId === sub.id ? <FaSpinner className="spin-icon" /> : <><FaSave /> حفظ التقييم</>}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubmissionsList;