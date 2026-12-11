import React, { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import Dropcursor from '@tiptap/extension-dropcursor';
import { postContent } from '../../../api/services/classrooms';
import { getApiError } from '../../../api/errors';
import toast from 'react-hot-toast';
import {
  FaBold, FaItalic, FaUnderline, FaListUl, FaListOl,
  FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify,
  FaUndo, FaRedo, FaLink, FaImage, FaPaintBrush,
  FaHighlighter, FaTrash, FaSpinner,
  FaPaperclip, FaFileAlt
} from 'react-icons/fa';
 
// ✅ import الـ CSS المحسّن
import '../../../styles/ChatClass/TipTapEditor.css';
 
// تمديد حجم الخط
const FontSize = TextStyle.extend({
  addAttributes() {
    return {
      fontSize: {
        default: null,
        parseHTML: element => element.style.fontSize,
        renderHTML: attributes => {
          if (!attributes.fontSize) return {};
          return { style: `font-size: ${attributes.fontSize}` };
        },
      },
    };
  },
  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) =>
        chain().setMark('textStyle', { fontSize }).run(),
      unsetFontSize: () => ({ chain }) =>
        chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});
 
const COLOR_PALETTE = [
  { name: 'أسود', value: '#000000' },
  { name: 'أحمر', value: '#dc3545' },
  { name: 'أزرق', value: '#0d6efd' },
  { name: 'أخضر', value: '#198754' },
  { name: 'ذهبي', value: '#c9a03d' },
  { name: 'أزرق داكن', value: '#0a2e5c' },
];
 
const HIGHLIGHT_COLORS = [
  { name: 'أصفر', value: '#fff3cd' },
  { name: 'أزرق فاتح', value: '#cfe2ff' },
  { name: 'أخضر فاتح', value: '#d1e7dd' },
  { name: 'أحمر فاتح', value: '#f8d7da' },
];
 
const FONT_SIZES = ['12', '14', '16', '18', '20', '24', '28', '32', '36'];
 
