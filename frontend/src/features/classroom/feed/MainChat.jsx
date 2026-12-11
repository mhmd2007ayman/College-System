import React, { useState, useEffect, useMemo } from 'react';
import api from '../../../api/axios';
import { getApiError } from '../../../api/errors';
import ContentItem from './ContentItem';
import CommentsModal from './CommentsModal';
import ConfirmModal from './ConfirmModal';
import Swal from 'sweetalert2';

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'regular', label: 'المنشورات' },
  { key: 'assignment', label: 'الواجبات' },
  { key: 'exam', label: 'الامتحانات' },
];

// يقرأ الـ response سواء paginator أو array أو { key: [...] }
const pickList = (result, key) => {
  if (result.status !== 'fulfilled') return [];
  const d = result.value?.data;
  if (Array.isArray(d)) return d;
  return d?.data || d?.[key] || [];
};

const MainChat = ({
  classroomId, classroomOwner, refreshTrigger, onEdit,
  settings, isTeacher, currentUser,
}) => {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedContentId, setSelectedContentId] = useState(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [contentToDelete, setContentToDelete] = useState(null);

  const fetchContents = async () => {
    setLoading(true);
    try {
      const [postsRes, asgRes, examRes] = await Promise.allSettled([
        api.get(`/classrooms/${classroomId}/contents`),
        api.get(`/classrooms/${classroomId}/assignments`),
        api.get(`/classrooms/${classroomId}/exams`),
      ]);

      if (postsRes.status === 'rejected') console.error(postsRes.reason);
      if (asgRes.status === 'rejected') console.error('assignments:', asgRes.reason);
      if (examRes.status === 'rejected') console.error('exams:', examRes.reason);

      const posts = pickList(postsRes, 'contents');

      // لو فيه صفوف في classroom_contents للواجب/الامتحان، منكررهاش
      const represented = new Set(
        posts
          .filter((p) => (p.type === 'assignment' || p.type === 'exam') && p.reference_id)
          .map((p) => `${p.type}-${p.reference_id}`)
      );

      const owner = classroomOwner ? { ...classroomOwner, role: 'doctor' } : null;

      const toItem = (item, type) => {
        const tpl = item.assignment || item.exam || item; // العنوان في الـ template
        return {
          feedKey: `${type}-${item.id}`,
          id: item.id,
          type,
          reference_id: item.id, // id الـ publication
          user_id: item.created_by ?? owner?.id,
          user: item.creator ? { ...item.creator, role: 'doctor' } : owner,
          content: '',
          title: tpl.title,
          description: tpl.description,
          due_at: item.due_at,
          // مواعيد الامتحان (من classroom_exams)
          start_at: item.start_at,
          end_at: item.end_at,
          duration_min: item.duration_min,
          code: item.access_code ?? tpl.code,
          created_at: item.created_at,
        };
      };

      const assignments = pickList(asgRes, 'assignments')
        .filter((a) => !represented.has(`assignment-${a.id}`))
        .map((a) => toItem(a, 'assignment'));

      const exams = pickList(examRes, 'exams')
        .filter((e) => !represented.has(`exam-${e.id}`))
        .map((e) => toItem(e, 'exam'));

      const merged = [
        ...posts.map((p) => ({ ...p, feedKey: `post-${p.id}` })),
        ...assignments,
        ...exams,
      ].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

      setFeed(merged);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (classroomId) fetchContents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classroomId, refreshTrigger]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/contents/${id}`);
      fetchContents();
      Swal.fire('تم الحذف', 'تم حذف المنشور بنجاح', 'success');
    } catch (err) {
      Swal.fire('خطأ', getApiError(err, 'فشل الحذف'), 'error');
    }
    setContentToDelete(null);
  };

  const visible = useMemo(() => {
    if (filter === 'all') return feed;
    if (filter === 'regular') return feed.filter((c) => c.type !== 'assignment' && c.type !== 'exam');
    return feed.filter((c) => c.type === filter);
  }, [feed, filter]);

  return (
    <div className="messages-area w-100">
      <div style={{ display: 'flex', gap: '0.5rem', padding: '0.5rem', flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            style={{
              border: 'none',
              borderRadius: '20px',
              padding: '0.3rem 1rem',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: filter === f.key ? '#0a2e5c' : '#f1f5f9',
              color: filter === f.key ? '#fff' : '#475569',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center p-4">جاري التحميل...</div>
      ) : visible.length === 0 ? (
        <div className="text-center p-4 text-muted">لا يوجد محتوى بعد</div>
      ) : (
        visible.map((content) => (
          <ContentItem
            key={content.feedKey}
            content={content}
            onCommentClick={(id) => { setSelectedContentId(id); setShowCommentsModal(true); }}
            onEdit={onEdit}
            onDelete={(id) => setContentToDelete(id)}
            allowComments={settings?.add_comments}
            isTeacher={isTeacher}
            currentUser={currentUser}
          />
        ))
      )}

      {showCommentsModal && (
        <CommentsModal
          contentId={selectedContentId}
          onClose={() => { setShowCommentsModal(false); fetchContents(); }}
          isTeacher={isTeacher}
          currentUser={currentUser}
        />
      )}

      <ConfirmModal
        isOpen={!!contentToDelete}
        title="حذف المنشور"
        message="هل أنت متأكد من حذف هذا المنشور؟ لا يمكنك التراجع."
        onConfirm={() => handleDelete(contentToDelete)}
        onCancel={() => setContentToDelete(null)}
      />
    </div>
  );
};

export default MainChat;