import type { KeyValueStorage } from './types';

class MemoryFallback implements KeyValueStorage {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

/** localStorage when available, otherwise an in-memory fallback for the session. */
export function getBrowserStorage(): KeyValueStorage {
  try {
    if (typeof window === 'undefined') return new MemoryFallback();
    const storage = window.localStorage;
    const probe = '__numslide_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return new MemoryFallback();
  }
}
