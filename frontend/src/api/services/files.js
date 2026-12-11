import api from '../axios';

// بنحمّل الملف blob وبعدين نفتحه أو ننزّله.
export const fetchFileBlob = async (id) => {
  const res = await api.get(`/files/${id}`, { responseType: 'blob' });
  return res;
};

const filenameFromHeaders = (res, fallback) => {
  const cd = res.headers?.['content-disposition'] || '';
  const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd);
  return m ? decodeURIComponent(m[1]) : fallback;
};

export const downloadFile = async (id, fallbackName = 'file') => {
  const res = await fetchFileBlob(id);
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filenameFromHeaders(res, fallbackName);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
