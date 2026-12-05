import { describe, expect, it } from 'vitest';
import { createSolved, isGoalReached, moveTile } from '../src/core/board';
import { findPath, nextMove } from '../src/core/path';
import type { GoalMap } from '../src/core/types';

const SOLVED_3 = createSolved(3);

/** Cell index -> tile value. */
const SOLVED_GOAL: GoalMap = {
  0: 1,
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 6,
  6: 7,
  7: 8,
};

describe('findPath', () => {
  it('returns an empty path when the goal is already reached', () => {
    expect(findPath(SOLVED_3, SOLVED_GOAL)).toEqual([]);
  });

  it('finds the one move that restores a solved board', () => {
    const start = moveTile(SOLVED_3, 7);
    expect(start).not.toBeNull();
    expect(findPath(start as number[], SOLVED_GOAL)).toEqual([8]);
  });

  it('applies every returned move legally and reaches the goal', () => {
    const start = [2, 3, 0, 1, 4, 5, 6, 7, 8];
    const goal: GoalMap = { 0: 1, 1: 2, 2: 3 };
    const path = findPath(start, goal);
    expect(path).not.toBeNull();

    let board = start;
    for (const tileIndex of path as number[]) {
      const next = moveTile(board, tileIndex);
      expect(next).not.toBeNull();
      board = next as number[];
    }
    expect(isGoalReached(board, goal)).toBe(true);
  });

  it('returns null when a locked tile blocks the only route', () => {
    const start = moveTile(SOLVED_3, 7) as number[];
    expect(findPath(start, SOLVED_GOAL, new Set([8]))).toBeNull();
  });

  it('respects locked tiles while still solving the rest', () => {
    const start = [1, 0, 3, 4, 2, 5, 6, 7, 8];
    const goal: GoalMap = { 0: 1, 1: 2 };
    const path = findPath(start, goal, new Set([0]));
    expect(path).not.toBeNull();

    let board = start;
    for (const tileIndex of path as number[]) {
      expect(tileIndex).not.toBe(0);
      board = moveTile(board, tileIndex) as number[];
    }
    expect(isGoalReached(board, goal)).toBe(true);
  });
});

describe('nextMove', () => {
  it('returns the first move on a shortest path', () => {
    const start = moveTile(SOLVED_3, 7) as number[];
    expect(nextMove(start, SOLVED_GOAL)).toBe(8);
  });

  it('returns null when the goal is already reached', () => {
    expect(nextMove(SOLVED_3, SOLVED_GOAL)).toBeNull();
  });
});