const TipTapEditor = ({
  content,
  onUpdate,
  placeholder = 'اكتب محتوى منشورك هنا...',
  classroomId,
  onPublishSuccess,
  showFileUpload = true,
  isTeacher = true
}) => {
  const fileInputRef = useRef(null);
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
 
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      FontSize,
      Placeholder.configure({ placeholder }),
      Image.configure({ inline: true, allowBase64: false }),
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Color,
      Highlight.configure({ multicolor: true }),
      Dropcursor,
    ],
    content,
    onUpdate: ({ editor }) => onUpdate?.(editor.getHTML()),
  });
 
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
 
    // الباك بيقبل: pdf, doc, docx, ppt, pptx, xls, xlsx, txt, zip, jpg, jpeg, png لحد 20MB
    if (file.size > 20 * 1024 * 1024) {
      toast.error('حجم الملف يجب أن لا يتجاوز 20 ميجابايت');
      return;
    }
    setAttachedFile(file);
    toast.success(`تم اختيار الملف: ${file.name}`);
    e.target.value = '';
  };
 
  const removeAttachedFile = () => setAttachedFile(null);
 
  const handlePublish = async () => {
    const html = editor.getHTML();
    if (!html.trim() || html === '<p></p>') {
      toast.error('لا يمكن نشر محتوى فارغ');
      return;
    }
    if (html.length > 5000) {
      toast.error('النص طويل جداً (الحد 5000 حرف)');
      return;
    }
 
    setPublishing(true);
    try {
      const created = await postContent(classroomId, { content: html, file: attachedFile });

      if (created) {
        editor.commands.clearContent();
        setAttachedFile(null);
        toast.success('تم النشر بنجاح');
        if (onPublishSuccess) onPublishSuccess(created);
      }
    } catch (err) {
      toast.error(getApiError(err, 'فشل النشر'));
    } finally {
      setPublishing(false);
    }
  };
 
  if (!editor) return null;
 
  return (
    <div className="tiptap-editor-container">
      <div className="tiptap-editor">
        <div className="toolbar">
          <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'active' : ''} title="عريض">
            <FaBold />
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'active' : ''} title="مائل">
            <FaItalic />
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleUnderline?.().run()} className={editor.isActive('underline') ? 'active' : ''} title="تحته خط">
            <FaUnderline />
          </button>
 
          <div className="toolbar-divider" />
 
          <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'active' : ''} title="قائمة نقطية">
            <FaListUl />
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive('orderedList') ? 'active' : ''} title="قائمة مرقمة">
            <FaListOl />
          </button>
 
          <div className="toolbar-divider" />
 
          <button type="button" onClick={() => editor.chain().focus().setTextAlign('right').run()} className={editor.isActive({ textAlign: 'right' }) ? 'active' : ''} title="محاذاة يمين">
            <FaAlignRight />
          </button>
          <button type="button" onClick={() => editor.chain().focus().setTextAlign('center').run()} className={editor.isActive({ textAlign: 'center' }) ? 'active' : ''} title="توسيط">
            <FaAlignCenter />
          </button>
          <button type="button" onClick={() => editor.chain().focus().setTextAlign('left').run()} className={editor.isActive({ textAlign: 'left' }) ? 'active' : ''} title="محاذاة يسار">
            <FaAlignLeft />
          </button>
          <button type="button" onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={editor.isActive({ textAlign: 'justify' }) ? 'active' : ''} title="ضبط">
            <FaAlignJustify />
          </button>
 
          <div className="toolbar-divider" />
 
          <select
            onChange={(e) => e.target.value && editor.chain().focus().setFontSize(`${e.target.value}px`).run()}
            title="حجم الخط"
            defaultValue=""
          >
            <option value="" disabled>حجم</option>
            {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
 
          <div className="toolbar-divider" />
 
          <div className="color-picker-group" title="لون النص">
            <FaPaintBrush />
            <div className="color-dropdown">
              {COLOR_PALETTE.map(c => (
                <button
                  type="button"
                  key={c.value}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                  onClick={() => editor.chain().focus().setColor(c.value).run()}
                />
              ))}
            </div>
          </div>
 
          <div className="color-picker-group" title="تظليل">
            <FaHighlighter />
            <div className="color-dropdown">
              {HIGHLIGHT_COLORS.map(c => (
                <button
                  type="button"
                  key={c.value}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                  onClick={() => editor.chain().focus().toggleHighlight({ color: c.value }).run()}
                />
              ))}
            </div>
          </div>
 
          <div className="toolbar-divider" />
 
          <button
            type="button"
            onClick={() => {
              const url = window.prompt('أدخل الرابط');
              if (url) editor.chain().focus().setLink({ href: url }).run();
            }}
            title="رابط"
          >
            <FaLink />
          </button>
 
          {showFileUpload && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              title="رفع ملف"
            >
              {uploading ? <FaSpinner className="spinner" /> : <FaPaperclip />}
            </button>
          )}
 
          <button
            type="button"
            onClick={() => {
              const url = window.prompt('أدخل رابط الصورة');
              if (url) editor.chain().focus().setImage({ src: url }).run();
            }}
            title="صورة برابط"
          >
            <FaImage />
          </button>
 
          <div className="toolbar-divider" />
 
          <button type="button" onClick={() => editor.chain().focus().undo().run()} title="تراجع">
            <FaUndo />
          </button>
          <button type="button" onClick={() => editor.chain().focus().redo().run()} title="إعادة">
            <FaRedo />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
            title="مسح التنسيق"
          >
            <FaTrash />
          </button>
        </div>
 
        <EditorContent editor={editor} className="editable-content" />
 
        {attachedFile && (
          <div className="attached-file-bar">
            <FaFileAlt />
            <span>{attachedFile.name}</span>
            <button type="button" onClick={removeAttachedFile} title="إزالة الملف">🗑️</button>
          </div>
        )}
 
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />
      </div>
 
      <div className="editor-footer">
        <button
          type="button"
          className="btn-publish"
          onClick={handlePublish}
          disabled={publishing}
        >
          {publishing ? <><FaSpinner className="spinner" /> جاري النشر...</> : 'نشر'}
        </button>
      </div>
    </div>
  );
};
 
export default TipTapEditor;
 