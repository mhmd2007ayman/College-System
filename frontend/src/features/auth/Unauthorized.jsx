import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center" style={{ height: '100vh' }}>
      <h1 className="display-1 text-danger">403</h1>
      <h2 className="mb-4">غير مصرح بالوصول</h2>
      <p className="text-muted">عذراً، ليس لديك صلاحية للوصول إلى هذه الصفحة.</p>
      <Link to="/" className="btn btn-primary mt-3">العودة للصفحة الرئيسية</Link>
    </div>
  );
};

export default Unauthorized;