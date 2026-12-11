import api from '../axios';

// شجرة المكتبة: مادة ← ترم ← وحدة ← ملفات (كلها للدكتور/الأدمن)
export const getTree = () => api.get('/manager/tree').then((r) => r.data.subjects || []);
export const createSubject = (payload) => api.post('/manager/subjects', payload).then((r) => r.data.subject);
export const deleteSubject = (id) => api.delete(`/manager/subjects/${id}`);
export const createSemester = (subjectId, title) =>
  api.post(`/manager/subjects/${subjectId}/semesters`, { title }).then((r) => r.data.semester);
export const deleteSemester = (id) => api.delete(`/manager/semesters/${id}`);
export const createUnit = (semesterId, title) =>
  api.post(`/manager/semesters/${semesterId}/units`, { title }).then((r) => r.data.unit);
export const getUnit = (id) => api.get(`/manager/units/${id}`).then((r) => r.data);
export const deleteUnit = (id) => api.delete(`/manager/units/${id}`);
export const uploadUnitFile = (unitId, file, onUploadProgress) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post(`/manager/units/${unitId}/files`, fd, { onUploadProgress }).then((r) => r.data.file);
};
export const listLibraryFiles = (page = 1) =>
  api.get('/manager/library', { params: { page } }).then((r) => r.data);
export const deleteLibraryFile = (id) => api.delete(`/manager/files/${id}`);
