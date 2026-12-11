import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import {
  FaTimes, FaPaperPlane, FaSpinner, FaComments
} from 'react-icons/fa';
import CommentItem from './CommentItem';
import '../../../styles/ChatClass/CommentsModal.css';

const CommentsModal = ({ contentId, onClose, isTeacher, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (contentId) fetchComments();
  }, [contentId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/contents/${contentId}/comments`);
      setComments(res.data.comments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/contents/${contentId}/comments`, { content: newComment });
      setNewComment('');
      await fetchComments(); // ✅ تحديث فوري
      toast.success('تم إرسال التعليق');
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل الإرسال');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = (id, newText) => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, comment: newText } : c));
  };

  const handleDeleteComment = (id) => {
    setComments(prev => prev.filter(c => c.id !== id));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="comments-modal-overlay" onClick={onClose}>
      <div className="comments-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="comments-modal-header">
          <div className="comments-modal-title">
            <FaComments className="comments-modal-icon" />
            <span>التعليقات</span>
            <span className="comments-count-badge">({comments.length})</span>
          </div>
          <button className="comments-modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="comments-modal-body">
          <div className="comments-list">
            {loading ? (
              <div className="comments-loading">
                <FaSpinner className="spinner" />
                <span>جاري التحميل...</span>
              </div>
            ) : comments.length === 0 ? (
              <div className="comments-empty">
                <FaComments className="empty-icon" />
                <p>لا توجد تعليقات بعد</p>
                <span>كن أول من يعلق!</span>
              </div>
            ) : (
              comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onUpdate={handleUpdateComment}
                  onDelete={handleDeleteComment}
                  isTeacher={isTeacher}
                  currentUser={currentUser}
                />
              ))
            )}
          </div>

          <div className="comment-input-area">
            <textarea
              className="comment-input-field"
              rows="3"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="اكتب تعليقك هنا..."
              disabled={submitting}
            />
            <button
              className="comment-submit-btn"
              onClick={handleSubmit}
              disabled={submitting || !newComment.trim()}
            >
              {submitting ? <FaSpinner className="spinner" /> : <FaPaperPlane />}
              <span>إرسال</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentsModal;