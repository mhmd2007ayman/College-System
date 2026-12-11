import api from '../axios';

export const fetchMe = () => api.get('/auth/me').then((r) => r.data.user ?? r.data);
