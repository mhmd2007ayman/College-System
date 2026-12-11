// src/pages/Admin/AdminDashboard.jsx
//   FaTachometerAlt, FaUsers, FaDoorOpen, FaNewspaper, FaCog, 
//   FaUserGraduate, FaChalkboardTeacher, FaFileAlt, FaPlus, FaSignOutAlt,
//   FaTrash, FaEdit, FaSpinner, FaToggleOn, FaToggleOff

//     switch (activeTab) {
//       case 'dashboard':
//       case 'users':
//       case 'classrooms':
//       case 'news':
//       case 'settings':

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Swal from 'sweetalert2';
import {
  FaTachometerAlt, FaUsers, FaDoorOpen, FaNewspaper, FaCog,
  FaPlus, FaSignOutAlt, FaTrash, FaEdit, FaSpinner,
  FaToggleOn, FaToggleOff, FaEye, FaUserGraduate,
  FaChalkboardTeacher, FaFileAlt, FaCheckCircle, FaClock,
  FaChartBar, FaBell, FaSearch, FaFilter, FaSync,
  FaArrowUp, FaArrowDown, FaGlobe
} from 'react-icons/fa';
import '../../styles/Admin/Admin.css';
 
// ========== MINI COMPONENTS ==========
 
const StatCard = ({ icon, value, label, color, trend }) => (
  <div className={`stat-card stat-card--${color}`}>
    <div className="stat-card__icon">{icon}</div>
    <div className="stat-card__info">
      <h3>{value?.toLocaleString('ar-EG') ?? 0}</h3>
      <p>{label}</p>
      {trend !== undefined && (
        <span className={`stat-trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? <FaArrowUp /> : <FaArrowDown />} {Math.abs(trend)}%
        </span>
      )}
    </div>
  </div>
);
 
const Badge = ({ status }) => {
  const map = {
    published: { label: 'منشور', cls: 'badge--published' },
    draft:     { label: 'مسودة',  cls: 'badge--draft' },
    student:   { label: 'طالب',   cls: 'badge--student' },
    doctor:    { label: 'معلم',   cls: 'badge--teacher' },
    admin:     { label: 'أدمن',   cls: 'badge--admin' },
    true:      { label: 'نشط',    cls: 'badge--active' },
    false:     { label: 'معطّل',  cls: 'badge--inactive' },
  };
  const key = String(status);
  const info = map[key] ?? { label: key, cls: 'badge--default' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
};
 
// ========== MAIN COMPONENT ==========
 
const AdminDashboard = () => {
  const [activeTab, setActiveTab]     = useState('dashboard');
  const [stats, setStats]             = useState({ students: 0, teachers: 0, classrooms: 0, exams: 0 });
  const [allNews, setAllNews]         = useState([]);
  const [users, setUsers]             = useState([]);
  const [classrooms, setClassrooms]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [notification, setNotification] = useState(null);
 
  // ── Toast helper ──────────────────────────────────────────
  const showNotif = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };
 
  // ── Fetch all data ─────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, newsRes, usersRes, classroomsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/news'),          // ← جلب كل الأخبار بدون حد
        api.get('/admin/users?limit=100'),
        api.get('/admin/classrooms?limit=100'),
      ]);
 
      setStats(statsRes.data ?? { students: 0, teachers: 0, classrooms: 0, exams: 0 });
 
      // ── إصلاح بنية البيانات: الأخبار قد تكون مباشرة أو مُغلّفة ──
      const rawNews = newsRes.data.news;
      setAllNews(
        Array.isArray(rawNews)        ? rawNews :
        Array.isArray(rawNews?.data)  ? rawNews.data : []
      );
 
      const rawUsers = usersRes.data.users;
      setUsers(
        Array.isArray(rawUsers)       ? rawUsers :
        Array.isArray(rawUsers?.data) ? rawUsers.data : []
      );
 
      const rawCls = classroomsRes.data.classrooms;
      setClassrooms(
        Array.isArray(rawCls)         ? rawCls :
        Array.isArray(rawCls?.data)   ? rawCls.data : []
      );
    } catch (err) {
      console.error('Fetch error:', err);
      setError('حدث خطأ في تحميل البيانات. يرجى المحاولة لاحقاً.');
    } finally {
      setLoading(false);
    }
  }, []);
 
  useEffect(() => { fetchData(); }, [fetchData]);
 
  // ── تغيير حالة النشر مباشرةً من الجدول ──────────────────────
  const toggleNewsStatus = async (newsItem) => {
    const newStatus = newsItem.status === 'published' ? 'draft' : 'published';
    const label     = newStatus === 'published' ? 'نشر' : 'سحب';
 
    const result = await Swal.fire({
      title: `${label} الخبر`,
      text: `هل تريد ${label} الخبر "${newsItem.title}"؟`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: newStatus === 'published' ? '#28a745' : '#6c757d',
      cancelButtonColor: '#aaa',
      confirmButtonText: `نعم، ${label}`,
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
    });
 
    if (!result.isConfirmed) return;
 
    try {
      // ── نرسل فقط الحقول الأساسية لتجنب validation errors ──
      const formData = new FormData();
      formData.append('title',    newsItem.title);
      formData.append('content',  newsItem.content ?? '');
      formData.append('category', newsItem.category ?? 'عام');
      formData.append('status',   newStatus);
      formData.append('_method',  'PUT');
 
      await api.post(`/admin/news/${newsItem.id}`, formData);
 
      setAllNews(prev =>
        prev.map(n => n.id === newsItem.id ? { ...n, status: newStatus } : n)
      );
      showNotif(newStatus === 'published' ? '✅ تم نشر الخبر بنجاح' : '📝 تم سحب الخبر إلى المسودات');
    } catch (err) {
      console.error(err);
      Swal.fire('خطأ', err.response?.data?.message ?? 'فشل تغيير حالة الخبر', 'error');
    }
  };
 
  // ── حذف الخبر ──────────────────────────────────────────────
  const handleDeleteNews = async (id) => {
    const result = await Swal.fire({
      title: 'تأكيد الحذف',
      text: 'هل أنت متأكد من حذف هذا الخبر؟ لا يمكن التراجع.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      customClass: { popup: 'swal-rtl' },
    });
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/admin/news/${id}`);
      setAllNews(prev => prev.filter(n => n.id !== id));
      showNotif('🗑️ تم حذف الخبر بنجاح');
    } catch {
      Swal.fire('خطأ', 'فشل حذف الخبر', 'error');
    }
  };
 
  // ── حذف المستخدم ───────────────────────────────────────────
  const handleDeleteUser = async (id) => {
    const result = await Swal.fire({
      title: 'تأكيد الحذف',
      text: 'هل أنت متأكد من حذف هذا المستخدم؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
    });
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      showNotif('🗑️ تم حذف المستخدم');
    } catch {
      Swal.fire('خطأ', 'فشل حذف المستخدم', 'error');
    }
  };
 
  // ── تفعيل/تعطيل المستخدم ──────────────────────────────────
  const toggleUserStatus = async (user) => {
    const newStatus  = !user.is_active;
    const actionText = newStatus ? 'تنشيط' : 'تعطيل';
    const result = await Swal.fire({
      title: `${actionText} المستخدم`,
      text: `هل أنت متأكد من ${actionText} "${user.name}"؟`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#C9A03D',
      cancelButtonColor: '#6c757d',
      confirmButtonText: `نعم، ${actionText}`,
      cancelButtonText: 'إلغاء',
    });
    if (!result.isConfirmed) return;
    try {
      const res = await api.put(`/admin/users/${user.id}`, { is_active: newStatus });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_active: res.data.user.is_active } : u));
      showNotif(`✅ تم ${actionText} المستخدم`);
    } catch {
      Swal.fire('خطأ', 'فشل تغيير حالة المستخدم', 'error');
    }
  };
 
  // ── حذف الفصل ─────────────────────────────────────────────
  const handleDeleteClassroom = async (id) => {
    const result = await Swal.fire({
      title: 'تأكيد الحذف',
      text: 'هل أنت متأكد من حذف هذا الفصل؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
    });
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/admin/classrooms/${id}`);
      setClassrooms(prev => prev.filter(c => c.id !== id));
      showNotif('🗑️ تم حذف الفصل');
    } catch {
      Swal.fire('خطأ', 'فشل حذف الفصل', 'error');
    }
  };
 
  // ── فلترة الأخبار ─────────────────────────────────────────
  const filteredNews = allNews.filter(n => {
    const matchSearch = n.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || n.status === statusFilter;
    return matchSearch && matchStatus;
  });
 
  const publishedCount = allNews.filter(n => n.status === 'published').length;
  const draftCount     = allNews.filter(n => n.status === 'draft').length;
 
  // ── Tabs ──────────────────────────────────────────────────
  const tabs = [
    { id: 'dashboard', label: 'الرئيسية',    icon: <FaTachometerAlt /> },
    { id: 'news',      label: 'الأخبار',     icon: <FaNewspaper />,   badge: draftCount || null },
    { id: 'users',     label: 'المستخدمون',  icon: <FaUsers /> },
    { id: 'classrooms',label: 'الفصول',      icon: <FaDoorOpen /> },
    { id: 'settings',  label: 'الإعدادات',   icon: <FaCog /> },
  ];
 
  // ── Loading / Error ────────────────────────────────────────
  if (loading) return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
        <div className="loading-container">
          <FaSpinner className="spinner" style={{ fontSize: '3rem', color: '#C9A03D' }} />
          <p>جاري تحميل البيانات...</p>
        </div>
      </div>
    </div>
  );
 
  if (error) return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
        <div className="error-container">
          <p style={{ color: '#dc3545' }}>{error}</p>
          <button className="btn-gold" onClick={fetchData}><FaSync /> إعادة المحاولة</button>
        </div>
      </div>
    </div>
  );
 
  // ── Render Tab Content ─────────────────────────────────────
  const renderContent = () => {
    switch (activeTab) {
 
      // ── Dashboard ────────────────────────────────────────
      case 'dashboard':
        return (
          <div className="tab-content">
            {/* Stats */}
            <div className="stats-grid">
              <StatCard icon={<FaUserGraduate />} value={stats.students}   label="الطلاب"     color="blue"   trend={5}  />
              <StatCard icon={<FaChalkboardTeacher />} value={stats.teachers} label="المعلمون"  color="gold"   trend={2}  />
              <StatCard icon={<FaDoorOpen />}     value={stats.classrooms} label="الفصول"     color="green"  trend={8}  />
              <StatCard icon={<FaFileAlt />}      value={stats.exams}      label="الامتحانات" color="purple" trend={-1} />
            </div>
 
            {/* News + Users + Classrooms */}
            <div className="recent-sections">
 
              {/* أحدث الأخبار */}
              <div className="recent-card">
                <h4>
                  <FaNewspaper /> آخر الأخبار
                  <button className="link-btn" onClick={() => setActiveTab('news')}>عرض الكل ←</button>
                </h4>
                {allNews.length === 0
                  ? <p className="text-muted">لا توجد أخبار بعد</p>
                  : allNews.slice(0, 5).map(n => (
                  <div className="recent-item" key={n.id}>
                    <div className="recent-item__dot" style={{ background: n.status === 'published' ? '#28a745' : '#aaa' }} />
                    <span className="recent-item__text">{n.title}</span>
                    <Badge status={n.status} />
                  </div>
                ))}
              </div>
 
              {/* آخر المستخدمين */}
              <div className="recent-card">
                <h4>
                  <FaUsers /> آخر المستخدمين
                  <button className="link-btn" onClick={() => setActiveTab('users')}>إدارة ←</button>
                </h4>
                {users.length === 0
                  ? <p className="text-muted">لا يوجد مستخدمون</p>
                  : users.slice(0, 5).map(u => (
                  <div className="recent-item" key={u.id}>
                    <div className="user-avatar">{u.name?.charAt(0)}</div>
                    <div>
                      <span className="recent-item__text">{u.name}</span>
                      <small>{u.email}</small>
                    </div>
                    <Badge status={u.role} />
                  </div>
                ))}
              </div>
 
              {/* آخر الفصول */}
              <div className="recent-card">
                <h4>
                  <FaDoorOpen /> آخر الفصول
                  <button className="link-btn" onClick={() => setActiveTab('classrooms')}>إدارة ←</button>
                </h4>
                {classrooms.length === 0
                  ? <p className="text-muted">لا توجد فصول</p>
                  : classrooms.slice(0, 5).map(c => (
                  <div className="recent-item" key={c.id}>
                    <div className="classroom-icon"><FaDoorOpen /></div>
                    <div>
                      <span className="recent-item__text">{c.name}</span>
                      <small>كود: {c.code}</small>
                    </div>
                    <span className="badge badge--student">{c.students_count ?? 0} طالب</span>
                  </div>
                ))}
              </div>
            </div>
 
            {/* Quick Stats Bar */}
            <div className="quick-stats-bar">
              <div className="quick-stat">
                <FaCheckCircle style={{ color: '#28a745' }} />
                <span>أخبار منشورة: <strong>{publishedCount}</strong></span>
              </div>
              <div className="quick-stat">
                <FaClock style={{ color: '#ffc107' }} />
                <span>مسودات: <strong>{draftCount}</strong></span>
              </div>
              <div className="quick-stat">
                <FaGlobe style={{ color: '#0A2E5C' }} />
                <span>إجمالي الأخبار: <strong>{allNews.length}</strong></span>
              </div>
            </div>
          </div>
        );
 
      // ── News Tab ─────────────────────────────────────────
      case 'news':
        return (
          <div className="tab-content">
            {/* Header */}
            <div className="section-header">
              <h3><FaNewspaper /> إدارة الأخبار</h3>
              <Link to="/admin/news/create" className="btn-gold"><FaPlus /> خبر جديد</Link>
            </div>
 
            {/* News Stats */}
            <div className="news-stats-row">
              <div className="news-stat-pill news-stat-pill--all"
                   onClick={() => setStatusFilter('all')}
                   style={{ cursor: 'pointer', opacity: statusFilter === 'all' ? 1 : 0.6 }}>
                الكل <strong>{allNews.length}</strong>
              </div>
              <div className="news-stat-pill news-stat-pill--published"
                   onClick={() => setStatusFilter('published')}
                   style={{ cursor: 'pointer', opacity: statusFilter === 'published' ? 1 : 0.6 }}>
                منشور <strong>{publishedCount}</strong>
              </div>
              <div className="news-stat-pill news-stat-pill--draft"
                   onClick={() => setStatusFilter('draft')}
                   style={{ cursor: 'pointer', opacity: statusFilter === 'draft' ? 1 : 0.6 }}>
                مسودة <strong>{draftCount}</strong>
              </div>
            </div>
 
            {/* Search + Filter */}
            <div className="search-filter-bar">
              <div className="search-input-wrapper">
                <FaSearch />
                <input
                  type="text"
                  placeholder="ابحث في عنوان الخبر..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="filter-select">
                <option value="all">كل الحالات</option>
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
              </select>
            </div>
 
            {/* Table */}
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>العنوان</th>
                    <th>التصنيف</th>
                    <th>الحالة</th>
                    <th>المشاهدات</th>
                    <th>التاريخ</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNews.length === 0 ? (
                    <tr><td colSpan="7" className="text-muted">لا توجد نتائج</td></tr>
                  ) : filteredNews.map((n, i) => (
                    <tr key={n.id} className={n.status === 'draft' ? 'row-draft' : ''}>
                      <td>{i + 1}</td>
                      <td className="td-title">
                        {n.featured_image && (
                          <img
                            src={`/storage/${n.featured_image}`}
                            alt=""
                            className="table-thumb"
                            onError={e => { e.target.style.display = 'none'; }}
                          />
                        )}
                        <span>{n.title}</span>
                      </td>
                      <td><span className="badge badge--category">{n.category}</span></td>
                      <td>
                        {/* زر تبديل النشر المباشر */}
                        <button
                          className={`toggle-status-btn ${n.status === 'published' ? 'toggle-status-btn--published' : 'toggle-status-btn--draft'}`}
                          onClick={() => toggleNewsStatus(n)}
                          title={n.status === 'published' ? 'اضغط لسحب الخبر' : 'اضغط لنشر الخبر'}
                        >
                          {n.status === 'published' ? <><FaGlobe /> منشور</> : <><FaClock /> مسودة</>}
                        </button>
                      </td>
                      <td><FaEye style={{ color: '#C9A03D', marginLeft: '4px' }} />{n.views ?? 0}</td>
                      <td>{new Date(n.created_at).toLocaleDateString('ar-EG')}</td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/news/edit/${n.id}`} className="btn-icon btn-icon--edit" title="تعديل">
                            <FaEdit />
                          </Link>
                          <a href={`/news/${n.slug}`} target="_blank" rel="noreferrer" className="btn-icon btn-icon--view" title="عرض">
                            <FaEye />
                          </a>
                          <button className="btn-icon btn-icon--delete" onClick={() => handleDeleteNews(n.id)} title="حذف">
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
 
      // ── Users Tab ─────────────────────────────────────────
      case 'users':
        return (
          <div className="tab-content">
            <div className="section-header">
              <h3><FaUsers /> إدارة المستخدمين</h3>
              <Link to="/admin/users/create" className="btn-gold"><FaPlus /> مستخدم جديد</Link>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>الاسم</th><th>البريد</th><th>الدور</th><th>الحالة</th><th>إجراءات</th></tr>
                </thead>
                <tbody>
                  {users.length === 0
                    ? <tr><td colSpan="6" className="text-muted">لا يوجد مستخدمون</td></tr>
                    : users.map((u, i) => (
                    <tr key={u.id}>
                      <td>{i + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                          <div className="user-avatar user-avatar--sm">{u.name?.charAt(0)}</div>
                          {u.name}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#5a6e85' }}>{u.email}</td>
                      <td><Badge status={u.role} /></td>
                      <td>
                        <button
                          className={`toggle-status-btn ${u.is_active ? 'toggle-status-btn--published' : 'toggle-status-btn--draft'}`}
                          onClick={() => toggleUserStatus(u)}
                        >
                          {u.is_active ? <><FaToggleOn /> نشط</> : <><FaToggleOff /> معطّل</>}
                        </button>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/users/edit/${u.id}`} className="btn-icon btn-icon--edit"><FaEdit /></Link>
                          <button className="btn-icon btn-icon--delete" onClick={() => handleDeleteUser(u.id)}><FaTrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
 
      // ── Classrooms Tab ────────────────────────────────────
      case 'classrooms':
        return (
          <div className="tab-content">
            <div className="section-header">
              <h3><FaDoorOpen /> إدارة الفصول</h3>
              <Link to="/admin/classrooms/create" className="btn-gold"><FaPlus /> فصل جديد</Link>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>اسم الفصل</th><th>الكود</th><th>المالك</th><th>الطلاب</th><th>إجراءات</th></tr>
                </thead>
                <tbody>
                  {classrooms.length === 0
                    ? <tr><td colSpan="6" className="text-muted">لا توجد فصول</td></tr>
                    : classrooms.map((c, i) => (
                    <tr key={c.id}>
                      <td>{i + 1}</td>
                      <td>{c.name}</td>
                      <td><code className="code-badge">{c.code}</code></td>
                      <td>{c.owner?.name ?? 'غير معروف'}</td>
                      <td><span className="badge badge--student">{c.students_count ?? 0} طالب</span></td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/classrooms/edit/${c.id}`} className="btn-icon btn-icon--edit"><FaEdit /></Link>
                          <button className="btn-icon btn-icon--delete" onClick={() => handleDeleteClassroom(c.id)}><FaTrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
 
      // ── Settings Tab ──────────────────────────────────────
      case 'settings':
        return (
          <div className="tab-content">
            <div className="settings-card">
              <h3 style={{ color: '#0A2E5C', marginBottom: '1.5rem' }}><FaCog /> إعدادات النظام</h3>
              <form onSubmit={e => e.preventDefault()} className="settings-form">
                <div className="form-group">
                  <label>اسم الجامعة</label>
                  <input type="text" defaultValue="جامعة BSU" />
                </div>
                <div className="form-group">
                  <label>البريد الإداري</label>
                  <input type="email" defaultValue="admin@bsu.edu.eg" />
                </div>
                <div className="form-group">
                  <label>الموقع الإلكتروني</label>
                  <input type="url" defaultValue="https://bsu.edu.eg" />
                </div>
                <button type="submit" className="btn-gold" style={{ marginTop: '1rem' }}>
                  حفظ التغييرات
                </button>
              </form>
            </div>
          </div>
        );
 
      default: return null;
    }
  };
 
  // ── Main Render ───────────────────────────────────────────
  return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-dashboard">
 
        {/* Notification Toast */}
        {notification && (
          <div className={`admin-toast admin-toast--${notification.type}`}>
            {notification.msg}
          </div>
        )}
 
        {/* Header */}
        <header className="admin-header">
          <div className="admin-header__brand">
            <div className="brand-logo">BSU</div>
            <h1>لوحة تحكم الإدارة</h1>
          </div>
          <div className="admin-actions">
            <button className="icon-btn" onClick={fetchData} title="تحديث البيانات">
              <FaSync />
            </button>
            <div className="admin-user-info">
              <span>admin@bsu.edu.eg</span>
            </div>
            <button
              className="logout-btn"
              onClick={() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
              }}
            >
              <FaSignOutAlt /> خروج
            </button>
          </div>
        </header>
 
        {/* Tabs */}
        <nav className="admin-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
              {tab.badge ? <span className="tab-badge">{tab.badge}</span> : null}
            </button>
          ))}
        </nav>
 
        {/* Content */}
        <main className="admin-content">
          {renderContent()}
        </main>
 
      </div>
    </div>
  );
};
 
export default AdminDashboard;