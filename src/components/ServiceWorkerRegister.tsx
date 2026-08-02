'use client';

import { useEffect } from 'react';

/**
 * Registers the offline service worker in production only.
 *
 * The SW caches assets (including JS bundles) cache-first. In dev that serves
 * stale bundles and fights HMR — old code shows up and the page can hang while
 * a cached chunk is mismatched against a fresh HTML shell — so the SW must
 * never run there. In dev we also unregister any worker left over from a prior
 * production visit, so a stale cache can't keep serving old bundles.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => {
          /* best-effort */
        });
      return;
    }

    const register = () =>
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* offline support is best-effort */
      });
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);
  return null;
}
