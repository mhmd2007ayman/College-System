import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import Swal from 'sweetalert2';
import {
  getTree, createSubject, deleteSubject, createSemester, deleteSemester,
  createUnit, deleteUnit, getUnit, uploadUnitFile, deleteLibraryFile, listLibraryFiles,
} from '../../api/services/library';
import { downloadFile } from '../../api/services/files';
import { getApiError } from '../../api/errors';
import '../../styles/Library/Library.css';

// أنواع وحجم الملفات حسب الباك (UploadLibraryFileRequest)
const ALLOWED = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'zip', 'jpg', 'jpeg', 'png'];
const MAX_MB = 20;

const Chevron = () => (
  <svg className="accordion-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="m2 5 6 6 6-6" />
  </svg>
);

const formatSize = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

const confirmDelete = async (what) => {
  const r = await Swal.fire({
    title: '⚠️ تأكيد الحذف',
    html: `هل أنت متأكد من حذف <strong>${what}</strong>؟ كل اللي جواه هيتحذف.`,
    icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626',
    confirmButtonText: 'نعم، احذف', cancelButtonText: 'إلغاء', reverseButtons: true,
    customClass: { popup: 'swal-rtl' },
  });
  return r.isConfirmed;
};

// عنوان صغير جوه الـ form: إضافة عنصر (ترم / وحدة)
const AddInline = ({ placeholder, onAdd, label }) => {
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try { await onAdd(title.trim()); setTitle(''); } finally { setBusy(false); }
  };
  return (
    <form className="lib-inline-form" onSubmit={submit}>
      <input type="text" maxLength={150} className="form-control" placeholder={placeholder} value={title} onChange={(e) => setTitle(e.target.value)} />
      <button type="submit" className="btn-gold" disabled={busy || !title.trim()}>{busy ? '...' : label}</button>
    </form>
  );
};

const UnitItem = ({ unit, onDeleted, onChanged }) => {
  const [files, setFiles] = useState(null);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(null);

  const load = useCallback(async () => {
    try { setFiles((await getUnit(unit.id)).files || []); }
    catch (e) { toast.error(getApiError(e, 'تعذر تحميل ملفات الوحدة')); setFiles([]); }
  }, [unit.id]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return setFile(null);
    const ext = f.name.split('.').pop().toLowerCase();
    if (!ALLOWED.includes(ext)) { toast.error(`النوع غير مدعوم. المسموح: ${ALLOWED.join(', ')}`); e.target.value = ''; return setFile(null); }
    if (f.size > MAX_MB * 1024 * 1024) { toast.error(`الحد الأقصى ${MAX_MB} ميجابايت`); e.target.value = ''; return setFile(null); }
    setFile(f);
  };

  const upload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setProgress(0);
    try {
      await uploadUnitFile(unit.id, file, (ev) => ev.total && setProgress(Math.round((ev.loaded / ev.total) * 100)));
      toast.success('تم رفع الملف');
      setFile(null);
      e.target.reset();
      await load();
      onChanged();
    } catch (err) {
      toast.error(getApiError(err, 'فشل رفع الملف'));
    } finally {
      setProgress(null);
    }
  };

  const removeFile = async (f) => {
    if (!(await confirmDelete(f.original_name))) return;
    try { await deleteLibraryFile(f.id); setFiles((prev) => prev.filter((x) => x.id !== f.id)); onChanged(); }
    catch (err) { toast.error(getApiError(err, 'فشل حذف الملف')); }
  };

  return (
    <details className="accordion-item" name={`semester-${unit.semester_id}`} onToggle={(e) => e.currentTarget.open && files === null && load()}>
      <summary className="accordion-header">
        <span>{unit.title}</span>
        <Chevron />
      </summary>
      <div className="accordion-body">
        {files === null && <div className="text-muted">جاري التحميل...</div>}
        {files && files.length === 0 && <div className="text-muted mb-2">لا توجد ملفات في هذه الوحدة.</div>}
        {files && files.map((f) => (
          <div className="lib-file-row" key={f.id}>
            <span className="name">📄 {f.original_name} <span className="lib-meta">{formatSize(f.size)}</span></span>
            <span className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => downloadFile(f.id, f.original_name)}>تحميل</button>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeFile(f)}>حذف</button>
            </span>
          </div>
        ))}

        <form className="lib-inline-form" onSubmit={upload}>
          <input type="file" className="form-control" accept={ALLOWED.map((x) => '.' + x).join(',')} onChange={pick} disabled={progress !== null} />
          <button type="submit" className="btn-gold" disabled={!file || progress !== null}>{progress !== null ? `${progress}%` : 'رفع الملف'}</button>
        </form>
        {progress !== null && <div className="lib-progress"><div style={{ width: `${progress}%` }} /></div>}
        <small className="text-muted d-block mt-1">{ALLOWED.join(', ')} - حتى {MAX_MB} ميجابايت</small>

        <div className="mt-3 text-start">
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { if (await confirmDelete(`الوحدة "${unit.title}"`)) onDeleted(unit); }}>حذف الوحدة</button>
        </div>
      </div>
    </details>
  );
};

