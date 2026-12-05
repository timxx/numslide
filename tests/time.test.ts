import { describe, expect, it } from 'vitest';
import { formatCountdown, formatDuration } from '../src/core/time';

describe('formatDuration', () => {
  it('formats whole seconds as mm:ss', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(61_000)).toBe('01:01');
    expect(formatDuration(3_600_000)).toBe('60:00');
  });

  it('rounds down partial seconds', () => {
    expect(formatDuration(999)).toBe('00:00');
    expect(formatDuration(89_999)).toBe('01:29');
  });

  it('clamps negative values', () => {
    expect(formatDuration(-5)).toBe('00:00');
  });
});

describe('formatCountdown', () => {
  it('rounds up so the clock starts at the limit', () => {
    expect(formatCountdown(90_000)).toBe('01:30');
    expect(formatCountdown(89_999)).toBe('01:30');
    expect(formatCountdown(0)).toBe('00:00');
  });

  it('clamps negative values', () => {
    expect(formatCountdown(-1)).toBe('00:00');
  });
});
