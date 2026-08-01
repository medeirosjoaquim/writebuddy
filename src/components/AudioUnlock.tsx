'use client';

import { useEffect } from 'react';
import { playCue } from '@/lib/audio/phonics';

/**
 * Browsers block audio playback until a user gesture. On the very first
 * pointerdown anywhere in the app we play the (quiet) tap cue once to unlock
 * the audio path, so the phoneme can play on completion.
 */
export function AudioUnlock() {
  useEffect(() => {
    const unlock = () => {
      playCue('tap');
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
  return null;
}
