import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, MemoryRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './context/AppContext';
import { SettingsProvider } from './context/SettingsContext';
import './styles/global.css';

// HashRouter works on any static host (Vercel, Netlify, a USB stick) with no server setup.
// The private preview build uses MemoryRouter (set VITE_ROUTER=memory).
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : HashRouter;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <SettingsProvider>
        <AppProvider>
          <App />
        </AppProvider>
      </SettingsProvider>
    </Router>
  </React.StrictMode>
);
