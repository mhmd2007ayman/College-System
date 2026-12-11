import api from '../axios';

// ─── الدكتور: الـ template ─────────────────────────────
export const listMyAssignments = (page = 1) =>
  api.get('/manager/assignments', { params: { page } }).then((r) => r.data);

export const createAssignment = ({ title, description, file, fileId }) => {
  if (file) {
    const fd = new FormData();
    fd.append('title', title);
    if (description) fd.append('description', description);
    fd.append('file', file);
    return api.post('/manager/assignments', fd).then((r) => r.data.assignment);
  }
  const body = { title, description: description || null };
  if (fileId) body.file_id = Number(fileId);
  return api.post('/manager/assignments', body).then((r) => r.data.assignment);
};

export const deleteAssignment = (code) => api.delete(`/manager/assignments/${code}`);

// due_at لازم ISO بـ timezone (toISOString) عشان الميعاد ما يتزحزحش
export const publishAssignment = (code, { classroom_id, due_at, max_grade }) =>
  api
    .post(`/manager/assignments/${code}/publish`, {
      classroom_id: Number(classroom_id),
      due_at: due_at || null,
      max_grade: max_grade ? Number(max_grade) : null,
    })
    .then((r) => r.data.publication);

export const updatePublication = (id, payload) =>
  api.patch(`/manager/publications/assignments/${id}`, payload).then((r) => r.data.publication);

export const deletePublication = (id) =>
  api.delete(`/manager/publications/assignments/${id}`);

// ─── الفصل / الطالب: الـ publication ───────────────────
export const listClassroomAssignments = (classroomId, page = 1) =>
  api.get(`/classrooms/${classroomId}/assignments`, { params: { page } }).then((r) => r.data);

export const getPublication = (id) =>
  api.get(`/classroom-assignments/${id}`).then((r) => r.data);

export const getMySubmission = (id) =>
  api.get(`/classroom-assignments/${id}/my-submission`).then((r) => r.data.submission);

export const submitAssignment = (id, file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post(`/classroom-assignments/${id}/submit`, fd).then((r) => r.data.submission);
};

export const listSubmissions = (id) =>
  api.get(`/classroom-assignments/${id}/submissions`).then((r) => r.data);

export const gradeSubmission = (submissionId, { grade, feedback }) =>
  api
    .patch(`/submissions/${submissionId}/grade`, {
      grade: Number(grade),
      feedback: feedback || null,
    })
    .then((r) => r.data.submission);