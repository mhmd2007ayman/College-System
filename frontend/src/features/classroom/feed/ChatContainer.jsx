import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getClassroom } from '../../../api/services/classrooms';
import ClassroomHeader from './ClassroomHeader';
import MainChat from './MainChat';
import EditorModal from './EditorModal';
import { FaPen, FaSpinner } from 'react-icons/fa';
import '../../../styles/ChatClass/ChatClass.css';

const ChatContainer = () => {
  const { id } = useParams();
  const [classroom, setClassroom] = useState(null);
  const [perms, setPerms] = useState({ can_manage: false, can_contribute: false });
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  useEffect(() => {
    const fetchClassroom = async () => {
      try {
        const data = await getClassroom(id);
        setClassroom(data.classroom);
        setPerms({ can_manage: !!data.can_manage, can_contribute: !!data.can_contribute });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchClassroom();
  }, [id]);

  const handleRefresh = () => setRefreshTrigger(prev => prev + 1);
  
  // الباك مفيهوش تعديل للبوست (PUT /contents) فمفيش زرار تعديل
  
  const handleCloseModal = () => {
    setEditingContent(null);
    setIsModalOpen(false);
  };
  
  // ✅ إغلاق المودال + تحديث القائمة فوراً
  const handleContentCreated = () => {
    handleRefresh();
    handleCloseModal();
  };

  if (loading) {
    return (
      <div className="chat-page-wrapper">
        <div className="text-center p-5">
          <FaSpinner className="spin-icon" style={{ fontSize: '2rem', color: '#c9a03d' }} />
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }
  
  if (!classroom) return <div className="text-center p-4">الفصل غير موجود</div>;

  // الصلاحيات جاية من الباك (can_manage / can_contribute) مش من الدور في الفرونت
  const settings = classroom.settings || { add_comments: false, add_contents: false };
  const isTeacher = perms.can_manage;
  const showPencil = perms.can_contribute;

  return (
    <div className="chat-page-wrapper">
      <div className="body2">
        <div className="chat-container">
          <div className="main-chat">
            <ClassroomHeader classroom={classroom} />
            <MainChat
  classroomId={classroom.id}
  classroomOwner={classroom.owner}   
  refreshTrigger={refreshTrigger}
  settings={settings}
  isTeacher={isTeacher}
  currentUser={user}
/>
            {showPencil && (
              <button className="open-modal-btn" onClick={() => setIsModalOpen(true)}>
                <FaPen />
              </button>
            )}
          </div>
        </div>

        <EditorModal
          isOpen={isModalOpen}
          classroomId={classroom.id}
          contentId={editingContent?.id}
          initialContent={editingContent?.content || ''}
          onClose={handleCloseModal}
          onContentCreated={handleContentCreated}
          allowFileSharing={perms.can_contribute}
          isTeacher={isTeacher}
        />
      </div>
    </div>
  );
};

export default ChatContainer;