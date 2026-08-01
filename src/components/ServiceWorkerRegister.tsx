'use client';

import { useEffect } from 'react';

/**
 * Registers the offline service worker. The SW uses a network-first strategy
 * for navigations (so HMR keeps working in dev) and cache-first for assets.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const register = () =>
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* offline support is best-effort */
      });
    // Register once the page is interactive.
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);
  return null;
}
