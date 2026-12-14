/**
 * localStorage wrapper that never throws. Falls back to memory when storage
 * is unavailable (private mode, sandboxed iframes, quota errors).
 */
const memory = new Map<string, string>();

function backend(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__fw_probe__';
    s.setItem(probe, probe);
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

let cached: Storage | null | undefined;
function store(): Storage | null {
  if (cached === undefined) cached = backend();
  return cached;
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const s = store();
    // Memory is only the fallback when real storage is unavailable.
    const raw = s ? s.getItem(key) : (memory.get(key) ?? null);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  const s = store();
  if (!s) {
    memory.set(key, raw);
    return;
  }
  try {
    s.setItem(key, raw);
  } catch {
    // Quota exceeded: switch to memory for the rest of the session.
    cached = null;
    memory.set(key, raw);
  }
}

export function removeKey(key: string): void {
  memory.delete(key);
  try {
    store()?.removeItem(key);
  } catch {
    /* ignore */
  }
}
