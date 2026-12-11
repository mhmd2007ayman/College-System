import React, { useState } from 'react';
import { createClassroom } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import '../../../styles/AddClass/AddClass.css';
import ClassForm from './ClassForm';
import IconSelector from './IconSelector';
import ClassSettings from './ClassSettings';
import AssistantTeachers from './AssistantTeachers';
import AddStudents from './AddStudents';
import ActionButtons from './ActionButtons';
import ImageUpload from './ImageUploader';

const initialForm = {
  name: '',
  section: '',
  level: '',
  semester: '',
  description: '',
};

const AddClass = () => {
  const [formData, setFormData] = useState(initialForm);
  const [selectedIcon, setSelectedIcon] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [settings, setSettings] = useState({
    add_comments: false,
    add_contents: false,
  });
  const [assistantEmails, setAssistantEmails] = useState([]);
  const [studentEmails, setStudentEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // منع الضغط المزدوج

    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.name || !formData.section || !formData.level || !formData.semester) {
      setError('جميع الحقول المطلوبة يجب ملؤها');
      setLoading(false);
      return;
    }

    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('section', formData.section);
      payload.append('level', formData.level);
      payload.append('semester', formData.semester);
      if (formData.description) payload.append('description', formData.description);
      if (selectedIcon) payload.append('icon', selectedIcon);
      if (imageFile) payload.append('image', imageFile);

      payload.append('add_comments', settings.add_comments ? '1' : '0');
      payload.append('add_contents', settings.add_contents ? '1' : '0');

      assistantEmails.forEach((email) => payload.append('assistants[]', email));
      studentEmails.forEach((email) => payload.append('students[]', email));

      const { classroom, skipped } = await createClassroom(payload);

      setSuccess(
        skipped?.length
          ? `تم إنشاء الفصل (كود: ${classroom.code}). تعذر إضافة: ${skipped
              .map((s) => `${s.email} (${s.reason})`)
              .join(' | ')}`
          : `تم إنشاء الفصل بنجاح! كود الفصل: ${classroom.code}`
      );

      // تفريغ الفورم بعد النجاح
      setFormData(initialForm);
      setSelectedIcon('');
      setImageFile(null);
      setSettings({ add_comments: false, add_contents: false });
      setAssistantEmails([]);
      setStudentEmails([]);
    } catch (err) {
      setError(getApiError(err, 'حدث خطأ أثناء إنشاء الفصل'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <br />
      <div className="body3">
        <div className="create-classroom-container">
          <h2 className="section-title">➕ إضافة فصل دراسي جديد</h2>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <form onSubmit={handleSubmit}>
            <ClassForm formData={formData} onChange={handleFormChange} />
            <IconSelector selectedIcon={selectedIcon} onSelect={setSelectedIcon} />
            <ImageUpload onImageSelect={setImageFile} />
            <ClassSettings settings={settings} onChange={setSettings} />
            <AssistantTeachers emails={assistantEmails} onChange={setAssistantEmails} />
            <AddStudents emails={studentEmails} onChange={setStudentEmails} />
            <ActionButtons loading={loading} />
          </form>
        </div>
      </div>
    </>
  );
};

export default AddClass;