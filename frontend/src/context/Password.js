

import React, { createContext, useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export const PasswordContext = createContext();

export const PasswordProvider = ({ children }) => {
  const [showPass, setShowPass] = useState(false);

  const showHiddenPass = () => {
    setShowPass((prev) => !prev);
  };

  const passwords = showPass ? 'text' : 'password';
  const eye = showPass ? <FaEyeSlash /> : <FaEye />;

  return (
    <PasswordContext.Provider value={{ showHiddenPass, eye, passwords, showPass }}>
      {children}
    </PasswordContext.Provider>
  );
};