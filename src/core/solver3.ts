import { blankIndex, createSolved, neighbors } from './board';
import type { Board } from './types';

export const PERMUTATION_COUNT = 362880;
const UNSOLVABLE = 255;
const FACTORIALS = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];

/** Lehmer rank of a 3x3 permutation in [0, 362880). */
export function rank3(board: Board): number {
  let rank = 0;
  for (let i = 0; i < 9; i += 1) {
    let smaller = 0;
    for (let j = i + 1; j < 9; j += 1) {
      if (board[j] < board[i]) smaller += 1;
    }
    rank += smaller * FACTORIALS[8 - i];
  }
  return rank;
}

/** Inverse of {@link rank3}. */
export function unrank3(rank: number): Board {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const board: Board = [];
  for (let i = 0; i < 9; i += 1) {
    const factorial = FACTORIALS[8 - i];
    const index = Math.floor(rank / factorial);
    rank %= factorial;
    board.push(digits.splice(index, 1)[0]);
  }
  return board;
}

let distanceTable: Uint8Array | null = null;
let distanceBuckets: number[][] | null = null;

/**
 * Breadth-first search from the solved board over all 9! permutations.
 * Unreachable (odd parity) states keep the UNSOLVABLE sentinel.
 */
export function ensureSolver3Table(): Uint8Array {
  if (distanceTable) return distanceTable;

  const table = new Uint8Array(PERMUTATION_COUNT).fill(UNSOLVABLE);
  const startRank = rank3(createSolved(3));
  const buckets: number[][] = [[startRank]];
  table[startRank] = 0;

  let frontier = [startRank];
  let depth = 0;

  while (frontier.length > 0) {
    depth += 1;
    const next: number[] = [];

    for (const rank of frontier) {
      const board = unrank3(rank);
      const blank = blankIndex(board);

      for (const index of neighbors(blank, 3)) {
        const moved = board.slice();
        moved[blank] = moved[index];
        moved[index] = 0;

        const movedRank = rank3(moved);
        if (table[movedRank] === UNSOLVABLE) {
          table[movedRank] = depth;
          (buckets[depth] ??= []).push(movedRank);
          next.push(movedRank);
        }
      }
    }

    frontier = next;
  }

  distanceTable = table;
  distanceBuckets = buckets;
  return table;
}

/** Ranks grouped by optimal distance, for difficulty-controlled generation. */
export function getSolver3Buckets(): number[][] {
  ensureSolver3Table();
  return distanceBuckets!;
}

/** Optimal distance for a 3x3 board, or -1 when unsolvable. */
export function distance3(board: Board): number {
  const value = ensureSolver3Table()[rank3(board)];
  return value === UNSOLVABLE ? -1 : value;
}

export interface Solver3 {
  /** Optimal number of moves, or -1 when the board cannot be solved. */
  distance(board: Board): number;
  /** Index of the tile that starts an optimal solution, or null. */
  bestMove(board: Board): number | null;
  /** A full optimal list of tile indices to move. */
  solution(board: Board): number[];
}

export function createSolver3(): Solver3 {
  const table = ensureSolver3Table();

  function distance(board: Board): number {
    const value = table[rank3(board)];
    return value === UNSOLVABLE ? -1 : value;
  }

  function bestMove(board: Board): number | null {
    const remaining = distance(board);
    if (remaining <= 0) return null;

    const blank = blankIndex(board);
    for (const index of neighbors(blank, 3)) {
      const moved = board.slice();
      moved[blank] = moved[index];
      moved[index] = 0;
      if (table[rank3(moved)] === remaining - 1) return index;
    }
    return null;
  }

  function solution(board: Board): number[] {
    const moves: number[] = [];
    let current = board;
    let remaining = distance(board);

    while (remaining > 0) {
      const index = bestMove(current);
      if (index === null) break;
      const moved = current.slice();
      const blank = blankIndex(current);
      moved[blank] = moved[index];
      moved[index] = 0;
      current = moved;
      moves.push(index);
      remaining -= 1;
    }

    return moves;
  }

  return { distance, bestMove, solution };
}
