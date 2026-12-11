import api from '../axios';

export const listMyAttempts = () =>
  api.get('/my-attempts').then((r) => r.data.attempts || []);

export const joinExamByCode = (code) =>
  api.post('/exams/join', { access_code: code }).then((r) => r.data);

export const startExam = (publicationId) =>
  api.post(`/classroom-exams/${publicationId}/start`).then((r) => r.data);

export const saveAnswer = (attemptId, { question_id, option_ids, text_answer }) =>
  api.put(`/attempts/${attemptId}/answers`, { question_id, option_ids, text_answer });

export const submitAttempt = (attemptId) =>
  api.post(`/attempts/${attemptId}/submit`).then((r) => r.data);

export const getAttemptResult = (attemptId) =>
  api.get(`/attempts/${attemptId}/result`).then((r) => r.data);

export const sendProctoringEvent = (attemptId, type) =>
  api.post(`/attempts/${attemptId}/events`, { type });