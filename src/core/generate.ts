import { boardKey } from './board';
import { shuffleByWalk, type Random } from './shuffle';
import { distance3, getSolver3Buckets, unrank3 } from './solver3';
import type { Board } from './types';

export type Band = readonly [number, number];

/** Five questions, easy to hard, expressed as optimal 3x3 move counts. */
export const EIGHT_PUZZLE_BANDS: readonly Band[] = [
  [4, 6],
  [8, 10],
  [12, 14],
  [16, 18],
  [20, 22],
];

/** Scramble steps for the 4x4 questions, easy to hard. */
export const FIFTEEN_SCRAMBLE_STEPS = [20, 50, 90, 140, 200] as const;

export const QUESTION_COUNT = 5;

export function bandForQuestion(index: number): Band {
  const clamped = Math.max(0, Math.min(index, EIGHT_PUZZLE_BANDS.length - 1));
  return EIGHT_PUZZLE_BANDS[clamped];
}

export function scrambleStepsForQuestion(index: number): number {
  const clamped = Math.max(0, Math.min(index, FIFTEEN_SCRAMBLE_STEPS.length - 1));
  return FIFTEEN_SCRAMBLE_STEPS[clamped];
}

export interface GeneratedPuzzle {
  board: Board;
  optimal: number | null;
}

/** Samples a 3x3 board uniformly from the requested optimal-distance band. */
export function generate3x3(
  questionIndex: number,
  random: Random = Math.random,
  exclude?: ReadonlySet<string>,
): GeneratedPuzzle {
  const [min, max] = bandForQuestion(questionIndex);
  const buckets = getSolver3Buckets();

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const distance = min + Math.floor(random() * (max - min + 1));
    const bucket = buckets[distance];
    if (!bucket || bucket.length === 0) continue;

    const board = unrank3(bucket[Math.floor(random() * bucket.length)]);
    if (!exclude?.has(boardKey(board))) {
      return { board, optimal: distance };
    }
  }

  const board = shuffleByWalk(3, 60, random);
  return { board, optimal: distance3(board) };
}

/** 4x4 boards come from a random walk; difficulty is the scramble length. */
export function generate4x4(questionIndex: number, random: Random = Math.random): GeneratedPuzzle {
  return {
    board: shuffleByWalk(4, scrambleStepsForQuestion(questionIndex), random),
    optimal: null,
  };
}
