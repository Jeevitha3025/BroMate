import { createRoot } from 'react-dom/client';

import App from './App';

import './index.css';

async function prepare() {
  if (import.meta.env.VITE_DISABLE_MOCKS === 'true') return;
  const { worker } = await import('./mocks/browser');
  return worker.start({ onUnhandledRequest: 'bypass' });
}

prepare().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});