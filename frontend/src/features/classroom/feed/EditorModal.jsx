

//   isOpen, 
//   classroomId, 
//   contentId, 
//   initialContent, 
//   onClose, 
//   isTeacher

import React, { useState } from 'react';
import TipTapEditor from './TipTapEditor';
import SimpleEditor from './SimpleEditor';
import { FaTimes, FaPen } from 'react-icons/fa';
import '../../../styles/ChatClass/EditorModal.css';

const EditorModal = ({
  isOpen, classroomId, contentId, initialContent,
  onClose, onContentCreated, allowFileSharing, isTeacher
}) => {
  const [content, setContent] = useState(initialContent || '');

  if (!isOpen) return null;

  const handlePublishSuccess = (newContent) => {
    if (onContentCreated) onContentCreated(newContent);
    // ✅ المودال يُغلق تلقائياً من ChatContainer عبر onContentCreated
  };

  return (
    <div className="editor-modal-overlay" onClick={onClose}>
      <div className="editor-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="editor-modal-header">
          <div className="editor-modal-title">
            <FaPen className="editor-modal-icon" />
            <span>{contentId ? 'تعديل المنشور' : 'منشور جديد'}</span>
          </div>
          <button className="editor-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        <div className="editor-modal-body">
          {isTeacher ? (
            <TipTapEditor
              content={initialContent || ''}
              onUpdate={setContent}
              classroomId={classroomId}
              onPublishSuccess={handlePublishSuccess}
              placeholder="اكتب محتوى منشورك هنا..."
              showFileUpload={true}
              isTeacher={true}
            />
          ) : (
            <SimpleEditor
              content={initialContent || ''}
              onUpdate={setContent}
              classroomId={classroomId}
              onPublishSuccess={handlePublishSuccess}
              placeholder="اكتب منشورك هنا..."
              showFileUpload={allowFileSharing}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EditorModal;