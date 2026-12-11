import React from 'react';
import { FaMapPin, FaAward, FaBriefcase } from 'react-icons/fa';
import universityBg from '../../../assets/images/univertyBackground.png';

const Hero = () => {
  return (
    <section className="hero-btu">
      <div className="container hero-content">
        <div className="row align-items-center">
          <div className="col-lg-7">
            <div className="location-badge">
              <FaMapPin style={{ width: '18px' }} /> واحة السيليكون – بني سويف الجديدة
            </div>
            <h1 className="hero-title">
              أول جامعة تكنولوجية<br />بصعيد مصر <span className="gold-accent">BTU</span>
            </h1>
            <p className="hero-sub">
              جامعة حكومية متخصصة في التعليم التكنولوجي، تأسست 2019، تقدم برامج تفاعلية مع الصناعة وشراكة استراتيجية مع كوريا الجنوبية.
            </p>
            {/* تم إزالة الأزرار واستبدالها بعرض إنجازات فقط */}
            <div className="concept-strip mt-5">
              <span className="concept-item">
                <FaAward /> معتمدة ABEEK 2022-2028
              </span>
              <span className="concept-item">
                <FaBriefcase /> شراكة كويكا
              </span>
              <span className="concept-item">
                🎓 8 برامج تكنولوجية
              </span>
            </div>
          </div>
          <div className="col-lg-5">
            <div style={{ 
              background: 'rgba(255,255,255,0.35)', 
              borderRadius: '50px', 
              padding: '1.5rem', 
              backdropFilter: 'blur(4px)' 
            }}>
              <img 
                src={universityBg} 
                className="img-fluid" 
                style={{ borderRadius: '30px' }} 
                alt="الكليات" 
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;