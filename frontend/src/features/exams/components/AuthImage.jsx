import React, { useEffect, useState } from 'react';
import api from '../../../api/axios';

// يحوّل الرابط الكامل لمسار نسبي لـ baseURL بتاع الـ axios (اللي غالباً بينتهي بـ /api)
const toApiPath = (src) => {
  try {
    const u = new URL(src, window.location.origin);
    return u.pathname.replace(/^\/api(?=\/)/, '') + u.search;
  } catch {
    return src;
  }
};

/** يعرض صورة محمية. blob/data بتتعرض مباشرة، وأي رابط تاني يتجاب بالتوكن. */
const AuthImage = ({ src, alt = '', ...props }) => {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (!src) { setUrl(null); return undefined; }
    if (src.startsWith('blob:') || src.startsWith('data:')) { setUrl(src); return undefined; }

    let cancelled = false;
    let objectUrl = null;
    api.get(toApiPath(src), { responseType: 'blob' })
      .then((r) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(r.data);
        setUrl(objectUrl);
      })
      .catch(() => { if (!cancelled) { setUrl(null); setFailed(true); } });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (failed) return <span className="text-muted small">تعذّر تحميل الصورة</span>;
  return url ? <img src={url} alt={alt} {...props} /> : null;
};

export default AuthImage;