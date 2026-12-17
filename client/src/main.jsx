import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4200,
            style: {
              background: 'rgba(11,15,29,.94)',
              color: '#e4e4e7',
              border: '1px solid rgba(255,255,255,.1)',
              borderRadius: '14px',
              padding: '12px 16px',
              fontSize: '13px',
              boxShadow: '0 24px 60px -24px rgba(0,0,0,.9)',
              backdropFilter: 'blur(16px)',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#04050c' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#04050c' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
