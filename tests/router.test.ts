import { describe, expect, it } from 'vitest';
import { parseHash, toHash } from '../src/app/router';

describe('parseHash', () => {
  it('falls back to the home screen', () => {
    expect(parseHash('')).toEqual({ screen: 'home', mode: 'challenge', size: 3 });
    expect(parseHash('#/')).toEqual({ screen: 'home', mode: 'challenge', size: 3 });
  });

  it('reads play parameters', () => {
    expect(parseHash('#/play?mode=practice&size=4')).toEqual({
      screen: 'play',
      mode: 'practice',
      size: 4,
    });
  });

  it('uses safe defaults for invalid parameters', () => {
    expect(parseHash('#/play?mode=cheat&size=9')).toEqual({
      screen: 'play',
      mode: 'challenge',
      size: 3,
    });
  });

  it('reads the other screens', () => {
    expect(parseHash('#/records').screen).toBe('records');
    expect(parseHash('#/tutorial').screen).toBe('tutorial');
    expect(parseHash('#/settings').screen).toBe('settings');
  });

  it('sends unknown hashes home', () => {
    expect(parseHash('#/nope').screen).toBe('home');
  });
});

describe('toHash', () => {
  it('builds the home hash', () => {
    expect(toHash('home')).toBe('#/');
  });

  it('builds play hashes with defaults and options', () => {
    expect(toHash('play')).toBe('#/play?mode=challenge&size=3');
    expect(toHash('play', { mode: 'practice', size: 4 })).toBe('#/play?mode=practice&size=4');
  });

  it('builds plain screen hashes', () => {
    expect(toHash('records')).toBe('#/records');
    expect(toHash('result')).toBe('#/result');
  });

  it('round-trips play routes', () => {
    expect(parseHash(toHash('play', { mode: 'practice', size: 4 }))).toEqual({
      screen: 'play',
      mode: 'practice',
      size: 4,
    });
  });
});
