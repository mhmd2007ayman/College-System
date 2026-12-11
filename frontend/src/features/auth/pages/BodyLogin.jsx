

import React from 'react';
import Sign from '../modals/Sign.jsx';
import Login from '../modals/Login.jsx';
import '../../../styles/login.css';
import Verfication from '../modals/Verfication1.jsx';
import ForgotPassword from '../modals/ForgotPassword.jsx';
import ResetPassword from '../modals/ResetPassword.jsx';
import { PasswordProvider } from '../../../context/Password.js';
import { LoginByGoogleProvider } from '../../../context/LoginByGoogle.js';
import { SwitchContext } from '../../../context/SwitchBody.js';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
 
const BodyLogin = () => {
  return (
    <div className="login-page-wrapper">
      <div className="bodyLogin">
        <div className="containerBody">
          <div className="boxBody bg-light gap-2 login__content">
            <SwitchContext.Consumer>
              {({ login, register, forgotPassword, verfication, resetPassword }) => (
                <>
                  {/* ✅ Login مع دعم Google */}
                  <LoginByGoogleProvider>
                    <PasswordProvider>
                      <Login />
                    </PasswordProvider>
                  </LoginByGoogleProvider>
 
                  {/* ✅ Sign مع دعم Google */}
                  <LoginByGoogleProvider>
                    <PasswordProvider>
                      <Sign />
                    </PasswordProvider>
                  </LoginByGoogleProvider>
 
                  {/* ✅ التحقق من البريد */}
                  <Verfication />
 
                  {/* ✅ نسيت كلمة المرور */}
                  <PasswordProvider>
                    <ForgotPassword />
                  </PasswordProvider>
 
                  {/* ✅ إعادة تعيين كلمة المرور */}
                  <PasswordProvider>
                    <ResetPassword />
                  </PasswordProvider>
                </>
              )}
            </SwitchContext.Consumer>
          </div>
        </div>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </div>
  );
};
 
export default BodyLogin;