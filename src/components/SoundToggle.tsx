'use client';

import { useEffect, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '@/lib/audio/phonics';

/**
 * Persistent, always-visible mute toggle (spec §15: "Every sound must be
 * mutable from a persistent, always-visible toggle"). Floats top-right.
 */
export function SoundToggle() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(isSoundEnabled());
  }, []);

  const toggle = () => {
    const next = !on;
    setSoundEnabled(next);
    setOn(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Sound on — tap to mute' : 'Sound off — tap to unmute'}
      className="fixed right-3 top-3 z-50 grid h-12 w-12 place-items-center rounded-full bg-[var(--surface)] text-2xl shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}
