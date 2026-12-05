import { describe, expect, it } from 'vitest';
import { createSolved, isSolved, moveTile } from '../src/core/board';
import { shuffleByWalk, type Random } from '../src/core/shuffle';
import {
  PERMUTATION_COUNT,
  createSolver3,
  rank3,
  unrank3,
} from '../src/core/solver3';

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

const solver = createSolver3();

describe('rank3 / unrank3', () => {
  it('round-trips every permutation of the first few ranks', () => {
    for (let rank = 0; rank < 200; rank += 1) {
      expect(rank3(unrank3(rank))).toBe(rank);
    }
  });

  it('round-trips a random sample across the table', () => {
    const random = mulberry32(5);
    for (let i = 0; i < 50; i += 1) {
      const rank = Math.floor(random() * PERMUTATION_COUNT);
      expect(rank3(unrank3(rank))).toBe(rank);
    }
  });
});

describe('solver3', () => {
  it('reports distance 0 and no move for the solved board', () => {
    expect(solver.distance(createSolved(3))).toBe(0);
    expect(solver.bestMove(createSolved(3))).toBeNull();
    expect(solver.solution(createSolved(3))).toEqual([]);
  });

  it('reports distance 1 after a single move', () => {
    const board = moveTile(createSolved(3), 7)!;
    expect(solver.distance(board)).toBe(1);
    expect(solver.bestMove(board)).toBe(8);
    expect(solver.solution(board)).toEqual([8]);
  });

  it('returns -1 for an unsolvable board', () => {
    const board = [1, 2, 3, 4, 5, 6, 8, 7, 0];
    expect(solver.distance(board)).toBe(-1);
    expect(solver.bestMove(board)).toBeNull();
    expect(solver.solution(board)).toEqual([]);
  });

  it('solves random states with exactly the optimal number of moves', () => {
    const random = mulberry32(1234);
    for (let i = 0; i < 8; i += 1) {
      const board = shuffleByWalk(3, 80, random);
      const distance = solver.distance(board);
      const moves = solver.solution(board);

      expect(distance).toBeGreaterThan(0);
      expect(moves).toHaveLength(distance);

      let current = board;
      for (const tile of moves) {
        const next = moveTile(current, tile);
        expect(next).not.toBeNull();
        current = next!;
      }
      expect(isSolved(current)).toBe(true);
    }
  });
});
