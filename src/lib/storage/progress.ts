import { get, set } from 'idb-keyval';
import { MASTERY_ACCURACY, MASTERY_STREAK } from '@/lib/constants';

export type LetterAttempt = {
  char: string;
  at: number;
  accuracy: number;
  completed: boolean;
  restarts: number;
  durationMs: number;
};

export type Profile = {
  id: string;
  name: string;
  /** Emoji or color chosen by the child, since they may not read yet. */
  avatar: string;
  attempts: LetterAttempt[];
};

const PROFILES_KEY = 'profiles';
const ACTIVE_KEY = 'activeProfileId';

export async function loadProfiles(): Promise<Profile[]> {
  return (await get<Profile[]>(PROFILES_KEY)) ?? [];
}

export async function saveProfiles(profiles: Profile[]): Promise<void> {
  await set(PROFILES_KEY, profiles);
}

export async function getActiveProfileId(): Promise<string | null> {
  return (await get<string>(ACTIVE_KEY)) ?? null;
}

export async function setActiveProfileId(id: string): Promise<void> {
  await set(ACTIVE_KEY, id);
}

const DEFAULT_PROFILE: Profile = {
  id: 'default',
  name: 'Me',
  avatar: '🦊',
  attempts: [],
};

/**
 * Phase 2 ships a single implicit profile. On first run we create it and mark
 * it active so that every attempt is recorded against something.
 */
export async function ensureDefaultProfile(): Promise<Profile> {
  let profiles = await loadProfiles();
  if (profiles.length === 0) {
    profiles = [DEFAULT_PROFILE];
    await saveProfiles(profiles);
  }
  let activeId = await getActiveProfileId();
  if (!activeId || !profiles.some((p) => p.id === activeId)) {
    activeId = profiles[0].id;
    await setActiveProfileId(activeId);
  }
  return profiles.find((p) => p.id === activeId) ?? profiles[0];
}

export async function recordAttempt(attempt: LetterAttempt): Promise<void> {
  await ensureDefaultProfile();
  const activeId = (await getActiveProfileId()) ?? 'default';
  const profiles = await loadProfiles();
  const profile = profiles.find((p) => p.id === activeId);
  if (!profile) return;
  profile.attempts.push(attempt);
  // Keep storage bounded.
  if (profile.attempts.length > 5000)
    profile.attempts.splice(0, profile.attempts.length - 5000);
  await saveProfiles(profiles);
}

export function isMastered(profile: Profile, char: string): boolean {
  const recent = profile.attempts.filter((a) => a.char === char).slice(-MASTERY_STREAK);
  return (
    recent.length === MASTERY_STREAK &&
    recent.every((a) => a.completed && a.accuracy >= MASTERY_ACCURACY)
  );
}

export function practiceCount(profile: Profile, char: string): number {
  return profile.attempts.filter((a) => a.char === char).length;
}
