import { blankIndex, createSolved, isSolved, moveTile, neighbors } from './board';
import type { Board, Size } from './types';

export type Random = () => number;

export const DEFAULT_SHUFFLE_STEPS: Record<Size, number> = { 3: 60, 4: 200 };

/** Counts pairs of numbered tiles that are in the wrong relative order. */
export function countInversions(board: Board): number {
  const tiles = board.filter((value) => value !== 0);
  let inversions = 0;
  for (let i = 0; i < tiles.length; i += 1) {
    for (let j = i + 1; j < tiles.length; j += 1) {
      if (tiles[i] > tiles[j]) inversions += 1;
    }
  }
  return inversions;
}

/**
 * A sliding puzzle is solvable when the inversion parity matches the parity of
 * the blank row. On an odd grid the blank row does not matter.
 */
export function isSolvable(board: Board): boolean {
  const size = Math.sqrt(board.length) as Size;
  const inversions = countInversions(board);
  if (size % 2 === 1) return inversions % 2 === 0;

  const blankRowFromBottom = size - Math.floor(blankIndex(board) / size);
  return (inversions + blankRowFromBottom) % 2 === 1;
}

/**
 * Produces a random, always-solvable board by taking a random walk from the
 * solved position. Avoiding an immediate backtrack keeps the walk productive.
 */
export function shuffleByWalk(
  size: Size,
  steps: number = DEFAULT_SHUFFLE_STEPS[size],
  random: Random = Math.random,
): Board {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    let board = createSolved(size);
    let previousBlank = -1;

    for (let step = 0; step < steps; step += 1) {
      const blank = blankIndex(board);
      const candidates = neighbors(blank, size).filter((index) => index !== previousBlank);
      const tile = candidates[Math.floor(random() * candidates.length)];
      previousBlank = blank;
      const next = moveTile(board, tile);
      if (!next) break;
      board = next;
    }

    if (!isSolved(board)) return board;
  }

  return createSolved(size);
}
