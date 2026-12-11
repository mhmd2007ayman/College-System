// src/components/PublicRoute.jsx
import { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContextUser';

const PublicRoute = () => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // سجل للتشخيص (احذفه بعد التأكد من العمل)
  console.log('PublicRoute:', { loading, user: !!user, path: location.pathname });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">جاري التحميل...</span>
        </div>
      </div>
    );
  }

  // إذا كان المستخدم مسجلاً وليس في صفحة "غير مصرح"
  if (user && location.pathname !== '/unauthorized') {
    const redirectPath = user.role === 'doctor' ? '/Doctor' : '/Student';
    return <Navigate to={redirectPath} replace />;
  }

  // غير مسجل، أو مسجل لكنه في /unauthorized: اسمح بالمرور
  return <Outlet />;
};

export default PublicRoute;