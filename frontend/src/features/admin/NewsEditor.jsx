// src/components/NewsEditor.jsx
//   FaBold, FaItalic, FaUnderline, FaListUl, FaListOl,
//   FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify,
//   FaUndo, FaRedo, FaLink, FaImage, FaPaintBrush,
//   FaHighlighter, FaTrash, FaFileUpload, FaSpinner,
//   FaTable, FaPlus, FaMinus, FaTrashAlt

// src/components/NewsEditor.jsx
//   FaBold, FaItalic, FaUnderline, FaListUl, FaListOl,
//   FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify,
//   FaUndo, FaRedo, FaLink, FaImage, FaPaintBrush,
//   FaHighlighter, FaTrash, FaFileUpload, FaSpinner,
//   FaTable as FaTableIcon, FaPlus, FaMinus, FaTrashAlt

//       editor?.chain().focus().setImage({ src: url }).run();

//       editor?.chain().focus().setLink({ href: url }).run();
//       editor?.chain().focus().unsetLink().run();

//     editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();

//       editor?.chain().focus().clearNodes().unsetAllMarks().run();

import React, { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Dropcursor from '@tiptap/extension-dropcursor';
import FontFamily from '@tiptap/extension-font-family';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import {
  FaBold, FaItalic, FaUnderline, FaListUl, FaListOl,
  FaAlignLeft, FaAlignCenter, FaAlignRight, FaAlignJustify,
  FaUndo, FaRedo, FaLink, FaImage, FaPaintBrush,
  FaHighlighter, FaTrash, FaFileUpload, FaSpinner,
  FaTable as FaTableIcon, FaPlus, FaMinus, FaTrashAlt,
  FaHeading, FaQuoteRight, FaCode, FaStrikethrough
} from 'react-icons/fa';
import '../../styles/News/NewsEditor.css';

const FontSize = TextStyle.extend({
  name: 'fontSize',
  addAttributes() {
    return {
      ...this.parent?.(),
      fontSize: {
        default: null,
        parseHTML: el => el.style.fontSize || null,
        renderHTML: attrs => {
          if (!attrs.fontSize) return {};
          return { style: `font-size: ${attrs.fontSize}` };
        },
      },
    };
  },
  addCommands() {
    return {
      setFontSize: size => ({ chain }) =>
        chain().setMark('textStyle', { fontSize: size }).run(),
      unsetFontSize: () => ({ chain }) =>
        chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

const COLOR_PALETTE = [
  { name: 'أسود',      value: '#000000' },
  { name: 'أحمر',      value: '#dc2626' },
  { name: 'أزرق غامق', value: '#0A2E5C' },
  { name: 'أخضر',      value: '#16a34a' },
  { name: 'ذهبي',      value: '#C9A03D' },
  { name: 'رمادي',     value: '#64748b' },
];

const HIGHLIGHT_COLORS = [
  { name: 'أصفر',       value: '#fef9c3' },
  { name: 'أزرق فاتح',  value: '#dbeafe' },
  { name: 'أخضر فاتح',  value: '#dcfce7' },
  { name: 'وردي فاتح',  value: '#fce7f3' },
];

const FONT_SIZES = ['12', '14', '16', '18', '20', '24', '28', '32', '36'];
const FONT_FAMILIES = [
  { label: 'Cairo',            value: 'Cairo, sans-serif' },
  { label: 'Times New Roman',  value: 'Times New Roman, serif' },
  { label: 'Arial',            value: 'Arial, sans-serif' },
  { label: 'Tahoma',           value: 'Tahoma, sans-serif' },
];

const NewsEditor = ({ content, onUpdate, placeholder = 'اكتب محتوى الخبر هنا...' }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      TextStyle,
      FontSize,
      FontFamily,
      Placeholder.configure({ placeholder }),
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Color,
      Highlight.configure({ multicolor: true }),
      Dropcursor,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML());
    },
    editorProps: {
      attributes: { class: 'bsu-news-editor-content', dir: 'rtl' },
    },
  });

  const uploadImage = async (file) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/admin/news/upload-image', formData);
      toast.success('✅ تم رفع الصورة');
      return res.data.location;
    } catch (err) {
      console.error(err);
      toast.error('❌ فشل رفع الصورة');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = () => fileInputRef.current?.click();

  const onFileChange = async (e) => {
    const file = e.target.files[0];
    if (file?.type.startsWith('image/')) {
      const url = await uploadImage(file);
      if (url) editor?.chain().focus().setImage({ src: url }).run();
    }
    e.target.value = '';
  };

  const addImageFromUrl = async () => {
    const { value: url } = await Swal.fire({
      title: '📷 إدراج صورة من رابط',
      input: 'url',
      inputPlaceholder: 'https://example.com/image.jpg',
      showCancelButton: true,
      confirmButtonText: 'إدراج',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#C9A03D',
      cancelButtonColor: '#6c757d',
      customClass: { popup: 'swal-rtl' },
    });
    if (url) {
      editor?.chain().focus().setImage({ src: url }).run();
      toast.success('تم إدراج الصورة');
    }
  };

  const setLink = async () => {
    const prevUrl = editor?.getAttributes('link').href ?? '';
    const { value: url } = await Swal.fire({
      title: '🔗 إدراج رابط',
      input: 'url',
      inputValue: prevUrl,
      inputPlaceholder: 'https://example.com',
      showCancelButton: true,
      confirmButtonText: 'إضافة',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#C9A03D',
      customClass: { popup: 'swal-rtl' },
    });
    if (url === undefined) return;
    if (url === '') {
      editor?.chain().focus().unsetLink().run();
    } else {
      editor?.chain().focus().setLink({ href: url }).run();
      toast.success('تم إضافة الرابط');
    }
  };

  const insertTable   = () => { editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(); toast.success('تم إدراج جدول'); };
  const addColBefore  = () => editor?.chain().focus().addColumnBefore().run();
  const addColAfter   = () => editor?.chain().focus().addColumnAfter().run();
  const deleteCol     = () => editor?.chain().focus().deleteColumn().run();
  const addRowBefore  = () => editor?.chain().focus().addRowBefore().run();
  const addRowAfter   = () => editor?.chain().focus().addRowAfter().run();
  const deleteRow     = () => editor?.chain().focus().deleteRow().run();
  const deleteTable   = () => editor?.chain().focus().deleteTable().run();

  const clearContent = async () => {
    const result = await Swal.fire({
      title: '⚠️ مسح المحتوى',
      text: 'هل أنت متأكد من مسح كل المحتوى؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، امسح',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
    });
    if (result.isConfirmed) {
      editor?.chain().focus().clearNodes().unsetAllMarks().run();
      toast.success('تم مسح المحتوى');
    }
  };

  if (!editor) return <div style={{ padding: '1rem', color: '#aaa', textAlign: 'center' }}>جاري تحميل المحرر...</div>;

  const inTable = editor.isActive('table');

  return (
    <div className="bsu-news-editor">
      <div className="bsu-news-editor-toolbar">

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={editor.isActive('heading', { level: 1 }) ? 'active' : ''} title="عنوان 1">
            <FaHeading /><span style={{ fontSize: '0.7rem', marginRight: '-2px' }}>1</span>
          </button>
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={editor.isActive('heading', { level: 2 }) ? 'active' : ''} title="عنوان 2">
            <FaHeading /><span style={{ fontSize: '0.7rem', marginRight: '-2px' }}>2</span>
          </button>
          <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={editor.isActive('heading', { level: 3 }) ? 'active' : ''} title="عنوان 3">
            <FaHeading /><span style={{ fontSize: '0.7rem', marginRight: '-2px' }}>3</span>
          </button>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'active' : ''} title="عريض"><FaBold /></button>
          <button onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'active' : ''} title="مائل"><FaItalic /></button>
          <button onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={editor.isActive('underline') ? 'active' : ''} title="تسطير"><FaUnderline /></button>
          <button onClick={() => editor.chain().focus().toggleStrike().run()}
            className={editor.isActive('strike') ? 'active' : ''} title="شطب"><FaStrikethrough /></button>
          <button onClick={() => editor.chain().focus().toggleCode().run()}
            className={editor.isActive('code') ? 'active' : ''} title="كود"><FaCode /></button>
          <button onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={editor.isActive('blockquote') ? 'active' : ''} title="اقتباس"><FaQuoteRight /></button>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'active' : ''} title="قائمة نقطية"><FaListUl /></button>
          <button onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'active' : ''} title="قائمة رقمية"><FaListOl /></button>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={() => editor.chain().focus().setTextAlign('right').run()}
            className={editor.isActive({ textAlign: 'right' }) ? 'active' : ''} title="يمين"><FaAlignRight /></button>
          <button onClick={() => editor.chain().focus().setTextAlign('center').run()}
            className={editor.isActive({ textAlign: 'center' }) ? 'active' : ''} title="وسط"><FaAlignCenter /></button>
          <button onClick={() => editor.chain().focus().setTextAlign('left').run()}
            className={editor.isActive({ textAlign: 'left' }) ? 'active' : ''} title="يسار"><FaAlignLeft /></button>
          <button onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            className={editor.isActive({ textAlign: 'justify' }) ? 'active' : ''} title="ضبط"><FaAlignJustify /></button>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <select
          onChange={e => e.target.value && editor.chain().focus().setFontSize(`${e.target.value}px`).run()}
          title="حجم الخط"
          defaultValue=""
        >
          <option value="" disabled>حجم</option>
          {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          onChange={e => e.target.value && editor.chain().focus().setFontFamily(e.target.value).run()}
          title="نوع الخط"
          defaultValue=""
        >
          <option value="" disabled>خط</option>
          {FONT_FAMILIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-color-group" title="لون النص">
          <FaPaintBrush />
          <div className="bsu-news-editor-color-dropdown">
            {COLOR_PALETTE.map(c => (
              <button key={c.value} style={{ backgroundColor: c.value }}
                className="bsu-news-editor-color-option" title={c.name}
                onClick={() => editor.chain().focus().setColor(c.value).run()} />
            ))}
          </div>
        </div>

        <div className="bsu-news-editor-color-group" title="تمييز">
          <FaHighlighter />
          <div className="bsu-news-editor-color-dropdown">
            {HIGHLIGHT_COLORS.map(c => (
              <button key={c.value} style={{ backgroundColor: c.value }}
                className="bsu-news-editor-color-option" title={c.name}
                onClick={() => editor.chain().focus().toggleHighlight({ color: c.value }).run()} />
            ))}
          </div>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={setLink}
            className={editor.isActive('link') ? 'active' : ''} title="رابط"><FaLink /></button>
          <button onClick={handleFileUpload} title="رفع صورة" disabled={uploading}>
            {uploading ? <FaSpinner className="bsu-news-editor-spin" /> : <FaFileUpload />}
          </button>
          <button onClick={addImageFromUrl} title="صورة من رابط"><FaImage /></button>
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group bsu-news-editor-table-group">
          <button onClick={insertTable} title="جدول جديد"><FaTableIcon /></button>
          {inTable && (
            <>
              <button onClick={addColBefore}  title="عمود قبل"><FaPlus />&thinsp;◀</button>
              <button onClick={addColAfter}   title="عمود بعد"><FaPlus />&thinsp;▶</button>
              <button onClick={deleteCol}     title="حذف عمود"><FaMinus />&thinsp;◀▶</button>
              <button onClick={addRowBefore}  title="صف قبل"><FaPlus />&thinsp;▲</button>
              <button onClick={addRowAfter}   title="صف بعد"><FaPlus />&thinsp;▼</button>
              <button onClick={deleteRow}     title="حذف صف"><FaMinus />&thinsp;▲▼</button>
              <button onClick={deleteTable}   title="حذف الجدول" className="danger-btn"><FaTrashAlt /></button>
            </>
          )}
        </div>

        <div className="bsu-news-editor-toolbar-separator" />

        <div className="bsu-news-editor-toolbar-group">
          <button onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()} title="تراجع"><FaUndo /></button>
          <button onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()} title="إعادة"><FaRedo /></button>
          <button onClick={clearContent} title="مسح الكل" className="danger-btn"><FaTrash /></button>
        </div>
      </div>

      <EditorContent editor={editor} />

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={onFileChange}
      />
    </div>
  );
};

export default NewsEditor;