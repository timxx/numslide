import { describe, expect, it } from 'vitest';
import {
  COMPLETION_SCORE,
  MAX_SCORE,
  computeScore,
  stepPoints,
  timePoints,
} from '../src/core/scoring';

describe('timePoints', () => {
  it('awards the full time bonus at the start', () => {
    expect(timePoints(0, 90_000)).toBe(4);
  });

  it('scales down with the remaining time', () => {
    expect(timePoints(45_000, 90_000)).toBe(2);
    expect(timePoints(80_000, 90_000)).toBe(0);
  });

  it('never goes below zero', () => {
    expect(timePoints(90_000, 90_000)).toBe(0);
    expect(timePoints(120_000, 90_000)).toBe(0);
  });
});

describe('stepPoints', () => {
  it('uses the exact 3x3 optimum', () => {
    expect(stepPoints(3, 10, 10)).toBe(4);
    expect(stepPoints(3, 12, 10)).toBe(4);
    expect(stepPoints(3, 13, 10)).toBe(3);
    expect(stepPoints(3, 15, 10)).toBe(3);
    expect(stepPoints(3, 16, 10)).toBe(2);
    expect(stepPoints(3, 20, 10)).toBe(2);
    expect(stepPoints(3, 21, 10)).toBe(1);
  });

  it('falls back to a par when the optimum is unknown', () => {
    expect(stepPoints(3, 30, null)).toBe(4);
    expect(stepPoints(3, 40, null)).toBe(3);
  });

  it('uses the 4x4 par table', () => {
    expect(stepPoints(4, 80, null)).toBe(4);
    expect(stepPoints(4, 100, null)).toBe(3);
    expect(stepPoints(4, 150, null)).toBe(2);
    expect(stepPoints(4, 200, null)).toBe(1);
  });
});

describe('computeScore', () => {
  it('scores zero when the question was not completed', () => {
    expect(
      computeScore({ completed: false, size: 3, steps: 40, optimal: 20, elapsedMs: 95_000, limitMs: 90_000 }),
    ).toBe(0);
  });

  it('scores a perfect run at the maximum', () => {
    expect(
      computeScore({ completed: true, size: 3, steps: 20, optimal: 20, elapsedMs: 0, limitMs: 90_000 }),
    ).toBe(MAX_SCORE);
  });

  it('always includes the completion points', () => {
    expect(
      computeScore({ completed: true, size: 3, steps: 100, optimal: 20, elapsedMs: 90_000, limitMs: 90_000 }),
    ).toBe(COMPLETION_SCORE + 1);
  });

  it('never exceeds 20 points', () => {
    expect(
      computeScore({ completed: true, size: 4, steps: 1, optimal: null, elapsedMs: 0, limitMs: 300_000 }),
    ).toBe(MAX_SCORE);
  });
});
