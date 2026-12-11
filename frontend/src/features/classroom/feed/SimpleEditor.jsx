import React, { useState, useRef } from 'react';
import { postContent } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import { FaPaperPlane, FaTimes, FaPaperclip, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SimpleEditor = ({ content, onUpdate, classroomId, onPublishSuccess, placeholder, showFileUpload }) => {
  const [text, setText] = useState(content || '');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = async () => {
    if (!text.trim() && !file) {
      toast.error('الرجاء إدخال نص أو رفع ملف');
      return;
    }

    setLoading(true);
    try {
      const created = await postContent(classroomId, { content: text, file });
      toast.success('تم النشر بنجاح');
      setText('');
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (onPublishSuccess) onPublishSuccess(created);
    } catch (err) {
      toast.error(getApiError(err, 'فشل في النشر'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="simple-editor">
      <textarea
        className="simple-editor-textarea"
        value={text}
        onChange={(e) => { setText(e.target.value); onUpdate(e.target.value); }}
        placeholder={placeholder}
        rows={6}
        disabled={loading}
      />
      
      {showFileUpload && (
        <div className="simple-editor-file-area">
          <input type="file" ref={fileInputRef} onChange={(e) => {
            const f = e.target.files[0];
            if (f?.size > 20 * 1024 * 1024) {
              toast.error('الحد الأقصى 20 ميجابايت');
              return;
            }
            setFile(f);
          }} style={{ display: 'none' }} />
          {!file ? (
            <button type="button" className="simple-editor-attach-btn" onClick={() => fileInputRef.current?.click()}>
              <FaPaperclip /> إرفاق ملف
            </button>
          ) : (
            <div className="simple-editor-file-preview">
              <span>{file.name}</span>
              <button onClick={() => { setFile(null); fileInputRef.current.value = ''; }}>
                <FaTimes />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="simple-editor-actions">
        <button className="simple-editor-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? <FaSpinner className="spin" /> : <FaPaperPlane />}
           نشر
        </button>
      </div>
    </div>
  );
};

export default SimpleEditor;