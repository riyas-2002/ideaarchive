import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.875rem',
            background: '#0d0d0d',
            color: '#fafaf8',
            borderRadius: '8px',
            padding: '10px 16px',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
