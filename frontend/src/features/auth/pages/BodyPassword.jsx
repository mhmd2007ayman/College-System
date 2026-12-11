import React from 'react';
import '../../../styles/login.css';
import { PasswordProvider } from '../../../context/Password.js';
import SetPassword from '../modals/SetPassword.jsx';

const BodyPassword = () => {
  return (
    <div className="login-page-wrapper">   {/* 👈 الكلاس الفريد */}
      <div className='bodyLogin'>
        <div className='containerBody'>
          <div className='boxBody bg-light gap-2 login__content'>
            <PasswordProvider>
              <SetPassword />
            </PasswordProvider>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BodyPassword;