import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

/* ═══════════════════════════════════════════
   React Root + PWA Service Worker Registration
   ═══════════════════════════════════════════ */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => console.log('SW registered:', reg.scope))
      .catch((err) => console.warn('SW registration failed:', err));
  });
}
