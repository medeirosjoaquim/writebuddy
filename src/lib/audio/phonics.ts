import type { Locale } from '@/lib/i18n/messages';

const cache = new Map<string, HTMLAudioElement>();

const SOUND_KEY = 'writebuddy.soundEnabled';

/** Whether sound output is allowed (persistent, default on). */
export function isSoundEnabled(): boolean {
  if (typeof localStorage === 'undefined') return true;
  return localStorage.getItem(SOUND_KEY) !== 'off';
}

export function setSoundEnabled(on: boolean): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
}

// Phonemes are locale-keyed (pt-BR pronunciation differs from English). The
// provider updates this on mount and whenever the language changes.
let phonemeLocale: Locale = 'en';

export function setPhonemeLocale(locale: Locale): void {
  phonemeLocale = locale;
}

function phonemeUrl(char: string): string {
  // Lowercase and uppercase share one phoneme file, within the locale folder.
  // Locale is lowercased for the URL (folders are lowercase; matches SW precache).
  return `/audio/phonics/${phonemeLocale.toLowerCase()}/${char.toLowerCase()}.mp3`;
}

export function preloadPhoneme(char: string): void {
  const url = phonemeUrl(char);
  if (cache.has(url)) return;
  const audio = new Audio(url);
  audio.preload = 'auto';
  cache.set(url, audio);
}

export function playPhoneme(char: string): void {
  if (!isSoundEnabled()) return;
  preloadPhoneme(char);
  const audio = cache.get(phonemeUrl(char));
  if (!audio) return;
  audio.currentTime = 0;
  void audio.play().catch(() => {
    /* autoplay blocked; ignore */
  });
}

export function playCue(name: 'star' | 'tap' | 'again'): void {
  if (!isSoundEnabled()) return;
  // Cues are language-neutral.
  const audio = new Audio(`/audio/cues/${name}.mp3`);
  void audio.play().catch(() => {});
}
