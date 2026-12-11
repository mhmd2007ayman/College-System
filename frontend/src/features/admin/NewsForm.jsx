// src/pages/Admin/NewsForm.jsx

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import NewsEditor from './NewsEditor';
import toast from 'react-hot-toast';
import {
  FaSave, FaTimes, FaNewspaper, FaTag, FaImage,
  FaGlobe, FaFileAlt, FaEye, FaArrowRight
} from 'react-icons/fa';
import '../../styles/Admin/Admin.css';
 
const CATEGORIES = ['أكاديمية', 'فعاليات', 'إعلانات', 'ابتكار', 'رياضية', 'عام'];
 
const NewsForm = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const previewRef = useRef(null);
 
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'أكاديمية',
    status: 'draft',
    featured_image: null,
  });
 
  const [previewImage, setPreviewImage]   = useState(null);
  const [currentImage, setCurrentImage]   = useState(null);
  const [loading, setLoading]             = useState(false);
  const [fetching, setFetching]           = useState(!!id);
  const [wordCount, setWordCount]         = useState(0);
  const [showPreview, setShowPreview]     = useState(false);
 
  // ── Fetch existing news for edit ─────────────────────────
  useEffect(() => {
    if (!id) return;
    api.get(`/admin/news/${id}`)
      .then(res => {
        const n = res.data.news;
        setForm({
          title: n.title,
          content: n.content,
          category: n.category,
          status: n.status,
          featured_image: null,
        });
        if (n.featured_image) setCurrentImage(`/storage/${n.featured_image}`);
        const text = n.content?.replace(/<[^>]+>/g, '') ?? '';
        setWordCount(text.split(/\s+/).filter(Boolean).length);
      })
      .catch(err => {
        console.error(err);
        toast.error('فشل تحميل بيانات الخبر');
      })
      .finally(() => setFetching(false));
  }, [id]);
 
  // ── Image preview ────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm(prev => ({ ...prev, featured_image: file }));
    setPreviewImage(URL.createObjectURL(file));
  };
 
  // ── Content update + word count ──────────────────────────
  const handleContentUpdate = (html) => {
    setForm(prev => ({ ...prev, content: html }));
    const text = html.replace(/<[^>]+>/g, '');
    setWordCount(text.split(/\s+/).filter(Boolean).length);
  };
 
  // ── Validate ─────────────────────────────────────────────
  const validate = () => {
    if (!form.title.trim()) {
      toast.error('⚠️ العنوان مطلوب');
      return false;
    }
    if (!form.content || form.content === '<p></p>' || form.content.trim() === '') {
      toast.error('⚠️ محتوى الخبر مطلوب');
      return false;
    }
    return true;
  };
 
  // ── Submit ────────────────────────────────────────────────
  // الإصلاح الرئيسي: نرسل الطلب بطريقة صحيحة مع FormData + _method=PUT للتعديل
  const handleSubmit = async (e, forcedStatus = null) => {
    e?.preventDefault();
    if (!validate()) return;
 
    setLoading(true);
    const data = new FormData();
    data.append('title',    form.title.trim());
    data.append('content',  form.content);
    data.append('category', form.category);
    data.append('status',   forcedStatus ?? form.status);
 
    if (form.featured_image) {
      data.append('featured_image', form.featured_image);
    }
 
    // Laravel method spoofing للتعديل
    if (id) {
      data.append('_method', 'PUT');
    }
 
    try {
      const url = id ? `/admin/news/${id}` : '/admin/news';
      const res = await api.post(url, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
 
      // الباك اند مابقاش يرجّع success: true — أي رد ناجح معناه إن الحفظ تم
      const action = forcedStatus === 'published' ? 'نشر' : (id ? 'تحديث' : 'حفظ');
      toast.success(`✅ تم ${action} الخبر بنجاح`);
      setTimeout(() => navigate('/admin/dashboard'), 800);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message
        ?? Object.values(err.response?.data?.errors ?? {})[0]?.[0]
        ?? 'حدث خطأ في الحفظ';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };
 
  // ── Publish directly ─────────────────────────────────────
  const handlePublishDirect = () => {
    setForm(prev => ({ ...prev, status: 'published' }));
    handleSubmit(null, 'published');
  };
 
  // ── Save as Draft ────────────────────────────────────────
  const handleSaveDraft = () => {
    setForm(prev => ({ ...prev, status: 'draft' }));
    handleSubmit(null, 'draft');
  };
 
  // ── Loading state ────────────────────────────────────────
  if (fetching) return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
        <div className="loading-container">
          <div className="spinner" style={{ fontSize: '2.5rem', color: '#C9A03D' }} />
          <p>جاري تحميل بيانات الخبر...</p>
        </div>
      </div>
    </div>
  );
 
  return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
 
        {/* ── Top Bar ── */}
        <header className="admin-header">
          <div className="admin-header__brand">
            <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>
              <FaArrowRight />
            </button>
            <h1>{id ? 'تعديل الخبر' : 'إضافة خبر جديد'}</h1>
          </div>
          <div className="admin-actions">
            <button
              type="button"
              className="btn-preview"
              onClick={() => setShowPreview(p => !p)}
            >
              <FaEye /> {showPreview ? 'إخفاء المعاينة' : 'معاينة'}
            </button>
          </div>
        </header>
 
        {/* ── Content ── */}
        <main className="admin-content">
          <div className="news-form-layout">
 
            {/* ── Left: Editor ── */}
            <div className="news-form-main">
              <div className="form-card">
                <div className="form-card__header">
                  <FaNewspaper /> محتوى الخبر
                </div>
 
                <div className="form-group">
                  <label>العنوان الرئيسي <span className="required">*</span></label>
                  <input
                    type="text"
                    className="title-input"
                    placeholder="اكتب عنواناً واضحاً ومعبراً..."
                    value={form.title}
                    onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                    maxLength={255}
                  />
                  <small className="char-count">{form.title.length} / 255 حرف</small>
                </div>
 
                <div className="form-group">
                  <label>محتوى الخبر <span className="required">*</span></label>
                  <NewsEditor
                    content={form.content}
                    onUpdate={handleContentUpdate}
                    placeholder="اكتب تفاصيل الخبر هنا..."
                  />
                  <small className="word-count-display">
                    عدد الكلمات: <strong>{wordCount}</strong>
                  </small>
                </div>
              </div>
            </div>
 
            {/* ── Right: Settings ── */}
            <div className="news-form-sidebar">
 
              {/* Publish Box */}
              <div className="form-card sidebar-card">
                <div className="form-card__header"><FaGlobe /> النشر</div>
 
                <div className="form-group">
                  <label>حالة الخبر</label>
                  <select
                    value={form.status}
                    onChange={e => setForm(prev => ({ ...prev, status: e.target.value }))}
                    className="status-select"
                  >
                    <option value="draft">📝 مسودة (غير مرئية للزوار)</option>
                    <option value="published">🌐 منشور (مرئي للجميع)</option>
                  </select>
                </div>
 
                {/* ⚠️ تحذير مرئي عندما يكون الوضع مسودة */}
                {form.status === 'draft' && (
                  <div className="status-warning">
                    <FaFileAlt />
                    هذا الخبر <strong>غير مرئي</strong> للمستخدمين حتى يتم نشره.
                  </div>
                )}
                {form.status === 'published' && (
                  <div className="status-success">
                    <FaGlobe />
                    سيظهر هذا الخبر <strong>لجميع الزوار</strong> فور الحفظ.
                  </div>
                )}
 
                <div className="publish-actions">
                  <button
                    type="button"
                    className="btn-draft"
                    onClick={handleSaveDraft}
                    disabled={loading}
                  >
                    <FaFileAlt /> حفظ مسودة
                  </button>
                  <button
                    type="button"
                    className="btn-publish"
                    onClick={handlePublishDirect}
                    disabled={loading}
                  >
                    {loading ? '⏳ جاري...' : <><FaGlobe /> نشر الآن</>}
                  </button>
                </div>
 
                <button
                  type="button"
                  className="btn-save-current"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  <FaSave /> {loading ? 'جاري الحفظ...' : (id ? 'تحديث' : 'حفظ')}
                </button>
              </div>
 
              {/* Category */}
              <div className="form-card sidebar-card">
                <div className="form-card__header"><FaTag /> التصنيف</div>
                <div className="category-pills">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-pill ${form.category === cat ? 'active' : ''}`}
                      onClick={() => setForm(prev => ({ ...prev, category: cat }))}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
 
              {/* Featured Image */}
              <div className="form-card sidebar-card">
                <div className="form-card__header"><FaImage /> الصورة الرئيسية</div>
                <div className="image-upload-area">
                  {(previewImage ?? currentImage) ? (
                    <div className="image-preview">
                      <img src={previewImage ?? currentImage} alt="صورة الخبر" />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => {
                          setPreviewImage(null);
                          setForm(prev => ({ ...prev, featured_image: null }));
                        }}
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <label className="upload-label" htmlFor="featured_image">
                      <FaImage />
                      <span>اضغط لرفع صورة</span>
                      <small>JPG, PNG, WEBP — حد أقصى 5MB</small>
                    </label>
                  )}
                  <input
                    id="featured_image"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                  />
                </div>
              </div>
 
              {/* Cancel */}
              <button
                type="button"
                className="btn-cancel-full"
                onClick={() => navigate('/admin/dashboard')}
              >
                <FaTimes /> إلغاء والرجوع
              </button>
            </div>
          </div>
 
          {/* Preview Modal */}
          {showPreview && (
            <div className="preview-overlay" onClick={() => setShowPreview(false)}>
              <div className="preview-modal" onClick={e => e.stopPropagation()}>
                <div className="preview-modal__header">
                  <h3>معاينة الخبر</h3>
                  <button onClick={() => setShowPreview(false)}><FaTimes /></button>
                </div>
                <div className="preview-modal__body" ref={previewRef}>
                  {(previewImage ?? currentImage) && (
                    <img src={previewImage ?? currentImage} alt="" className="preview-featured" />
                  )}
                  <span className="preview-category">{form.category}</span>
                  <h1 className="preview-title">{form.title || 'العنوان هنا'}</h1>
                  <div
                    className="preview-content article-body"
                    dangerouslySetInnerHTML={{ __html: form.content || '<p>المحتوى هنا...</p>' }}
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
 
export default NewsForm;