import { describe, expect, it } from 'vitest';
import { createSolved, isSolved } from '../src/core/board';
import {
  countInversions,
  isSolvable,
  shuffleByWalk,
  type Random,
} from '../src/core/shuffle';

/** Small deterministic PRNG so shuffles are reproducible in tests. */
function mulberry32(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('countInversions', () => {
  it('is zero for a solved board', () => {
    expect(countInversions(createSolved(3))).toBe(0);
    expect(countInversions(createSolved(4))).toBe(0);
  });

  it('counts pairs in the wrong order and ignores the blank', () => {
    expect(countInversions([2, 1, 3, 4, 5, 6, 7, 8, 0])).toBe(1);
    expect(countInversions([3, 2, 1, 4, 5, 6, 7, 8, 0])).toBe(3);
    expect(countInversions([1, 2, 3, 4, 5, 6, 7, 0, 8])).toBe(0);
  });
});

describe('isSolvable', () => {
  it('accepts the solved boards', () => {
    expect(isSolvable(createSolved(3))).toBe(true);
    expect(isSolvable(createSolved(4))).toBe(true);
  });

  it('rejects a 3x3 board with one swapped pair', () => {
    expect(isSolvable([1, 2, 3, 4, 5, 6, 8, 7, 0])).toBe(false);
  });

  it('accepts a legal 4x4 move that moves the blank up', () => {
    // 12 slides down; the blank ends on row 3, and 12 jumps three tiles.
    expect(isSolvable([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 13, 14, 15, 12])).toBe(true);
  });

  it('rejects a 4x4 board with one swapped pair', () => {
    const board = createSolved(4);
    [board[0], board[1]] = [board[1], board[0]];
    expect(isSolvable(board)).toBe(false);
  });
});

describe('shuffleByWalk', () => {
  it('returns a solvable, unsolved board with the same tiles', () => {
    const board = shuffleByWalk(3, 60, mulberry32(42));
    expect(board).toHaveLength(9);
    expect([...board].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(isSolved(board)).toBe(false);
    expect(isSolvable(board)).toBe(true);
  });

  it('is deterministic for a given RNG', () => {
    expect(shuffleByWalk(3, 60, mulberry32(7))).toEqual(shuffleByWalk(3, 60, mulberry32(7)));
  });

  it('works for the 4x4 board', () => {
    const board = shuffleByWalk(4, 200, mulberry32(99));
    expect(board).toHaveLength(16);
    expect(isSolved(board)).toBe(false);
    expect(isSolvable(board)).toBe(true);
  });

  it('never mutates the solved board source', () => {
    const solved = createSolved(3);
    shuffleByWalk(3, 60, mulberry32(1));
    expect(solved).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
  });
});
