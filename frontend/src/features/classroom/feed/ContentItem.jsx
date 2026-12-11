// src/features/classroom/feed/ContentItem.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { storageUrl } from '../../../config/env';
import { downloadFile } from '../../../api/services/files';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale/ar';
import {
  FaTrash, FaEllipsisV,
  FaFilePdf, FaFileWord, FaFileArchive, FaFileAlt,
  FaExternalLinkAlt, FaCheckCircle, FaComments, FaCopy, FaPlay,
} from 'react-icons/fa';
import DOMPurify from 'dompurify';

const formatDateTime = (d) => (d ? new Date(d).toLocaleString('ar-EG') : '');

// حالة الامتحان حسب الوقت: upcoming / open / ended
const examPhase = (c, now) => {
  if (c.start_at && now < new Date(c.start_at).getTime()) return 'upcoming';
  if (c.end_at && now > new Date(c.end_at).getTime()) return 'ended';
  return 'open';
};

const PHASE_BADGE = {
  upcoming: { label: 'قادم', cls: 'bg-warning text-dark' },
  open: { label: 'متاح الآن', cls: 'bg-success' },
  ended: { label: 'انتهى', cls: 'bg-secondary' },
};

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    toast.success('تم نسخ الكود');
  } catch {
    toast.error('تعذّر النسخ');
  }
};

