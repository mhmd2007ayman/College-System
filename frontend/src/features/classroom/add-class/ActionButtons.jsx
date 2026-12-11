import React from 'react';

function ActionButtons({ loading }) {
  return (
    <div className="d-flex gap-4 justify-content-center my-5">
      <button type="submit" className="btn-save btn-lg px-5" disabled={loading}>
        {loading ? 'جاري الإنشاء...' : '💾 إنشاء الفصل'}
      </button>
    </div>
  );
}

export default ActionButtons;