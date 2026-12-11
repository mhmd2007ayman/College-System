

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import reportWebVitals from './reportWebVitals';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { AuthProvider } from './context/AuthContextUser';  // ✅ تصدير مسمى
import { SwitchProvider } from './context/SwitchBody';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <SwitchProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </SwitchProvider>
);

reportWebVitals();