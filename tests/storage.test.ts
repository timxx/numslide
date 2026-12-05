import { describe, expect, it } from 'vitest';
import {
  addSession,
  bestScore,
  bestTime,
  clearSessions,
  loadSessions,
  type SessionRecord,
} from '../src/storage/records';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from '../src/storage/settings';
import { MemoryStorage } from './memoryStorage';

function session(overrides: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: 's1',
    playedAt: 1_700_000_000_000,
    mode: 'challenge',
    size: 3,
    score: 80,
    totalSteps: 120,
    totalMs: 210_000,
    questions: [
      {
        size: 3,
        steps: 24,
        elapsedMs: 42_000,
        optimal: 20,
        completed: true,
        score: 18,
        board: [1, 2, 3, 4, 5, 6, 7, 0, 8],
        moves: [8],
      },
    ],
    ...overrides,
  };
}

describe('sessions', () => {
  it('returns an empty list from empty storage', () => {
    expect(loadSessions(new MemoryStorage())).toEqual([]);
  });

  it('adds sessions newest first and persists them', () => {
    const storage = new MemoryStorage();
    addSession(storage, session({ id: 'a' }));
    addSession(storage, session({ id: 'b', playedAt: 2 }));

    const loaded = loadSessions(storage);
    expect(loaded.map((item) => item.id)).toEqual(['b', 'a']);
  });

  it('caps history at 50 sessions', () => {
    const storage = new MemoryStorage();
    for (let i = 0; i < 55; i += 1) {
      addSession(storage, session({ id: `s${i}` }));
    }
    const loaded = loadSessions(storage);
    expect(loaded).toHaveLength(50);
    expect(loaded[0].id).toBe('s54');
  });

  it('recovers from corrupt JSON', () => {
    const storage = new MemoryStorage();
    storage.setItem('numslide:sessions:v1', '{oops');
    expect(loadSessions(storage)).toEqual([]);
  });

  it('drops entries that do not look like sessions', () => {
    const storage = new MemoryStorage();
    storage.setItem('numslide:sessions:v1', JSON.stringify([{ id: 'bad' }, session()]));
    expect(loadSessions(storage)).toHaveLength(1);
  });

  it('clears the history', () => {
    const storage = new MemoryStorage();
    addSession(storage, session());
    clearSessions(storage);
    expect(loadSessions(storage)).toEqual([]);
  });
});

describe('best results', () => {
  it('finds the best challenge score per size', () => {
    const sessions = [
      session({ id: 'a', score: 70 }),
      session({ id: 'b', score: 95 }),
      session({ id: 'c', score: 100, size: 4 }),
      session({ id: 'd', mode: 'practice', score: 0 }),
    ];
    expect(bestScore(sessions, 3)).toBe(95);
    expect(bestScore(sessions, 4)).toBe(100);
  });

  it('finds the fastest completed time per size', () => {
    const sessions = [
      session({ id: 'a', totalMs: 300_000 }),
      session({ id: 'b', totalMs: 200_000 }),
      session({ id: 'c', totalMs: 10, questions: [] }),
    ];
    expect(bestTime(sessions, 3)).toBe(200_000);
    expect(bestTime(sessions, 4)).toBeNull();
  });
});

describe('settings', () => {
  it('uses defaults when nothing is stored', () => {
    expect(loadSettings(new MemoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('round-trips saved settings', () => {
    const storage = new MemoryStorage();
    saveSettings(storage, {
      size: 4,
      limit3: 60,
      limit4: 240,
      sound: false,
      voice: false,
      pinyin: true,
    });
    expect(loadSettings(storage)).toEqual({
      size: 4,
      limit3: 60,
      limit4: 240,
      sound: false,
      voice: false,
      pinyin: true,
    });
  });

  it('ignores invalid stored values', () => {
    const storage = new MemoryStorage();
    storage.setItem(
      'numslide:settings:v1',
      JSON.stringify({ size: 9, limit3: -1, limit4: 'x', sound: 'yes' }),
    );
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
  });
});
