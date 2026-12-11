import React, { useState, useEffect } from 'react';
import { FaSpinner } from 'react-icons/fa';
import { listAuditLogs } from '../../../api/services/exams';
import { getApiError } from '../../../api/errors';

const ACTIONS = {
  'exam.create': 'إنشاء امتحان',
  'exam.update': 'تعديل امتحان',
  'exam.delete': 'حذف امتحان',
  'exam.publish': 'نشر في فصل',
  'exam.update_publication': 'تعديل نشر',
  'exam.unpublish': 'إلغاء نشر',
};
const ENTITIES = { exam: 'امتحان', classroom_exam: 'نشر امتحان' };

const ACTION_COLOR = {
  create: 'bg-success', publish: 'bg-primary', update: 'bg-warning text-dark',
  update_publication: 'bg-warning text-dark', delete: 'bg-danger', unpublish: 'bg-secondary',
};
const colorOf = (action) => ACTION_COLOR[action?.split('.')[1]] || 'bg-light text-dark';

const AuditLogPanel = () => {
  const [filters, setFilters] = useState({ entity: '', action: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ data: [], last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const params = { page };
        Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
        const res = await listAuditLogs(params);
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(getApiError(err, 'فشل تحميل السجل'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [filters, page]);

  const setFilter = (name) => (e) => {
    setPage(1);
    setFilters((p) => ({ ...p, [name]: e.target.value }));
  };

  return (
    <div className="container my-4">
      <h2 className="section-title">🕵️ سجل العمليات</h2>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <label className="form-label">النوع</label>
          <select className="form-select" value={filters.entity} onChange={setFilter('entity')}>
            <option value="">الكل</option>
            {Object.entries(ENTITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label">العملية</label>
          <select className="form-select" value={filters.action} onChange={setFilter('action')}>
            <option value="">الكل</option>
            {Object.entries(ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label">من تاريخ</label>
          <input type="date" className="form-control" value={filters.from} onChange={setFilter('from')} />
        </div>
        <div className="col-md-3">
          <label className="form-label">إلى تاريخ</label>
          <input type="date" className="form-control" value={filters.to} onChange={setFilter('to')} />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th>العملية</th>
              <th>النوع</th>
              <th>رقم العنصر</th>
              <th>بواسطة</th>
              <th>التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="text-center p-4"><FaSpinner className="spin-icon" /></td></tr>
            ) : data.data.length === 0 ? (
              <tr><td colSpan="6" className="text-center text-muted p-4">لا توجد عمليات</td></tr>
            ) : (
              data.data.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td><span className={`badge ${colorOf(log.action)}`}>{ACTIONS[log.action] || log.action}</span></td>
                  <td>{ENTITIES[log.entity] || log.entity}</td>
                  <td>{log.entity_id ?? '—'}</td>
                  <td>{log.user?.name ?? '—'}</td>
                  <td>{new Date(log.created_at).toLocaleString('ar-EG')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.last_page > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-3">
          <button className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>السابق</button>
          <span>صفحة {page} من {data.last_page} ({data.total} عملية)</span>
          <button className="btn btn-outline-secondary btn-sm" disabled={page >= data.last_page} onClick={() => setPage((p) => p + 1)}>التالي</button>
        </div>
      )}
    </div>
  );
};

export default AuditLogPanel;