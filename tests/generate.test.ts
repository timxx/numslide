import { describe, expect, it } from 'vitest';
import { boardKey, isSolved } from '../src/core/board';
import {
  EIGHT_PUZZLE_BANDS,
  QUESTION_COUNT,
  bandForQuestion,
  generate3x3,
  generate4x4,
  scrambleStepsForQuestion,
} from '../src/core/generate';
import { isSolvable, type Random } from '../src/core/shuffle';
import { distance3 } from '../src/core/solver3';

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

describe('bandForQuestion', () => {
  it('walks through the five bands in order', () => {
    expect(QUESTION_COUNT).toBe(5);
    expect(EIGHT_PUZZLE_BANDS).toHaveLength(5);
    expect(bandForQuestion(0)).toEqual([4, 6]);
    expect(bandForQuestion(4)).toEqual([20, 22]);
  });

  it('clamps out-of-range indices', () => {
    expect(bandForQuestion(-3)).toEqual([4, 6]);
    expect(bandForQuestion(99)).toEqual([20, 22]);
  });

  it('maps scramble steps for the 4x4 questions', () => {
    expect(scrambleStepsForQuestion(0)).toBe(20);
    expect(scrambleStepsForQuestion(4)).toBe(200);
    expect(scrambleStepsForQuestion(7)).toBe(200);
  });
});

describe('generate3x3', () => {
  it('generates a solvable board inside the band optimum', () => {
    const random = mulberry32(2024);
    for (let question = 0; question < QUESTION_COUNT; question += 1) {
      const { board, optimal } = generate3x3(question, random);
      const [min, max] = bandForQuestion(question);

      expect(board).toHaveLength(9);
      expect(isSolved(board)).toBe(false);
      expect(isSolvable(board)).toBe(true);
      expect(optimal).toBeGreaterThanOrEqual(min);
      expect(optimal).toBeLessThanOrEqual(max);
      expect(distance3(board)).toBe(optimal);
    }
  });

  it('avoids boards in the exclusion set', () => {
    const random = mulberry32(11);
    const first = generate3x3(0, random);
    const excluded = new Set([boardKey(first.board)]);
    const second = generate3x3(0, random, excluded);

    expect(boardKey(second.board)).not.toBe(boardKey(first.board));
  });
});

describe('generate4x4', () => {
  it('generates a solvable, unsolved 4x4 board', () => {
    const random = mulberry32(77);
    for (let question = 0; question < QUESTION_COUNT; question += 1) {
      const { board, optimal } = generate4x4(question, random);
      expect(board).toHaveLength(16);
      expect(isSolved(board)).toBe(false);
      expect(isSolvable(board)).toBe(true);
      expect(optimal).toBeNull();
    }
  });
});