const ContentItem = ({ content, onDelete, onCommentClick, allowComments, isTeacher, currentUser }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        menuOpen &&
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  // يحدّث الحالة لوحده عشان الزرار يتفعّل أول ما الامتحان يبدأ
  const isExam = content?.type === 'exam';
  useEffect(() => {
    if (!isExam) return undefined;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [isExam]);

  if (!content) return null;

  // الواجب/الامتحان جايين من publications مش من classroom_contents
  const isReference = content.type === 'assignment' || content.type === 'exam';

  const isAuthor = currentUser?.id === content.user_id;
  // الحذف للبوستات العادية فقط: الدكتور دايماً، والطالب بوستاته
  const canManage = !isReference && (isTeacher || isAuthor);

  // العلامة حسب دور صاحب البوست مش حسب اللي بيتفرج
  const isDoctorPost = content.user?.role === 'doctor';

  const formatDate = (date) => {
    if (!date) return '';
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ar });
    } catch {
      return '';
    }
  };

  const fileName = content.file?.original_name || null;
  const hasFile = !!content.file;

  const getFileIcon = () => {
    if (!fileName) return <FaFileAlt />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FaFilePdf />;
    if (['doc', 'docx'].includes(ext)) return <FaFileWord />;
    if (['zip', 'rar', '7z'].includes(ext)) return <FaFileArchive />;
    return <FaFileAlt />;
  };

  const userAvatar = storageUrl(content.user?.avatar);
  const userName = content.user?.name || 'مستخدم';
  const userInitial = userName.charAt(0).toUpperCase();

  const getTypeBadge = () => {
    switch (content.type) {
      case 'assignment': return <span className="post-type-badge-assignment">📄 واجب</span>;
      case 'exam': return <span className="post-type-badge-exam">📝 امتحان</span>;
      default: return null;
    }
  };

  // reference_id = id الـ publication (مش الـ template)
  const renderActionCard = () => {
    if (content.type === 'assignment') {
      return (
        <div className="action-card">
          <div className="action-card-icon">📄</div>
          <div className="action-card-info">
            <div className="action-card-title">{content.title || 'واجب جديد'}</div>
            {content.description && <div className="action-card-meta">{content.description}</div>}
            {content.due_at && (
              <div className="action-card-meta">آخر موعد: {formatDateTime(content.due_at)}</div>
            )}
          </div>
          <Link to={`/assignment/${content.reference_id}`} className="action-card-btn">
            فتح الواجب <FaExternalLinkAlt />
          </Link>
        </div>
      );
    }

    if (content.type === 'exam') {
      const phase = examPhase(content, now);
      const badge = PHASE_BADGE[phase];
      const canEnter = !isTeacher && phase === 'open';

      return (
        <div className="action-card" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div className="action-card-icon">📝</div>
          <div className="action-card-info" style={{ flex: 1, minWidth: 220 }}>
            <div className="action-card-title">
              {content.title || 'امتحان جديد'}{' '}
              <span className={`badge ${badge.cls}`}>{badge.label}</span>
            </div>
            {content.description && <div className="action-card-meta">{content.description}</div>}
            {content.start_at && <div className="action-card-meta">يبدأ: {formatDateTime(content.start_at)}</div>}
            {content.end_at && <div className="action-card-meta">ينتهي: {formatDateTime(content.end_at)}</div>}
            {content.duration_min && <div className="action-card-meta">المدة: {content.duration_min} دقيقة</div>}

            {content.code && (
              <div className="action-card-meta" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>كود الامتحان:</span>
                <strong style={{ direction: 'ltr', letterSpacing: 2 }}>{content.code}</strong>
                <button
                  type="button"
                  onClick={() => copyCode(content.code)}
                  title="نسخ الكود"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0a2e5c' }}
                >
                  <FaCopy />
                </button>
              </div>
            )}
          </div>

          {/* الطالب: الزرار بيعتمد على id النشر، مش على الكود */}
          {!isTeacher && (
            canEnter ? (
              <Link to={`/exam-session/${content.reference_id}`} className="action-card-btn">
                <FaPlay /> دخول الامتحان
              </Link>
            ) : (
              <span className="text-muted small">
                {phase === 'upcoming' ? 'الامتحان لم يبدأ بعد' : 'انتهى وقت الامتحان'}
              </span>
            )
          )}
        </div>
      );
    }
    return null;
  };

  const safeHtml = content.content
    ? DOMPurify.sanitize(content.content, { USE_PROFILES: { html: true } })
    : '';

  return (
    <div className={`message ${isAuthor ? 'outgoing' : 'incoming'}`}>
      <div className="message-avatar" style={{ background: 'var(--btu-gold)' }}>
        {userAvatar && !imageError ? (
          <img src={userAvatar} alt={userName} onError={() => setImageError(true)} />
        ) : (
          <span>{userInitial}</span>
        )}
      </div>

      <div className="message-bubble w-100">
        <div className="bubble-header bg-light rounded p-2 m-1">
          <div className="user-info">
            <strong className="user-name">{userName}</strong>
            <span className="message-time">{formatDate(content.created_at)}</span>
            {getTypeBadge()}
            {isDoctorPost && <span className="teacher-badge"><FaCheckCircle /> دكتور</span>}
          </div>

          {canManage && (
            <div className="menu-container" ref={menuRef}>
              <button
                ref={triggerRef}
                className="menu-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
              >
                <FaEllipsisV />
              </button>
              {menuOpen && (
                <div className="dropdown-menu show">
                  <button onClick={() => { onDelete(content.id); setMenuOpen(false); }}>
                    <FaTrash /> حذف
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {safeHtml && <div dangerouslySetInnerHTML={{ __html: safeHtml }} />}

        {hasFile && (
          <div className="file-attachment-modern">
            <div className="file-icon-modern">{getFileIcon()}</div>
            <div className="file-info-modern">
              <div className="file-name-modern">{fileName}</div>
              <div className="file-meta-modern">ملف مرفق</div>
            </div>
            <button
              type="button"
              className="download-link-modern"
              onClick={() => downloadFile(content.file.id, fileName)}
            >
              تحميل
            </button>
          </div>
        )}

        {!isReference && (allowComments || isTeacher) && (
          <button
            type="button"
            className="comments-open-btn"
            onClick={() => onCommentClick(content.id)}
            style={{ background: 'none', border: 'none', color: '#0a2e5c', cursor: 'pointer', marginTop: '0.5rem' }}
          >
            <FaComments /> التعليقات ({content.comments_count ?? 0})
          </button>
        )}

        {renderActionCard()}
      </div>
    </div>
  );
};

export default ContentItem;