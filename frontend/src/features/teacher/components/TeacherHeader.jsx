// components/TeacherHeader.jsx

import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../../../config/env';

const TeacherHeader = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const getAvatarUrl = () => {
    if (!user?.avatar) return null;
    if (user.avatar.startsWith('http')) return user.avatar;
    return `${BASE_URL}/storage/${user.avatar}`;
  };

  const avatarUrl = getAvatarUrl();
  const userInitial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0A2E5C 0%, #1e4a7a 100%)',
      padding: '30px 0',
      color: 'white',
      boxShadow: '0 10px 30px rgba(10, 46, 92, 0.2)',
      borderRadius: '0 0 20px 20px',
      marginBottom: '30px'
    }}>
      <div className="container mt-5">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '25px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            border: '3px solid #C9A03D',
            overflow: 'hidden',
            backgroundColor: '#C9A03D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px',
            fontWeight: 'bold',
            color: '#0A2E5C'
          }}>
            {avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt={user?.name || 'Avatar'} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              userInitial
            )}
          </div>

          <div>
            <h2 style={{ 
              color: 'white', 
              margin: '0 0 5px', 
              fontSize: '26px',
              fontWeight: '700'
            }}>
              {user?.name || 'المستخدم'}
            </h2>
            <p style={{ 
              margin: '0', 
              opacity: 0.9, 
              fontSize: '16px' 
            }}>
              {user?.email || 'البريد الإلكتروني'}
            </p>
            <span style={{
              background: '#C9A03D',
              color: '#0A2E5C',
              padding: '4px 16px',
              borderRadius: '30px',
              fontSize: '14px',
              fontWeight: 'bold',
              display: 'inline-block',
              marginTop: '8px'
            }}>
              {user?.role === 'doctor' ? 'دكتور' : 'طالب'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherHeader;