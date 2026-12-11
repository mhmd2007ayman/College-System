
import { useEffect, useState } from 'react';
import { Outlet, useParams, Navigate } from 'react-router-dom';
import { getClassroom } from '../../api/services/classrooms';
import { toast } from 'react-toastify';

const ClassroomGuard = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        // الباك بيرجّع 403 لو مش عضو (policy view)، فنجاح الطلب = مسموح
        await getClassroom(id);
        setAuthorized(true);
      } catch (err) {
        toast.error(err.response?.status === 403 ? 'ليس لديك صلاحية للدخول إلى هذا الفصل' : 'حدث خطأ أثناء التحقق من الصلاحية');
        setAuthorized(false);
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [id]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-gold" role="status">
          <span className="visually-hidden">جاري التحقق...</span>
        </div>
      </div>
    );
  }

  return authorized ? <Outlet /> : <Navigate to="/" replace />;
};

export default ClassroomGuard;