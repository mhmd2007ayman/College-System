import React from 'react';
import Hero from './sections/Hero';
import Programs from './sections/Programs';
import Partnership from './sections/Partnership';
import Facilities from './sections/Facilities';
import Admission from './sections/Admission';
import Footer from './sections/Footer';
import '../../styles/HomeCss/HomeCss.css';
import 'bootstrap/dist/css/bootstrap.min.css';

function Home() {
  return (
    <div className="home-page">   {/* 👈 الكلاس الفريد هنا */}
  
      <Hero />
      <Programs />
      <Partnership />
      <Facilities />
      <Admission />
      <Footer />
    </div>
  );
}

export default Home;