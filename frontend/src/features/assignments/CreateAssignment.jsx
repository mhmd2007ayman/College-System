import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FaSpinner, FaFilePdf, FaClipboardList } from 'react-icons/fa';
import { createAssignment } from '../../api/services/assignments';
import { listLibraryFiles } from '../../api/services/library';
import { getApiError } from '../../api/errors';
import PublishAssignmentForm from './PublishAssignmentForm';

// إنشاء واجب (template): عنوان + وصف + ملف (اختياري).
// الملف يا من الجهاز يا من المكتبة، مش الاتنين.
// الميعاد والدرجة بتتحدد وقت النشر في الفصل مش هنا.
const ALLOWED = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'zip', 'jpg', 'jpeg', 'png'];
const MAX_MB = 20;

const CreateAssignment = ({ onSuccess }) => {
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [source, setSource] = useState('none'); // none | upload | library
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState('');
  const [library, setLibrary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    if (source !== 'library' || library.length) return;
    listLibraryFiles()
      .then((page) => setLibrary(page.data || []))
      .catch((e) => toast.error(getApiError(e, 'تعذر تحميل المكتبة')));
  }, [source, library.length]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return setFile(null);
    const ext = selected.name.split('.').pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      toast.error(`النوع غير مدعوم. المسموح: ${ALLOWED.join(', ')}`);
      e.target.value = '';
      return setFile(null);
    }
    if (selected.size > MAX_MB * 1024 * 1024) {
      toast.error(`حجم الملف يتجاوز ${MAX_MB} ميجابايت`);
      e.target.value = '';
      return setFile(null);
    }
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (source === 'upload' && !file) return toast.error('اختر الملف');
    if (source === 'library' && !fileId) return toast.error('اختر ملف من المكتبة');
    setLoading(true);
    try {
      const assignment = await createAssignment({
        title: formData.title.trim(),
        description: formData.description.trim(),
        file: source === 'upload' ? file : null,
        fileId: source === 'library' ? fileId : null,
      });
      toast.success('✅ تم إنشاء الواجب. انشره في فصل من الخطوة اللي تحت');
      setCreated(assignment);
      setFormData({ title: '', description: '' });
      setFile(null);
      setFileId('');
      setSource('none');
      onSuccess?.();
    } catch (err) {
      // 422 لو رفعت ملف ومفيش أي وحدة في المكتبة
      toast.error(getApiError(err, 'حدث خطأ أثناء الإنشاء'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-assignment-modern">
      <div className="form-card">
        <h3 className="form-title">➕ إنشاء واجب جديد</h3>
        <form onSubmit={handleSubmit}>
          <div className="input-group-modern">
            <FaClipboardList className="input-icon" />
            <input
              type="text"
              name="title"
              maxLength={255}
              placeholder="عنوان الواجب"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group-modern">
            <textarea
              name="description"
              maxLength={5000}
              placeholder="وصف الواجب (اختياري)"
              rows="3"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">ملف الواجب (اختياري)</label>
            <select className="form-select" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="none">بدون ملف</option>
              <option value="upload">رفع من الجهاز</option>
              <option value="library">اختيار من مكتبتي</option>
            </select>
          </div>

          {source === 'upload' && (
            <div className="file-upload-area">
              <label className="file-label">
                <FaFilePdf /> {file ? file.name : `اختر الملف (حتى ${MAX_MB} ميجابايت)`}
                <input
                  type="file"
                  accept={ALLOWED.map((x) => '.' + x).join(',')}
                  onChange={handleFileChange}
                  hidden
                />
              </label>
              <small className="text-muted d-block">
                لازم يكون عندك مادة وترم ووحدة في المكتبة قبل أي رفع.
              </small>
            </div>
          )}

          {source === 'library' && (
            <select className="form-select mb-3" value={fileId} onChange={(e) => setFileId(e.target.value)}>
              <option value="">-- اختر ملف --</option>
              {library.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.unit?.semester?.subject?.title ? `${f.unit.semester.subject.title} / ` : ''}
                  {f.original_name}
                </option>
              ))}
            </select>
          )}

          <button type="submit" className="btn-gold btn-block" disabled={loading}>
            {loading ? <FaSpinner className="spin-icon" /> : 'إنشاء الواجب'}
          </button>
        </form>
      </div>

      {created && (
        <div className="success-card">
          <div className="success-header">
            🎉 تم إنشاء الواجب: {created.title} (كود: <code>{created.code}</code>)
          </div>
          <PublishAssignmentForm
            assignment={created}
            onPublished={() => { setCreated(null); onSuccess?.(); }}
            onCancel={() => setCreated(null)}
          />
        </div>
      )}
    </div>
  );
};

export default CreateAssignment;