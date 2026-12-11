import React, { useState, useRef } from 'react';

function ImageUploader({ onImageSelect = () => {} })  {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState('#');
  const [showPreview, setShowPreview] = useState(false);
  const [fileName, setFileName] = useState('-');
  const [fileSize, setFileSize] = useState('-');
  const [fileType, setFileType] = useState('-');
  const [imageDimensions, setImageDimensions] = useState('-');

  const fileInputRef = useRef(null);
  const uploadAreaRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file) return;

    // التحقق من الحجم (5 ميجابايت)
    if (file.size > 5 * 1024 * 1024) {
      alert('الحجم كبير جداً (الحد 5MB)');
      return;
    }

    setSelectedFile(file);
    setFileName(file.name.substring(0, 15) + (file.name.length > 15 ? '...' : ''));
    setFileSize(formatFileSize(file.size));
    setFileType(file.type.split('/')[1] || 'غير معروف');

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewSrc(e.target.result);
      setShowPreview(true);

      const img = new Image();
      img.onload = () => {
        setImageDimensions(`${img.width} × ${img.height}`);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);

    // تمرير الملف إلى المكون الأب
    onImageSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (uploadAreaRef.current) {
      uploadAreaRef.current.style.background = 'rgba(201, 160, 61, 0.1)';
    }
  };

  const handleDragLeave = () => {
    if (uploadAreaRef.current) {
      uploadAreaRef.current.style.background = 'var(--btu-gray)';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (uploadAreaRef.current) {
      uploadAreaRef.current.style.background = 'var(--btu-gray)';
    }
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
    } else {
      alert('الرجاء اختيار صورة فقط');
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewSrc('#');
    setShowPreview(false);
    setFileName('-');
    setFileSize('-');
    setFileType('-');
    setImageDimensions('-');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageSelect(null); // إعلام المكون الأب بإلغاء اختيار الصورة
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="upload-container">
      {/* ... (نفس الهيكل السابق مع تعديل بسيط: إزالة أزرار الرفع المستقلة) */}
      <div className="upload-header">
        <h2><i className="fas fa-cloud-upload-alt"></i> رفع صورة الفصل</h2>
        <p>اختر صورة من جهازك</p>
      </div>

      <div className="horizontal-layout">
        <div className="upload-side">
          <div 
            className="upload-area" 
            ref={uploadAreaRef}
            onClick={(e) => {
              if (e.target !== document.getElementById('browseText')) {
                fileInputRef.current?.click();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <i className="fas fa-cloud-upload-alt"></i>
            <h3>اسحب وأفلت</h3>
            <p>أو</p>
            <span 
              className="browse-text" 
              id="browseText"
              onClick={() => fileInputRef.current?.click()}
            >
              تصفح الملفات
            </span>
            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*" 
              style={{ display: 'none' }}
              onChange={handleFileInputChange}
            />
            <p style={{ marginTop: '0.5rem', fontSize: '0.7rem' }}>JPG, PNG, GIF (أقل من 5MB)</p>
          </div>
        </div>

        <div className="preview-side">
          <div className="preview-container">
            <div className="preview-title">
              <h4><i className="fas fa-eye"></i> المعاينة</h4>
              <button type="button" onClick={resetForm}><i className="fas fa-trash"></i></button>
            </div>
            <div className="image-preview">
              {showPreview ? (
                <img src={previewSrc} alt="معاينة الصورة" />
              ) : (
                <span>لا توجد صورة</span>
              )}
            </div>
            <div className="image-info">
              <div className="info-row">
                <span className="info-label">الملف:</span>
                <span className="info-value">{fileName}</span>
              </div>
              <div className="info-row">
                <span className="info-label">الحجم:</span>
                <span className="info-value">{fileSize}</span>
              </div>
              <div className="info-row">
                <span className="info-label">النوع:</span>
                <span className="info-value">{fileType}</span>
              </div>
              <div className="info-row">
                <span className="info-label">الأبعاد:</span>
                <span className="info-value">{imageDimensions}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* أزرار الإجراءات - تم إزالة زر الرفع ورسائل النجاح والخطأ */}
      <div className="action-buttons">
        <button type="button" className="btn-secondary" onClick={resetForm}>
          <i className="fas fa-redo"></i> إعادة تعيين
        </button>
      </div>
    </div>
  );
}

export default ImageUploader;