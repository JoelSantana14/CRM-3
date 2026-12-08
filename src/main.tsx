import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress Vite WebSocket closed without opened / HMR unhandled rejection errors in preview/sandbox
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  if (
    reason &&
    (String(reason).includes('WebSocket closed without opened') ||
     String(reason).includes('@vite/client') ||
     String(reason).includes('failed to connect to websocket'))
  ) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

