import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../../api/axios';
import {
  FaPlus, FaEdit, FaTrashAlt, FaSpinner,
  FaNewspaper, FaEye, FaClock, FaGlobe
} from 'react-icons/fa';
import '../../styles/Admin/AdminNewsList.css';

const AdminNewsList = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/news?limit=100');
      const data = res.data.news?.data || res.data.news || [];
      setNews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      Swal.fire('❌ خطأ', 'فشل تحميل الأخبار', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    const result = await Swal.fire({
      title: '⚠️ تأكيد الحذف',
      html: `هل أنت متأكد من حذف الخبر <strong>"${title}"</strong>؟<br><small style="color:#dc2626">لا يمكن التراجع!</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setDeletingId(id);
    try {
      await api.delete(`/admin/news/${id}`);
      setNews(prev => prev.filter(n => n.id !== id));
      Swal.fire('✅ تم الحذف', 'تم حذف الخبر بنجاح', 'success');
    } catch (err) {
      Swal.fire('❌ خطأ', err.response?.data?.message || 'فشل الحذف', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusConfig = (status) => {
    if (status === 'published') {
      return { icon: <FaGlobe />, class: 'published', label: 'منشور' };
    }
    return { icon: <FaClock />, class: 'draft', label: 'مسودة' };
  };

  if (loading) {
    return (
      <div className="bsu-admin-news">
        <div className="bsu-admin-news__loading">
          <FaSpinner className="spin-icon" />
          <p>جاري تحميل الأخبار...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bsu-admin-news">
      <div className="bsu-admin-news__header">
        <h2><FaNewspaper /> إدارة الأخبار</h2>
        <Link to="/admin/news/create" className="bsu-admin-news__btn-add">
          <FaPlus /> خبر جديد
        </Link>
      </div>

      {news.length === 0 ? (
        <div className="bsu-admin-news__empty">
          <FaNewspaper />
          <p>لا توجد أخبار بعد</p>
        </div>
      ) : (
        <div className="bsu-admin-news__table-wrap">
          <table className="bsu-admin-news__table">
            <thead>
              <tr>
                <th>#</th>
                <th>العنوان</th>
                <th>التصنيف</th>
                <th>الحالة</th>
                <th>المشاهدات</th>
                <th>التاريخ</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {news.map((n, i) => {
                const statusConfig = getStatusConfig(n.status);
                return (
                  <tr key={n.id}>
                    <td>{i + 1}</td>
                    {/* ✅ إصلاح: نضع المحتوى داخل div بدلاً من جعل td flex */}
                    <td>
                      <div className="bsu-admin-news__title-cell">
                        {n.featured_image && (
                          <img
                            src={`/storage/${n.featured_image}`}
                            alt=""
                            className="bsu-admin-news__thumb"
                            onError={e => { e.target.style.display = 'none'; }}
                          />
                        )}
                        <span>{n.title}</span>
                      </div>
                    </td>
                    <td>
                      <span className="bsu-admin-news__cat">{n.category}</span>
                    </td>
                    <td>
                      <span className={`bsu-admin-news__status ${statusConfig.class}`}>
                        {statusConfig.icon} {statusConfig.label}
                      </span>
                    </td>
                    <td><FaEye className="bsu-admin-news__eye" /> {n.views || 0}</td>
                    <td>{new Date(n.created_at).toLocaleDateString('ar-EG')}</td>
                    <td>
                      <div className="bsu-admin-news__actions">
                        <Link
                          to={`/admin/news/edit/${n.id}`}
                          className="bsu-admin-news__btn-edit"
                          title="تعديل"
                        >
                          <FaEdit />
                        </Link>
                        <button
                          className="bsu-admin-news__btn-delete"
                          onClick={() => handleDelete(n.id, n.title)}
                          disabled={deletingId === n.id}
                          title="حذف"
                        >
                          {deletingId === n.id ? <FaSpinner className="spin-icon" /> : <FaTrashAlt />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminNewsList;