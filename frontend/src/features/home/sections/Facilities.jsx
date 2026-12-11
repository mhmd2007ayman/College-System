import React from 'react';
import { FaHdd, FaRss, FaBatteryFull, FaWifi } from 'react-icons/fa';

const facilitiesData = [
  { icon: <FaHdd />, text: 'معمل CNC' },
  { icon: <FaRss />, text: 'PLC وتحكم' },
  { icon: <FaBatteryFull />, text: 'محطة شمسية' },
  { icon: <FaWifi />, text: 'شبكات' }
];

const Facilities = () => {
  return (
    <div className="container my-5">
      <h2 className="section-title text-center">معامل متطورة بواحة السيليكون</h2>
      <div className="row g-4 mt-4">
        {facilitiesData.map((item, index) => (
          <div className="col-md-3 col-6" key={index}>
            <div className="p-3 bg-white rounded-4 shadow-sm text-center">
              {item.icon} {item.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Facilities;