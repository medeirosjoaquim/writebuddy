import { del, get, keys, set } from 'idb-keyval';

/**
 * Uploaded fonts live in the same IndexedDB store as progress. Each font's
 * raw bytes are kept under `font:{name}`; a small index of metadata is kept
 * under `fontIndex` so we can list them without scanning every key.
 *
 * The active font is `null` (meaning the bundled teaching font) or an
 * uploaded font's name.
 */

export type StoredFont = { name: string; addedAt: number };

const INDEX_KEY = 'fontIndex';
const ACTIVE_FONT_KEY = 'activeFontName';
const bufferKey = (name: string) => `font:${name}`;

export async function listUploadedFonts(): Promise<StoredFont[]> {
  return (await get<StoredFont[]>(INDEX_KEY)) ?? [];
}

export async function saveUploadedFont(name: string, buffer: ArrayBuffer): Promise<void> {
  await set(bufferKey(name), buffer);
  const list = await listUploadedFonts();
  if (!list.some((f) => f.name === name)) {
    list.push({ name, addedAt: Date.now() });
    await set(INDEX_KEY, list);
  }
}

export async function loadUploadedFont(name: string): Promise<ArrayBuffer | undefined> {
  return await get<ArrayBuffer>(bufferKey(name));
}

export async function deleteUploadedFont(name: string): Promise<void> {
  await del(bufferKey(name));
  const list = (await listUploadedFonts()).filter((f) => f.name !== name);
  await set(INDEX_KEY, list);
  if ((await getActiveFontName()) === name) await setActiveFontName(null);
}

/** Diagnostic: show every key in the default store (handy when debugging). */
export async function allStoreKeys(): Promise<IDBValidKey[]> {
  return await keys();
}

export async function getActiveFontName(): Promise<string | null> {
  return (await get<string | null>(ACTIVE_FONT_KEY)) ?? null;
}

export async function setActiveFontName(name: string | null): Promise<void> {
  await set(ACTIVE_FONT_KEY, name);
}
