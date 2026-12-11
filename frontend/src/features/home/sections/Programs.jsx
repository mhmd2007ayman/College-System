import React from 'react';
import { 
  FaMicrochip, FaDesktop, FaTruck, FaSun,
  FaChartBar, FaCreditCard, FaThermometer, FaBox 
} from 'react-icons/fa';

const programsData = [
  { icon: <FaMicrochip />, name: 'ميكاترونكس', desc: 'تصميم أنظمة ميكانيكية، إلكترونيات، برمجة، روبوتات، PLC، تحكم رقمي.', tag: 'معامل CNC - هيدروليك' },
  { icon: <FaDesktop />, name: 'تكنولوجيا المعلومات', desc: 'برمجة، شبكات، أمن سيبراني، ذكاء اصطناعي، تطبيقات حاسوب.', tag: 'معامل برمجيات - شبكات' },
  { icon: <FaTruck />, name: 'أوتوترونكس', desc: 'تكنولوجيا السيارات التقليدية والكهربائية والهجينة، إلكترونيات السيارات.', tag: 'محركات - نقل قدرة' },
  { icon: <FaSun />, name: 'الطاقة الجديدة', desc: 'طاقة شمسية، رياح، كهرومائية، شبكات ذكية، محطات طاقة.', tag: 'محطة شمسية - معمل طاقة' },
  { icon: <FaChartBar />, name: 'تكنولوجيا السكك الحديدية', desc: 'أنظمة تحكم آلي، إشارات، جر كهربائي، صيانة عربات. (بدعم كوري)', tag: 'ERTMS - سلامة' },
  { icon: <FaCreditCard />, name: 'تسويق مالي وتأمين', desc: 'تسويق الخدمات المالية، تأمين، بنوك، بالتعاون مع مصر للتأمين', tag: 'معامل تطبيقات' },
  { icon: <FaThermometer />, name: 'تبريد وتكييف', desc: 'أنظمة التبريد، التكييف المركزي، صيانة وحدات، كفاءة طاقة.', tag: 'معمل تبريد' },
  { icon: <FaBox />, name: 'تكنولوجيا التصنيع', desc: 'تصنيع متقدم، مواد ذكية، إنتاج بمساعدة الحاسب.', tag: 'معمل تصنيع' }
];

const Programs = () => {
  return (
    <div className="container my-5 pt-4">
      <div className="text-center">
        <h2 className="section-title">البرامج التكنولوجية المتطورة</h2>
        <div className="section-sub">ثمانية برامج متخصصة تقدمها الكلية المصرية الكورية لتكنولوجيا الصناعة والطاقة</div>
      </div>
      <div className="row g-4 mt-2">
        {programsData.map((program, index) => (
          <div className="col-lg-3 col-md-6" key={index}>
            <div className="program-card">
              <div className="program-icon">{program.icon}</div>
              <h3 className="program-name">{program.name}</h3>
              <p className="program-desc">{program.desc}</p>
              <span className="program-tag">{program.tag}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Programs;