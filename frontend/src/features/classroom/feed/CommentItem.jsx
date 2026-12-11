// src/Pages/ChatClass/CommentItem.jsx
// src/Pages/ChatClass/CommentItem.jsx
// src/pages/ChatClass/CommentItem.jsx
import React, { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale/ar';
import { FaEllipsisV, FaEdit, FaTrash, FaSpinner } from 'react-icons/fa';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import Swal from 'sweetalert2';
import { BASE_URL } from '../../../config/env';

const CommentItem = ({ comment, onUpdate, onDelete, isTeacher, currentUser }) => {
  const [imageError, setImageError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [saving, setSaving] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target) &&
          triggerRef.current && !triggerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  if (!comment || typeof comment !== 'object') return null;

  const user = comment.user || {};
  const userName = user.name || 'مستخدم';
  let userAvatar = user.avatar || null;
  if (userAvatar && !userAvatar.startsWith('http') && !userAvatar.startsWith('/storage')) {
    userAvatar = `${BASE_URL}/storage/${userAvatar}`;
  }
  const userInitial = userName.charAt(0).toUpperCase();
  const commentText = comment.comment || comment.content || '';
  const createdAt = comment.created_at || comment.createdAt;
  const isAuthor = currentUser?.id === comment.user_id;
  const canManage = isTeacher || isAuthor;

  const formatDate = (date) => {
    if (!date) return 'منذ لحظات';
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ar });
    } catch {
      return 'تاريخ غير معروف';
    }
  };

  const handleEdit = () => {
    setEditText(commentText);
    setEditing(true);
    setMenuOpen(false);
  };

  const handleSaveEdit = async () => {
    if (!editText.trim()) return;
    setSaving(true);
    try {
      const res = await api.put(`/comments/${comment.id}`, { content: editText });
      if (onUpdate) onUpdate(comment.id, editText);
      toast.success('تم تعديل التعليق');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل التعديل');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'تأكيد الحذف',
      text: 'هل أنت متأكد من حذف هذا التعليق؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
    });
    if (!result.isConfirmed) return;

    try {
      await api.delete(`/comments/${comment.id}`);
      if (onDelete) onDelete(comment.id);
      toast.success('تم حذف التعليق');
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل الحذف');
    }
  };

  return (
    <div className="comment-item">
      <div className="comment-avatar">
        {userAvatar && !imageError ? (
          <img src={userAvatar} alt={userName} onError={() => setImageError(true)} />
        ) : (
          <span>{userInitial}</span>
        )}
      </div>
      <div className="comment-content" style={{ flex: 1, minWidth: 0 }}>
        <div className="comment-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <strong className="comment-author">{userName}</strong>
            <span className="comment-time">{formatDate(createdAt)}</span>
          </div>
          
          {/* ✅ ثلاث نقاط للتعليق */}
          {canManage && (
            <div className="menu-container" ref={menuRef} style={{ position: 'relative' }}>
              <button
                ref={triggerRef}
                className="menu-trigger"
                onClick={(e) => { e.stopPropagation(); setMenuOpen(p => !p); }}
                style={{ padding: '4px', fontSize: '0.9rem' }}
              >
                <FaEllipsisV />
              </button>
              {menuOpen && (
                <div className="dropdown-menu show" style={{ right: 0, left: 'auto', minWidth: '100px' }}>
                  <button onClick={() => { handleEdit(); }}>
                    <FaEdit /> تعديل
                  </button>
                  <button onClick={() => { handleDelete(); setMenuOpen(false); }}>
                    <FaTrash /> حذف
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {editing ? (
          <div style={{ marginTop: '0.5rem' }}>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows="2"
              style={{
                width: '100%',
                padding: '0.5rem',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                style={{
                  background: '#0a2e5c', color: 'white', border: 'none',
                  padding: '0.3rem 1rem', borderRadius: '20px', cursor: 'pointer',
                  fontSize: '0.8rem', fontWeight: '600'
                }}
              >
                {saving ? <FaSpinner className="spin-icon" /> : 'حفظ'}
              </button>
              <button
                onClick={() => setEditing(false)}
                style={{
                  background: '#f1f5f9', color: '#475569', border: 'none',
                  padding: '0.3rem 1rem', borderRadius: '20px', cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <p className="comment-text">{commentText}</p>
        )}
      </div>
    </div>
  );
};

export default CommentItem;