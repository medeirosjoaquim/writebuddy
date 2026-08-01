'use client';

import { useCallback, useEffect, useState } from 'react';
import { loadFontFromUrl, parseFont, type Font } from '@/lib/font/loadFont';
import {
  getActiveFontName,
  loadUploadedFont,
  setActiveFontName,
} from '@/lib/storage/fonts';

export type ActiveFontState = {
  font: Font | null;
  /** Name of the uploaded font in use, or null when the bundled font is active. */
  name: string | null;
  isBundled: boolean;
  loading: boolean;
  error: string | null;
  /** Switch to the bundled teaching font. */
  useBundled: () => Promise<void>;
  /** Switch to a previously-stored uploaded font by name. */
  useUploaded: (name: string) => Promise<void>;
  /** Re-evaluate the active font (e.g. after an upload). */
  refresh: () => void;
};

const BUNDLED_URL = '/fonts/school-print.ttf';

/**
 * Resolves the active font — either the bundled teaching font or a stored
 * upload — into a parsed opentype.js Font the trace page can use.
 */
export function useActiveFont(): ActiveFontState {
  const [font, setFont] = useState<Font | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const active = await getActiveFontName();
        if (active === null) {
          const f = await loadFontFromUrl(BUNDLED_URL);
          if (!cancelled) {
            setFont(f);
            setName(null);
          }
          return;
        }
        const buffer = await loadUploadedFont(active);
        if (!buffer) {
          // Stored name points at nothing — fall back to bundled.
          await setActiveFontName(null);
          const f = await loadFontFromUrl(BUNDLED_URL);
          if (!cancelled) {
            setFont(f);
            setName(null);
          }
          return;
        }
        const f = parseFont(buffer);
        if (!cancelled) {
          setFont(f);
          setName(active);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [nonce]);

  const useBundled = useCallback(async () => {
    await setActiveFontName(null);
    setNonce((n) => n + 1);
  }, []);

  const useUploaded = useCallback(async (n: string) => {
    await setActiveFontName(n);
    setNonce((n) => n + 1);
  }, []);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return {
    font,
    name,
    isBundled: name === null,
    loading,
    error,
    useBundled,
    useUploaded,
    refresh,
  };
}
