import React from 'react';

const Admission = () => {
  return (
    <div className="container my-4">
      <div className="p-4" style={{ background: '#e2ecf5', borderRadius: '70px 20px 70px 20px' }}>
        <div className="row align-items-center">
          <div className="col-md-9">
            <h4>
              📢 قبول الطلاب الحاصلين على الثانوية العامة، الثانوي الفني، 
              الدبلومات الفنية، والمعاهد
            </h4>
            <p className="mt-2 text-muted">للاستفسار عن شروط القبول يرجى زيارة عمادة شؤون الطلاب بالحرم الجامعي.</p>
          </div>
          <div className="col-md-3 text-md-end">
            <span className="badge bg-secondary px-3 py-2">📅 التقديم سنويًا يوليو – سبتمبر</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admission;