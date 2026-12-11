import React from 'react';

const Footer = () => {
  return (
    <footer className="footer-btu">
      <div className="container">
        <div className="row">
          <div className="col-md-5">
            <h4 style={{ color: 'white' }}>جامعة بني سويف التكنولوجية</h4>
            <p className="small opacity-75">
              واحة السيليكون – بني سويف الجديدة، مصر. جامعة حكومية أنشئت 2019
            </p>
          </div>
          <div className="col-md-2">
            <h6>البرامج</h6>
            <ul className="list-unstyled small">
              <li>ميكاترونكس</li>
              <li>تكنولوجيا المعلومات</li>
              <li>أوتوترونكس</li>
              <li>الطاقة المتجددة</li>
              <li>السكك الحديدية</li>
            </ul>
          </div>
          <div className="col-md-2">
            <h6>روابط</h6>
            <ul className="list-unstyled small">
              <li>الاعتماد الدولي</li>
              <li>الشراكة الكورية</li>
              <li>المعامل التكنولوجية</li>
            </ul>
          </div>
          <div className="col-md-3">
            <h6>تواصل</h6>
            <p className="small">
              info@btu.edu.eg<br />+20 82 123 4567
            </p>
          </div>
        </div>
        <hr className="opacity-25" />
        <div className="d-flex justify-content-between small">
          <span>© 2025 جامعة بني سويف التكنولوجية – جميع الحقوق محفوظة</span>
          <span>تصميم يعبر عن التميز التكنولوجي</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;