import api from '../axios';

export const listExams = () => api.get('/manager/exams').then((r) => r.data);
export const getExam = (id) => api.get(`/manager/exams/${id}`).then((r) => r.data);
export const createExam = (payload) => api.post('/manager/exams', payload).then((r) => r.data.exam);
export const updateExam = (id, payload) => api.put(`/manager/exams/${id}`, payload).then((r) => r.data.exam);
export const deleteExam = (id) => api.delete(`/manager/exams/${id}`);

export const publishExam = (id, payload) =>
  api.post(`/manager/exams/${id}/publish`, payload).then((r) => r.data.publication);
export const unpublishExam = (publicationId) =>
  api.delete(`/manager/publications/exams/${publicationId}`);

export const createQuestion = (payload) =>
  api.post('/manager/questions', payload).then((r) => r.data.question ?? r.data);

  export const uploadQuestionPhoto = (questionId, file) => {
    const fd = new FormData();
    fd.append('photo', file);
    return api.post(`/manager/questions/${questionId}/photos`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

export const listAuditLogs = (params) =>
  api.get('/manager/audit-logs', { params }).then((r) => r.data);