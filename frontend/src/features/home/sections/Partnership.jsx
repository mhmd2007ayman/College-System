import React from 'react';
import { FaFlag, FaStar } from 'react-icons/fa';

const Partnership = () => {
  return (
    <div className="container my-4">
      <div className="p-5 bg-white rounded-5 shadow-sm">
        <div className="row align-items-center">
          <div className="col-md-8">
            <span className="korea-badge">
              <FaFlag style={{ width: '18px' }} /> شراكة استراتيجية مع كوريا الجنوبية (كويكا)
            </span>
            <h3 className="mt-3 fw-bold" style={{ color: 'var(--btu-deep)' }}>
              الاعتماد الدولي ABEEK 2022–2028
            </h3>
            <p className="text-secondary fs-5">
              أول جامعة تكنولوجية في مصر والمنطقة تحصل على اعتماد ABEEK الكوري 
              لبرامج الميكاترونكس وتكنولوجيا المعلومات، ويأتي ذلك بتمويل كوري 
              يتجاوز 13 مليون دولار لدعم المعامل والمناهج.
            </p>
          </div>
          <div className="col-md-4 text-center">
            <FaStar style={{ width: '70px', height: '70px', color: 'var(--btu-gold)' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Partnership;