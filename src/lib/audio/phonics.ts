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

function key(char: string): string {
  // Lowercase and uppercase share one phoneme file.
  return char.toLowerCase();
}

export function preloadPhoneme(char: string): void {
  const k = key(char);
  if (cache.has(k)) return;
  const audio = new Audio(`/audio/phonics/${k}.mp3`);
  audio.preload = 'auto';
  cache.set(k, audio);
}

export function playPhoneme(char: string): void {
  if (!isSoundEnabled()) return;
  const k = key(char);
  preloadPhoneme(k);
  const audio = cache.get(k);
  if (!audio) return;
  audio.currentTime = 0;
  void audio.play().catch(() => {
    /* autoplay blocked; ignore */
  });
}

export function playCue(name: 'star' | 'tap' | 'again'): void {
  if (!isSoundEnabled()) return;
  const audio = new Audio(`/audio/cues/${name}.mp3`);
  void audio.play().catch(() => {});
}
