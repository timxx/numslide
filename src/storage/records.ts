import type { Board, Size } from '../core/types';
import type { KeyValueStorage } from './types';

export type GameMode = 'challenge' | 'practice';

export interface QuestionRecord {
  size: Size;
  steps: number;
  elapsedMs: number;
  optimal: number | null;
  completed: boolean;
  score: number;
  /** Starting position, kept so a result can be replayed later. */
  board: Board;
  /** Tile indices that were moved, in order. */
  moves: number[];
}

export interface SessionRecord {
  id: string;
  playedAt: number;
  mode: GameMode;
  size: Size;
  score: number;
  totalSteps: number;
  totalMs: number;
  questions: QuestionRecord[];
}

export const SESSIONS_KEY = 'numslide:sessions:v1';
export const MAX_SESSIONS = 50;

function isSize(value: unknown): value is Size {
  return value === 3 || value === 4;
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isQuestion(value: unknown): value is QuestionRecord {
  if (!value || typeof value !== 'object') return false;
  const question = value as Record<string, unknown>;
  return (
    isSize(question.size) &&
    isNumber(question.steps) &&
    isNumber(question.elapsedMs) &&
    (question.optimal === null || isNumber(question.optimal)) &&
    typeof question.completed === 'boolean' &&
    isNumber(question.score) &&
    Array.isArray(question.board) &&
    Array.isArray(question.moves)
  );
}

function isSession(value: unknown): value is SessionRecord {
  if (!value || typeof value !== 'object') return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.id === 'string' &&
    isNumber(session.playedAt) &&
    (session.mode === 'challenge' || session.mode === 'practice') &&
    isSize(session.size) &&
    isNumber(session.score) &&
    isNumber(session.totalSteps) &&
    isNumber(session.totalMs) &&
    Array.isArray(session.questions) &&
    session.questions.every(isQuestion)
  );
}

export function loadSessions(storage: KeyValueStorage): SessionRecord[] {
  try {
    const raw = storage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSession).slice(0, MAX_SESSIONS);
  } catch {
    return [];
  }
}

export function saveSessions(storage: KeyValueStorage, sessions: SessionRecord[]): void {
  try {
    storage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, MAX_SESSIONS)));
  } catch {
    // Storage can be full or unavailable; the game must keep working.
  }
}

export function addSession(storage: KeyValueStorage, session: SessionRecord): SessionRecord[] {
  const next = [session, ...loadSessions(storage)].slice(0, MAX_SESSIONS);
  saveSessions(storage, next);
  return next;
}

export function clearSessions(storage: KeyValueStorage): void {
  try {
    storage.removeItem(SESSIONS_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

export function bestScore(sessions: readonly SessionRecord[], size: Size): number {
  let best = 0;
  for (const session of sessions) {
    if (session.mode === 'challenge' && session.size === size) {
      best = Math.max(best, session.score);
    }
  }
  return best;
}

export function bestTime(sessions: readonly SessionRecord[], size: Size): number | null {
  let best: number | null = null;
  for (const session of sessions) {
    if (session.size !== size) continue;
    if (session.questions.length === 0) continue;
    if (!session.questions.every((question) => question.completed)) continue;
    best = best === null ? session.totalMs : Math.min(best, session.totalMs);
  }
  return best;
}
