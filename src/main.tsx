import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import 'katex/dist/katex.min.css';
import './index.css';

if (import.meta.env.PROD) {
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        void registration.update();
      }
    },
  });
} else if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  void navigator.serviceWorker
    .getRegistrations()
    .then(async (registrations) => {
      const unregistered = await Promise.all(
        registrations.map((registration) => registration.unregister())
      );
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
      if (
        (hadController || unregistered.some(Boolean)) &&
        !sessionStorage.getItem('3bt1_sw_dev_cleaned')
      ) {
        sessionStorage.setItem('3bt1_sw_dev_cleaned', '1');
        window.location.reload();
      }
    })
    .catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
