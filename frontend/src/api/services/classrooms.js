import api from '../axios';

export const listClassrooms = () =>
  api.get('/classrooms').then((r) => r.data.classrooms || []);

// لو احتجت الاتنين مع بعض
export const listAllClassrooms = () =>
  api.get('/classrooms').then((r) => ({
    owned: r.data.classrooms || [],
    joined: r.data.joined_classrooms || [],
  }));

  
export const getClassroom = (id) =>
  api.get(`/classrooms/${id}`).then((r) => r.data);

// يرجّع { classroom, skipped }
export const createClassroom = (payload) =>
  api.post('/classrooms', payload).then((r) => r.data);

export const updateClassroom = (id, payload) =>
  api.put(`/classrooms/${id}`, payload).then((r) => r.data.classroom);

export const updateClassroomSettings = (id, settings) =>
  api.patch(`/classrooms/${id}/settings`, settings).then((r) => r.data.settings);

export const deleteClassroom = (id) => api.delete(`/classrooms/${id}`);

export const joinClassroom = (code) =>
  api.post('/classrooms/join', { code }).then((r) => r.data);

export const leaveClassroom = (id) => api.delete(`/classrooms/${id}/leave`);

// ─── الأعضاء ───
export const listMembers = (id) =>
  api.get(`/classrooms/${id}/members`).then((r) => r.data);
export const addMember = (id, email, role) =>
  api.post(`/classrooms/${id}/members`, { email, role });
export const changeMemberRole = (id, userId, role) =>
  api.patch(`/classrooms/${id}/members/${userId}`, { role });
export const removeMember = (id, userId) =>
  api.delete(`/classrooms/${id}/members/${userId}`);

// ─── الفيد ───
export const listContents = (id, page = 1) =>
  api.get(`/classrooms/${id}/contents`, { params: { page } }).then((r) => r.data);

export const postContent = (id, { content, style, file }) => {
  if (file) {
    const fd = new FormData();
    fd.append('content', content);
    if (style) fd.append('style', style);
    fd.append('file', file);
    return api.post(`/classrooms/${id}/contents`, fd).then((r) => r.data.content);
  }
  return api
    .post(`/classrooms/${id}/contents`, { content, style })
    .then((r) => r.data.content);
};

export const deleteContent = (contentId) => api.delete(`/contents/${contentId}`);