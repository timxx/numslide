import type { Size } from '../core/types';
import type { KeyValueStorage } from './types';

export interface Settings {
  /** Default board size on the home screen. */
  size: Size;
  /** Countdown for 3x3 questions, in seconds. */
  limit3: number;
  /** Countdown for 4x4 questions, in seconds. */
  limit4: number;
  sound: boolean;
  /** Read text aloud. */
  voice: boolean;
  /** Show pinyin above Chinese characters. */
  pinyin: boolean;
}

export const SETTINGS_KEY = 'numslide:settings:v1';

export const DEFAULT_SETTINGS: Settings = {
  size: 3,
  limit3: 90,
  limit4: 300,
  sound: true,
  voice: true,
  pinyin: true,
};

function intInRange(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  if (value < min || value > max) return fallback;
  return Math.round(value);
}

export function loadSettings(storage: KeyValueStorage): Settings {
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
    const value = parsed as Record<string, unknown>;

    return {
      size: value.size === 4 ? 4 : 3,
      limit3: intInRange(value.limit3, 30, 600, DEFAULT_SETTINGS.limit3),
      limit4: intInRange(value.limit4, 60, 900, DEFAULT_SETTINGS.limit4),
      sound: typeof value.sound === 'boolean' ? value.sound : DEFAULT_SETTINGS.sound,
      voice: typeof value.voice === 'boolean' ? value.voice : DEFAULT_SETTINGS.voice,
      pinyin: typeof value.pinyin === 'boolean' ? value.pinyin : DEFAULT_SETTINGS.pinyin,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage: KeyValueStorage, settings: Settings): void {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore unavailable storage.
  }
}