const SemesterItem = ({ semester, units, reload }) => {
  const addUnit = async (title) => {
    try { await createUnit(semester.id, title); toast.success('تمت إضافة الوحدة'); await reload(); }
    catch (e) { toast.error(getApiError(e, 'فشل إضافة الوحدة')); }
  };
  const removeUnit = async (u) => {
    try { await deleteUnit(u.id); await reload(); }
    catch (e) { toast.error(getApiError(e, 'فشل حذف الوحدة')); }
  };
  const removeSemester = async () => {
    if (!(await confirmDelete(`الترم "${semester.title}"`))) return;
    try { await deleteSemester(semester.id); await reload(); }
    catch (e) { toast.error(getApiError(e, 'فشل حذف الترم')); }
  };

  return (
    <details className="accordion-item" name={`subject-${semester.subject_id}`}>
      <summary className="accordion-header">
        <span>{semester.title}<span className="lib-meta">{semester.units_count} وحدة</span></span>
        <Chevron />
      </summary>
      <div className="accordion-body">
        {units.length > 0 && (
          <div className="accordion">
            {units.map((u) => <UnitItem key={u.id} unit={{ ...u, semester_id: semester.id }} onDeleted={removeUnit} onChanged={() => {}} />)}
          </div>
        )}
        {units.length === 0 && semester.units_count > 0 && (
          <div className="alert alert-warning py-2">
            فيه {semester.units_count} وحدة مش ظاهرة لأن الباك مبيرجّعش قائمة الوحدات (شوف الـ changelog).
          </div>
        )}
        <AddInline placeholder="اسم وحدة جديدة (مثال: Unit 1)" label="إضافة وحدة" onAdd={addUnit} />
        <div className="mt-3 text-start">
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={removeSemester}>حذف الترم</button>
        </div>
      </div>
    </details>
  );
};

const SubjectItem = ({ subject, unitsBySemester, reload, defaultOpen }) => {
  const addSemester = async (title) => {
    try { await createSemester(subject.id, title); toast.success('تمت إضافة الترم'); await reload(); }
    catch (e) { toast.error(getApiError(e, 'فشل إضافة الترم')); }
  };
  const remove = async () => {
    if (!(await confirmDelete(`المادة "${subject.title}"`))) return;
    try { await deleteSubject(subject.id); await reload(); }
    catch (e) { toast.error(getApiError(e, 'فشل حذف المادة')); }
  };

  return (
    <details className="accordion-item" name="library-subjects" open={defaultOpen}>
      <summary className="accordion-header">
        <span>{subject.title} <span className="lib-meta">{subject.code} - {subject.semesters_count} ترم</span></span>
        <Chevron />
      </summary>
      <div className="accordion-body">
        {subject.description && <p className="text-secondary">{subject.description}</p>}
        {(subject.semesters || []).length > 0 && (
          <div className="accordion">
            {subject.semesters.map((s) => (
              <SemesterItem key={s.id} semester={{ ...s, subject_id: subject.id }} units={s.units || unitsBySemester[s.id] || []} reload={reload} />
            ))}
          </div>
        )}
        <AddInline placeholder="اسم ترم جديد (مثال: Term 1)" label="إضافة ترم" onAdd={addSemester} />
        <div className="mt-3 text-start">
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={remove}>حذف المادة</button>
        </div>
      </div>
    </details>
  );
};

const NewSubjectForm = ({ onCreated }) => {
  const [form, setForm] = useState({ title: '', code: '', description: '' });
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createSubject({ title: form.title, code: form.code, description: form.description || null });
      toast.success('تمت إضافة المادة');
      setForm({ title: '', code: '', description: '' });
      onCreated();
    } catch (err) {
      toast.error(getApiError(err, 'فشل إضافة المادة')); // الكود لازم يكون فريد في كل النظام
    } finally { setBusy(false); }
  };
  return (
    <form className="card p-3 mb-4" onSubmit={submit}>
      <h5 className="fw-bold">➕ مادة جديدة</h5>
      <div className="row g-2">
        <div className="col-md-5"><input name="title" maxLength={150} className="form-control" placeholder="اسم المادة" value={form.title} onChange={change} required /></div>
        <div className="col-md-3"><input name="code" maxLength={20} className="form-control" placeholder="الكود (فريد)" value={form.code} onChange={change} required /></div>
        <div className="col-md-4"><input name="description" maxLength={2000} className="form-control" placeholder="وصف (اختياري)" value={form.description} onChange={change} /></div>
      </div>
      <div className="mt-2"><button type="submit" className="btn-gold" disabled={busy}>{busy ? '...' : 'إضافة المادة'}</button></div>
    </form>
  );
};

const LibraryPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [unitsBySemester, setUnitsBySemester] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const tree = await getTree();
      setSubjects(tree);
      // الشجرة مفيهاش الوحدات، فبنستنتجها من ملفات المكتبة (الوحدات اللي فيها ملفات)
      const map = {};
      let page = 1, last = 1;
      do {
        const res = await listLibraryFiles(page);
        (res.data || []).forEach((f) => {
          const u = f.unit;
          if (!u?.id || !u.semester_id) return;
          map[u.semester_id] = map[u.semester_id] || {};
          map[u.semester_id][u.id] = { id: u.id, title: u.title };
        });
        last = res.last_page || 1;
        page += 1;
      } while (page <= last);
      setUnitsBySemester(Object.fromEntries(Object.entries(map).map(([k, v]) => [k, Object.values(v)])));
    } catch (e) {
      toast.error(getApiError(e, 'تعذر تحميل المكتبة'));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="library-page container my-4">
      <h2 className="section-title">📚 مكتبة الملفات</h2>
      <p className="text-secondary">المادة ← الترم ← الوحدة ← الملفات. أي ملف بترفعه (واجب أو بوست) لازم يكون جوه وحدة.</p>
      <NewSubjectForm onCreated={load} />
      {loading ? <div className="text-center p-4">جاري التحميل...</div> : subjects.length === 0 ? (
        <div className="alert alert-info">لسه معندكش مواد. ابدأ بإضافة مادة.</div>
      ) : (
        <div className="accordion">
          {subjects.map((s, i) => <SubjectItem key={s.id} subject={s} unitsBySemester={unitsBySemester} reload={load} defaultOpen={i === 0} />)}
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
