/** Guest saves and the compare tray live in this browser; saves merge into the account after sign-in. */
export const COMPARE_MAX = 3;
const SAVED_KEY = 'res360.saved';
const COMPARE_KEY = 'res360.compare';
const EVENT = 'res360-saved-change';
const ID = /^[0-9a-f-]{36}$/i;

export function cleanIds(value: unknown, max = 200): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((v): v is string => typeof v === 'string' && ID.test(v)))].slice(0, max);
}

/** Adds or removes an id; refuses a fourth residence instead of dropping one silently. */
export function toggleCompare(list: string[], id: string, max = COMPARE_MAX): { list: string[]; error?: string } {
  if (list.includes(id)) return { list: list.filter((x) => x !== id) };
  if (list.length >= max) return { list, error: `You can compare up to ${max} residences. Remove one first.` };
  return { list: [...list, id] };
}

/** Guest saves the account does not have yet. */
export function savesToSync(local: string[], remote: string[]): string[] {
  const have = new Set(remote);
  return local.filter((id) => !have.has(id));
}

function read(key: string, max?: number): string[] {
  if (typeof window === 'undefined') return [];
  try { return cleanIds(JSON.parse(window.localStorage.getItem(key) ?? '[]'), max); } catch { return []; }
}
function write(key: string, ids: string[]) {
  window.localStorage.setItem(key, JSON.stringify(ids));
  window.dispatchEvent(new Event(EVENT));
}

export const localSaved = () => read(SAVED_KEY);
export const setLocalSaved = (ids: string[]) => write(SAVED_KEY, ids);
export const compareList = () => read(COMPARE_KEY, COMPARE_MAX);
export const setCompareList = (ids: string[]) => write(COMPARE_KEY, ids);
export function onSavedChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
}
