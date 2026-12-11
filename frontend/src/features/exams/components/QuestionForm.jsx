import React, { useState, useEffect, useRef } from 'react';
import QuestionTypeSelector from './QuestionType';
import AuthImage from './AuthImage';
import { detectLanguage, getDirection } from '../../../shared/utils/languageDetector';

const TYPE_LABEL = {
  mcq: '☑️ اختيار من متعدد',
  essay: '📝 سؤال مقالي',
  tf: '✓/✗ صح/خطأ',
};

const QuestionForm = ({ question, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    id: question?.id || Date.now(),
    text: question?.text || '',
    grade: question?.grade || 5,
    type: question?.type || 'mcq',
    options: question?.options || ['', ''],
    correctAnswers: question?.correctAnswers || [0],
    multipleCorrect: question?.multipleCorrect || false,
    tfCorrect: question?.tfCorrect || 'true',
    image: question?.image || null,
    imageFile: question?.imageFile || null,
    imagePreview: question?.image || null,
  });

  const [textLanguage, setTextLanguage] = useState('ar');
  const [textDirection, setTextDirection] = useState('rtl');
  const [showImageUpload, setShowImageUpload] = useState(!!question?.image);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const lang = detectLanguage(formData.text);
    setTextLanguage(lang);
    setTextDirection(getDirection(lang));
  }, [formData.text]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleOptionChange = (index, value) => {
    setFormData((prev) => {
      const options = [...prev.options];
      options[index] = value;
      return { ...prev, options };
    });
  };

  const handleCorrectAnswerChange = (index) => {
    setFormData((prev) => {
      if (!prev.multipleCorrect) return { ...prev, correctAnswers: [index] };
      const next = prev.correctAnswers.includes(index)
        ? prev.correctAnswers.filter((i) => i !== index)
        : [...prev.correctAnswers, index].sort((a, b) => a - b);
      return { ...prev, correctAnswers: next };
    });
  };

  // لو اتقفل "إجابات متعددة" نخلّي إجابة واحدة بس
  const handleMultipleToggle = (e) => {
    const checked = e.target.checked;
    setFormData((prev) => ({
      ...prev,
      multipleCorrect: checked,
      correctAnswers: checked ? prev.correctAnswers : prev.correctAnswers.slice(0, 1),
    }));
  };

  const handleOptionsCountChange = (e) => {
    const count = parseInt(e.target.value, 10);
    setFormData((prev) => {
      const options = Array(count).fill('').map((_, i) => prev.options[i] || '');
      const kept = prev.correctAnswers.filter((i) => i < count);
      return { ...prev, options, correctAnswers: kept.length ? kept : [0] };
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('يرجى اختيار ملف صورة صالح');
    if (file.size > 5 * 1024 * 1024) return setError('حجم الصورة يجب أن لا يتجاوز 5 ميجابايت');

    setError('');
    if (formData.imagePreview?.startsWith('blob:')) URL.revokeObjectURL(formData.imagePreview);
    setFormData((prev) => ({ ...prev, imageFile: file, imagePreview: URL.createObjectURL(file) }));
    setShowImageUpload(true);
  };

  const removeImage = () => {
    if (formData.imagePreview?.startsWith('blob:')) URL.revokeObjectURL(formData.imagePreview);
    setFormData((prev) => ({ ...prev, imageFile: null, imagePreview: null, image: null }));
    setShowImageUpload(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.text.trim()) return setError('اكتب نص السؤال');
    if (!(Number(formData.grade) > 0)) return setError('الدرجة لازم تكون أكبر من صفر');

    if (formData.type === 'mcq') {
      const filled = formData.options.filter((o) => o.trim() !== '');
      if (filled.length < 2) return setError('يجب إضافة خيارين على الأقل');

      // الإجابة الصحيحة لازم تكون على خيار مكتوب (الفاضي بيتشال وقت الحفظ)
      const validCorrect = formData.correctAnswers.filter((i) => formData.options[i]?.trim());
      if (validCorrect.length === 0) return setError('حدد إجابة صحيحة على خيار مكتوب');
      if (validCorrect.length !== formData.correctAnswers.length) {
        return setError('فيه إجابة صحيحة معلّمة على خيار فاضي');
      }
    }

    const { imagePreview, ...rest } = formData;
    onSave({ ...rest, grade: Number(formData.grade) });
  };

  return (
    <div className="question-card enhanced">
      <form onSubmit={handleSubmit}>
        <div className="question-header">
          <span className="question-type-badge enhanced">{TYPE_LABEL[formData.type]}</span>
          <div className="question-actions">
            <button type="button" className="btn-outline-gold btn-sm" onClick={() => setShowImageUpload((s) => !s)}>
              {showImageUpload ? '🖼️ إخفاء الصورة' : '🖼️ إضافة صورة'}
            </button>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <QuestionTypeSelector
          selectedType={formData.type}
          onTypeChange={(type) => setFormData((p) => ({ ...p, type }))}
        />

        {showImageUpload && (
          <div className="image-upload-section">
            <div className="image-upload-area" onClick={() => !formData.imagePreview && fileInputRef.current?.click()}>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
              {formData.imagePreview ? (
                <div className="image-preview-container">
                  <AuthImage src={formData.imagePreview} alt="معاينة" className="image-preview" />
                  <button type="button" className="btn-delete btn-sm" onClick={(e) => { e.stopPropagation(); removeImage(); }}>
                    🗑️ إزالة
                  </button>
                </div>
              ) : (
                <div className="image-upload-placeholder">
                  <p>اضغط لرفع صورة السؤال</p>
                  <small>JPG, PNG, GIF (أقل من 5MB)</small>
                </div>
              )}
            </div>
          </div>
        )}

        <label className="form-label">نص السؤال</label>
        <textarea
          name="text"
          className={`question-input ${textDirection === 'rtl' ? 'text-right' : 'text-left'}`}
          rows="4"
          value={formData.text}
          onChange={handleChange}
          placeholder={textLanguage === 'ar' ? 'اكتب نص السؤال هنا...' : 'Enter question text here...'}
          dir={textDirection}
        />

        {formData.type === 'mcq' && (
          <div className="mcq-options enhanced">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">خيارات الإجابة</h6>
              <div className="d-flex gap-2 align-items-center">
                <label className="small">عدد الخيارات:</label>
                <select onChange={handleOptionsCountChange} className="form-control" style={{ width: '80px' }} value={formData.options.length}>
                  {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <div className="form-check mb-3">
              <input className="form-check-input" type="checkbox" id="multipleCorrect" checked={formData.multipleCorrect} onChange={handleMultipleToggle} />
              <label className="form-check-label" htmlFor="multipleCorrect">السماح بإجابات صحيحة متعددة</label>
            </div>

            {formData.options.map((option, index) => (
              <div key={index} className="d-flex align-items-center gap-2 mb-3">
                <input
                  type={formData.multipleCorrect ? 'checkbox' : 'radio'}
                  name="correctAnswers"
                  checked={formData.correctAnswers.includes(index)}
                  onChange={() => handleCorrectAnswerChange(index)}
                  className="form-check-input"
                  style={{ width: 20, height: 20 }}
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  className="form-control"
                  placeholder={`الخيار ${index + 1}`}
                />
              </div>
            ))}
            <span className="badge bg-info text-white">
              الإجابات الصحيحة: {formData.correctAnswers.map((i) => i + 1).join(', ')}
            </span>
          </div>
        )}

        {formData.type === 'tf' && (
          <div className="tf-options enhanced">
            <label>الإجابة الصحيحة: </label>{' '}
            <select name="tfCorrect" value={formData.tfCorrect} onChange={handleChange} className="form-control d-inline-block" style={{ width: 'auto' }}>
              <option value="true">صح</option>
              <option value="false">خطأ</option>
            </select>
          </div>
        )}

        {formData.type === 'essay' && (
          <p className="text-muted small mt-2">السؤال المقالي بيتصحح يدوياً بواسطة الدكتور.</p>
        )}

        <div className="option-row mt-3">
          <div className="option-item">
            <label>الدرجة: </label>{' '}
            <input type="number" name="grade" value={formData.grade} onChange={handleChange} min="1" max="999" style={{ width: 80 }} />
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn-gold">{question ? '💾 حفظ التعديلات' : '➕ إضافة السؤال'}</button>
          <button type="button" className="btn-outline-gold" onClick={onCancel}>إلغاء</button>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;