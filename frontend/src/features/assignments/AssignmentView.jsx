import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPublication, getMySubmission, submitAssignment } from '../../api/services/assignments';
import { downloadFile } from '../../api/services/files';
import { getApiError } from '../../api/errors';

const MAX_MB = 50; // نفس SubmitAssignmentRequest
const ALLOWED = ['pdf', 'doc', 'docx', 'zip', 'jpg', 'jpeg', 'png'];

// الصفحة بتشتغل على id الـ publication (مش كود الواجب). الرابط: /assignment/:id
const AssignmentView = () => {
  const { id } = useParams();
  const [pub, setPub] = useState(null);
  const [isClosed, setIsClosed] = useState(false);
  const [maxGrade, setMaxGrade] = useState(100);
  const [submission, setSubmission] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');   // خطأ تحميل الصفحة
  const [fileError, setFileError] = useState('');   // خطأ الملف / التسليم
  const [pageLoading, setPageLoading] = useState(true);

  const load = async () => {
    setPageLoading(true);
    setLoadError('');
    try {
      const data = await getPublication(id);
      setPub(data.publication);
      setIsClosed(!!data.is_closed);
      setMaxGrade(data.max_grade ?? 100);
      setSubmission(await getMySubmission(id)); // null لو لسه ما سلّمش
    } catch (err) {
      setLoadError(getApiError(err, 'فشل تحميل الواجب'));
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [id]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();

    if (!ALLOWED.includes(ext)) {
      setFileError(`النوع غير مدعوم. المسموح: ${ALLOWED.join(', ')}`);
      setFile(null);
      e.target.value = '';
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFileError(`حجم الملف يتجاوز ${MAX_MB} ميجابايت`);
      setFile(null);
      e.target.value = '';
      return;
    }
    setFile(f);
    setFileError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setFileError('الرجاء اختيار ملف');
    setLoading(true);
    setFileError('');
    try {
      setSubmission(await submitAssignment(id, file));
      setMessage('تم تسليم الواجب بنجاح');
      setFile(null);
    } catch (err) {
      // 422 لو سلّمت قبل كده أو الميعاد عدّى، 403 لو مش عضو
      setFileError(getApiError(err, 'حدث خطأ أثناء التسليم'));
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-warning" />
        <p className="mt-2">جاري تحميل الواجب...</p>
      </div>
    );
  }
  if (!pub) return <div className="alert alert-danger m-5">{loadError || 'الواجب غير موجود'}</div>;

  const a = pub.assignment;
  const canSubmit = !isClosed && !submission;

  return (
    <div className="container my-5">
      <div className="card shadow-sm assignment-card">
        <div className="card-header bg-gold text-white">
          <h3>{a?.title}</h3>
          <small>{pub.classroom?.name}</small>
        </div>
        <div className="card-body">
          <p className="card-text">{a?.description || 'لا يوجد وصف'}</p>
          <p>
            <strong>موعد التسليم:</strong>{' '}
            {pub.due_at ? new Date(pub.due_at).toLocaleString('ar-EG') : 'مفتوح'}
          </p>
          <p><strong>الدرجة:</strong> من {maxGrade}</p>

          {a?.file ? (
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => downloadFile(a.file.id, a.file.original_name)}
            >
              📄 {a.file.original_name}
            </button>
          ) : (
            <div className="alert alert-secondary mt-3">لا يوجد ملف مرفق لهذا الواجب</div>
          )}

          {submission && (
            <div className="alert alert-info mt-4">
              <strong>✅ لقد قمت بتسليم واجبك</strong>
              {submission.file && (
                <div className="mt-2">
                  <button
                    className="btn btn-sm btn-link"
                    onClick={() => downloadFile(submission.file.id, submission.file.original_name)}
                  >
                    {submission.file.original_name}
                  </button>
                  {submission.is_late && <span className="badge bg-danger ms-2">متأخر</span>}
                </div>
              )}
              <div className="mt-2">
                تاريخ التسليم: {new Date(submission.submitted_at).toLocaleString('ar-EG')}
                {submission.grade !== null && submission.grade !== undefined && (
                  <>
                    <br /><strong>الدرجة:</strong> {submission.grade} / {maxGrade}
                    {submission.feedback && (
                      <><br /><strong>ملاحظات المعلم:</strong> {submission.feedback}</>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {canSubmit && (
            <form onSubmit={handleSubmit} className="mt-4">
              <h5>📤 تسليم الواجب</h5>
              <div className="mb-3">
                <label className="form-label">اختر ملف تسليمك ({ALLOWED.join(', ')})</label>
                <input
                  type="file"
                  className={`form-control ${fileError ? 'is-invalid' : ''}`}
                  onChange={handleFileChange}
                  accept={ALLOWED.map((x) => '.' + x).join(',')}
                  disabled={loading}
                />
                <small className="text-secondary">
                  الحد الأقصى {MAX_MB} ميجابايت، والتسليم مرة واحدة بس
                </small>
                {fileError && <div className="invalid-feedback">{fileError}</div>}
              </div>
              <button type="submit" className="btn-gold" disabled={loading || !file}>
                {loading ? 'جاري الرفع...' : 'تسليم الواجب'}
              </button>
            </form>
          )}

          {message && <div className="alert alert-success mt-3">{message}</div>}
          {isClosed && !submission && (
            <div className="alert alert-warning mt-3">⏰ انتهى موعد تسليم الواجب.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignmentView;