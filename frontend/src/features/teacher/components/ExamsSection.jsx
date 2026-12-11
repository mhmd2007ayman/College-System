import React, { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ExamTabs from '../../exams/components/ExamTabs';
import AddExamForm from '../../exams/components/AddExamForm';
import AllExamsList from '../../exams/components/AllExamsList';
import PublishExamModal from '../../exams/components/PublishExamModal';
import AuditLogPanel from '../../exams/components/AuditLogPanel';
import { listExams, deleteExam, unpublishExam } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';
import '../../../styles/Exams/Exams.css';

const confirmDanger = (title, text) =>
  Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'نعم',
    cancelButtonText: 'إلغاء',
    reverseButtons: true,
    customClass: { popup: 'swal-rtl' },
  });

const ExamsSection = () => {
  const [activeTab, setActiveTab] = useState('all-exams');
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [publishTarget, setPublishTarget] = useState(null);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const page = await listExams();
      setExams(page.data || []);
    } catch (err) {
      const msg = getApiError(err, 'حدث خطأ أثناء تحميل الامتحانات');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'all-exams') fetchExams();
  }, [activeTab, fetchExams]);

  const handleExamAdded = () => {
    toast.success('✅ تم إنشاء الامتحان، هيظهر في المسودات لحد ما تنشره في فصل');
    setActiveTab('all-exams');
  };

  const handleDelete = async (exam) => {
    const r = await confirmDanger('تأكيد الحذف', `هل أنت متأكد من حذف "${exam.title}"؟`);
    if (!r.isConfirmed) return;
    try {
      await deleteExam(exam.id);
      setExams((prev) => prev.filter((e) => e.id !== exam.id));
      toast.info('🗑️ تم حذف الامتحان');
    } catch (err) {
      toast.error(err.response?.data?.errors?.exam?.[0] || getApiError(err, 'فشل الحذف'));
    }
  };

  const handleUnpublish = async (pub, exam) => {
    const r = await confirmDanger(
      'شيل الامتحان من الفصل',
      `هتشيل "${exam.title}" من فصل ${pub.classroom?.name ?? ''}؟`
    );
    if (!r.isConfirmed) return;
    try {
      await unpublishExam(pub.id);
      toast.info('تم شيل الامتحان من الفصل');
      fetchExams();
    } catch (err) {
      toast.error(err.response?.data?.errors?.publication?.[0] || getApiError(err, 'فشل الإلغاء'));
    }
  };

  return (
    <div className="exams-page-wrapper">
      <ToastContainer position="top-center" rtl autoClose={4000} />
      <div className="exams-manager">
        <ExamTabs activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === 'add-exam' && <AddExamForm onSave={handleExamAdded} />}

        {activeTab === 'all-exams' && (
          <AllExamsList
            exams={exams}
            loading={loading}
            error={error}
            onDelete={handleDelete}
            onPublish={setPublishTarget}
            onUnpublish={handleUnpublish}
          />
        )}

        {activeTab === 'audit' && <AuditLogPanel />}
      </div>

      {publishTarget && (
        <PublishExamModal
          exam={publishTarget}
          onClose={() => setPublishTarget(null)}
          onPublished={() => {
            setPublishTarget(null);
            toast.success('✅ تم نشر الامتحان في الفصل');
            fetchExams();
          }}
        />
      )}
    </div>
  );
};

export default ExamsSection;