import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getClassroom, updateClassroom, updateClassroomSettings } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import { toast } from 'react-toastify';

const EditClassroom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    section: '',
    semester: '',
    level: '',
    icon: '',
  });
  const [settings, setSettings] = useState({
    add_comments: false,
    add_contents: false,
  });

  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        const { classroom: cls, can_manage } = await getClassroom(id);
        if (!can_manage) {
          toast.error('غير مصرح لك بتعديل هذا الفصل');
          navigate('/myClass');
          return;
        }
        setFormData({
          name: cls.name || '',
          description: cls.description || '',
          section: cls.section || '',
          semester: cls.semester || '',
          level: cls.level || '',
          icon: cls.icon || '',
        });
        setSettings({
          add_comments: cls.settings?.add_comments ?? false,
          add_contents: cls.settings?.add_contents ?? false,
        });
      } catch (err) {
        console.error(err);
        toast.error('حدث خطأ');
        navigate('/myClass');
      } finally {
        setLoading(false);
      }
    };
    fetchClassroom();
  }, [id, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateClassroom(id, {
        name: formData.name,
        description: formData.description || null,
        section: formData.section || null,
        semester: formData.semester || null,
        level: formData.level || null,
        icon: formData.icon || null,
      });
      await updateClassroomSettings(id, {
        add_comments: settings.add_comments,
        add_contents: settings.add_contents,
      });
      toast.success('تم تحديث الفصل بنجاح');
      navigate('/Doctor', { state: { activeSection: 'classroom' } });
    } catch (err) {
      console.error(err);
      toast.error(getApiError(err, 'خطأ في التحديث'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center mt-5">جاري التحميل...</div>;

  // مكون الإعدادات مطابق لـ AddClass
  const ClassSettings = ({ settings, onChange }) => {
    const handleCheckboxChange = (e) => {
      const { name, checked } = e.target;
      onChange(prev => ({ ...prev, [name]: checked }));
    };
    return (
      <div className="options-card mt-4">
        <h4 className="fw-bold mb-4" style={{ color: '#0A2E5C' }}>⚙️ إعدادات الفصل</h4>
        <div className="option-row d-flex gap-4 mb-3">
          <div className="option-item">
            <input
              type="checkbox"
              id="comment"
              name="add_comments"
              checked={settings.add_comments}
              onChange={handleCheckboxChange}
            />
            <label htmlFor="comment" className="me-2">السماح للطلاب بالتعليق على المنشورات</label>
          </div>
          <div className="option-item">
            <input
              type="checkbox"
              id="send"
              name="add_contents"
              checked={settings.add_contents}
              onChange={handleCheckboxChange}
            />
            <label htmlFor="send" className="me-2">السماح للطلاب بمشاركة ملفات في الصف</label>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
   
      <div className="container my-5">
        <div className="card shadow-sm border-0 rounded-4 p-4">
          <h2 className="mb-4">✏️ تعديل الفصل الدراسي</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">اسم الفصل</label>
              <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">الوصف</label>
              <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleChange} />
            </div>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">الشعبة</label>
                <input type="text" name="section" className="form-control" value={formData.section} onChange={handleChange} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">الفصل الدراسي</label>
                <select name="semester" className="form-select" value={formData.semester} onChange={handleChange}>
                  <option value="">اختر</option>
                  <option value="first">الأول</option>
                  <option value="second">الثاني</option>
                </select>
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">الفرقة</label>
                <select name="level" className="form-select" value={formData.level} onChange={handleChange}>
                  <option value="">اختر</option>
                  <option value="first">الأولى</option>
                  <option value="second">الثانية</option>
                  <option value="third">الثالثة</option>
                  <option value="fourth">الرابعة</option>
                </select>
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">الأيقونة (اختياري)</label>
              <select name="icon" className="form-select" value={formData.icon} onChange={handleChange}>
                <option value="">بدون</option>
                <option value="تقنية">تقنية 💻</option>
                <option value="طاقة">طاقة ⚡</option>
                <option value="سكك">سكك 🚆</option>
                <option value="تحكم">تحكم 🤖</option>
                <option value="إحصاء">إحصاء 📊</option>
                <option value="فيزياء">فيزياء 🧪</option>
              </select>
            </div>
            <ClassSettings settings={settings} onChange={handleSettingsChange} />

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-gold" disabled={submitting}>
                {submitting ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/myClass')}>إلغاء</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default EditClassroom;