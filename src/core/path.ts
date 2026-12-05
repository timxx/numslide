import { blankIndex, boardKey, isGoalReached, moveTile, neighbors, sizeOf } from './board';
import type { Board, GoalMap } from './types';

const NO_LOCKS: ReadonlySet<number> = new Set();

interface ParentEntry {
  key: string;
  tile: number;
}

/**
 * Breadth-first search over board states. Returns the tile indices to move,
 * in order, or null when the goal cannot be reached under the current locks.
 */
export function findPath(
  board: Board,
  goal: GoalMap,
  locked: ReadonlySet<number> = NO_LOCKS,
): number[] | null {
  if (isGoalReached(board, goal)) return [];

  const size = sizeOf(board);
  const parents = new Map<string, ParentEntry | null>();
  const startKey = boardKey(board);
  parents.set(startKey, null);

  const queue: Board[] = [board];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head];
    head += 1;
    const currentKey = boardKey(current);
    const blank = blankIndex(current);

    for (const index of neighbors(blank, size)) {
      if (locked.has(index)) continue;
      const next = moveTile(current, index);
      if (next === null) continue;

      const key = boardKey(next);
      if (parents.has(key)) continue;

      parents.set(key, { key: currentKey, tile: index });

      if (isGoalReached(next, goal)) {
        const path: number[] = [];
        let cursor: string | null = key;
        while (cursor !== null) {
          const entry = parents.get(cursor);
          if (!entry) break;
          path.push(entry.tile);
          cursor = entry.key;
        }
        return path.reverse();
      }

      queue.push(next);
    }
  }

  return null;
}

/** First move of a shortest path, or null when solved/unreachable. */
export function nextMove(
  board: Board,
  goal: GoalMap,
  locked: ReadonlySet<number> = NO_LOCKS,
): number | null {
  const path = findPath(board, goal, locked);
  if (path === null || path.length === 0) return null;
  return path[0];
}
