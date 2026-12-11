

import { createContext, useState } from "react";
 
export const SwitchContext = createContext();
 
export function SwitchProvider({ children }) {
  const [register, setRegister] = useState('hide-right');
  const [login, setLogin] = useState('show');
  const [verfication, setVerfication] = useState('hide-right2');
  const [forgotPassword, setForgotPassword] = useState('hide-right2');
  const [resetPassword, setResetPassword] = useState('hide-right2');
 
  function Regester() {
    setRegister('show');
    setLogin('tran-sign2');
    setVerfication('hide-right2');
    setForgotPassword('hide-right2');
    setResetPassword('hide-right2');
  }
 
  function Login() {
    setLogin('show');
    setRegister('hide-right');
    setVerfication('hide-right2');
    setForgotPassword('hide-right2');
    setResetPassword('hide-right2');
  }
 
  function verficationLogin() {
    setVerfication('show');
    setLogin('tran-sign2');
    setRegister('hide-right');
    setForgotPassword('hide-right2');
    setResetPassword('hide-right2');
  }
 
  function verficationSign() {
    setVerfication('show');
    setRegister('tran-sign2');
    setLogin('hide-right');
    setForgotPassword('hide-right2');
    setResetPassword('hide-right2');
  }
 
  function ForgotPassword() {
    setForgotPassword('show');
    setLogin('tran-sign2');
    setRegister('hide-right');
    setVerfication('hide-right2');
    setResetPassword('hide-right2');
  }
 
  function showResetPassword() {
    setResetPassword('show');
    setForgotPassword('tran-sign2');
    setLogin('hide-right');
    setRegister('hide-right');
    setVerfication('hide-right2');
  }
 
  function backToLogin() {
    Login();
  }
 
  return (
    <SwitchContext.Provider value={{
      register, login, verfication, forgotPassword, resetPassword,
      Login, Regester, verficationLogin, verficationSign,
      ForgotPassword, showResetPassword, backToLogin
    }}>
      {children}
    </SwitchContext.Provider>
  );
}

