import type { Size } from '../core/types';
import type { GameMode } from '../storage/records';

export type Screen = 'home' | 'play' | 'result' | 'records' | 'tutorial' | 'settings';

export interface Route {
  screen: Screen;
  mode: GameMode;
  size: Size;
}

const SCREENS = new Set<Screen>(['home', 'play', 'result', 'records', 'tutorial', 'settings']);

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const candidate = (pathPart || 'home') as Screen;
  const screen = SCREENS.has(candidate) ? candidate : 'home';

  const params = new URLSearchParams(queryPart ?? '');
  const mode: GameMode = params.get('mode') === 'practice' ? 'practice' : 'challenge';
  const size: Size = params.get('size') === '4' ? 4 : 3;

  return { screen, mode, size };
}

export function toHash(screen: Screen, options: { mode?: GameMode; size?: Size } = {}): string {
  if (screen === 'home') return '#/';
  if (screen === 'play') {
    const params = new URLSearchParams({
      mode: options.mode ?? 'challenge',
      size: String(options.size ?? 3),
    });
    return `#/play?${params.toString()}`;
  }
  return `#/${screen}`;
}
