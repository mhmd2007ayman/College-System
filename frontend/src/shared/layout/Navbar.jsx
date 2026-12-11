import React, { useState, useRef, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaBell, FaEye, FaEyeSlash, FaHome, 
  FaUserGraduate, FaChalkboardTeacher, FaUserCircle 
} from 'react-icons/fa';
import { useNotifications } from '../hooks/useNotifications';
import { AuthContext } from '../../context/AuthContextUser';
import defaultLogo from '../../assets/images/navbarImage.png';
import './Navbar.css';
import { BASE_URL } from '../../config/env';

const Navbar = () => {
  const { user, isDoctor, isStudent } = useContext(AuthContext);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [logoError, setLogoError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const menuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem('navbarVisible');
    if (saved !== null) setIsVisible(saved === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('navbarVisible', isVisible);
  }, [isVisible]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveDropdown(null);
        if (isMobile) setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [isMobile]);

  useEffect(() => {
    setActiveDropdown(null);
    setIsOpen(false);
    setAvatarError(false);
  }, [location.pathname]);

  useEffect(() => {
    if (user?.id) localStorage.setItem('user_id', user.id);
  }, [user]);

  const toggleDropdown = (name) => setActiveDropdown(prev => prev === name ? null : name);
  const closeAll = () => { setActiveDropdown(null); setIsOpen(false); };
  const toggleNavbar = () => setIsVisible(prev => !prev);

  const getHomeLink = () => {
    if (isDoctor) return '/Doctor';
    if (isStudent) return '/Student';
    return '/';
  };

  const getHomeIcon = () => {
    if (isDoctor) return <FaChalkboardTeacher style={{ marginLeft: '5px' }} />;
    if (isStudent) return <FaUserGraduate style={{ marginLeft: '5px' }} />;
    return <FaHome style={{ marginLeft: '5px' }} />;
  };

  const getHomeLabel = () => {
    if (isDoctor || isStudent) return 'لوحتي';
    return 'الرئيسية';
  };

  const getAvatarSrc = () => {
    if (user?.avatar) {
      if (user.avatar.startsWith('http')) {
        return user.avatar;
      }
      return `${BASE_URL}/storage/${user.avatar}`;
    }
    return null;
  };

  const recentNotifications = notifications?.slice(0, 5) || [];

  const hidePaths = ['/login', '/set-password', '/google-success', '/unauthorized'];
  const isAdminPath = location.pathname.startsWith('/admin');
  const shouldHide = hidePaths.includes(location.pathname) || isAdminPath;

  if (!isVisible) {
    return shouldHide ? null : (
      <button className="bsu-navbar-toggle-btn floating" onClick={toggleNavbar} title="إظهار القائمة">
        <FaEye />
      </button>
    );
  }

  if (shouldHide) {
    return null;
  }

  return (
    <div className="bsu-navbar-wrapper" ref={menuRef}>
      <nav className={`bsu-navbar ${isOpen ? 'is-open' : ''} ${scrolled ? 'is-scrolled' : ''}`}>

        <Link to={getHomeLink()} className="nb-logo" onClick={closeAll}>
          {!logoError ? (
            <img
              src={defaultLogo}
              alt="BSU Logo"
              onError={() => setLogoError(true)}
            />
          ) : null}
          <span className="nb-logo-fallback" style={{ display: logoError ? 'flex' : 'none' }}>BSU</span>
        </Link>

        <div className="nb-center-links">
          <Link
            to={getHomeLink()}
            className={`nb-link ${location.pathname === getHomeLink() ? 'active' : ''}`}
          >
            {getHomeIcon()}
            {getHomeLabel()}
          </Link>
          <Link
            to="/news"
            className={`nb-link ${location.pathname.startsWith('/news') ? 'active' : ''}`}
          >
            📰 الأخبار
          </Link>

          {isStudent && (
            <Link
              to="/myClass"
              className={`nb-link ${location.pathname.startsWith('/myClass') ? 'active' : ''}`}
            >
              🏫 الفصول
            </Link>
          )}

          {isDoctor && (
            <Link
              to="/Exams"
              className={`nb-link ${location.pathname.startsWith('/Exams') ? 'active' : ''}`}
            >
              📝 الامتحانات
            </Link>
          )}
          <Link
            to="/"
            className={`nb-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            ℹ️ عن الجامعة
          </Link>
        </div>

        <div className="nb-icons">

          <div className={`nb-icon-wrap ${activeDropdown === 'notif' ? 'active' : ''}`}>
            <button
              className="nb-icon-btn"
              onClick={() => toggleDropdown('notif')}
              aria-label="الإشعارات"
            >
              <FaBell size={18} />
              {unreadCount > 0 && (
                <span className={`nb-badge ${unreadCount > 0 ? 'has-new' : ''}`}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {activeDropdown === 'notif' && (
              <div className="nb-dropdown">
                <div className="nb-dropdown__header">
                  <FaBell size={16} />
                  <span>الإشعارات</span>
                  {unreadCount > 0 && (
                    <span className="nb-dropdown__count">{unreadCount} جديد</span>
                  )}
                </div>

                <div className="nb-dropdown__body">
                  {recentNotifications.length === 0 ? (
                    <div className="nb-empty">📭 لا توجد إشعارات</div>
                  ) : (
                    recentNotifications.map(n => (
                      <Link
                        key={n.id}
                        to="/notification"
                        className={`nb-notif-item ${!n.read_at ? 'unread' : ''}`}
                        onClick={() => { markAsRead(n.id); closeAll(); }}
                      >
                        <div className="nb-notif-dot" />
                        <div className="nb-notif-content">
                          <strong>{n.title}</strong>
                          <p>{n.body?.substring(0, 60)}...</p>
                          <small>
                            {new Date(n.created_at).toLocaleString('ar-EG')}
                          </small>
                        </div>
                      </Link>
                    ))
                  )}
                </div>

                <div className="nb-dropdown__footer">
                  <button onClick={markAllAsRead} className="nb-mark-read">
                    ✅ تحديد الكل كمقروء
                  </button>
                  <Link to="/notification" onClick={closeAll}>عرض الكل ←</Link>
                </div>
              </div>
            )}
          </div>

          <Link to="/profile" className="nb-icon-btn nb-profile-btn" title="ملفي الشخصي">
            {!avatarError && getAvatarSrc() ? (
              <img 
                src={getAvatarSrc()} 
                alt="Profile" 
                className="nb-profile-img"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <FaUserCircle size={32} />
            )}
          </Link>

          <button 
            className="nb-icon-btn nb-toggle-visibility" 
            onClick={toggleNavbar} 
            title="إخفاء القائمة"
          >
            <FaEyeSlash size={18} />
          </button>

          <button 
            className="nb-hamburger" 
            onClick={() => setIsOpen(p => !p)} 
            aria-label="القائمة"
          >
            <span className={`nb-ham-line ${isOpen ? 'open' : ''}`} />
            <span className={`nb-ham-line ${isOpen ? 'open' : ''}`} />
            <span className={`nb-ham-line ${isOpen ? 'open' : ''}`} />
          </button>
        </div>

        <div className={`nb-mobile-drawer ${isOpen ? 'open' : ''}`}>
          <Link to={getHomeLink()} className="nb-mobile-link" onClick={closeAll}>
            {isDoctor ? '🏫 لوحتي' : isStudent ? '🎓 لوحتي' : '🏠 الرئيسية'}
          </Link>
          <Link to="/news" className="nb-mobile-link" onClick={closeAll}>📰 الأخبار</Link>
          {isDoctor && (
            <Link to="/Exams" className="nb-mobile-link" onClick={closeAll}>📝 الامتحانات</Link>
          )}
          {isStudent && (
            <Link to="/myClass" className="nb-mobile-link" onClick={closeAll}>🏫 الفصول</Link>
          )}
          <Link to="/" className="nb-mobile-link" onClick={closeAll}>ℹ️ عن الجامعة</Link>
          <Link to="/profile" className="nb-mobile-link" onClick={closeAll}>👤 ملفي</Link>
          <Link to="/notification" className="nb-mobile-link" onClick={closeAll}>
            🔔 الإشعارات {unreadCount > 0 && `(${unreadCount})`}
          </Link>
        </div>

        {isOpen && <div className="nb-overlay" onClick={closeAll} />}
      </nav>
    </div>
  );
};

export default Navbar;