import type { Size } from './types';

export const MAX_SCORE = 20;
export const COMPLETION_SCORE = 12;
export const TIME_SCORE = 4;
export const STEP_SCORE = 4;

export interface ScoreInput {
  completed: boolean;
  size: Size;
  steps: number;
  /** Exact optimal move count when known (3x3); null otherwise. */
  optimal: number | null;
  elapsedMs: number;
  limitMs: number;
}

export function timePoints(elapsedMs: number, limitMs: number): number {
  if (limitMs <= 0) return 0;
  const remaining = Math.max(0, limitMs - Math.max(0, elapsedMs));
  return Math.min(TIME_SCORE, Math.max(0, Math.round((TIME_SCORE * remaining) / limitMs)));
}

export function stepPoints(size: Size, steps: number, optimal: number | null): number {
  if (size === 3) {
    const target = Math.max(1, optimal ?? 30);
    const ratio = steps / target;
    if (ratio <= 1.2) return 4;
    if (ratio <= 1.5) return 3;
    if (ratio <= 2) return 2;
    return 1;
  }

  if (steps <= 90) return 4;
  if (steps <= 120) return 3;
  if (steps <= 160) return 2;
  return 1;
}

export function computeScore(input: ScoreInput): number {
  if (!input.completed) return 0;
  const total =
    COMPLETION_SCORE +
    timePoints(input.elapsedMs, input.limitMs) +
    stepPoints(input.size, input.steps, input.optimal);
  return Math.min(MAX_SCORE, total);
}
