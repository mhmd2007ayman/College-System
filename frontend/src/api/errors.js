// يطلّع رسالة الخطأ من رد الباك.
// الباك أحياناً بيرجّع errors (422) وأحياناً message بس، فاعتمد على errors الأول.
export const getApiError = (err, fallback = 'حدث خطأ، حاول مرة أخرى') => {
  const data = err?.response?.data;
  if (data?.errors) {
    const all = Object.values(data.errors).flat().filter(Boolean);
    if (all.length) return all.join(' - ');
  }
  if (data?.message) return data.message;
  if (err?.request && !err?.response) return 'لا يمكن الاتصال بالخادم';
  return fallback;
};
