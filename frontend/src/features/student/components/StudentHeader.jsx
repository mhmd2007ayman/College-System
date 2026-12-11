// components/StudentHeader.jsx

// import React, { useState, useEffect } from 'react';
// import api from '../../../api/axios';

// const StudentHeader = () => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         const res = await api.get('/auth/me');
//         setUser(res.data.user ?? res.data);
//       } catch (err) {
//         console.error('Error fetching user:', err);
//         const userd = localStorage.getItem("user");
//         if (userd) setUser(JSON.parse(userd));
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchUser();
//   }, []);

//   if (loading) {
//     return <div className="student-header"><div className="container">جاري التحميل...</div></div>;
//   }

//   if (!user) return null;

//   return (
//     <div className="student-header">
//       <div className="container" style={{ marginTop: '4rem' }}>
//         <div className="d-flex align-items-center gap-4">
//           <div className="student-avatar">
//             {user.avatar ? (
//               <img src={user.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} alt="avatar" />
//             ) : (
//               user.name?.[0] || 'U'
//             )}
//           </div>
//           <div>
//             <h2 className="mb-1" style={{ color: "white" }}>{user.name}</h2>
//             <p className="mb-0 opacity-75">طالب - {user.email}</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default StudentHeader;



import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { storageUrl } from '../../../config/env';

const StudentHeader = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.user ?? res.data);
      } catch (err) {
        console.error('Error fetching user:', err);
        const stored = localStorage.getItem('user');
        if (stored) setUser(JSON.parse(stored));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="student-header"><div className="container">جاري التحميل...</div></div>;
  if (!user) return null;

  const avatar = storageUrl(user.avatar);

  return (
    <div className="student-header">
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="d-flex align-items-center gap-4">
          <div className="student-avatar">
            {avatar ? (
              <img src={avatar} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} alt="avatar" />
            ) : (
              user.name?.[0] || 'U'
            )}
          </div>
          <div>
            <h2 className="mb-1" style={{ color: 'white' }}>{user.name}</h2>
            <p className="mb-0 opacity-75">طالب - {user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentHeader;