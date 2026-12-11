import React, { useEffect } from 'react';
import { FaBell, FaInfoCircle, FaRegClock } from 'react-icons/fa';
import { useNotifications } from '../../shared/hooks/useNotifications';
import '../../styles/Notification/Notification.css';

const Notifications = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications } = useNotifications();

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bsu-notifications-page">
      <div className="bsu-notifications-container">
        <div className="bsu-page-header">
          <div className="bsu-header-title">
            <div className="bsu-icon-wrapper">
              <FaBell className="bsu-header-icon" />
            </div>
            <div>
              <h1>مركز الإشعارات</h1>
              <p className="bsu-header-subtitle">ابق على اطلاع بآخر التحديثات</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="bsu-unread-badge pulse">
              تحديد الكل كمقروء
            </button>
          )}
        </div>

        <div className="bsu-notifications-list">
          {notifications.length === 0 ? (
            <div className="bsu-empty-state">
              <FaBell className="bsu-empty-icon" />
              <p>لا توجد إشعارات</p>
            </div>
          ) : (
            notifications.map(notification => (
              <div 
                key={notification.id} 
                className={`bsu-notification-card ${!notification.read_at ? 'unread' : 'read'}`}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="bsu-card-icon info">
                  <FaInfoCircle />
                </div>
                <div className="bsu-card-content">
                  <div className="bsu-card-header">
                    <h3>{notification.title}</h3>
                    <span className="bsu-card-time">
                      <FaRegClock /> {new Date(notification.created_at).toLocaleString('ar-EG')}
                    </span>
                  </div>
                  <p className="bsu-card-message">{notification.body}</p>
                </div>
                {!notification.read_at && <span className="bsu-unread-dot" />}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;